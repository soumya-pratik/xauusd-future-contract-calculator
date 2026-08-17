import type { ContractConfig } from "../types/trading";

export const RISK_PRESETS = [50, 75, 100, 150, 200] as const;

export const DEFAULT_RISK = 100;

export const QUICK_TABLE_STOPS = [5, 7.5, 10, 12.5, 15, 20, 25, 30] as const;

export const RISK_OK_MAX_UTILIZATION = 0.8;
export const RISK_NEAR_LIMIT_MAX_UTILIZATION = 0.95;

export const CONTRACTS: readonly ContractConfig[] = [
  {
    symbol: "MGC",
    name: "Micro Gold",
    pointValue: 10,
    tickSize: 0.1,
    tickValue: 1,
  },
  {
    symbol: "1OZ",
    name: "1-Ounce Gold",
    pointValue: 1,
    tickSize: 0.25,
    tickValue: 0.25,
  },
] as const;

export const DEFAULT_CONTRACT_SYMBOL = "MGC";

export function getContractBySymbol(symbol: string): ContractConfig {
  const found = CONTRACTS.find((contract) => contract.symbol === symbol);
  if (!found) {
    const fallback = CONTRACTS[0];
    if (!fallback) {
      throw new Error("No contracts configured");
    }
    return fallback;
  }
  return found;
}
