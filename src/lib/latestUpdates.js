import { API_BASE_URL } from "./apiConfig";

export async function fetchLatestUpdate() {
  try {
    const response = await fetch(`${API_BASE_URL}/latest-updates`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data || [];
  } catch (error) {
    console.error("Latest updates fetch failed:", error);
    return [];
  }
}
