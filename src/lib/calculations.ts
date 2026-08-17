import type {
  PositionCalculation,
  PositionSizeInput,
  RiskStatus,
} from "../types/trading";
import {
  RISK_NEAR_LIMIT_MAX_UTILIZATION,
  RISK_OK_MAX_UTILIZATION,
} from "../config/contracts";
import { validatePositionInputs } from "./validation";

export function pointsToTicks(points: number, tickSize: number): number {
  return points / tickSize;
}

export function ticksToPoints(ticks: number, tickSize: number): number {
  return ticks * tickSize;
}

export function calculatePositionSize(input: PositionSizeInput): PositionCalculation {
  const errors = validatePositionInputs(input);

  const empty: PositionCalculation = {
    valid: false,
    stopDistancePoints: 0,
    stopDistanceTicks: 0,
    riskPerContract: 0,
    maxContracts: 0,
    actualRisk: 0,
    remainingRisk: input.riskAmount > 0 && Number.isFinite(input.riskAmount) ? input.riskAmount : 0,
    errors,
  };

  if (errors.length > 0) {
    return empty;
  }

  const { contract, riskAmount, entryPrice, stopPrice, targetPrice } = input;

  const stopDistancePoints = Math.abs(entryPrice - stopPrice);
  const stopDistanceTicks = pointsToTicks(stopDistancePoints, contract.tickSize);
  const riskPerContract = stopDistancePoints * contract.pointValue;

  // Floor only: never recommend a size that exceeds max risk.
  const maxContracts =
    riskPerContract > 0 ? Math.floor(riskAmount / riskPerContract) : 0;
  const actualRisk = maxContracts * riskPerContract;
  const remainingRisk = riskAmount - actualRisk;

  const result: PositionCalculation = {
    valid: true,
    stopDistancePoints,
    stopDistanceTicks,
    riskPerContract,
    maxContracts,
    actualRisk,
    remainingRisk,
    errors: [],
  };

  if (targetPrice !== undefined) {
    const rewardDistancePoints = Math.abs(targetPrice - entryPrice);
    result.rewardDistancePoints = rewardDistancePoints;
    result.potentialProfit =
      rewardDistancePoints * contract.pointValue * maxContracts;
    if (actualRisk > 0) {
      result.riskReward = result.potentialProfit / actualRisk;
    }
  }

  return result;
}

export function getRiskStatus(
  maxContracts: number,
  actualRisk: number,
  maxRisk: number,
): RiskStatus {
  if (maxContracts === 0 || actualRisk <= 0) {
    return { kind: "NO_VALID_POSITION", label: "NO VALID POSITION" };
  }

  const utilization = actualRisk / maxRisk;

  if (utilization > RISK_NEAR_LIMIT_MAX_UTILIZATION) {
    return { kind: "RISK_AT_LIMIT", label: "RISK AT LIMIT" };
  }

  if (utilization >= RISK_OK_MAX_UTILIZATION) {
    return { kind: "RISK_NEAR_LIMIT", label: "RISK NEAR LIMIT" };
  }

  return { kind: "RISK_OK", label: "RISK OK" };
}

export function buildCopySummary(params: {
  contractSymbol: string;
  direction: string;
  entryPrice: number;
  stopPrice: number;
  targetPrice?: number;
  stopDistancePoints: number;
  riskPerContract: number;
  maxRisk: number;
  contracts: number;
  actualRisk: number;
  unusedRisk: number;
  potentialProfit?: number;
  riskReward?: number;
}): string {
  const lines = [
    "Gold Position Size",
    "",
    `Contract: ${params.contractSymbol}`,
    `Direction: ${params.direction}`,
    "",
    `Entry: ${params.entryPrice.toFixed(2)}`,
    `Stop: ${params.stopPrice.toFixed(2)}`,
  ];

  if (params.targetPrice !== undefined) {
    lines.push(`Target: ${params.targetPrice.toFixed(2)}`);
  }

  lines.push(
    "",
    `Stop Distance: ${params.stopDistancePoints.toFixed(2)} pts`,
    `Risk / Contract: $${params.riskPerContract.toFixed(2)}`,
    "",
    `Max Risk: $${params.maxRisk.toFixed(2)}`,
    `Contracts: ${params.contracts}`,
    `Actual Risk: $${params.actualRisk.toFixed(2)}`,
    `Unused Risk: $${params.unusedRisk.toFixed(2)}`,
  );

  if (params.potentialProfit !== undefined) {
    lines.push("", `Potential Profit: $${params.potentialProfit.toFixed(2)}`);
  }
  if (params.riskReward !== undefined) {
    lines.push(`RR: 1 : ${params.riskReward.toFixed(2)}`);
  }

  return lines.join("\n");
}

export function contractsForStop(
  riskAmount: number,
  stopPoints: number,
  pointValue: number,
): number {
  const riskPerContract = stopPoints * pointValue;
  if (riskPerContract <= 0 || riskAmount <= 0) {
    return 0;
  }
  return Math.floor(riskAmount / riskPerContract);
}
