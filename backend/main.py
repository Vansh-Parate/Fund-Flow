from __future__ import annotations

from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

load_dotenv()

from backend.services import demo_data
from backend.services import db as db_service
from backend.models.schemas import (
    AccountDetail,
    FlaggedAccount,
    ShapResponse,
    SummaryResponse,
    TraceResponse,
)
from output.report_generator import generate_fiu_report


app = FastAPI(title="FundFlow Intelligence API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/stats/summary", response_model=SummaryResponse)
def get_summary():
    return db_service.get_summary()


@app.get("/api/accounts/flagged", response_model=list[FlaggedAccount])
def get_flagged_accounts():
    return db_service.get_flagged_accounts(limit=200)


@app.get("/api/accounts/{account_id}/detail", response_model=AccountDetail)
def get_account_detail(account_id: int):
    alert = demo_data.get_alert_by_id(account_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Account not found")
    shap_reason = demo_data.SHAP_REASONS.get(int(account_id), "")
    return {"account": alert, "shap_reason": shap_reason}


@app.get("/api/accounts/{account_id}/trace", response_model=TraceResponse)
def get_account_trace(account_id: int):
    lines = demo_data.TRACES.get(int(account_id))
    if not lines:
        # generic 2 hops from spec
        lines = [
            f"ACC-??? → ACC-{account_id}  ₹—   —   —",
            f"ACC-{account_id} → ACC-??? ₹—   —   —",
        ]
    return {"account_id": int(account_id), "lines": lines}


@app.get("/api/accounts/{account_id}/shap", response_model=ShapResponse)
def get_account_shap(account_id: int):
    reason = demo_data.SHAP_REASONS.get(int(account_id), "")
    return {"account_id": int(account_id), "shap_reason": reason}


@app.get("/api/graph/cycles")
def get_cycles():
    return demo_data.build_cycles()


@app.get("/api/graph/clusters")
def get_clusters():
    return demo_data.build_clusters()


@app.get("/api/graph/network")
def get_network():
    return demo_data.build_network()


@app.post("/api/reports/generate/{account_id}")
def generate_report(account_id: int):
    alert = demo_data.get_alert_by_id(account_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Account not found")

    out_dir = demo_data.output_dir()
    out_path = out_dir / f"FIU_{account_id}.pdf"

    ml_result = {"fraud_score": float(alert["score"]), "shap_reason": "Flagged due to: " + demo_data.SHAP_REASONS.get(int(account_id), "")}
    txns = demo_data.fake_transactions_for_account(account_id)
    cycles = demo_data.build_cycles()
    fund_trace = {"total_received": 0, "total_sent": float(alert["totalSent"]), "connected_accounts": []}

    generate_fiu_report(
        account_id=str(account_id),
        account_row={
            "account_type": "N/A",
            "branch_id": "N/A",
            "customer_id": "N/A",
            "structuring_flag": 1 if alert["pattern"] == "Structuring" else 0,
            "dormant_flag": 1 if alert["pattern"] == "Dormant Activation" else 0,
        },
        transactions=txns,
        ml_result=ml_result,
        graph_cycles=cycles,
        fund_trace=fund_trace,
        output_path=str(out_path),
    )

    return {"account_id": account_id, "path": str(out_path)}


@app.get("/api/reports/{account_id}/download")
def download_report(account_id: int):
    out_path = Path("output") / f"FIU_{account_id}.pdf"
    if not out_path.exists():
        raise HTTPException(status_code=404, detail="Report not found. Generate it first.")
    return FileResponse(str(out_path), media_type="application/pdf", filename=out_path.name)

