import { PropsWithChildren } from "react";

export function Pill({
  children,
  className = "",
}: PropsWithChildren<{ className?: string }>) {
  return (
    <span
      className={
        "pill " + className
      }
    >
      {children}
    </span>
  );
}

