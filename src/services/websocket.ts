/**
 * WebSocket service for game communication
 */

import { GameMessage } from "../types/game";
import { buildWebSocketUrl } from "../utils/url";
import { GAME_CONSTANTS } from "../constants/game";

export type MessageHandler = (message: GameMessage) => void;

/**
 * Create and manage a WebSocket connection for the game
 */
export function createGameWebSocket(
  onMessage: MessageHandler,
  onOpen?: () => void
): WebSocket {
  const wsUrl = buildWebSocketUrl();
  const websocket = new WebSocket(wsUrl);

  websocket.onopen = () => {
    // Auto-login with stored user ID
    const userId = localStorage.getItem(GAME_CONSTANTS.USER_ID_KEY) || "";
    websocket.send(
      JSON.stringify({
        action: "login",
        id: userId,
      })
    );

    if (onOpen) {
      onOpen();
    }
  };

  websocket.onmessage = (event: MessageEvent) => {
    const message: GameMessage = JSON.parse(event.data);
    onMessage(message);
  };

  return websocket;
}

/**
 * Send a bet action through the WebSocket
 */
export function sendBet(ws: WebSocket | null, amount: number): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(
      JSON.stringify({
        action: "bet",
        amount,
      })
    );
  }
}

/**
 * Send a cashout action through the WebSocket
 */
export function sendCashout(ws: WebSocket | null): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ action: "cashout" }));
  }
}
