import { useEffect, useState, useRef } from "react";
import GameNotifications from "./GameNotifications";
import "./App.css";

interface GameMessage {
  event: string;
  data: {
    phase?: "betting" | "cashout" | "confiscate";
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

interface PhaseInfo {
  name: "betting" | "cashout" | "confiscate";
  countdown: number;
}

interface OnlinePlayerInfo {
  // should sync with GameNotification.tsx
  Nickname: string;
  BetAmount: number;
  LockedMulti: number;
}

function App() {
  const [nickname, setNickname] = useState("");
  const [balance, setBalance] = useState(0.0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [betAmount, setBetAmount] = useState(10.0);
  const [sentBetAmount, setSentBetAmount] = useState(0.0);
  const [phase, setPhase] = useState<PhaseInfo>({
    name: "betting",
    countdown: 0,
  });
  const [lockedMulti, setLockedMulti] = useState(0.0);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [resultProfit, setResultProfit] = useState(0);
  const [balanceChangeType, setBalanceChangeType] = useState<
    "none" | "increase" | "decrease"
  >("none");
  const [balanceIncoming, setBalanceIncoming] = useState(0.0);

  const notificationsRef = useRef<any>(null);
  const prevPlayerListRef = useRef<Record<string, OnlinePlayerInfo>>({});

  // WebSocket connection
  useEffect(() => {
    // WARNING: add overflow: hidden; to body
    document.body.style.overflow = "hidden";

    const wsPrefix = window.location.protocol === "https" ? "wss" : "ws";
    const wsPort = process.env.REACT_APP_BACKEND_WS_PORT ?? "8080";
    const wsUrl = process.env.REACT_APP_BACKEND_WS_URL
      ? `${process.env.REACT_APP_BACKEND_WS_URL}:${wsPort}/game`
      : `${wsPrefix}://${window.location.host.split(":")[0]}:${wsPort}/game`;
    const websocket = new WebSocket(wsUrl);

    websocket.onopen = () => {
      // login
      websocket.send(
        JSON.stringify({
          action: "login",
          id: localStorage.getItem("USER_ID") || "",
        })
      );
    };

    websocket.onmessage = (event: MessageEvent) => {
      const msg: GameMessage = JSON.parse(event.data);
      switch (msg.event) {
        case "login_confirmed":
          const serverUserId = msg.data.id!;
          const serverNickname = msg.data.name!;
          localStorage.setItem("USER_ID", serverUserId);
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
          setBalanceIncoming(msg.data.value!);
          break;

        case "result":
          setResultProfit(msg.data.profit!);
          setShowResult(true);
          setTimeout(() => setShowResult(false), 10000);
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

          notificationsRef.current.handleRug(prevPlayerListRef.current);
          break;

        case "provably_fair":
          // TODO: setProvablyFair(msg.data);
          break;
      }
    };

    setWs(websocket);
    return () => websocket.close();
  }, []);

  useEffect(() => {
    const newBalance = balanceIncoming;
    if (newBalance === balance) {
      return;
    } else if (newBalance < balance) {
      setBalanceChangeType("decrease");
    } else if (newBalance > balance) {
      setBalanceChangeType("increase");
    }
    setTimeout(() => setBalanceChangeType("none"), 500);
    setBalance(newBalance);
    setBetAmount(Math.floor(newBalance / 2));
  }, [
    balanceIncoming,
    balance,
    setBalanceChangeType,
    setBalance,
    setBetAmount,
  ]);

  // bet
  const placeBet = () => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          action: "bet",
          amount: betAmount,
        })
      );
    }
  };

  // cashout
  const cashOut = () => {
    ws?.send(JSON.stringify({ action: "cashout" }));
  };

  // business logic wording translator
  const Translator = {
    phaseName: (phase: PhaseInfo) => {
      switch (phase.name) {
        case "betting":
          return "Launchpad 🚀";
        case "cashout":
          return "新幣上架 📈";
        case "confiscate":
          return "崩盤下市 💀";
        default:
          return "未知";
      }
    },
  };

  return (
    <>
      <div className="container">
        <GameNotifications ref={notificationsRef} />
        <div className="result-container">
          {showResult && (
            <div
              className={`result-popup ${
                resultProfit > 0.0 ? "profit" : "loss"
              }`}
            >
              您的最終收益：${resultProfit.toFixed(2)}
            </div>
          )}
        </div>

        <h1>炒幣仔模擬器</h1>

        <div>早安，「{nickname || "{未登入}"}」！祝您今天退休！</div>
        <div className="status-board">
          <div>
            項目階段：{Translator.phaseName(phase)}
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
              width: "23%", // 可以調整大小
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
                <span
                  style={{
                    fontSize: `${Math.min(multiplier, 8.0).toFixed(2)}rem`,
                    fontWeight: `${Math.max(
                      Math.min(multiplier, 8.0) * 150 + 300,
                      300
                    )}`,
                    textAlign: "left",
                  }}
                >
                  {multiplier.toFixed(2)}x
                </span>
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

        {phase.name === "betting" && (
          <div className="betting-panel">
            <input
              type="number"
              min="1"
              max={betAmount}
              value={betAmount}
              onChange={(e) => setBetAmount(Math.max(1, +e.target.value))}
              step="1"
            />
            <input
              type="range"
              min="1"
              max={balance}
              value={betAmount}
              onChange={(e) => setBetAmount(Math.max(1, +e.target.value))}
              className="bet-slider"
            />
            <button
              onClick={placeBet}
              disabled={balance < betAmount || phase.name !== "betting"}
            >
              衝了 (已投入 ${sentBetAmount})
            </button>
          </div>
        )}

        {phase.name === "cashout" && (
          <div className="cashout-panel">
            <button
              onClick={cashOut}
              disabled={phase.name !== "cashout" || lockedMulti > 0.0}
            >
              {lockedMulti <= 0.0 ? (
                `鎖定倍率 (${multiplier.toFixed(2)}x)`
              ) : (
                <h3
                  style={{
                    color: "black",
                    animation: "pulse 1s infinite",
                    fontStyle: "italic",
                  }}
                >{`🔒 已鎖定獲利倍率：${lockedMulti.toFixed(2)}x`}</h3>
              )}
            </button>
          </div>
        )}

        {phase.name === "confiscate" && (
          <div className="confiscate-message">
            <h2>
              幣價已崩盤！
              <wbr />
              <span style={{ whiteSpace: "nowrap" }}>項目方捲款潛逃！</span>
            </h2>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
