from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

import joblib
import numpy as np
import pandas as pd
import psycopg


def _strip_unsupported_params(url: str) -> str:
    # Prisma supports `schema=...` in the URL; psycopg rejects it.
    parts = urlsplit(url)
    qs = [(k, v) for (k, v) in parse_qsl(parts.query, keep_blank_values=True) if k.lower() != "schema"]
    return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(qs), parts.fragment))


def db_schema() -> str:
    # Keep in sync with `.env` / Prisma schema param.
    return os.getenv("DB_SCHEMA", "aml")


def database_url() -> str | None:
    url = os.getenv("DATABASE_URL")
    if not url or not url.strip():
        return None
    return _strip_unsupported_params(url.strip())


@dataclass(frozen=True)
class FlaggedRow:
    id: int
    score: float
    pattern: str
    cycle: int
    txSent: int
    totalSent: float
    avgGap: float
    bal: float
    risk: str


@lru_cache(maxsize=1)
def _load_model_and_features():
    """
    Loads the LightGBM model + ordered feature columns (joblib pickles).

    Defaults to `ml_module/fraud_model.pkl` and `ml_module/feature_cols.pkl` but can be overridden
    with FRAUD_MODEL_PATH / FEATURE_COLS_PATH.
    """
    model_path = os.getenv("FRAUD_MODEL_PATH", os.path.join("ml_module", "fraud_model.pkl"))
    features_path = os.getenv("FEATURE_COLS_PATH", os.path.join("ml_module", "feature_cols.pkl"))

    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Fraud model not found at '{model_path}'. Set FRAUD_MODEL_PATH if different.")
    if not os.path.exists(features_path):
        raise FileNotFoundError(f"Feature columns not found at '{features_path}'. Set FEATURE_COLS_PATH if different.")

    model = joblib.load(model_path)
    feature_cols = joblib.load(features_path)
    if not isinstance(feature_cols, (list, tuple)):
        raise TypeError("feature_cols.pkl must contain a list/tuple of column names")
    return model, [str(c) for c in feature_cols]


def _predict_fraud_scores(feature_rows: list[dict[str, Any]]) -> list[float]:
    model, feature_cols = _load_model_and_features()
    df = pd.DataFrame(feature_rows)

    # Provide common aliases (some training pipelines use amount_* naming).
    if "amount_sent" not in df.columns and "total_sent" in df.columns:
        df["amount_sent"] = df["total_sent"]
    if "amount_received" not in df.columns and "total_received" in df.columns:
        df["amount_received"] = df["total_received"]

    # Provide uppercase aliases (some pipelines train with uppercase feature names).
    for c in list(df.columns):
        uc = str(c).upper()
        if uc not in df.columns:
            df[uc] = df[c]

    missing = [c for c in feature_cols if c not in df.columns]
    if missing:
        raise RuntimeError(f"Missing required model features: {missing}")

    X = df[feature_cols].fillna(0)
    if not hasattr(model, "predict_proba"):
        raise RuntimeError("Loaded model does not support predict_proba().")

    probs = model.predict_proba(X)[:, 1]
    probs = np.asarray(probs, dtype=float)
    probs = np.clip(probs, 0.0, 1.0)
    return probs.tolist()


def _pattern_from_features(*, cycle_alerts: float, tx_sent: float, total_sent: float, avg_gap: float) -> str:
    if cycle_alerts > 0:
        return "Round-tripping"
    if avg_gap <= 2.0 and tx_sent >= 80:
        return "Layering"
    if tx_sent >= 120 and total_sent >= 50_000:
        return "Structuring"
    if tx_sent >= 90:
        return "Fan-out"
    return "Dormant Activation"


def _risk_tier(score: float) -> str:
    if score >= 0.6:
        return "HIGH"
    if score >= 0.3:
        return "MEDIUM"
    return "LOW"


def get_flagged_accounts(limit: int = 200) -> list[dict[str, Any]]:
    url = database_url()
    if not url:
        raise RuntimeError("DATABASE_URL not configured")

    schema = db_schema()
    q = """
      SELECT
        account_id,
        init_balance,
        tx_behavior_id,
        tx_sent,
        tx_received,
        total_sent,
        total_received,
        cycle_alerts,
        avg_tx_gap
      FROM {schema}.account_features
    """

    fetched: list[tuple[Any, ...]] = []
    with psycopg.connect(url, connect_timeout=5) as conn:
        with conn.cursor() as cur:
            cur.execute(q.format(schema=schema))
            fetched = list(cur.fetchall())

    feature_rows: list[dict[str, Any]] = []
    base_rows: list[dict[str, Any]] = []

    for (
        account_id,
        init_balance,
        tx_behavior_id,
        tx_sent,
        tx_received,
        total_sent,
        total_received,
        cycle_alerts,
        avg_tx_gap,
    ) in fetched:
        base = {
            "account_id": int(account_id),
            "init_balance": float(init_balance),
            "tx_behavior_id": float(tx_behavior_id),
            "tx_sent": float(tx_sent),
            "tx_received": float(tx_received),
            "total_sent": float(total_sent),
            "total_received": float(total_received),
            "cycle_alerts": float(cycle_alerts),
            "avg_tx_gap": float(avg_tx_gap),
        }
        # Explicit aliases matching some training pipelines
        base["INIT_BALANCE"] = base["init_balance"]
        base["TX_BEHAVIOR_ID"] = base["tx_behavior_id"]
        base_rows.append(base)
        feature_rows.append(base)

    scores = _predict_fraud_scores(feature_rows)

    rows: list[dict[str, Any]] = []
    for base, score in zip(base_rows, scores, strict=True):
        rows.append(
            {
                "id": int(base["account_id"]),
                "score": float(score),
                "pattern": _pattern_from_features(
                    cycle_alerts=float(base["cycle_alerts"]),
                    tx_sent=float(base["tx_sent"]),
                    total_sent=float(base["total_sent"]),
                    avg_gap=float(base["avg_tx_gap"]),
                ),
                "cycle": int(round(float(base["cycle_alerts"]))),
                "txSent": int(round(float(base["tx_sent"]))),
                "totalSent": float(base["total_sent"]),
                "avgGap": float(base["avg_tx_gap"]),
                "bal": float(base["init_balance"]),
                "risk": _risk_tier(score),
            }
        )

    rows.sort(key=lambda r: r["score"], reverse=True)
    return rows[:limit]


def get_summary() -> dict[str, Any]:
    url = database_url()
    if not url:
        raise RuntimeError("DATABASE_URL not configured")

    schema = db_schema()
    with psycopg.connect(url, connect_timeout=5) as conn:
        with conn.cursor() as cur:
            cur.execute(f"SELECT COUNT(*) FROM {schema}.account_features")
            total = int(cur.fetchone()[0])
            cur.execute(f"SELECT COUNT(*) FROM {schema}.account_features WHERE is_fraud = true")
            fraud = int(cur.fetchone()[0])
            cur.execute(f"SELECT COUNT(*) FROM {schema}.account_features WHERE cycle_alerts > 0")
            cycle_accts = int(cur.fetchone()[0])
            cur.execute(
                f"SELECT AVG((total_sent + total_received) / NULLIF((tx_sent + tx_received), 0)) FROM {schema}.account_features"
            )
            _ = cur.fetchone()

    # Compute mean score with the same heuristic in-memory for determinism.
    flagged = get_flagged_accounts(limit=total)
    mean_score = sum(a["score"] for a in flagged) / max(1, len(flagged))
    high = sum(1 for a in flagged if a["score"] >= 0.6)
    medium = sum(1 for a in flagged if 0.3 <= a["score"] < 0.6)

    return {
        "total_accounts": total,
        "ground_truth_fraud": fraud,
        "high_risk_accounts": high,
        "medium_risk_accounts": medium,
        "cycle_alerts_accounts": cycle_accts,
        "mean_fraud_score": round(float(mean_score), 3),
        "last_run": "Seeded from dataset.csv",
        "patterns": {},  # frontend uses its own donut demo; keep optional
    }

