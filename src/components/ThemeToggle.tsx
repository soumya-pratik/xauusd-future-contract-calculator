import type { ThemePreference } from "../types/trading";

type Props = {
  theme: ThemePreference;
  onToggle: () => void;
};

export function ThemeToggle({ theme, onToggle }: Props) {
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${next} theme`}
      className="rounded border border-line px-3 py-2 text-sm text-ink-muted hover:border-gold-dim hover:text-ink"
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
