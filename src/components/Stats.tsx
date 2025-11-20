/**
 * Statistics dashboard component showing game statistics
 */

import { useEffect, useState } from "react";
import { StatsData } from "../types/game";
import { fetchStats } from "../services/api";
import { GAME_CONSTANTS } from "../constants/game";
import "./Stats.css";

function Stats() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await fetchStats();
        setStats(data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch stats:", err);
        setError("Failed to load statistics");
      }
    };

    loadStats();
    const interval = setInterval(loadStats, GAME_CONSTANTS.STATS_REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return (
      <div className="stats-container">
        <h1>遊戲統計數據</h1>
        <div style={{ color: "red", textAlign: "center" }}>{error}</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="stats-container">
        <h1>遊戲統計數據</h1>
        <div>Loading...</div>
      </div>
    );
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
