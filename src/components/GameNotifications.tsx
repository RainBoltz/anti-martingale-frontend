/**
 * Game notifications component for displaying real-time player actions
 */

import { useState, forwardRef, useImperativeHandle } from "react";
import {
  BellRing,
  LogIn,
  LogOut,
  CircleDollarSign,
  Lock,
  Trophy,
  Bomb,
} from "lucide-react";
import { Notification, OnlinePlayerInfo } from "../types/game";
import { GAME_CONSTANTS } from "../constants/game";
import styles from "./GameNotifications.module.css";

export interface GameNotificationsRef {
  handleOnlinePlayerList: (
    oldList: Record<string, OnlinePlayerInfo>,
    newList: Record<string, OnlinePlayerInfo>
  ) => void;
  handleWinner: (nickname: string, payout: number) => void;
  handleRug: (playerList: Record<string, OnlinePlayerInfo>) => void;
}

const GameNotifications = forwardRef<GameNotificationsRef>((_, ref) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (type: Notification["type"], message: string) => {
    const newNotification = {
      id: Math.random().toString(36).substring(7),
      type,
      message,
    };

    setNotifications((prev) => {
      const updatedNotifications = [...prev, newNotification];
      return updatedNotifications.slice(-GAME_CONSTANTS.MAX_NOTIFICATIONS);
    });

    setTimeout(() => {
      setNotifications((prev) =>
        prev.filter((notification) => notification.id !== newNotification.id)
      );
    }, GAME_CONSTANTS.NOTIFICATION_DURATION);
  };

  useImperativeHandle(ref, () => ({
    handleOnlinePlayerList: (
      oldList: Record<string, OnlinePlayerInfo>,
      newList: Record<string, OnlinePlayerInfo>
    ) => {
      const oldPlayers = Object.keys(oldList || {});
      const newPlayers = Object.keys(newList || {});

      const joinedPlayers = newPlayers.filter((p) => !oldPlayers.includes(p));
      const leftPlayers = oldPlayers.filter((p) => !newPlayers.includes(p));

      joinedPlayers.forEach((player) => {
        addNotification("join", `${player} 加入遊戲！`);
      });

      leftPlayers.forEach((player) => {
        addNotification("leave", `${player} 離開遊戲！`);
      });

      newPlayers.forEach((player) => {
        const oldBet = oldList[player]?.BetAmount || 0;
        const newBet = newList[player]?.BetAmount || 0;
        if (newBet > oldBet) {
          addNotification(
            "bet",
            `${player} 下注 $${(newBet - oldBet).toFixed(2)}！`
          );
        }
      });

      newPlayers.forEach((player) => {
        const oldMulti = oldList[player]?.LockedMulti || 0;
        const newMulti = newList[player]?.LockedMulti || 0;
        if (newMulti > oldMulti) {
          addNotification("lock", `${player} 鎖定 ${newMulti.toFixed(2)}x！`);
        }
      });
    },
    handleWinner: (nickname: string, payout: number) => {
      if (nickname && payout > 0) {
        addNotification(
          "winner",
          `恭喜 ${nickname} 獲得最高收益 $${payout.toFixed(2)}！ 🎉`
        );
      }
    },
    handleRug: (playerList: Record<string, OnlinePlayerInfo>) => {
      let crash = 0.0;
      for (const player in playerList) {
        const { BetAmount, LockedMulti } = playerList[player];
        if (BetAmount > 0.0 && LockedMulti <= 0.0) {
          crash += BetAmount;
        }
      }
      if (crash > 0.0) {
        addNotification("rug-bad", `這輪被捲走了 $${crash.toFixed(2)} 🥷`);
      } else {
        addNotification("rug-good", `這輪沒有人被捲走錢! 🎉`);
      }
    },
  }));

  const getNotificationIcon = (type: Notification["type"]) => {
    const iconProps = { className: styles.icon };
    switch (type) {
      case "join":
        return <LogIn {...iconProps} />;
      case "leave":
        return <LogOut {...iconProps} />;
      case "bet":
        return <CircleDollarSign {...iconProps} />;
      case "lock":
        return <Lock {...iconProps} />;
      case "winner":
        return <Trophy {...iconProps} />;
      case "rug-bad":
      case "rug-good":
        return <Bomb {...iconProps} />;
      default:
        return <BellRing {...iconProps} />;
    }
  };

  const getNotificationClass = (type: Notification["type"]) => {
    switch (type) {
      case "join":
        return styles.join;
      case "leave":
        return styles.leave;
      case "bet":
        return styles.bet;
      case "lock":
        return styles.lock;
      case "winner":
        return styles.winner;
      case "rug-bad":
        return styles.rugbad;
      case "rug-good":
        return styles.ruggood;
      default:
        return styles.default;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.notificationsWrapper}>
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`${styles.notification} ${getNotificationClass(
              notification.type
            )}`}
          >
            <div className={styles.content}>
              {getNotificationIcon(notification.type)}
              <p className={styles.message}>{notification.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

GameNotifications.displayName = "GameNotifications";

export default GameNotifications;
