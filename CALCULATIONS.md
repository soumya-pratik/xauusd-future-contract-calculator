# Calculations

Source of truth: `src/lib/calculations.ts` and `src/config/contracts.ts`.

## Contract specifications

### MGC — Micro Gold

| Field | Value |
| --- | --- |
| Point value | $10 per 1.0 gold-price point |
| Tick size | 0.1 |
| Tick value | $1 |

`riskPerContract = stopDistancePoints × 10`

### 1OZ — 1-Ounce Gold

| Field | Value |
| --- | --- |
| Point value | $1 per 1.0 gold-price point |
| Tick size | 0.25 |
| Tick value | $0.25 |

`riskPerContract = stopDistancePoints × 1`

## Position sizing

```text
stopDistance = abs(entryPrice - stopPrice)
riskPerContract = stopDistance × contract.pointValue
maxContracts = floor(maxRisk / riskPerContract)
actualRisk = maxContracts × riskPerContract
remainingRisk = maxRisk - actualRisk
```

Contracts **always** use `Math.floor`. Never `Math.round`. If one contract costs more than max risk, size is **0**.

Invariant: `actualRisk <= maxRisk`.

## Ticks

```text
ticks = points / tickSize
points = ticks × tickSize
```

MGC: 1 point = 10 ticks. 1OZ: 1 point = 4 ticks.

Tick counts are price distance, not dollars.

## Direction

- LONG: stop below entry; optional target above entry
- SHORT: stop above entry; optional target below entry

Invalid sides are rejected with an error. Values are not auto-corrected.

## Reward and R/R

If a target is provided:

```text
rewardDistance = abs(targetPrice - entryPrice)
potentialProfit = rewardDistance × pointValue × maxContracts
RR = potentialProfit / actualRisk   // only when actualRisk > 0
```

Displayed as `1 : 2.22`. R/R uses **actual** risk, not the unused max-risk budget.

## Risk status

| Condition | Label |
| --- | --- |
| contracts = 0 | NO VALID POSITION |
| actualRisk < 80% of max | RISK OK |
| 80% ≤ actualRisk ≤ 95% | RISK NEAR LIMIT |
| actualRisk > 95% | RISK AT LIMIT |

## Display rounding

Internal math keeps full precision. Display:

- Price / points / dollars: 2 decimal places
- R/R: 2 decimal places

## Worked example (1OZ)

Risk $100, LONG, entry 4406.25, stop 4392.75, target 4436.25:

- Stop 13.50 points (54 ticks)
- Risk / contract $13.50
- Contracts 7
- Actual risk $94.50
- Unused $5.50
- Potential profit $210.00
- R/R 1 : 2.22
