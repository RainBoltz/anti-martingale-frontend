/**
 * Custom hook for tracking balance changes and animations
 */

import { useState, useEffect } from "react";
import { BalanceChangeType } from "../types/game";
import { GAME_CONSTANTS } from "../constants/game";

interface UseBalanceTrackingReturn {
  balance: number;
  balanceChangeType: BalanceChangeType;
  betAmount: number;
  setBetAmount: (amount: number) => void;
  updateBalance: (newBalance: number) => void;
}

export function useBalanceTracking(
  initialBalance: number = 0.0
): UseBalanceTrackingReturn {
  const [balance, setBalance] = useState(initialBalance);
  const [balanceIncoming, setBalanceIncoming] = useState(initialBalance);
  const [balanceChangeType, setBalanceChangeType] =
    useState<BalanceChangeType>("none");
  const [betAmount, setBetAmount] = useState(10.0);

  useEffect(() => {
    const newBalance = balanceIncoming;
    if (newBalance === balance) {
      return;
    }

    // Set animation type
    if (newBalance < balance) {
      setBalanceChangeType("decrease");
    } else if (newBalance > balance) {
      setBalanceChangeType("increase");
    }

    // Reset animation after duration
    setTimeout(() => {
      setBalanceChangeType("none");
    }, GAME_CONSTANTS.BALANCE_ANIMATION_DURATION);

    // Update balance and reset bet amount
    setBalance(newBalance);
    setBetAmount(Math.floor(newBalance / 2));
  }, [balanceIncoming, balance]);

  const updateBalance = (newBalance: number) => {
    setBalanceIncoming(newBalance);
  };

  return {
    balance,
    balanceChangeType,
    betAmount,
    setBetAmount,
    updateBalance,
  };
}
