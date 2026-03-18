import { PropsWithChildren } from "react";

export function Badge({
  children,
  className = "",
}: PropsWithChildren<{ className?: string }>) {
  return (
    <span
      className={
        "inline-flex items-center font-mono text-[10px] font-medium uppercase tracking-[0.05em] " +
        className
      }
    >
      {children}
    </span>
  );
}

