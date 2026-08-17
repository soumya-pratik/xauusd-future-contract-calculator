type Props = {
  copied: boolean;
  onCalculate: () => void;
  onReset: () => void;
  onCopy: () => void;
};

export function ActionButtons({ copied, onCalculate, onReset, onCopy }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="submit"
        onClick={onCalculate}
        className="rounded border border-gold bg-gold px-4 py-3 font-semibold text-panel hover:bg-gold-dim"
      >
        Calculate
      </button>
      <button
        type="button"
        onClick={onReset}
        className="rounded border border-line bg-panel-muted px-4 py-3 font-semibold hover:border-gold-dim"
      >
        Reset
      </button>
      <button
        type="button"
        onClick={onCopy}
        className="rounded border border-line bg-panel-muted px-4 py-3 font-semibold hover:border-gold-dim"
      >
        {copied ? "Copied" : "Copy Summary"}
      </button>
    </div>
  );
}
