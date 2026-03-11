/**
 * Status board component displaying game phase, multiplier, and balance
 */

import { PhaseInfo, BalanceChangeType } from "../types/game";
import { PHASE_TRANSLATIONS, GAME_CONSTANTS } from "../constants/game";

interface StatusBoardProps {
  phase: PhaseInfo;
  multiplier: number;
  balance: number;
  balanceChangeType: BalanceChangeType;
}

export function StatusBoard({
  phase,
  multiplier,
  balance,
  balanceChangeType,
}: StatusBoardProps) {
  const phaseName = PHASE_TRANSLATIONS[phase.name] || "未知";

  const getMultiplierStyle = () => {
    const fontSize = Math.min(multiplier, GAME_CONSTANTS.MAX_MULTIPLIER_FONT_SIZE);
    const fontWeight = Math.max(
      Math.min(multiplier, GAME_CONSTANTS.MAX_MULTIPLIER_FONT_SIZE) *
        GAME_CONSTANTS.MULTIPLIER_FONT_WEIGHT_SCALE +
        GAME_CONSTANTS.MIN_MULTIPLIER_FONT_WEIGHT,
      GAME_CONSTANTS.MIN_MULTIPLIER_FONT_WEIGHT
    );

    return {
      fontSize: `${fontSize.toFixed(2)}rem`,
      fontWeight: `${fontWeight}`,
      textAlign: "left" as const,
    };
  };

  return (
    <div className="status-board">
      <div>
        項目階段：{phaseName}
        {phase.name === "betting"
          ? ` (倒數 ${(phase.countdown / 1000).toFixed(1)} 秒)`
          : phase.name === "confiscate"
          ? ` (熔斷 ${(phase.countdown / 1000).toFixed(0)} 秒)`
          : ""}
      </div>

      <img
        src="https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExc3B5aWV2d2NhOHNlMjlyanZyMGxpdXo3emZoZzJpMDIzZzI0ZG5iaSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ooU2Za2YabPy6xQA2B/giphy.gif"
        alt="Pump pump pump!"
        style={{
          position: "fixed",
          right: 0,
          width: "23%",
          height: "auto",
          visibility: phase.name === "cashout" ? "visible" : "hidden",
        }}
      />

      <div>
        <span>
          {phase.name === "confiscate" ? "最終" : "預期"}獲利倍率：
          {phase.name === "betting" ? (
            "????x"
          ) : (
            <span style={getMultiplierStyle()}>{multiplier.toFixed(2)}x</span>
          )}
        </span>
      </div>

      <div
        className={
          balanceChangeType === "decrease"
            ? "balance-decrease"
            : balanceChangeType === "increase"
            ? "balance-increase"
            : ""
        }
      >
        錢包餘額：${balance.toFixed(2)}
      </div>
    </div>
  );
}
