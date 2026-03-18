import pandas as pd

STRUCTURING_THRESHOLD = 1_000_000  # ₹10L
STRUCTURING_BAND = 0.95  # 95% of threshold = ₹9.5L
STRUCTURING_WINDOW = "24H"
STRUCTURING_MIN_COUNT = 2

DORMANT_MONTHS = 6
DORMANT_HIGH_VALUE = 500_000  # ₹5L


def detect_structuring(transactions: pd.DataFrame) -> pd.DataFrame:
    """
    Flag accounts that send multiple transactions just below the ₹10L threshold
    within a 24-hour window.

    Returns columns:
      account_id, structuring_flag, structuring_txn_count, structuring_total_amt
    """
    required = {"sender_account_id", "amount", "timestamp", "transaction_type"}
    missing = required - set(transactions.columns)
    if missing:
        raise ValueError(f"transactions missing columns: {sorted(missing)}")

    df = transactions.copy()
    df = df[df["transaction_type"].astype(str).str.lower().isin(["debit", "transfer", "sent"])]
    df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
    df = df.dropna(subset=["timestamp"])
    df = df.sort_values(["sender_account_id", "timestamp"])

    band_low = STRUCTURING_THRESHOLD * STRUCTURING_BAND
    band_df = df[(df["amount"] >= band_low) & (df["amount"] < STRUCTURING_THRESHOLD)].copy()

    all_accts = (
        transactions[["sender_account_id"]]
        .dropna()
        .drop_duplicates()
        .rename(columns={"sender_account_id": "account_id"})
    )

    if band_df.empty:
        out = all_accts.copy()
        out["structuring_flag"] = 0
        out["structuring_txn_count"] = 0
        out["structuring_total_amt"] = 0.0
        return out

    band_df = band_df.set_index("timestamp")
    results: list[dict] = []

    for acct_id, grp in band_df.groupby("sender_account_id"):
        rolled = grp["amount"].resample(STRUCTURING_WINDOW)
        counts = rolled.count()
        totals = rolled.sum()
        max_count = int(counts.max()) if len(counts) else 0
        if max_count >= STRUCTURING_MIN_COUNT:
            results.append(
                {
                    "account_id": acct_id,
                    "structuring_flag": 1,
                    "structuring_txn_count": max_count,
                    "structuring_total_amt": float(totals[counts == max_count].max()),
                }
            )

    result_df = (
        pd.DataFrame(results)
        if results
        else pd.DataFrame(
            columns=[
                "account_id",
                "structuring_flag",
                "structuring_txn_count",
                "structuring_total_amt",
            ]
        )
    )

    out = all_accts.merge(result_df, on="account_id", how="left").fillna(0)
    out["structuring_flag"] = out["structuring_flag"].astype(int)
    out["structuring_txn_count"] = out["structuring_txn_count"].astype(int)
    out["structuring_total_amt"] = out["structuring_total_amt"].astype(float)
    return out


def detect_dormant_activation(accounts: pd.DataFrame, transactions: pd.DataFrame) -> pd.DataFrame:
    """
    Flag accounts that were inactive for 6+ months and then suddenly sent
    a high-value transaction.

    Returns columns:
      account_id, dormant_flag, dormant_gap_days, reactivation_amount
    """
    required = {"sender_account_id", "amount", "timestamp"}
    missing = required - set(transactions.columns)
    if missing:
        raise ValueError(f"transactions missing columns: {sorted(missing)}")

    df = transactions.copy()
    df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
    df = df.dropna(subset=["timestamp"])
    df = df.sort_values(["sender_account_id", "timestamp"])

    all_accts = (
        transactions[["sender_account_id"]]
        .dropna()
        .drop_duplicates()
        .rename(columns={"sender_account_id": "account_id"})
    )

    results: list[dict] = []
    gap_threshold_days = DORMANT_MONTHS * 30

    for acct_id, grp in df.groupby("sender_account_id"):
        grp = grp.sort_values("timestamp").reset_index(drop=True)
        if len(grp) < 2:
            continue

        prev_ts = grp.loc[0, "timestamp"]
        for i in range(1, len(grp)):
            ts = grp.loc[i, "timestamp"]
            gap_days = int((ts - prev_ts).days)
            prev_ts = ts
            if gap_days >= gap_threshold_days:
                reactivation_amt = float(grp.loc[i, "amount"])
                if reactivation_amt >= DORMANT_HIGH_VALUE:
                    results.append(
                        {
                            "account_id": acct_id,
                            "dormant_flag": 1,
                            "dormant_gap_days": gap_days,
                            "reactivation_amount": reactivation_amt,
                        }
                    )
                    break

    result_df = (
        pd.DataFrame(results)
        if results
        else pd.DataFrame(
            columns=["account_id", "dormant_flag", "dormant_gap_days", "reactivation_amount"]
        )
    )

    out = all_accts.merge(result_df, on="account_id", how="left").fillna(0)
    out["dormant_flag"] = out["dormant_flag"].astype(int)
    out["dormant_gap_days"] = out["dormant_gap_days"].astype(int)
    out["reactivation_amount"] = out["reactivation_amount"].astype(float)
    return out

