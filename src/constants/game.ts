/**
 * Game configuration constants
 */

export const GAME_CONSTANTS = {
  // WebSocket
  DEFAULT_WS_PORT: "8080",
  DEFAULT_API_PORT: "8080",

  // UI Timing
  RESULT_DISPLAY_DURATION: 10000, // ms
  NOTIFICATION_DURATION: 6000, // ms
  BALANCE_ANIMATION_DURATION: 500, // ms

  // Display
  MAX_NOTIFICATIONS: 3,
  MAX_MULTIPLIER_FONT_SIZE: 8.0, // rem
  MIN_MULTIPLIER_FONT_WEIGHT: 300,
  MULTIPLIER_FONT_WEIGHT_SCALE: 150,

  // Stats
  STATS_REFRESH_INTERVAL: 5000, // ms

  // LocalStorage Keys
  USER_ID_KEY: "USER_ID",
} as const;

export const PHASE_TRANSLATIONS = {
  betting: "Launchpad 🚀",
  cashout: "新幣上架 📈",
  confiscate: "崩盤下市 💀",
} as const;
