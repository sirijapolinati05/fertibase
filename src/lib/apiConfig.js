const envApiBase = (import.meta.env.VITE_API_BASE_URL || "")
  .trim()
  .replace(/\/+$/, "");

if (!envApiBase && import.meta.env.PROD) {
  console.error("VITE_API_BASE_URL is not configured for production build.");
}

export const API_BASE_URL =
  envApiBase || (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");

export const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");
