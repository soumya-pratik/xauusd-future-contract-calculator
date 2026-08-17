# Roadmap

The MVP is a risk-first position sizer for MGC and 1OZ. Do not expand into a full toolkit until the calculator is stable.

## Later (not in this release)

- Trade journal (date, contract, prices, contracts, planned vs actual risk, result, notes)
- P/L calculator from entry, exit, direction, and size
- Configurable prop-firm risk dashboard (account size, daily loss, drawdown — **not** hardcoded to one firm)
- Named risk profiles (conservative / normal / aggressive as % of account)
- Optional market data to prefill price (engine must still work offline)
- Tradovate account/position read-only views — no automatic order execution
- Google Sheet using the **same** formulas as the app

## Product shape (future)

```text
Gold Trader Toolkit
├── Position Size   ← MVP
├── P/L Calculator
├── Risk/Reward
├── Tick Converter
├── Prop Firm Risk
├── Trade Journal
├── Daily Statistics
├── Equity Curve
└── Settings
```

Keep new features behind the existing calculation engine. Do not fork business rules.
