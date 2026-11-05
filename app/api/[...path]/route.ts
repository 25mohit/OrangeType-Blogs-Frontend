import { backendUrl } from "@/lib/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const skippedRequestHeaders = new Set(["connection", "content-length", "host"]);
const skippedResponseHeaders = new Set(["connection", "content-encoding", "content-length", "transfer-encoding"]);

function timeoutMs() {
  const parsed = Number.parseInt(process.env.BACKEND_PROXY_TIMEOUT_MS || "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 15_000;
}

function errorKind(error: unknown) {
  if (error instanceof DOMException && error.name === "TimeoutError") return "timeout";
  if (error instanceof DOMException && error.name === "AbortError") return "aborted";
  return "network";
}

async function proxy(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const incomingUrl = new URL(request.url);
  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();
  const target = new URL(backendUrl(`/api/${path.map(encodeURIComponent).join("/")}`));
  target.search = incomingUrl.search;

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (!skippedRequestHeaders.has(key.toLowerCase())) headers.set(key, value);
  });
  const secret = process.env.BACKEND_PROXY_SECRET?.trim();
  if (secret) headers.set("x-backend-proxy-secret", secret);
  headers.set("accept-encoding", "identity");
  headers.set("x-request-id", requestId);
  headers.set("x-forwarded-host", incomingUrl.host);
  headers.set("x-forwarded-proto", incomingUrl.protocol.slice(0, -1));

  let upstream: Response;
  const startedAt = performance.now();
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(timeoutMs())]),
    });
  } catch (error) {
    const kind = errorKind(error);
    console.warn(JSON.stringify({
      timestamp: new Date().toISOString(), event: "backend_proxy_failed", requestId,
      route: `/api/${path.join("/")}`, method: request.method,
      durationMs: Math.round(performance.now() - startedAt), errorKind: kind,
    }));
    return Response.json(
      { error: kind === "timeout" ? "Backend request timed out." : "Backend service unavailable." },
      { status: kind === "timeout" ? 504 : 502, headers: { "cache-control": "no-store", "x-request-id": requestId } },
    );
  }

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (!skippedResponseHeaders.has(key.toLowerCase()) && key.toLowerCase() !== "set-cookie") responseHeaders.append(key, value);
  });
  const getSetCookie = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
  const cookies = getSetCookie?.call(upstream.headers) || (upstream.headers.get("set-cookie") ? [upstream.headers.get("set-cookie")!] : []);
  cookies.forEach((cookie) => responseHeaders.append("set-cookie", cookie));
  responseHeaders.set("cache-control", "no-store");
  responseHeaders.set("x-request-id", requestId);
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: responseHeaders });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
