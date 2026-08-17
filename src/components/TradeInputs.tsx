import { PriceField } from "./PriceField";

type Props = {
  entryPrice: string;
  stopPrice: string;
  targetPrice: string;
  onEntryChange: (value: string) => void;
  onStopChange: (value: string) => void;
  onTargetChange: (value: string) => void;
};

export function TradeInputs({
  entryPrice,
  stopPrice,
  targetPrice,
  onEntryChange,
  onStopChange,
  onTargetChange,
}: Props) {
  return (
    <div className="space-y-4">
      <PriceField id="entry-price" label="Entry Price" value={entryPrice} onChange={onEntryChange} />
      <PriceField id="stop-price" label="Stop Price" value={stopPrice} onChange={onStopChange} />
      <PriceField
        id="target-price"
        label="Target Price"
        value={targetPrice}
        onChange={onTargetChange}
        optional
      />
    </div>
  );
}
