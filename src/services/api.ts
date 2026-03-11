/**
 * API service for REST endpoints
 */

import { StatsData } from "../types/game";
import { buildApiUrl } from "../utils/url";

/**
 * Fetch game statistics from the backend
 */
export async function fetchStats(): Promise<StatsData> {
  const url = buildApiUrl("/stats");

  console.log(`fetch data from ${url}`);

  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/json");
  myHeaders.append("Access-Control-Allow-Origin", "*");
  myHeaders.append("Access-Control-Allow-Methods", "GET, OPTIONS");
  myHeaders.append("Access-Control-Allow-Headers", "*");

  const response = await fetch(url, {
    headers: myHeaders,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch stats: ${response.statusText}`);
  }

  return response.json();
}
