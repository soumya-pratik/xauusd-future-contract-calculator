import { describe, expect, it } from "vitest";
import { getContractBySymbol } from "../config/contracts";
import {
  buildCopySummary,
  calculatePositionSize,
  contractsForStop,
  getRiskStatus,
  pointsToTicks,
  ticksToPoints,
} from "../lib/calculations";
import { formatMoney, formatPoints, formatRr } from "../lib/formatters";
import type { PositionSizeInput, TradeDirection } from "../types/trading";

const mgc = getContractBySymbol("MGC");
const oneOz = getContractBySymbol("1OZ");

function input(
  overrides: Partial<PositionSizeInput> & { contract?: PositionSizeInput["contract"] },
): PositionSizeInput {
  return {
    contract: mgc,
    riskAmount: 100,
    entryPrice: 4400,
    stopPrice: 4390,
    direction: "LONG",
    ...overrides,
  };
}

describe("position sizing examples", () => {
  it("1. MGC $100 risk and 10-point stop sizes 1 contract", () => {
    const result = calculatePositionSize(input({ entryPrice: 4410, stopPrice: 4400 }));
    expect(result.valid).toBe(true);
    expect(result.riskPerContract).toBe(100);
    expect(result.maxContracts).toBe(1);
    expect(result.actualRisk).toBe(100);
  });

  it("2. MGC $100 risk and 15-point stop sizes 0 contracts", () => {
    const result = calculatePositionSize(input({ entryPrice: 4415, stopPrice: 4400 }));
    expect(result.riskPerContract).toBe(150);
    expect(result.maxContracts).toBe(0);
    expect(result.actualRisk).toBe(0);
  });

  it("3. MGC $200 risk and 20-point stop sizes 1 contract", () => {
    const result = calculatePositionSize(
      input({ riskAmount: 200, entryPrice: 4420, stopPrice: 4400 }),
    );
    expect(result.riskPerContract).toBe(200);
    expect(result.maxContracts).toBe(1);
    expect(result.actualRisk).toBe(200);
  });

  it("4. 1OZ $100 risk and 15-point stop sizes 6 contracts", () => {
    const result = calculatePositionSize(
      input({
        contract: oneOz,
        entryPrice: 4415,
        stopPrice: 4400,
      }),
    );
    expect(result.riskPerContract).toBe(15);
    expect(result.maxContracts).toBe(6);
    expect(result.actualRisk).toBe(90);
    expect(result.remainingRisk).toBe(10);
  });

  it("5. 1OZ $50 risk and 5-point stop sizes 10 contracts", () => {
    const result = calculatePositionSize(
      input({
        contract: oneOz,
        riskAmount: 50,
        entryPrice: 4405,
        stopPrice: 4400,
      }),
    );
    expect(result.riskPerContract).toBe(5);
    expect(result.maxContracts).toBe(10);
    expect(result.actualRisk).toBe(50);
  });
});

describe("direction validation", () => {
  it("6. accepts a valid LONG stop below entry", () => {
    const result = calculatePositionSize(
      input({ direction: "LONG", entryPrice: 4406.25, stopPrice: 4392.75 }),
    );
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("7. accepts a valid SHORT stop above entry", () => {
    const result = calculatePositionSize(
      input({ direction: "SHORT", entryPrice: 4400, stopPrice: 4410 }),
    );
    expect(result.valid).toBe(true);
    expect(result.maxContracts).toBe(1);
  });

  it("rejects LONG when stop is above entry", () => {
    const result = calculatePositionSize(
      input({ direction: "LONG", entryPrice: 4400, stopPrice: 4410 }),
    );
    expect(result.valid).toBe(false);
    expect(result.maxContracts).toBe(0);
    expect(result.errors[0]).toMatch(/Stop price must be below entry/i);
  });

  it("rejects SHORT when stop is below entry", () => {
    const result = calculatePositionSize(
      input({ direction: "SHORT", entryPrice: 4400, stopPrice: 4390 }),
    );
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatch(/Stop price must be above entry/i);
  });
});

describe("input validation", () => {
  it("8. rejects invalid entry", () => {
    const result = calculatePositionSize(input({ entryPrice: 0 }));
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toMatch(/Entry price/i);
  });

  it("9. rejects stop equal to entry", () => {
    const result = calculatePositionSize(input({ entryPrice: 4400, stopPrice: 4400 }));
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toMatch(/cannot equal/i);
  });

  it("10. missing target still calculates size", () => {
    const result = calculatePositionSize(input({ targetPrice: undefined }));
    expect(result.valid).toBe(true);
    expect(result.rewardDistancePoints).toBeUndefined();
    expect(result.riskReward).toBeUndefined();
  });

  it("11. rejects invalid target direction", () => {
    const result = calculatePositionSize(
      input({
        direction: "LONG",
        entryPrice: 4400,
        stopPrice: 4390,
        targetPrice: 4380,
      }),
    );
    expect(result.valid).toBe(false);
    expect(result.errors.join(" ")).toMatch(/Target price must be above/i);
  });

  it("rejects NaN and Infinity", () => {
    expect(calculatePositionSize(input({ riskAmount: Number.NaN })).valid).toBe(false);
    expect(calculatePositionSize(input({ entryPrice: Number.POSITIVE_INFINITY })).valid).toBe(
      false,
    );
  });
});

describe("numeric behavior", () => {
  it("12. avoids floating-point display noise for gold prices", () => {
    const result = calculatePositionSize(
      input({
        contract: oneOz,
        entryPrice: 4406.25,
        stopPrice: 4392.75,
        targetPrice: 4436.25,
      }),
    );
    expect(formatPoints(result.stopDistancePoints)).toBe("13.50");
    expect(formatMoney(result.riskPerContract)).toBe("$13.50");
    expect(formatRr(result.riskReward ?? 0)).toBe("1 : 2.22");
  });

  it("13. floors contracts and never rounds up", () => {
    const result = calculatePositionSize(
      input({
        contract: oneOz,
        riskAmount: 100,
        entryPrice: 4415,
        stopPrice: 4400,
      }),
    );
    expect(100 / 15).toBeGreaterThan(6);
    expect(result.maxContracts).toBe(6);
    expect(result.maxContracts).not.toBe(7);
  });

  it("14. zero position size when risk is insufficient", () => {
    const result = calculatePositionSize(
      input({ riskAmount: 100, entryPrice: 4415, stopPrice: 4400 }),
    );
    expect(result.maxContracts).toBe(0);
    expect(getRiskStatus(result.maxContracts, result.actualRisk, 100).label).toBe(
      "NO VALID POSITION",
    );
  });

  it("15. RR uses actual risk, not max risk", () => {
    const result = calculatePositionSize(
      input({
        contract: oneOz,
        riskAmount: 100,
        entryPrice: 4406.25,
        stopPrice: 4392.75,
        targetPrice: 4436.25,
      }),
    );
    expect(result.maxContracts).toBe(7);
    expect(result.actualRisk).toBe(94.5);
    expect(result.potentialProfit).toBe(210);
    expect(result.riskReward).toBeCloseTo(210 / 94.5, 10);
    expect(result.riskReward).not.toBeCloseTo(210 / 100, 5);
  });

  it("16. converts points and ticks for both contracts", () => {
    expect(pointsToTicks(1, mgc.tickSize)).toBe(10);
    expect(pointsToTicks(1, oneOz.tickSize)).toBe(4);
    expect(pointsToTicks(13.5, oneOz.tickSize)).toBe(54);
    expect(ticksToPoints(10, mgc.tickSize)).toBe(1);
    expect(ticksToPoints(4, oneOz.tickSize)).toBe(1);
  });

  it("never lets actualRisk exceed maxRisk", () => {
    const cases: Array<{
      symbol: "MGC" | "1OZ";
      risk: number;
      stop: number;
      direction: TradeDirection;
    }> = [
      { symbol: "MGC", risk: 100, stop: 10, direction: "LONG" },
      { symbol: "MGC", risk: 100, stop: 15, direction: "LONG" },
      { symbol: "1OZ", risk: 100, stop: 15, direction: "LONG" },
      { symbol: "1OZ", risk: 50, stop: 5, direction: "SHORT" },
      { symbol: "MGC", risk: 75, stop: 7.5, direction: "SHORT" },
      { symbol: "1OZ", risk: 175, stop: 12.5, direction: "LONG" },
    ];

    for (const testCase of cases) {
      const contract = getContractBySymbol(testCase.symbol);
      const entry = 4400;
      const stop =
        testCase.direction === "LONG" ? entry - testCase.stop : entry + testCase.stop;
      const result = calculatePositionSize({
        contract,
        riskAmount: testCase.risk,
        entryPrice: entry,
        stopPrice: stop,
        direction: testCase.direction,
      });
      expect(result.actualRisk).toBeLessThanOrEqual(testCase.risk);
    }
  });
});

describe("risk status and table helper", () => {
  it("classifies utilization bands", () => {
    expect(getRiskStatus(1, 70, 100).label).toBe("RISK OK");
    expect(getRiskStatus(1, 80, 100).label).toBe("RISK NEAR LIMIT");
    expect(getRiskStatus(1, 95, 100).label).toBe("RISK NEAR LIMIT");
    expect(getRiskStatus(1, 96, 100).label).toBe("RISK AT LIMIT");
  });

  it("builds a copy summary", () => {
    const text = buildCopySummary({
      contractSymbol: "1OZ",
      direction: "LONG",
      entryPrice: 4406.25,
      stopPrice: 4392.75,
      targetPrice: 4436.25,
      stopDistancePoints: 13.5,
      riskPerContract: 13.5,
      maxRisk: 100,
      contracts: 7,
      actualRisk: 94.5,
      unusedRisk: 5.5,
      potentialProfit: 210,
      riskReward: 2.222222,
    });
    expect(text).toContain("Contract: 1OZ");
    expect(text).toContain("Contracts: 7");
    expect(text).toContain("RR: 1 : 2.22");
  });

  it("generates quick table cells with floor", () => {
    expect(contractsForStop(100, 10, 10)).toBe(1);
    expect(contractsForStop(100, 15, 10)).toBe(0);
    expect(contractsForStop(100, 15, 1)).toBe(6);
  });
});
