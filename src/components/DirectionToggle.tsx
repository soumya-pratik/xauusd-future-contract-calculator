import type { TradeDirection } from "../types/trading";

type Props = {
  value: TradeDirection;
  onChange: (direction: TradeDirection) => void;
};

export function DirectionToggle({ value, onChange }: Props) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
        Direction
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {(["LONG", "SHORT"] as const).map((direction) => {
          const selected = value === direction;
          return (
            <button
              key={direction}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(direction)}
              className={`rounded border px-3 py-3 font-semibold tracking-wide ${
                selected
                  ? direction === "LONG"
                    ? "border-emerald-600 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                    : "border-rose-600 bg-rose-500/15 text-rose-800 dark:text-rose-300"
                  : "border-line bg-panel-muted text-ink-muted hover:border-gold-dim"
              }`}
            >
              {direction}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
