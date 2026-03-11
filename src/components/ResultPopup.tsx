/**
 * Result popup component showing profit/loss after a round
 */

interface ResultPopupProps {
  show: boolean;
  profit: number;
}

export function ResultPopup({ show, profit }: ResultPopupProps) {
  if (!show) return null;

  return (
    <div className="result-container">
      <div className={`result-popup ${profit > 0.0 ? "profit" : "loss"}`}>
        您的最終收益：${profit.toFixed(2)}
      </div>
    </div>
  );
}
