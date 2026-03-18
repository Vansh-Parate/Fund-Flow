"use client";

import { useMemo, useState } from "react";

type NavItem = {
  section: string;
  label: string;
  prompt?: string;
  icon: "grid" | "nodes" | "trace" | "cycle" | "bars" | "clock" | "doc";
};

function Icon({ name }: { name: NavItem["icon"] }) {
  const common = { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none" as const };
  const stroke = { stroke: "currentColor", strokeWidth: 1.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  if (name === "grid")
    return (
      <svg {...common}>
        <path d="M2.2 2.2h4.2v4.2H2.2zM7.6 2.2h4.2v4.2H7.6zM2.2 7.6h4.2v4.2H2.2zM7.6 7.6h4.2v4.2H7.6z" {...stroke} />
      </svg>
    );
  if (name === "nodes")
    return (
      <svg {...common}>
        <path d="M3 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM11 4a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM11 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" {...stroke} />
        <path d="M4.6 5.2 9.2 2.8M4.6 6.8 9.2 11.2" {...stroke} />
      </svg>
    );
  if (name === "trace")
    return (
      <svg {...common}>
        <path d="M2 11c3-5 4-6 10-8" {...stroke} />
        <path d="M10.5 2.4H12v1.5" {...stroke} />
      </svg>
    );
  if (name === "cycle")
    return (
      <svg {...common}>
        <path d="M11.5 7a4.5 4.5 0 0 0-7.8-3.1" {...stroke} />
        <path d="M2.5 7a4.5 4.5 0 0 0 7.8 3.1" {...stroke} />
        <path d="M3.4 2.8h1.9v1.9" {...stroke} />
        <path d="M10.6 11.2H8.7V9.3" {...stroke} />
      </svg>
    );
  if (name === "bars")
    return (
      <svg {...common}>
        <path d="M3 11V7M7 11V5M11 11V3" {...stroke} />
      </svg>
    );
  if (name === "clock")
    return (
      <svg {...common}>
        <path d="M7 12.2A5.2 5.2 0 1 0 7 1.8a5.2 5.2 0 0 0 0 10.4Z" {...stroke} />
        <path d="M7 4.2V7l2 1.2" {...stroke} />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M4 1.8h4l2 2v8.4A1.8 1.8 0 0 1 8.2 14H4A1.8 1.8 0 0 1 2.2 12.2V3.6A1.8 1.8 0 0 1 4 1.8Z" {...stroke} />
      <path d="M8 1.8v2h2" {...stroke} />
      <path d="M4.2 6h5.6M4.2 8.4h5.6M4.2 10.8h3.6" {...stroke} />
    </svg>
  );
}

export function Sidebar() {
  const items: NavItem[] = useMemo(
    () => [
      { section: "MONITORING", label: "Overview", icon: "grid" },
      { section: "MONITORING", label: "Graph Explorer", icon: "nodes", prompt: "Show me a detailed graph visualization of the top suspicious account clusters and their interconnections" },
      { section: "MONITORING", label: "Fund Tracing", icon: "trace", prompt: "Explain the layering detection algorithm and show me the top 5 layering chains detected in the dataset with their hop counts and amounts" },
      { section: "DETECTION", label: "Round-tripping", icon: "cycle", prompt: "What are the top circular transaction (round-tripping) cycles detected? Show cycle length, time span, amount retention percentage, and all involved accounts" },
      { section: "DETECTION", label: "Structuring", icon: "bars", prompt: "Show all structuring (smurfing) patterns detected below the ₹10 lakh threshold — include account IDs, transaction counts in the structuring band, and total amounts" },
      { section: "DETECTION", label: "Dormant Activation", icon: "clock", prompt: "List all dormant accounts that were suddenly reactivated for high-value transfers — include dormancy gap in days and reactivation amount" },
      { section: "OUTPUT", label: "FIU Reports", icon: "doc", prompt: "Generate FIU Suspicious Transaction Reports for the top 5 high-risk accounts in PDF format with complete evidence packages" },
    ],
    []
  );

  const [active, setActive] = useState<string>("Overview");

  const sections = useMemo(() => {
    const out: Record<string, NavItem[]> = {};
    for (const it of items) {
      out[it.section] ??= [];
      out[it.section].push(it);
    }
    return out;
  }, [items]);

  return (
    <aside className="w-[200px] bg-white border-r border-[#E4E6ED] py-4 overflow-y-auto">
      {Object.entries(sections).map(([section, its]) => (
        <div key={section}>
          <div className="px-4 pt-3 pb-1 font-mono text-[9px] uppercase tracking-[1.5px] text-[#CBD5E1]">
            {section}
          </div>
          <div>
            {its.map((it) => {
              const isActive = active === it.label;
              return (
                <div
                  key={it.label}
                  className={
                    "px-4 py-2 flex items-center gap-[10px] cursor-pointer transition-all duration-150 border-l-2 " +
                    (isActive ? "text-indigo bg-indigo-bg border-indigo" : "text-[#475569] border-transparent hover:bg-[#F7F8FA] hover:text-[#0F172A]")
                  }
                  onClick={() => {
                    setActive(it.label);
                    if (it.prompt) globalThis.sendPrompt?.(it.prompt);
                  }}
                >
                  <Icon name={it.icon} />
                  <span className="font-sans text-[12px]">{it.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </aside>
  );
}

