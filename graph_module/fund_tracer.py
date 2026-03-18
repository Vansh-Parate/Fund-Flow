import networkx as nx


def trace_funds(G: nx.DiGraph, account_id: str, max_hops: int = 5) -> dict:
    """
    Trace all fund flows into and out of an account within max_hops.

    Returns:
      - account_id
      - node_attributes
      - inbound_paths
      - outbound_paths
      - connected_accounts
      - total_received
      - total_sent
    """
    if account_id not in G:
        return {"error": f"Account {account_id} not found in graph"}

    node_attrs = dict(G.nodes[account_id])

    outbound_ego = nx.ego_graph(G, account_id, radius=max_hops, undirected=False)
    outbound_nodes = set(outbound_ego.nodes()) - {account_id}

    G_rev = G.reverse(copy=False)
    inbound_ego = nx.ego_graph(G_rev, account_id, radius=max_hops, undirected=False)
    inbound_nodes = set(inbound_ego.nodes()) - {account_id}

    outbound_paths = []
    for target in outbound_nodes:
        try:
            for path in nx.all_simple_paths(G, account_id, target, cutoff=max_hops):
                path_edges = []
                for i in range(len(path) - 1):
                    edata = G.get_edge_data(path[i], path[i + 1]) or {}
                    path_edges.append(
                        {
                            "from": path[i],
                            "to": path[i + 1],
                            "amount": edata.get("amount", 0),
                            "timestamp": str(edata.get("timestamp", "")),
                            "channel": edata.get("channel", ""),
                        }
                    )
                outbound_paths.append({"path": path, "edges": path_edges})
        except nx.NetworkXNoPath:
            continue

    inbound_paths = []
    for source in inbound_nodes:
        try:
            for path in nx.all_simple_paths(G, source, account_id, cutoff=max_hops):
                path_edges = []
                for i in range(len(path) - 1):
                    edata = G.get_edge_data(path[i], path[i + 1]) or {}
                    path_edges.append(
                        {
                            "from": path[i],
                            "to": path[i + 1],
                            "amount": edata.get("amount", 0),
                            "timestamp": str(edata.get("timestamp", "")),
                            "channel": edata.get("channel", ""),
                        }
                    )
                inbound_paths.append({"path": path, "edges": path_edges})
        except nx.NetworkXNoPath:
            continue

    total_received = sum(d.get("amount", 0) for _, _, d in G.in_edges(account_id, data=True))
    total_sent = sum(d.get("amount", 0) for _, _, d in G.out_edges(account_id, data=True))

    return {
        "account_id": account_id,
        "node_attributes": node_attrs,
        "inbound_paths": inbound_paths,
        "outbound_paths": outbound_paths,
        "connected_accounts": list(inbound_nodes | outbound_nodes),
        "total_received": round(float(total_received), 2),
        "total_sent": round(float(total_sent), 2),
    }

