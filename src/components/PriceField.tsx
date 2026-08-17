type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  optional?: boolean;
};

export function PriceField({ id, label, value, onChange, optional }: Props) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs font-medium uppercase tracking-wider text-ink-muted">
        {label}
        {optional ? " (optional)" : ""}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded border border-line bg-panel-muted px-3 py-3 font-mono text-lg text-ink"
      />
    </div>
  );
}
