from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Any

import pandas as pd


ALERTS: list[dict[str, Any]] = [
    {"id": 476, "score": 1.00, "pattern": "Dormant Activation", "cycle": 5, "txSent": 185, "totalSent": 104074, "avgGap": 1.08, "bal": 577.75, "risk": "HIGH"},
    {"id": 588, "score": 1.00, "pattern": "Dormant Activation", "cycle": 5, "txSent": 185, "totalSent": 99735, "avgGap": 1.08, "bal": 553.73, "risk": "HIGH"},
    {"id": 774, "score": 1.00, "pattern": "Dormant Activation", "cycle": 5, "txSent": 125, "totalSent": 14258, "avgGap": 1.53, "bal": 118.04, "risk": "HIGH"},
    {"id": 609, "score": 1.00, "pattern": "Structuring", "cycle": 0, "txSent": 124, "totalSent": 15416, "avgGap": 1.54, "bal": 128.34, "risk": "HIGH"},
    {"id": 707, "score": 1.00, "pattern": "Fan-out", "cycle": 0, "txSent": 100, "totalSent": 18775, "avgGap": 1.92, "bal": 187.75, "risk": "HIGH"},
    {"id": 113, "score": 1.00, "pattern": "Layering", "cycle": 0, "txSent": 45, "totalSent": 2360, "avgGap": 3.91, "bal": 157.39, "risk": "HIGH"},
    {"id": 1203, "score": 0.94, "pattern": "Round-tripping", "cycle": 5, "txSent": 178, "totalSent": 88211, "avgGap": 1.09, "bal": 521.40, "risk": "HIGH"},
    {"id": 2841, "score": 0.91, "pattern": "Layering", "cycle": 5, "txSent": 165, "totalSent": 71483, "avgGap": 1.12, "bal": 489.20, "risk": "HIGH"},
    {"id": 3302, "score": 0.88, "pattern": "Structuring", "cycle": 3, "txSent": 142, "totalSent": 62104, "avgGap": 1.15, "bal": 342.80, "risk": "HIGH"},
    {"id": 4456, "score": 0.84, "pattern": "Round-tripping", "cycle": 5, "txSent": 130, "totalSent": 54230, "avgGap": 1.23, "bal": 298.10, "risk": "HIGH"},
    {"id": 5671, "score": 0.76, "pattern": "Fan-out", "cycle": 2, "txSent": 88, "totalSent": 22100, "avgGap": 2.10, "bal": 215.50, "risk": "HIGH"},
    {"id": 6234, "score": 0.72, "pattern": "Layering", "cycle": 1, "txSent": 76, "totalSent": 18430, "avgGap": 2.45, "bal": 189.90, "risk": "HIGH"},
    {"id": 7102, "score": 0.68, "pattern": "Structuring", "cycle": 0, "txSent": 62, "totalSent": 14200, "avgGap": 3.10, "bal": 242.60, "risk": "HIGH"},
    {"id": 8043, "score": 0.45, "pattern": "Dormant Activation", "cycle": 0, "txSent": 34, "totalSent": 8900, "avgGap": 4.80, "bal": 320.40, "risk": "MEDIUM"},
    {"id": 9187, "score": 0.38, "pattern": "Round-tripping", "cycle": 1, "txSent": 28, "totalSent": 6240, "avgGap": 5.20, "bal": 278.80, "risk": "MEDIUM"},
]

SHAP_REASONS: dict[int, str] = {
    476: "high total_sent (↑), high cycle_alerts (↑), low avg_tx_gap (↓)",
    588: "high cycle_alerts (↑), high tx_sent (↑), low INIT_BALANCE (↓)",
    774: "high tx_sent (↑), low avg_tx_gap (↓), high cycle_alerts (↑)",
    609: "low avg_tx_gap (↓), high tx_received (↑), high total_sent (↑)",
    707: "high tx_sent (↑), high total_received (↑), high cycle_alerts (↑)",
    113: "high tx_sent (↑), low avg_tx_gap (↓), high cycle_alerts (↑)",
    1203: "high cycle_alerts (↑), high total_sent (↑), low avg_tx_gap (↓)",
    2841: "high tx_sent (↑), low avg_tx_gap (↓), high total_sent (↑)",
    3302: "low avg_tx_gap (↓), high cycle_alerts (↑), high total_sent (↑)",
    4456: "high cycle_alerts (↑), high tx_sent (↑), high total_sent (↑)",
    5671: "high tx_sent (↑), high total_sent (↑), low avg_tx_gap (↓)",
    6234: "high tx_sent (↑), low avg_tx_gap (↓), low INIT_BALANCE (↓)",
    7102: "low avg_tx_gap (↓), high total_sent (↑), high tx_received (↑)",
    8043: "high total_sent (↑), low avg_tx_gap (↓), high tx_received (↑)",
    9187: "high cycle_alerts (↑), low avg_tx_gap (↓), high tx_sent (↑)",
}


TRACES: dict[int, list[str]] = {
    476: [
        "ACC-311 → ACC-476   ₹52,000   IMPS   09:14",
        "ACC-476 → ACC-8822  ₹48,500   NEFT   09:31",
        "ACC-8822 → ACC-476  ₹44,200   UPI    10:02",
        "ACC-476 → ACC-2031  ₹41,000   Wire   10:18",
    ],
    588: [
        "ACC-204 → ACC-588   ₹38,000   UPI    11:05",
        "ACC-588 → ACC-7741  ₹35,500   IMPS   11:22",
        "ACC-7741 → ACC-588  ₹32,000   NEFT   12:01",
    ],
    1203: [
        "ACC-091 → ACC-1203  ₹76,000   Wire   08:22",
        "ACC-1203 → ACC-5541 ₹72,300   NEFT   08:45",
        "ACC-5541 → ACC-1203 ₹68,100   IMPS   09:11",
        "ACC-1203 → ACC-3302 ₹64,400   UPI    09:33",
    ],
}


def get_alert_by_id(account_id: int) -> dict[str, Any] | None:
    for a in ALERTS:
        if int(a["id"]) == int(account_id):
            return a
    return None


def build_summary() -> dict[str, Any]:
    return {
        "total_accounts": 10_000,
        "ground_truth_fraud": 1_685,
        "high_risk_accounts": 1_527,
        "medium_risk_accounts": 890,
        "cycle_alerts_accounts": 860,
        "mean_fraud_score": 0.270,
        "last_run": "17 Mar 2026 09:41 IST",
        "patterns": {
            "Structuring": 496,
            "Layering": 380,
            "Round-tripping": 349,
            "Dormant Activation": 241,
            "Fan-out": 163,
        },
    }


def build_network() -> dict[str, Any]:
    # Matches NetworkCanvas (9 nodes + directed edges) so frontend and backend agree.
    nodes = [
        {"id": "ACC-476", "x": 0.50, "y": 0.50, "r": 10, "color": "#C8302A"},
        {"id": "ACC-588", "x": 0.25, "y": 0.25, "r": 8, "color": "#C8302A"},
        {"id": "ACC-3302", "x": 0.75, "y": 0.25, "r": 7, "color": "#D97706"},
        {"id": "ACC-8822", "x": 0.20, "y": 0.70, "r": 5, "color": "#4338CA"},
        {"id": "ACC-2031", "x": 0.80, "y": 0.70, "r": 5, "color": "#4338CA"},
        {"id": "ACC-4456", "x": 0.55, "y": 0.15, "r": 4, "color": "#D97706"},
        {"id": "ACC-7741", "x": 0.40, "y": 0.85, "r": 4, "color": "#94A3B8"},
        {"id": "ACC-6234", "x": 0.90, "y": 0.45, "r": 3, "color": "#CBD5E1"},
        {"id": "ACC-1203", "x": 0.10, "y": 0.50, "r": 3, "color": "#CBD5E1"},
    ]
    edges = [
        {"from": "ACC-476", "to": "ACC-588"},
        {"from": "ACC-476", "to": "ACC-3302"},
        {"from": "ACC-476", "to": "ACC-8822"},
        {"from": "ACC-476", "to": "ACC-2031"},
        {"from": "ACC-588", "to": "ACC-8822"},
        {"from": "ACC-3302", "to": "ACC-4456"},
        {"from": "ACC-8822", "to": "ACC-7741"},
        {"from": "ACC-2031", "to": "ACC-6234"},
        {"from": "ACC-588", "to": "ACC-1203"},
        {"from": "ACC-4456", "to": "ACC-476"},
        {"from": "ACC-7741", "to": "ACC-476"},
        {"from": "ACC-6234", "to": "ACC-3302"},
    ]
    return {"nodes": nodes, "edges": edges}


def build_cycles() -> list[dict[str, Any]]:
    # Minimal demo cycles aligned with "cycle alert" counts.
    return [
        {
            "cycle_nodes": ["ACC-476", "ACC-8822", "ACC-476"],
            "cycle_length": 2,
            "time_span_hours": 1.0,
            "first_amount": 48500,
            "last_amount": 44200,
            "amount_retention": 0.911,
            "max_composite_risk": 0.92,
            "edges": [["ACC-476", "ACC-8822"], ["ACC-8822", "ACC-476"]],
        },
        {
            "cycle_nodes": ["ACC-1203", "ACC-5541", "ACC-1203"],
            "cycle_length": 2,
            "time_span_hours": 0.8,
            "first_amount": 72300,
            "last_amount": 68100,
            "amount_retention": 0.942,
            "max_composite_risk": 0.87,
            "edges": [["ACC-1203", "ACC-5541"], ["ACC-5541", "ACC-1203"]],
        },
    ]


def build_clusters() -> list[dict[str, Any]]:
    return [
        {"type": "strongly_connected", "members": ["ACC-476", "ACC-8822", "ACC-7741"], "size": 3, "max_risk": 0.92, "mean_risk": 0.71},
        {"type": "strongly_connected", "members": ["ACC-1203", "ACC-5541", "ACC-3302"], "size": 3, "max_risk": 0.87, "mean_risk": 0.63},
    ]


def fake_transactions_for_account(account_id: int) -> pd.DataFrame:
    # Used only for demo PDF generation.
    now = datetime.now()
    rows = []
    lines = TRACES.get(int(account_id), [])
    for i, line in enumerate(lines[:20]):
        rows.append(
            {
                "transaction_id": f"T{i+1:04d}",
                "receiver_account_id": line.split("→")[-1].strip().split(" ")[0],
                "amount": 0,
                "channel": "",
                "timestamp": (now).strftime("%Y-%m-%d %H:%M"),
            }
        )
    if not rows:
        rows = [
            {"transaction_id": "T0001", "receiver_account_id": "ACC-????", "amount": 0, "channel": "—", "timestamp": now.strftime("%Y-%m-%d %H:%M")}
        ]
    return pd.DataFrame(rows)


def output_dir() -> Path:
    p = Path("output")
    p.mkdir(parents=True, exist_ok=True)
    return p

