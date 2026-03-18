import pandas as pd

from graph_module.detectors import (
    detect_circular_transactions,
    detect_fan_patterns,
    detect_layering,
    detect_suspicious_clusters,
)
from graph_module.fund_tracer import trace_funds
from graph_module.graph_builder import build_transaction_graph
from graph_module.visualiser import build_pyvis_graph
from ml_module.pandas_detectors import detect_dormant_activation, detect_structuring
from ml_module.shap_explainer import explain_accounts, load_model_and_features
from output.report_generator import generate_fiu_report


def main():
    print("Loading data...")
    accounts = pd.read_csv("data/accounts.csv")
    transactions = pd.read_csv("data/transactions.csv")
    account_features = pd.read_csv("data/account_features.csv")

    print("Running ML fraud scoring...")
    model, feature_cols = load_model_and_features("fraud_model.pkl", "feature_cols.pkl")
    ml_scores = explain_accounts(account_features, model, feature_cols, top_n=3)

    print("Running structuring and dormant detection...")
    structuring_flags = detect_structuring(transactions)
    dormant_flags = detect_dormant_activation(accounts, transactions)
    print(f"  Structuring flags: {int(structuring_flags['structuring_flag'].sum())}")
    print(f"  Dormant flags    : {int(dormant_flags['dormant_flag'].sum())}")

    print("Building transaction graph...")
    G = build_transaction_graph(
        transactions=transactions,
        accounts=accounts,
        ml_scores=ml_scores,
        structuring_flags=structuring_flags,
        dormant_flags=dormant_flags,
    )

    print("Running graph detections...")
    cycles = detect_circular_transactions(G, max_cycle_length=6, time_window_hours=24)
    layering = detect_layering(G, min_hops=3, time_window_hours=6)
    fans = detect_fan_patterns(G)
    clusters = detect_suspicious_clusters(G)

    print(f"  Circular transactions found : {len(cycles)}")
    print(f"  Layering chains found       : {len(layering)}")
    print(f"  Fan-out accounts            : {len(fans['fan_out'])}")
    print(f"  Fan-in accounts             : {len(fans['fan_in'])}")
    print(f"  Suspicious clusters         : {len(clusters)}")

    print("Building alert list...")
    flagged_accounts = set(ml_scores[ml_scores["fraud_score"] >= 0.5]["account_id"].astype(str).tolist())
    flagged_accounts.update(structuring_flags[structuring_flags["structuring_flag"] == 1]["account_id"].astype(str))
    flagged_accounts.update(dormant_flags[dormant_flags["dormant_flag"] == 1]["account_id"].astype(str))
    for c in cycles:
        flagged_accounts.update([str(x) for x in c.get("cycle_nodes", [])])
    for f in fans["fan_out"] + fans["fan_in"]:
        flagged_accounts.add(str(f["account_id"]))

    print(f"  Total unique flagged accounts: {len(flagged_accounts)}")

    print("Building interactive graph visualisation...")
    build_pyvis_graph(G, output_path="output/fund_flow.html")

    print("Generating FIU PDF reports...")
    flagged_sorted = sorted(
        flagged_accounts,
        key=lambda a: float(G.nodes[a].get("composite_risk", 0)) if a in G else 0.0,
        reverse=True,
    )

    for account_id in flagged_sorted[:10]:
        account_id = str(account_id)
        acc_row = accounts[accounts["account_id"].astype(str) == account_id]
        if acc_row.empty:
            continue
        account_dict = acc_row.iloc[0].to_dict()

        for df in (structuring_flags, dormant_flags):
            row = df[df["account_id"].astype(str) == account_id]
            if not row.empty:
                account_dict.update(row.iloc[0].to_dict())

        ml_row = ml_scores[ml_scores["account_id"].astype(str) == account_id]
        ml_result = ml_row.iloc[0].to_dict() if not ml_row.empty else {"fraud_score": 0.0, "shap_reason": "N/A"}

        acct_txns = transactions[
            (transactions["sender_account_id"].astype(str) == account_id)
            | (transactions["receiver_account_id"].astype(str) == account_id)
        ]

        fund_trace = trace_funds(G, account_id, max_hops=5)
        build_pyvis_graph(G, highlight_account=account_id, output_path=f"output/graph_{account_id}.html")

        generate_fiu_report(
            account_id=account_id,
            account_row=account_dict,
            transactions=acct_txns,
            ml_result=ml_result,
            graph_cycles=cycles,
            fund_trace=fund_trace,
            output_path=f"output/FIU_{account_id}.pdf",
        )

    print("\nPipeline complete.")


if __name__ == "__main__":
    main()

