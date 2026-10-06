export async function handler(event = {}) {
  const baseUrl = process.env.APP_BASE_URL?.replace(/\/$/, "");
  const secret = process.env.CRON_SECRET;
  if (!baseUrl || !secret) throw new Error("APP_BASE_URL and CRON_SECRET are required");

  const job = event.job === "generate-news" ? "generate-news" : "publish-scheduled";
  const timeoutMs = job === "generate-news" ? 840_000 : 50_000;
  const response = await fetch(`${baseUrl}/api/cron/${job}`, {
    method: "POST",
    headers: { "x-cron-secret": secret },
    signal: AbortSignal.timeout(timeoutMs)
  });
  const result = await response.text();
  if (!response.ok) throw new Error(`${job} returned ${response.status}: ${result}`);
  console.log(result);
  return { statusCode: response.status, body: result };
}
