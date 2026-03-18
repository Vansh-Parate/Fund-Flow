"use client";

const CHIP_STYLES: Record<
  string,
  { inactive: string; active: string }
> = {
  all: {
    inactive: "bg-[var(--card-bg)] border border-[var(--border)] text-[var(--text-secondary)]",
    active: "bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text-primary)]",
  },
  "Round-tripping": {
    inactive: "bg-[var(--card-bg)] border border-[var(--border)] text-[var(--text-secondary)]",
    active: "bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text-primary)]",
  },
  Layering: {
    inactive: "bg-[var(--card-bg)] border border-[var(--border)] text-[var(--text-secondary)]",
    active: "bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text-primary)]",
  },
  Structuring: {
    inactive: "bg-[var(--card-bg)] border border-[var(--border)] text-[var(--text-secondary)]",
    active: "bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text-primary)]",
  },
  "Dormant Activation": {
    inactive: "bg-[var(--card-bg)] border border-[var(--border)] text-[var(--text-secondary)]",
    active: "bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text-primary)]",
  },
  "Fan-out": {
    inactive: "bg-[var(--card-bg)] border border-[var(--border)] text-[var(--text-secondary)]",
    active: "bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text-primary)]",
  },
};

function toHoverClasses(classes: string) {
  return classes
    .split(" ")
    .filter(Boolean)
    .map((c) => `hover:${c}`)
    .join(" ");
}

export function FilterChips({
  activeFilter,
  onFilterChange,
}: {
  activeFilter: string;
  onFilterChange: (v: string) => void;
}) {
  const chips = [
    { key: "all", label: "All Alerts" },
    { key: "Round-tripping", label: "Round-tripping" },
    { key: "Layering", label: "Layering" },
    { key: "Structuring", label: "Structuring" },
    { key: "Dormant Activation", label: "Dormant Activation" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((c) => {
        const isActive = activeFilter === c.key;
        const styles = CHIP_STYLES[c.key];
        const hover = !isActive ? " " + toHoverClasses(styles.active) : "";
        return (
          <button
            key={c.key}
            className={
              "px-[10px] py-1 rounded-[8px] text-[10px] font-medium uppercase tracking-[0.08em] transition-all duration-150 " +
              (isActive ? styles.active : styles.inactive) +
              hover
            }
            onClick={() => onFilterChange(c.key)}
          >
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

