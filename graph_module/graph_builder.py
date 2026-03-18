import pandas as pd
import networkx as nx


def build_transaction_graph(
    transactions: pd.DataFrame,
    accounts: pd.DataFrame,
    ml_scores: pd.DataFrame,
    structuring_flags: pd.DataFrame,
    dormant_flags: pd.DataFrame,
) -> nx.DiGraph:
    """
    Build a directed graph where:
      - Nodes  = accounts (with ML score, structuring flag, dormant flag as attributes)
      - Edges  = transactions (with amount, timestamp, channel as attributes)

    Expected columns:
      transactions : sender_account_id, receiver_account_id, amount,
                     timestamp, channel, transaction_id, transaction_type
      accounts     : account_id, account_type, branch_id, customer_id
      ml_scores    : account_id, fraud_score, shap_reason
      structuring_flags : account_id, structuring_flag, structuring_txn_count, structuring_total_amt
      dormant_flags     : account_id, dormant_flag, dormant_gap_days, reactivation_amount
    """
    G = nx.DiGraph()

    acct_info = (
        accounts.set_index("account_id").to_dict("index") if "account_id" in accounts.columns else {}
    )
    ml_info = ml_scores.set_index("account_id").to_dict("index") if "account_id" in ml_scores.columns else {}
    struct_info = (
        structuring_flags.set_index("account_id").to_dict("index")
        if "account_id" in structuring_flags.columns
        else {}
    )
    dormant_info = (
        dormant_flags.set_index("account_id").to_dict("index")
        if "account_id" in dormant_flags.columns
        else {}
    )

    all_accounts = set(transactions["sender_account_id"]) | set(transactions["receiver_account_id"])

    for acct_id in all_accounts:
        attrs: dict = {"account_id": acct_id}

        if acct_id in acct_info:
            attrs.update(acct_info[acct_id])

        if acct_id in ml_info:
            attrs["fraud_score"] = float(ml_info[acct_id].get("fraud_score", 0.0))
            attrs["shap_reason"] = ml_info[acct_id].get("shap_reason", "") or ""
        else:
            attrs["fraud_score"] = 0.0
            attrs["shap_reason"] = ""

        if acct_id in struct_info:
            attrs["structuring_flag"] = int(struct_info[acct_id].get("structuring_flag", 0))
            attrs["structuring_txn_count"] = int(struct_info[acct_id].get("structuring_txn_count", 0))
            attrs["structuring_total_amt"] = float(struct_info[acct_id].get("structuring_total_amt", 0.0))
        else:
            attrs["structuring_flag"] = 0
            attrs["structuring_txn_count"] = 0
            attrs["structuring_total_amt"] = 0.0

        if acct_id in dormant_info:
            attrs["dormant_flag"] = int(dormant_info[acct_id].get("dormant_flag", 0))
            attrs["dormant_gap_days"] = int(dormant_info[acct_id].get("dormant_gap_days", 0))
            attrs["reactivation_amount"] = float(dormant_info[acct_id].get("reactivation_amount", 0.0))
        else:
            attrs["dormant_flag"] = 0
            attrs["dormant_gap_days"] = 0
            attrs["reactivation_amount"] = 0.0

        attrs["composite_risk"] = (
            attrs["fraud_score"] * 0.5 + attrs["structuring_flag"] * 0.25 + attrs["dormant_flag"] * 0.25
        )

        G.add_node(acct_id, **attrs)

    tx = transactions.copy()
    tx["timestamp"] = pd.to_datetime(tx["timestamp"], errors="coerce")
    tx = tx.dropna(subset=["timestamp"])

    for _, row in tx.iterrows():
        G.add_edge(
            row["sender_account_id"],
            row["receiver_account_id"],
            transaction_id=row.get("transaction_id", ""),
            amount=float(row["amount"]),
            timestamp=row["timestamp"],
            channel=row.get("channel", "unknown"),
            transaction_type=row.get("transaction_type", "unknown"),
        )

    print(f"Graph built: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges")
    return G

