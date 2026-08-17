import { formatMoney, formatPoints, formatTicks } from "../lib/formatters";
import type { PositionCalculation } from "../types/trading";
import { RiskMeter } from "./RiskMeter";
import type { RiskStatus } from "../types/trading";

type Props = {
  symbol: string;
  calculation: PositionCalculation;
  riskStatus: RiskStatus;
  maxRisk: number;
};

export function CalculationResults({ symbol, calculation, riskStatus, maxRisk }: Props) {
  const utilization =
    maxRisk > 0 && calculation.valid ? calculation.actualRisk / maxRisk : 0;

  return (
    <section
      id="results"
      tabIndex={-1}
      className="space-y-5 rounded border border-line bg-panel p-5 outline-none"
      aria-live="polite"
    >
      <h2 className="font-semibold tracking-wide text-gold">Size</h2>

      {calculation.errors.length > 0 ? (
        <ul className="space-y-1 text-sm text-amber-800 dark:text-amber-300">
          {calculation.errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ResultItem
          label="Stop Distance"
          value={`${formatPoints(calculation.stopDistancePoints)} points`}
          sub={`${formatTicks(calculation.stopDistanceTicks)} ticks`}
        />
        <ResultItem
          label="Risk / Contract"
          value={formatMoney(calculation.riskPerContract)}
        />
        <ResultItem
          label="Recommended Contracts"
          value={String(calculation.maxContracts)}
          emphasize
          testId="recommended-contracts"
        />
        <ResultItem label="Actual Risk" value={formatMoney(calculation.actualRisk)} />
        <ResultItem label="Unused Risk" value={formatMoney(calculation.remainingRisk)} />
        <ResultItem label="Maximum Risk" value={formatMoney(maxRisk > 0 ? maxRisk : 0)} />
      </dl>

      <RiskMeter status={riskStatus} utilization={utilization} />

      {calculation.valid && calculation.maxContracts === 0 ? (
        <p className="rounded border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">
          Your selected risk is too small for one {symbol} contract with this stop. Reduce
          the stop distance or increase allowable risk.
        </p>
      ) : null}
    </section>
  );
}

function ResultItem({
  label,
  value,
  sub,
  emphasize,
  testId,
}: {
  label: string;
  value: string;
  sub?: string;
  emphasize?: boolean;
  testId?: string;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-ink-muted">{label}</dt>
      <dd
        data-testid={testId}
        className={`font-mono ${emphasize ? "text-4xl font-bold text-gold" : "text-2xl font-semibold"}`}
      >
        {value}
      </dd>
      {sub ? <dd className="font-mono text-sm text-ink-muted">{sub}</dd> : null}
    </div>
  );
}
