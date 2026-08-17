import { useEffect, useState, type FormEvent } from "react";
import {
  CONTRACTS,
  DEFAULT_CONTRACT_SYMBOL,
  DEFAULT_RISK,
  RISK_PRESETS,
  getContractBySymbol,
} from "../config/contracts";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { usePositionCalculator } from "../hooks/usePositionCalculator";
import { buildCopySummary } from "../lib/calculations";
import { parseNumber, parseOptionalNumber } from "../lib/parse";
import type { InputMode, ThemePreference, TradeDirection } from "../types/trading";
import { ActionButtons } from "../components/ActionButtons";
import { CalculationResults } from "../components/CalculationResults";
import { ContractSelector } from "../components/ContractSelector";
import { DirectionToggle } from "../components/DirectionToggle";
import { QuickRiskTable } from "../components/QuickRiskTable";
import { RiskPresets } from "../components/RiskPresets";
import { RRCard } from "../components/RRCard";
import { ThemeToggle } from "../components/ThemeToggle";
import { TickConverter } from "../components/TickConverter";
import { TradeInputs } from "../components/TradeInputs";

const STORAGE = {
  contract: "gfrc.contract",
  risk: "gfrc.risk",
  direction: "gfrc.direction",
  inputMode: "gfrc.inputMode",
  theme: "gfrc.theme",
} as const;

export function Calculator() {
  const [contractSymbol, setContractSymbol] = useLocalStorage(
    STORAGE.contract,
    DEFAULT_CONTRACT_SYMBOL,
  );
  const [riskAmount, setRiskAmount] = useLocalStorage(STORAGE.risk, DEFAULT_RISK);
  const [direction, setDirection] = useLocalStorage<TradeDirection>(
    STORAGE.direction,
    "LONG",
  );
  const [inputMode] = useLocalStorage<InputMode>(STORAGE.inputMode, "price");
  const [theme, setTheme] = useLocalStorage<ThemePreference>(STORAGE.theme, "dark");

  const [customRisk, setCustomRisk] = useState(() =>
    (RISK_PRESETS as readonly number[]).includes(riskAmount) ? "" : String(riskAmount),
  );
  const [entryPrice, setEntryPrice] = useState("4406.25");
  const [stopPrice, setStopPrice] = useState("4392.75");
  const [targetPrice, setTargetPrice] = useState("4436.25");
  const [copied, setCopied] = useState(false);

  const contract = getContractBySymbol(contractSymbol);
  const parsedRisk = customRisk.trim() === "" ? riskAmount : parseNumber(customRisk);
  const parsedEntry = parseNumber(entryPrice);
  const parsedStop = parseNumber(stopPrice);
  const parsedTarget = parseOptionalNumber(targetPrice);

  const { calculation, riskStatus } = usePositionCalculator({
    contract,
    riskAmount: parsedRisk,
    entryPrice: parsedEntry,
    stopPrice: parsedStop,
    targetPrice: parsedTarget,
    direction,
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  function handlePreset(amount: number) {
    setCustomRisk("");
    setRiskAmount(amount);
  }

  function handleCustomRisk(value: string) {
    setCustomRisk(value);
    const parsed = parseNumber(value);
    if (Number.isFinite(parsed) && parsed > 0) {
      setRiskAmount(parsed);
    }
  }

  function handleCalculate(event?: FormEvent) {
    event?.preventDefault();
    document.getElementById("results")?.focus();
  }

  function handleReset() {
    setCustomRisk("");
    setRiskAmount(DEFAULT_RISK);
    setDirection("LONG");
    setEntryPrice("4406.25");
    setStopPrice("4392.75");
    setTargetPrice("4436.25");
  }

  async function handleCopy() {
    const summary = buildCopySummary({
      contractSymbol: contract.symbol,
      direction,
      entryPrice: Number.isFinite(parsedEntry) ? parsedEntry : 0,
      stopPrice: Number.isFinite(parsedStop) ? parsedStop : 0,
      targetPrice: parsedTarget,
      stopDistancePoints: calculation.stopDistancePoints,
      riskPerContract: calculation.riskPerContract,
      maxRisk: Number.isFinite(parsedRisk) ? parsedRisk : 0,
      contracts: calculation.maxContracts,
      actualRisk: calculation.actualRisk,
      unusedRisk: calculation.remainingRisk,
      potentialProfit: calculation.potentialProfit,
      riskReward: calculation.riskReward,
    });

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="mb-6 flex items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold">Gold trader toolkit</p>
          <h1 className="mt-1 text-3xl font-bold">Gold Risk Calculator</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Size {contract.symbol} so actual risk never exceeds your max. Mode: {inputMode}.
          </p>
        </div>
        <ThemeToggle
          theme={theme}
          onToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
        />
      </header>

      <form onSubmit={handleCalculate} className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <ContractSelector
            contracts={CONTRACTS}
            value={contract.symbol}
            onChange={setContractSymbol}
          />
          <RiskPresets
            riskAmount={parsedRisk}
            customRisk={customRisk}
            onPreset={handlePreset}
            onCustomChange={handleCustomRisk}
          />
          <DirectionToggle value={direction} onChange={setDirection} />
          <TradeInputs
            entryPrice={entryPrice}
            stopPrice={stopPrice}
            targetPrice={targetPrice}
            onEntryChange={setEntryPrice}
            onStopChange={setStopPrice}
            onTargetChange={setTargetPrice}
          />
          <ActionButtons
            copied={copied}
            onCalculate={() => handleCalculate()}
            onReset={handleReset}
            onCopy={() => {
              void handleCopy();
            }}
          />
        </div>

        <div className="space-y-5">
          <CalculationResults
            symbol={contract.symbol}
            calculation={calculation}
            riskStatus={riskStatus}
            maxRisk={Number.isFinite(parsedRisk) ? parsedRisk : 0}
          />
          <RRCard calculation={calculation} />
          <TickConverter contract={contract} />
          <QuickRiskTable contract={contract} />
        </div>
      </form>
    </div>
  );
}
