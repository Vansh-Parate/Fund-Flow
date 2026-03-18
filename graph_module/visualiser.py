import networkx as nx

from pyvis.network import Network

RISK_COLORS = {
    "high": "#E24B4A",
    "medium": "#EF9F27",
    "low": "#1D9E75",
    "neutral": "#888780",
}


def _risk_color(risk: float) -> str:
    if risk >= 0.6:
        return RISK_COLORS["high"]
    if risk >= 0.3:
        return RISK_COLORS["medium"]
    if risk > 0:
        return RISK_COLORS["low"]
    return RISK_COLORS["neutral"]


def build_pyvis_graph(
    G: nx.DiGraph,
    highlight_account: str | None = None,
    output_path: str = "fund_flow.html",
    height: str = "750px",
) -> str:
    """
    Render the transaction graph as an interactive PyVis HTML file.
    """
    import math

    net = Network(height=height, width="100%", directed=True, bgcolor="#ffffff", font_color="#2c2c2a")
    net.set_options(
        """
    {
      "physics": {
        "forceAtlas2Based": {
          "gravitationalConstant": -50,
          "centralGravity": 0.01,
          "springLength": 120,
          "springConstant": 0.08
        },
        "maxVelocity": 50,
        "solver": "forceAtlas2Based",
        "timestep": 0.35,
        "stabilization": { "iterations": 150 }
      },
      "edges": {
        "arrows": { "to": { "enabled": true, "scaleFactor": 0.6 } },
        "smooth": { "type": "dynamic" }
      },
      "interaction": {
        "hover": true,
        "tooltipDelay": 200
      }
    }
    """
    )

    for node_id, attrs in G.nodes(data=True):
        risk = float(attrs.get("composite_risk", 0.0))
        ml_score = float(attrs.get("fraud_score", 0.0))
        color = _risk_color(risk)
        size = 10 + risk * 30

        structuring = "YES" if attrs.get("structuring_flag", 0) else "no"
        dormant = "YES" if attrs.get("dormant_flag", 0) else "no"
        shap = attrs.get("shap_reason", "N/A")
        tooltip = (
            f"Account: {node_id}\n"
            f"ML Fraud Score: {ml_score:.3f}\n"
            f"Composite Risk: {risk:.3f}\n"
            f"Structuring: {structuring}\n"
            f"Dormant Reactivation: {dormant}\n"
            f"SHAP: {shap}"
        )

        border_width = 4 if str(node_id) == str(highlight_account) else 1
        border_color = "#26215C" if str(node_id) == str(highlight_account) else color

        net.add_node(
            str(node_id),
            label=str(node_id),
            title=tooltip,
            color={"background": color, "border": border_color},
            size=size,
            borderWidth=border_width,
            font={"size": 11, "color": "#2c2c2a"},
        )

    for src, dst, edata in G.edges(data=True):
        amount = float(edata.get("amount", 0))
        channel = edata.get("channel", "")
        ts = str(edata.get("timestamp", ""))[:16]
        width = max(1, math.log10(max(amount, 1)) - 3)
        tooltip = f"₹{amount:,.0f}  |  {channel}  |  {ts}"

        net.add_edge(
            str(src),
            str(dst),
            title=tooltip,
            width=width,
            color={"color": "#B4B2A9", "highlight": "#D85A30"},
        )

    net.save_graph(output_path)
    print(f"Graph saved to {output_path}")
    return output_path

