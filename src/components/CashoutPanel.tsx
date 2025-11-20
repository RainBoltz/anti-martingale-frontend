/**
 * Cashout panel component for locking in profits
 */

interface CashoutPanelProps {
  multiplier: number;
  lockedMulti: number;
  onCashOut: () => void;
  disabled: boolean;
}

export function CashoutPanel({
  multiplier,
  lockedMulti,
  onCashOut,
  disabled,
}: CashoutPanelProps) {
  return (
    <div className="cashout-panel">
      <button onClick={onCashOut} disabled={disabled}>
        {lockedMulti <= 0.0 ? (
          `鎖定倍率 (${multiplier.toFixed(2)}x)`
        ) : (
          <h3
            style={{
              color: "black",
              animation: "pulse 1s infinite",
              fontStyle: "italic",
            }}
          >{`🔒 已鎖定獲利倍率：${lockedMulti.toFixed(2)}x`}</h3>
        )}
      </button>
    </div>
  );
}
