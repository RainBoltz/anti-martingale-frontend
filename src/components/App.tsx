/**
 * Main App component for the Anti-Martingale Crypto Crash Game
 */

import { useRef } from "react";
import GameNotifications, {
  GameNotificationsRef,
} from "./GameNotifications";
import { StatusBoard } from "./StatusBoard";
import { BettingPanel } from "./BettingPanel";
import { CashoutPanel } from "./CashoutPanel";
import { ConfiscateMessage } from "./ConfiscateMessage";
import { ResultPopup } from "./ResultPopup";
import { useBalanceTracking } from "../hooks/useBalanceTracking";
import { useGameWebSocket } from "../hooks/useGameWebSocket";
import "./App.css";

function App() {
  const notificationsRef = useRef<GameNotificationsRef>(null);

  const {
    balance,
    balanceChangeType,
    betAmount,
    setBetAmount,
    updateBalance,
  } = useBalanceTracking();

  const {
    nickname,
    multiplier,
    phase,
    lockedMulti,
    sentBetAmount,
    showResult,
    resultProfit,
    placeBet,
    cashOut,
  } = useGameWebSocket({
    notificationsRef,
    onBalanceUpdate: updateBalance,
  });

  const handlePlaceBet = () => {
    placeBet(betAmount);
  };

  return (
    <div className="container">
      <GameNotifications ref={notificationsRef} />
      <ResultPopup show={showResult} profit={resultProfit} />

      <h1>炒幣仔模擬器</h1>

      <div>早安，「{nickname || "{未登入}"}」！祝您今天退休！</div>

      <StatusBoard
        phase={phase}
        multiplier={multiplier}
        balance={balance}
        balanceChangeType={balanceChangeType}
      />

      {phase.name === "betting" && (
        <BettingPanel
          betAmount={betAmount}
          balance={balance}
          sentBetAmount={sentBetAmount}
          onBetAmountChange={setBetAmount}
          onPlaceBet={handlePlaceBet}
          disabled={balance < betAmount || phase.name !== "betting"}
        />
      )}

      {phase.name === "cashout" && (
        <CashoutPanel
          multiplier={multiplier}
          lockedMulti={lockedMulti}
          onCashOut={cashOut}
          disabled={phase.name !== "cashout" || lockedMulti > 0.0}
        />
      )}

      {phase.name === "confiscate" && <ConfiscateMessage />}
    </div>
  );
}

export default App;
