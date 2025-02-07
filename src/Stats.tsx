import { useEffect, useState } from "react";
import "./Stats.css";

interface StatsData {
  house_edge: string;
  max_multiplier: string;
  mean_multiplier: string;
  rounds: string;
  sum_bets: string;
  sum_payouts: string;
}

function Stats() {
  const [stats, setStats] = useState<StatsData | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const apiPrefix = window.location.protocol;
        const apiPort = process.env.REACT_APP_BACKEND_API_PORT ?? "8080";
        const url = process.env.REACT_APP_BACKEND_API_URL
          ? `${process.env.REACT_APP_BACKEND_API_URL}:${apiPort}/stats`
          : `${apiPrefix}://${
              window.location.host.split(":")[0]
            }:${apiPort}/stats`;

        console.log(`fetch data from ${url}`);
        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");
        myHeaders.append("Access-Control-Allow-Origin", "*");
        myHeaders.append("Access-Control-Allow-Methods", "GET, OPTIONS");
        myHeaders.append("Access-Control-Allow-Headers", "*");
        const response = await fetch(url, {
          headers: myHeaders,
        });
        console.log(`got data: ${await response.text()}`);
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000); // 每5秒更新一次
    return () => clearInterval(interval);
  }, []);

  if (!stats) {
    return <div>Loading...</div>;
  }

  return (
    <div className="stats-container">
      <h1>遊戲統計數據</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>莊家收益率</h3>
          <p>{(parseFloat(stats.house_edge) * 100).toFixed(2)}%</p>
        </div>
        <div className="stat-card">
          <h3>最高獲利倍率</h3>
          <p>{parseFloat(stats.max_multiplier).toFixed(2)}x</p>
        </div>
        <div className="stat-card">
          <h3>平均獲利倍率</h3>
          <p>{parseFloat(stats.mean_multiplier).toFixed(2)}x</p>
        </div>
        <div className="stat-card">
          <h3>總回合數</h3>
          <p>{stats.rounds}</p>
        </div>
        <div className="stat-card">
          <h3>玩家總投注額</h3>
          <p>${parseFloat(stats.sum_bets).toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <h3>玩家總派彩額</h3>
          <p>${parseFloat(stats.sum_payouts).toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}

export default Stats;
