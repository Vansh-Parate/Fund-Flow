import pickle
from typing import Any

import numpy as np
import pandas as pd


def load_model_and_features(model_path: str = "fraud_model.pkl", features_path: str = "feature_cols.pkl"):
    with open(model_path, "rb") as f:
        model = pickle.load(f)
    with open(features_path, "rb") as f:
        feature_cols = pickle.load(f)
    return model, feature_cols


def _load_shap():
    try:
        import shap  # type: ignore

        return shap
    except Exception as e:  # pragma: no cover
        raise RuntimeError(
            "SHAP is not available in this Python environment. "
            "Install a compatible wheel (or use Python 3.10/3.11) and `pip install shap`."
        ) from e


def explain_accounts(
    account_features: pd.DataFrame,
    model: Any,
    feature_cols: list,
    top_n: int = 3,
) -> pd.DataFrame:
    """
    Run SHAP on every account in account_features.

    Returns columns:
      account_id, fraud_score, shap_reason
    where shap_reason is a plain-English string like:
      "Flagged due to: high total_sent (↑), low avg_tx_gap (↓), high tx_count (↑)"
    """
    if "account_id" not in account_features.columns:
        raise ValueError("account_features must include account_id")

    X = account_features[feature_cols].fillna(0)
    fraud_probs = model.predict_proba(X)[:, 1]

    shap = _load_shap()
    explainer = shap.TreeExplainer(model)
    shap_values = explainer.shap_values(X)

    if isinstance(shap_values, list):
        shap_vals = shap_values[1]
    else:
        shap_vals = shap_values

    reasons: list[str] = []
    for i, row in enumerate(shap_vals):
        top_indices = np.argsort(np.abs(row))[::-1][:top_n]
        parts: list[str] = []
        for idx in top_indices:
            feat = feature_cols[int(idx)]
            val = float(row[int(idx)])
            arrow = "↑" if val > 0 else "↓"
            human = str(feat).replace("_", " ")
            parts.append(f"{human} ({arrow})")
        reasons.append("Flagged due to: " + ", ".join(parts))

    result = account_features[["account_id"]].copy()
    result["fraud_score"] = fraud_probs
    result["shap_reason"] = reasons
    return result

