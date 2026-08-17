import type { ContractConfig } from "../types/trading";

type Props = {
  contracts: readonly ContractConfig[];
  value: string;
  onChange: (symbol: string) => void;
};

export function ContractSelector({ contracts, value, onChange }: Props) {
  return (
    <div className="space-y-2">
      <label htmlFor="contract" className="text-xs font-medium uppercase tracking-wider text-ink-muted">
        Contract
      </label>
      <select
        id="contract"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded border border-line bg-panel-muted px-3 py-3 font-mono text-lg text-ink"
      >
        {contracts.map((contract) => (
          <option key={contract.symbol} value={contract.symbol}>
            {contract.symbol} - {contract.name}
          </option>
        ))}
      </select>
    </div>
  );
}
