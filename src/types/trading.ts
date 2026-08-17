export type TradeDirection = "LONG" | "SHORT";

export type InputMode = "price";

export type ThemePreference = "dark" | "light";

export type ContractConfig = {
  symbol: string;
  name: string;
  pointValue: number;
  tickSize: number;
  tickValue: number;
};

export type PositionSizeInput = {
  contract: ContractConfig;
  riskAmount: number;
  entryPrice: number;
  stopPrice: number;
  targetPrice?: number;
  direction: TradeDirection;
};

export type PositionCalculation = {
  valid: boolean;
  stopDistancePoints: number;
  stopDistanceTicks: number;
  riskPerContract: number;
  maxContracts: number;
  actualRisk: number;
  remainingRisk: number;
  rewardDistancePoints?: number;
  potentialProfit?: number;
  riskReward?: number;
  errors: string[];
};

export type RiskStatusKind =
  | "NO_VALID_POSITION"
  | "RISK_OK"
  | "RISK_NEAR_LIMIT"
  | "RISK_AT_LIMIT";

export type RiskStatus = {
  kind: RiskStatusKind;
  label: string;
};
