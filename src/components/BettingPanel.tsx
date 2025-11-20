/**
 * Betting panel component for placing bets
 */

interface BettingPanelProps {
  betAmount: number;
  balance: number;
  sentBetAmount: number;
  onBetAmountChange: (amount: number) => void;
  onPlaceBet: () => void;
  disabled: boolean;
}

export function BettingPanel({
  betAmount,
  balance,
  sentBetAmount,
  onBetAmountChange,
  onPlaceBet,
  disabled,
}: BettingPanelProps) {
  return (
    <div className="betting-panel">
      <input
        type="number"
        min="1"
        max={betAmount}
        value={betAmount}
        onChange={(e) => onBetAmountChange(Math.max(1, +e.target.value))}
        step="1"
      />
      <input
        type="range"
        min="1"
        max={balance}
        value={betAmount}
        onChange={(e) => onBetAmountChange(Math.max(1, +e.target.value))}
        className="bet-slider"
      />
      <button onClick={onPlaceBet} disabled={disabled}>
        衝了 (已投入 ${sentBetAmount})
      </button>
    </div>
  );
}
