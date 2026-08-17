import { RISK_PRESETS } from "../config/contracts";
import { formatMoney } from "../lib/formatters";

type Props = {
  riskAmount: number;
  customRisk: string;
  onPreset: (amount: number) => void;
  onCustomChange: (value: string) => void;
};

export function RiskPresets({ riskAmount, customRisk, onPreset, onCustomChange }: Props) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-medium uppercase tracking-wider text-ink-muted">Risk</legend>
      <div className="flex flex-wrap gap-2">
        {RISK_PRESETS.map((preset) => {
          const selected = customRisk.trim() === "" && riskAmount === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onPreset(preset)}
              aria-pressed={selected}
              className={`rounded border px-3 py-2 font-mono text-sm ${
                selected
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-line bg-panel-muted text-ink hover:border-gold-dim"
              }`}
            >
              {formatMoney(preset)}
            </button>
          );
        })}
      </div>
      <div>
        <label htmlFor="custom-risk" className="sr-only">
          Custom risk amount
        </label>
        <input
          id="custom-risk"
          inputMode="decimal"
          autoComplete="off"
          placeholder="Custom risk"
          value={customRisk}
          onChange={(event) => onCustomChange(event.target.value)}
          className="w-full rounded border border-line bg-panel-muted px-3 py-3 font-mono text-lg text-ink placeholder:text-ink-muted"
        />
      </div>
    </fieldset>
  );
}
