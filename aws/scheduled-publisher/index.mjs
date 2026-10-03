export async function handler() {
  const baseUrl = process.env.APP_BASE_URL?.replace(/\/$/, "");
  const secret = process.env.CRON_SECRET;
  if (!baseUrl || !secret) throw new Error("APP_BASE_URL and CRON_SECRET are required");

  const response = await fetch(`${baseUrl}/api/cron/publish-scheduled`, {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}` },
    signal: AbortSignal.timeout(25_000)
  });
  const result = await response.text();
  if (!response.ok) throw new Error(`Scheduled publisher returned ${response.status}: ${result}`);
  console.log(result);
  return { statusCode: response.status, body: result };
}
