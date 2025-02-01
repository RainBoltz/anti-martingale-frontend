import { useEffect, useState } from "react";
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
  };
}

interface PhaseInfo {
  name: "betting" | "cashout" | "confiscate";
  countdown: number;
}

function App() {
  const [balance, setBalance] = useState(0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [betAmount, setBetAmount] = useState(10);
  const [phase, setPhase] = useState<PhaseInfo>({
    name: "betting",
    countdown: 0,
  });
  const [lockedMulti, setLockedMulti] = useState(0.0);
  const [ws, setWs] = useState<WebSocket | null>(null);

  // WebSocket connection
  useEffect(() => {
    const wsPrefix = window.location.protocol === "https" ? "wss" : "ws";
    const wsUrl =
      process.env.BACKEND_WS_URL ??
      `${wsPrefix}://${window.location.host.split(":")[0]}:8080/game`;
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

    websocket.onmessage = (event) => {
      const msg: GameMessage = JSON.parse(event.data);
      switch (msg.event) {
        case "login_confirmed":
          const serverUserId = msg.data.id!;
          localStorage.setItem("USER_ID", serverUserId);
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

        case "multiplier":
          setMultiplier(msg.data.value!);
          break;

        case "balance":
          setBalance(msg.data.value!);
          break;

        case "result":
          alert(`本回合收益：${msg.data.profit!.toFixed(2)}`);
          break;

        case "lock_multi":
          setLockedMulti(msg.data.multi!);
          break;
      }
    };

    setWs(websocket);
    return () => websocket.close();
  }, []);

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
    <div className="container">
      <h1>我要成為炒幣王</h1>

      <div className="status-board">
        <div>
          項目階段：{Translator.phaseName(phase)} (
          {(phase.countdown / 1000).toFixed(1)}s)
        </div>
        <div>
          {phase.name === "confiscate" ? "最終" : "預期"}獲利倍率：
          {phase.name === "betting" ? "????" : multiplier.toFixed(2)}x
        </div>
        {phase.name === "cashout" && (
          <div>鎖定獲利倍率：{lockedMulti.toFixed(2)}x</div>
        )}
        <div>錢包餘額：${balance.toFixed(2)}</div>
      </div>

      {phase.name === "betting" && (
        <div className="betting-panel">
          <input
            type="number"
            value={betAmount}
            min="1"
            step="1"
            onChange={(e) => setBetAmount(Math.max(1, +e.target.value))}
          />
          <button
            onClick={placeBet}
            disabled={balance < betAmount || phase.name !== "betting"}
          >
            投入 ${betAmount}
          </button>
        </div>
      )}

      {phase.name === "cashout" && (
        <div className="cashout-panel">
          <button onClick={cashOut} disabled={phase.name !== "cashout"}>
            見好即收 ({multiplier.toFixed(2)}x)
          </button>
        </div>
      )}

      {phase.name === "confiscate" && (
        <div className="confiscate-message">
          <h2>幣價已崩盤！項目方捲款潛逃！</h2>
        </div>
      )}
    </div>
  );
}

export default App;
