from __future__ import annotations

from collections import deque

import networkx as nx
import numpy as np


def detect_circular_transactions(
    G: nx.DiGraph,
    max_cycle_length: int = 6,
    time_window_hours: int = 24,
    min_amount_retention: float = 0.80,
) -> list[dict]:
    """
    Find all simple cycles in the graph, then filter for:
      - Cycle length <= max_cycle_length hops
      - All transactions in the cycle completed within time_window_hours
      - Amount retained across hops >= min_amount_retention (80%)
    """
    suspicious_cycles: list[dict] = []

    for cycle in nx.simple_cycles(G):
        if len(cycle) < 2 or len(cycle) > max_cycle_length:
            continue

        cycle_edges = []
        ok = True
        for i in range(len(cycle)):
            src = cycle[i]
            dst = cycle[(i + 1) % len(cycle)]
            edge_data = G.get_edge_data(src, dst)
            if not edge_data:
                ok = False
                break
            cycle_edges.append((src, dst, edge_data))
        if not ok:
            continue

        timestamps = [e[2].get("timestamp") for e in cycle_edges]
        amounts = [float(e[2].get("amount", 0)) for e in cycle_edges]
        if any(ts is None for ts in timestamps) or not amounts or amounts[0] <= 0:
            continue

        time_span = (max(timestamps) - min(timestamps)).total_seconds() / 3600
        if time_span > time_window_hours:
            continue

        retention = amounts[-1] / amounts[0]
        if retention < min_amount_retention:
            continue

        max_risk = max(G.nodes[n].get("composite_risk", 0) for n in cycle)
        suspicious_cycles.append(
            {
                "cycle_nodes": cycle,
                "cycle_length": len(cycle),
                "time_span_hours": round(time_span, 2),
                "first_amount": amounts[0],
                "last_amount": amounts[-1],
                "amount_retention": round(retention, 3),
                "max_composite_risk": round(float(max_risk), 3),
                "edges": [(e[0], e[1]) for e in cycle_edges],
            }
        )

    suspicious_cycles.sort(key=lambda x: x["max_composite_risk"], reverse=True)
    return suspicious_cycles


def detect_layering(
    G: nx.DiGraph,
    min_hops: int = 3,
    time_window_hours: int = 6,
    min_amount: float = 100_000,
    risk_threshold: float = 0.4,
    max_hops: int | None = None,
) -> list[dict]:
    """
    Flag rapid fund movement through multiple accounts.

    For every elevated-risk source node, explore outward paths and flag chains where:
      - hops >= min_hops
      - all transfers happen within time_window_hours
      - origin transfer amount >= min_amount
    """
    if max_hops is None:
        max_hops = min_hops + 3

    layering_chains: list[dict] = []

    sources = [n for n, d in G.nodes(data=True) if float(d.get("composite_risk", 0)) >= risk_threshold]

    for source in sources:
        # bounded DFS that yields simple paths up to max_hops
        stack: list[tuple[list, set]] = [([source], {source})]

        while stack:
            path, seen = stack.pop()

            if len(path) - 1 >= 1:
                # evaluate current path if long enough
                if len(path) - 1 >= min_hops:
                    edge_times = []
                    edge_amounts = []
                    valid = True
                    for i in range(len(path) - 1):
                        edata = G.get_edge_data(path[i], path[i + 1])
                        if not edata:
                            valid = False
                            break
                        edge_times.append(edata.get("timestamp"))
                        edge_amounts.append(float(edata.get("amount", 0)))
                    if valid and edge_times and all(t is not None for t in edge_times):
                        span_hours = (max(edge_times) - min(edge_times)).total_seconds() / 3600
                        if span_hours <= time_window_hours and edge_amounts and edge_amounts[0] >= min_amount:
                            destination = path[-1]
                            layering_chains.append(
                                {
                                    "source": source,
                                    "destination": destination,
                                    "path": path,
                                    "hops": len(path) - 1,
                                    "time_span_hours": round(span_hours, 2),
                                    "origin_amount": edge_amounts[0],
                                    "final_amount": edge_amounts[-1],
                                    "source_risk": float(G.nodes[source].get("composite_risk", 0)),
                                }
                            )

            if len(path) - 1 >= max_hops:
                continue

            for _, nxt in G.out_edges(path[-1]):
                if nxt in seen:
                    continue
                stack.append((path + [nxt], seen | {nxt}))

    layering_chains.sort(key=lambda x: x["source_risk"], reverse=True)
    return layering_chains


def detect_fan_patterns(
    G: nx.DiGraph,
    degree_zscore_threshold: float = 2.0,
    amount_near_threshold: float = 1_000_000,
    band_pct: float = 0.95,
) -> dict:
    """
    Detect accounts with anomalously high out-degree (fan-out / smurfing)
    or high in-degree (fan-in / aggregation), where the amounts are near
    the reporting threshold.
    """
    out_degrees = dict(G.out_degree())
    in_degrees = dict(G.in_degree())

    out_vals = np.array(list(out_degrees.values()), dtype=float)
    in_vals = np.array(list(in_degrees.values()), dtype=float)

    out_mean, out_std = float(out_vals.mean()), float(out_vals.std())
    in_mean, in_std = float(in_vals.mean()), float(in_vals.std())

    band_low = amount_near_threshold * band_pct
    band_high = amount_near_threshold

    fan_out_results: list[dict] = []
    fan_in_results: list[dict] = []

    for node in G.nodes():
        od = out_degrees.get(node, 0)
        if out_std > 0:
            z = (od - out_mean) / out_std
            if z >= degree_zscore_threshold:
                out_edges = G.out_edges(node, data=True)
                near = [e for e in out_edges if band_low <= float(e[2].get("amount", 0)) < band_high]
                if len(near) >= 2:
                    fan_out_results.append(
                        {
                            "account_id": node,
                            "out_degree": int(od),
                            "zscore": round(float(z), 2),
                            "threshold_txns": len(near),
                            "total_near_amount": float(sum(float(e[2]["amount"]) for e in near)),
                            "composite_risk": float(G.nodes[node].get("composite_risk", 0)),
                        }
                    )

        ind = in_degrees.get(node, 0)
        if in_std > 0:
            z = (ind - in_mean) / in_std
            if z >= degree_zscore_threshold:
                in_edges = G.in_edges(node, data=True)
                near = [e for e in in_edges if band_low <= float(e[2].get("amount", 0)) < band_high]
                if len(near) >= 2:
                    fan_in_results.append(
                        {
                            "account_id": node,
                            "in_degree": int(ind),
                            "zscore": round(float(z), 2),
                            "threshold_txns": len(near),
                            "total_near_amount": float(sum(float(e[2]["amount"]) for e in near)),
                            "composite_risk": float(G.nodes[node].get("composite_risk", 0)),
                        }
                    )

    fan_out_results.sort(key=lambda x: x["composite_risk"], reverse=True)
    fan_in_results.sort(key=lambda x: x["composite_risk"], reverse=True)
    return {"fan_out": fan_out_results, "fan_in": fan_in_results}


def detect_suspicious_clusters(G: nx.DiGraph, min_cluster_risk: float = 0.5) -> list[dict]:
    """
    Find strongly connected components where at least one member has composite_risk >= min_cluster_risk.
    """
    clusters: list[dict] = []

    for component in nx.strongly_connected_components(G):
        if len(component) < 2:
            continue
        risks = [float(G.nodes[n].get("composite_risk", 0)) for n in component]
        max_risk = max(risks) if risks else 0.0
        if max_risk >= min_cluster_risk:
            clusters.append(
                {
                    "type": "strongly_connected",
                    "members": list(component),
                    "size": len(component),
                    "max_risk": round(float(max_risk), 3),
                    "mean_risk": round(float(sum(risks) / len(risks)), 3),
                }
            )

    clusters.sort(key=lambda x: x["max_risk"], reverse=True)
    return clusters

