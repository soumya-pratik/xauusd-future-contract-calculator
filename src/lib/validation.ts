import type { TradeDirection } from "../types/trading";

export function isFinitePositiveNumber(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

export function isFiniteNumber(value: number): boolean {
  return Number.isFinite(value);
}

export function validatePositionInputs(input: {
  riskAmount: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice?: number;
  direction: TradeDirection;
}): string[] {
  const errors: string[] = [];
  const { riskAmount, entryPrice, stopPrice, targetPrice, direction } = input;

  if (!isFiniteNumber(riskAmount) || riskAmount <= 0) {
    errors.push("Risk must be greater than zero.");
  }

  if (!isFinitePositiveNumber(entryPrice)) {
    errors.push("Entry price must be greater than zero.");
  }

  if (!isFinitePositiveNumber(stopPrice)) {
    errors.push("Stop price must be greater than zero.");
  }

  if (targetPrice !== undefined && !isFinitePositiveNumber(targetPrice)) {
    errors.push("Target price must be greater than zero when provided.");
  }

  if (
    isFinitePositiveNumber(entryPrice) &&
    isFinitePositiveNumber(stopPrice) &&
    entryPrice === stopPrice
  ) {
    errors.push("Stop cannot equal entry.");
  }

  if (isFinitePositiveNumber(entryPrice) && isFinitePositiveNumber(stopPrice)) {
    if (direction === "LONG" && stopPrice >= entryPrice) {
      errors.push("LONG trade: Stop price must be below entry price.");
    }
    if (direction === "SHORT" && stopPrice <= entryPrice) {
      errors.push("SHORT trade: Stop price must be above entry price.");
    }
  }

  if (
    targetPrice !== undefined &&
    isFinitePositiveNumber(entryPrice) &&
    isFinitePositiveNumber(targetPrice)
  ) {
    if (direction === "LONG" && targetPrice <= entryPrice) {
      errors.push("LONG trade: Target price must be above entry price.");
    }
    if (direction === "SHORT" && targetPrice >= entryPrice) {
      errors.push("SHORT trade: Target price must be below entry price.");
    }
  }

  return errors;
}
