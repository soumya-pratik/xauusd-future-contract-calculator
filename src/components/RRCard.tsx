import { formatMoney, formatPoints, formatRr } from "../lib/formatters";
import type { PositionCalculation } from "../types/trading";

type Props = {
  calculation: PositionCalculation;
};

export function RRCard({ calculation }: Props) {
  if (!calculation.valid || calculation.rewardDistancePoints === undefined) {
    return (
      <section className="rounded border border-line bg-panel-muted p-4">
        <h2 className="text-xs font-medium uppercase tracking-wider text-ink-muted">Reward</h2>
        <p className="mt-2 text-sm text-ink-muted">Enter a target to see reward and R/R.</p>
      </section>
    );
  }

  return (
    <section className="rounded border border-line bg-panel-muted p-4">
      <h2 className="text-xs font-medium uppercase tracking-wider text-ink-muted">Reward</h2>
      <dl className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-xs uppercase tracking-wider text-ink-muted">Reward</dt>
          <dd className="font-mono text-2xl font-semibold">
            {formatPoints(calculation.rewardDistancePoints)} pts
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-ink-muted">Potential Profit</dt>
          <dd className="font-mono text-2xl font-semibold">
            {calculation.potentialProfit === undefined
              ? "—"
              : formatMoney(calculation.potentialProfit)}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs uppercase tracking-wider text-ink-muted">Risk / Reward</dt>
          <dd className="font-mono text-3xl font-semibold text-gold">
            {calculation.riskReward === undefined ? "—" : formatRr(calculation.riskReward)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
