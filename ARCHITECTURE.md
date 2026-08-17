# Architecture

The calculator is layered so UI never owns business rules.

```text
UI (pages, components)
  ↓
Hooks (usePositionCalculator, useLocalStorage)
  ↓
Calculation engine (lib/calculations, lib/validation, lib/formatters)
  ↓
Contract configuration (config/contracts)
```

## Folders

| Path | Role |
| --- | --- |
| `src/config/contracts.ts` | MGC / 1OZ specs, risk presets, table stops, utilization bands |
| `src/types/trading.ts` | Shared types |
| `src/lib/calculations.ts` | Pure position sizing, ticks, risk status, copy text |
| `src/lib/validation.ts` | Input and direction checks |
| `src/lib/formatters.ts` | Display rounding |
| `src/hooks/` | React adapters only |
| `src/components/` | Presentational UI |
| `src/pages/Calculator.tsx` | Single-page composition |

## Rules

- The calculation engine must not import React or components.
- Contract `pointValue`, `tickSize`, and `tickValue` live only in configuration.
- Components must not re-implement sizing math in JSX.
- Future toolkit pages (journal, P/L, prop-firm dashboard) should call the same engine rather than copy formulas.

## Persistence

`localStorage` keys (prefix `gfrc.`):

- last contract
- last risk
- last direction
- input mode (`price` — reserved for later modes)
- theme (`dark` | `light`)

No account credentials are stored. There is no backend in the MVP.
