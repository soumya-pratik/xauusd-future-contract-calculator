import type { RiskStatus } from "../types/trading";

type Props = {
  status: RiskStatus;
  utilization: number;
};

export function RiskMeter({ status, utilization }: Props) {
  const width = Math.min(100, Math.max(0, utilization * 100));
  const barClass =
    status.kind === "NO_VALID_POSITION"
      ? "bg-amber-400"
      : status.kind === "RISK_OK"
        ? "bg-emerald-400"
        : status.kind === "RISK_NEAR_LIMIT"
          ? "bg-amber-400"
          : "bg-rose-400";

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Risk Status
        </span>
        <span className="font-mono text-sm font-semibold" role="status">
          {status.label}
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded bg-line"
        role="meter"
        aria-label="Risk utilization"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(width)}
      >
        <div className={`h-full ${barClass}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
