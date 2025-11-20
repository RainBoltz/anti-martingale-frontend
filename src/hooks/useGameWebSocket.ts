/**
 * Custom hook for game WebSocket connection and message handling
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { GameMessage, PhaseInfo, OnlinePlayerInfo } from "../types/game";
import { createGameWebSocket, sendBet, sendCashout } from "../services/websocket";
import { GAME_CONSTANTS } from "../constants/game";

export interface GameNotificationsRef {
  handleOnlinePlayerList: (
    oldList: Record<string, OnlinePlayerInfo>,
    newList: Record<string, OnlinePlayerInfo>
  ) => void;
  handleWinner: (nickname: string, payout: number) => void;
  handleRug: (playerList: Record<string, OnlinePlayerInfo>) => void;
}

interface UseGameWebSocketProps {
  notificationsRef: React.RefObject<GameNotificationsRef>;
  onBalanceUpdate: (balance: number) => void;
}

interface UseGameWebSocketReturn {
  ws: WebSocket | null;
  nickname: string;
  multiplier: number;
  phase: PhaseInfo;
  lockedMulti: number;
  sentBetAmount: number;
  showResult: boolean;
  resultProfit: number;
  placeBet: (amount: number) => void;
  cashOut: () => void;
}

export function useGameWebSocket({
  notificationsRef,
  onBalanceUpdate,
}: UseGameWebSocketProps): UseGameWebSocketReturn {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [nickname, setNickname] = useState("");
  const [multiplier, setMultiplier] = useState(1.0);
  const [sentBetAmount, setSentBetAmount] = useState(0.0);
  const [phase, setPhase] = useState<PhaseInfo>({
    name: "betting",
    countdown: 0,
  });
  const [lockedMulti, setLockedMulti] = useState(0.0);
  const [showResult, setShowResult] = useState(false);
  const [resultProfit, setResultProfit] = useState(0);

  const prevPlayerListRef = useRef<Record<string, OnlinePlayerInfo>>({});

  const handleMessage = useCallback(
    (msg: GameMessage) => {
      switch (msg.event) {
        case "login_confirmed":
          const serverUserId = msg.data.id!;
          const serverNickname = msg.data.name!;
          localStorage.setItem(GAME_CONSTANTS.USER_ID_KEY, serverUserId);
          setNickname(serverNickname);
          break;

        case "phase":
          setPhase({
            name: msg.data.phase!,
            countdown: msg.data.countdown!, // ms
          });
          setMultiplier(msg.data.multiplier || 1.0);

          if (msg.data.multi !== undefined) {
            // maybe betting phase
            setLockedMulti(msg.data.multi);
          }
          break;

        case "multiplier": // deprecated
          setMultiplier(msg.data.value!);
          break;

        case "bet_amount":
          setSentBetAmount(msg.data.value!);
          break;

        case "balance":
          onBalanceUpdate(msg.data.value!);
          break;

        case "result":
          setResultProfit(msg.data.profit!);
          setShowResult(true);
          setTimeout(() => setShowResult(false), GAME_CONSTANTS.RESULT_DISPLAY_DURATION);
          break;

        case "lock_multi":
          setLockedMulti(msg.data.multi!);
          break;

        case "online_player_list":
          const newPlayerList = msg.data.list as Record<
            string,
            OnlinePlayerInfo
          >;
          const oldPlayerList = prevPlayerListRef.current;

          if (
            notificationsRef.current &&
            Object.keys(oldPlayerList).length > 0
          ) {
            notificationsRef.current.handleOnlinePlayerList(
              oldPlayerList,
              newPlayerList
            );
          }

          prevPlayerListRef.current = newPlayerList;
          break;

        case "winner":
          if (
            notificationsRef.current &&
            msg.data.nickname &&
            msg.data.payout
          ) {
            notificationsRef.current.handleWinner(
              msg.data.nickname,
              msg.data.payout
            );
          }

          notificationsRef.current?.handleRug(prevPlayerListRef.current);
          break;

        case "provably_fair":
          // TODO: setProvablyFair(msg.data);
          break;
      }
    },
    [notificationsRef, onBalanceUpdate]
  );

  useEffect(() => {
    // Set body overflow hidden
    document.body.style.overflow = "hidden";

    const websocket = createGameWebSocket(handleMessage);
    setWs(websocket);

    return () => {
      websocket.close();
    };
  }, [handleMessage]);

  const placeBet = useCallback(
    (amount: number) => {
      sendBet(ws, amount);
    },
    [ws]
  );

  const cashOut = useCallback(() => {
    sendCashout(ws);
  }, [ws]);

  return {
    ws,
    nickname,
    multiplier,
    phase,
    lockedMulti,
    sentBetAmount,
    showResult,
    resultProfit,
    placeBet,
    cashOut,
  };
}
