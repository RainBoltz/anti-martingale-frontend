/**
 * Shared type definitions for the Anti-Martingale Game
 */

export type GamePhase = "betting" | "cashout" | "confiscate";

export interface GameMessage {
  event: string;
  data: {
    phase?: GamePhase;
    countdown?: number;
    multiplier?: number;
    value?: number;
    profit?: number;
    multi?: number;
    id?: string;
    name?: string;
    nickname?: string;
    payout?: number;
    list?: Record<string, OnlinePlayerInfo>;
  };
}

export interface PhaseInfo {
  name: GamePhase;
  countdown: number;
}

export interface OnlinePlayerInfo {
  Nickname: string;
  BetAmount: number;
  LockedMulti: number;
}

export interface StatsData {
  house_edge: string;
  max_multiplier: string;
  mean_multiplier: string;
  rounds: string;
  sum_bets: string;
  sum_payouts: string;
}

export type BalanceChangeType = "none" | "increase" | "decrease";

export type NotificationType =
  | "join"
  | "leave"
  | "bet"
  | "lock"
  | "winner"
  | "rug-bad"
  | "rug-good";

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
}
