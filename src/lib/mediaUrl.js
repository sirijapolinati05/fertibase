import { SERVER_BASE_URL } from "./apiConfig";

/**
 * Resolve an image or file URL returned by the backend
 * (Azure Blob URL, data URI, or relative backend path).
 */
export function resolveMediaUrl(url, fallback = null) {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  if (trimmed === "/placeholder.png") {
    return trimmed;
  }

  return `${SERVER_BASE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}
