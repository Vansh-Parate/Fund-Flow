from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


RiskTier = Literal["HIGH", "MEDIUM", "LOW"]


class FlaggedAccount(BaseModel):
    id: int
    score: float
    pattern: str
    cycle: int
    txSent: int
    totalSent: float
    avgGap: float
    bal: float
    risk: RiskTier


class AccountDetail(BaseModel):
    account: FlaggedAccount
    shap_reason: str


class TraceResponse(BaseModel):
    account_id: int
    lines: list[str]


class ShapResponse(BaseModel):
    account_id: int
    shap_reason: str


class SummaryResponse(BaseModel):
    total_accounts: int
    ground_truth_fraud: int
    high_risk_accounts: int
    medium_risk_accounts: int
    cycle_alerts_accounts: int
    mean_fraud_score: float
    last_run: str
    patterns: dict[str, int]


class NetworkNode(BaseModel):
    id: str
    x: float
    y: float
    r: int
    color: str


class NetworkEdge(BaseModel):
    from_: str = Field(alias="from")
    to: str


class NetworkResponse(BaseModel):
    nodes: list[NetworkNode]
    edges: list[dict[str, Any]]

