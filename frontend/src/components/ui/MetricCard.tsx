import { PropsWithChildren } from "react";

export function MetricCard({ children }: PropsWithChildren) {
  return (
    <div className="card relative overflow-hidden">
      {children}
    </div>
  );
}

