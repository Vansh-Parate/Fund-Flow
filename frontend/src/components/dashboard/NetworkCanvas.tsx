"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; r: number; color: string; label: string };

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 3],
  [2, 5],
  [3, 6],
  [4, 7],
  [1, 8],
  [5, 0],
  [6, 0],
  [7, 2],
];

function draw(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.offsetWidth;
  const h = 160;
  canvas.width = Math.floor(w * window.devicePixelRatio);
  canvas.height = Math.floor(h * window.devicePixelRatio);
  canvas.style.height = `${h}px`;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

  ctx.fillStyle = "#F8F9FB";
  ctx.fillRect(0, 0, w, h);

  const nodes: Node[] = [
    { x: w * 0.5, y: h * 0.5, r: 10, color: "#C8302A", label: "ACC-476" },
    { x: w * 0.25, y: h * 0.25, r: 8, color: "#C8302A", label: "ACC-588" },
    { x: w * 0.75, y: h * 0.25, r: 7, color: "#D97706", label: "ACC-3302" },
    { x: w * 0.2, y: h * 0.7, r: 5, color: "#4338CA", label: "ACC-8822" },
    { x: w * 0.8, y: h * 0.7, r: 5, color: "#4338CA", label: "ACC-2031" },
    { x: w * 0.55, y: h * 0.15, r: 4, color: "#D97706", label: "ACC-4456" },
    { x: w * 0.4, y: h * 0.85, r: 4, color: "#94A3B8", label: "ACC-7741" },
    { x: w * 0.9, y: h * 0.45, r: 3, color: "#CBD5E1", label: "ACC-6234" },
    { x: w * 0.1, y: h * 0.5, r: 3, color: "#CBD5E1", label: "ACC-1203" },
  ];

  // edges
  ctx.strokeStyle = "#E4E6ED";
  ctx.lineWidth = 1;
  for (const [a, b] of EDGES) {
    const src = nodes[a];
    const dst = nodes[b];
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.lineTo(dst.x, dst.y);
    ctx.stroke();

    // arrow at midpoint
    const mx = (src.x + dst.x) / 2;
    const my = (src.y + dst.y) / 2;
    const angle = Math.atan2(dst.y - src.y, dst.x - src.x);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-3, -2);
    ctx.lineTo(0, 0);
    ctx.lineTo(-3, 2);
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // nodes
  for (const n of nodes) {
    ctx.beginPath();
    ctx.fillStyle = n.color;
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#475569";
    ctx.font = '8px "IBM Plex Mono"';
    ctx.textAlign = "center";
    ctx.fillText(n.label, n.x, n.y + n.r + 10);
  }
}

export function NetworkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ro = new ResizeObserver(() => draw(canvas));
    ro.observe(canvas);
    draw(canvas);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="bg-white border border-[#E4E6ED] rounded-[8px] shadow-card p-4">
      <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8] mb-2">
        NETWORK SNAPSHOT
      </div>
      <canvas ref={canvasRef} className="w-full" />
    </div>
  );
}

