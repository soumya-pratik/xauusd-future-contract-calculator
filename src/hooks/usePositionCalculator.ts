import { useMemo } from "react";
import { calculatePositionSize, getRiskStatus } from "../lib/calculations";
import type {
  ContractConfig,
  PositionCalculation,
  RiskStatus,
  TradeDirection,
} from "../types/trading";

export function usePositionCalculator(params: {
  contract: ContractConfig;
  riskAmount: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice?: number;
  direction: TradeDirection;
}): { calculation: PositionCalculation; riskStatus: RiskStatus } {
  const { contract, riskAmount, entryPrice, stopPrice, targetPrice, direction } = params;

  return useMemo(() => {
    const calculation = calculatePositionSize({
      contract,
      riskAmount,
      entryPrice,
      stopPrice,
      targetPrice,
      direction,
    });
    const riskStatus = getRiskStatus(
      calculation.maxContracts,
      calculation.actualRisk,
      Number.isFinite(riskAmount) && riskAmount > 0 ? riskAmount : 0,
    );
    return { calculation, riskStatus };
  }, [contract, riskAmount, entryPrice, stopPrice, targetPrice, direction]);
}
