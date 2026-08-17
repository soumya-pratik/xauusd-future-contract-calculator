import { RISK_PRESETS, QUICK_TABLE_STOPS } from "../config/contracts";
import { contractsForStop } from "../lib/calculations";
import { formatMoney, formatPoints } from "../lib/formatters";
import type { ContractConfig } from "../types/trading";

type Props = {
  contract: ContractConfig;
};

export function QuickRiskTable({ contract }: Props) {
  return (
    <section className="rounded border border-line bg-panel p-4">
      <h2 className="font-semibold">Quick risk table</h2>
      <p className="mt-1 text-sm text-ink-muted">Selected: {contract.symbol}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="min-w-full border-collapse text-left font-mono text-sm">
          <caption className="sr-only">
            Maximum contracts for {contract.symbol} by stop distance and risk
          </caption>
          <thead>
            <tr className="border-b border-line text-ink-muted">
              <th scope="col" className="py-2 pr-3 font-medium">
                Stop
              </th>
              {RISK_PRESETS.map((risk) => (
                <th key={risk} scope="col" className="px-2 py-2 font-medium">
                  {formatMoney(risk)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {QUICK_TABLE_STOPS.map((stop) => (
              <tr key={stop} className="border-b border-line/60">
                <th scope="row" className="py-2 pr-3 font-medium">
                  {formatPoints(stop)}
                </th>
                {RISK_PRESETS.map((risk) => (
                  <td key={risk} className="px-2 py-2">
                    {contractsForStop(risk, stop, contract.pointValue)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
