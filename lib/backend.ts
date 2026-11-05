const DEFAULT_BACKEND_URL = "http://127.0.0.1:5000";

export function backendUrl(path = "") {
  const base = (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || DEFAULT_BACKEND_URL)
    .replace(/\/api\/?$/, "")
    .replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
