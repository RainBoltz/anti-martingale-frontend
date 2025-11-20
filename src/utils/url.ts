/**
 * URL construction utilities
 */

import { GAME_CONSTANTS } from "../constants/game";

/**
 * Build WebSocket URL for game connection
 */
export function buildWebSocketUrl(): string {
  const wsPrefix = window.location.protocol === "https" ? "wss" : "ws";
  const wsPort = process.env.REACT_APP_BACKEND_WS_PORT ?? GAME_CONSTANTS.DEFAULT_WS_PORT;

  if (process.env.REACT_APP_BACKEND_WS_URL) {
    return `${process.env.REACT_APP_BACKEND_WS_URL}:${wsPort}/game`;
  }

  return `${wsPrefix}://${window.location.host.split(":")[0]}:${wsPort}/game`;
}

/**
 * Build API URL for REST endpoints
 */
export function buildApiUrl(endpoint: string): string {
  const apiPrefix = window.location.protocol;
  const apiPort = process.env.REACT_APP_BACKEND_API_PORT ?? GAME_CONSTANTS.DEFAULT_API_PORT;

  if (process.env.REACT_APP_BACKEND_API_URL) {
    return `${process.env.REACT_APP_BACKEND_API_URL}:${apiPort}${endpoint}`;
  }

  return `${apiPrefix}//${window.location.host.split(":")[0]}:${apiPort}${endpoint}`;
}
