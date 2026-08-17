import { useEffect, useState } from "react";
import type { ContractConfig } from "../types/trading";
import { pointsToTicks, ticksToPoints } from "../lib/calculations";
import { formatPoints, formatTicks } from "../lib/formatters";
import { parseNumber } from "../lib/parse";

type Props = {
  contract: ContractConfig;
};

export function TickConverter({ contract }: Props) {
  const [open, setOpen] = useState(false);
  const [points, setPoints] = useState("1");
  const [ticks, setTicks] = useState(() =>
    String(pointsToTicks(1, contract.tickSize)),
  );

  useEffect(() => {
    setPoints("1");
    setTicks(formatTicks(pointsToTicks(1, contract.tickSize)));
  }, [contract.tickSize]);

  function handlePoints(value: string) {
    setPoints(value);
    const parsed = parseNumber(value);
    if (Number.isFinite(parsed)) {
      setTicks(formatTicks(pointsToTicks(parsed, contract.tickSize)));
    }
  }

  function handleTicks(value: string) {
    setTicks(value);
    const parsed = parseNumber(value);
    if (Number.isFinite(parsed)) {
      setPoints(formatPoints(ticksToPoints(parsed, contract.tickSize)));
    }
  }

  return (
    <section className="rounded border border-line bg-panel p-4">
      <button
        type="button"
        className="flex w-full items-center justify-between text-left font-semibold"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>Points ↔ Ticks</span>
        <span className="text-ink-muted">{open ? "Hide" : "Show"}</span>
      </button>
      {open ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-ink-muted">
            {contract.symbol}: 1 point = {formatTicks(pointsToTicks(1, contract.tickSize))}{" "}
            ticks. Distance only — not dollar value.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="conv-points" className="text-xs uppercase tracking-wider text-ink-muted">
                Points
              </label>
              <input
                id="conv-points"
                inputMode="decimal"
                value={points}
                onChange={(event) => handlePoints(event.target.value)}
                className="mt-1 w-full rounded border border-line bg-panel-muted px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label htmlFor="conv-ticks" className="text-xs uppercase tracking-wider text-ink-muted">
                Ticks
              </label>
              <input
                id="conv-ticks"
                inputMode="decimal"
                value={ticks}
                onChange={(event) => handleTicks(event.target.value)}
                className="mt-1 w-full rounded border border-line bg-panel-muted px-3 py-2 font-mono"
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
