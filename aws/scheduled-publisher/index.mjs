const TRANSIENT_REQUEST_ATTEMPTS = 3;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function postJob(baseUrl, secret, job, payload, timeoutMs) {
  let lastError;
  for (let attempt = 1; attempt <= TRANSIENT_REQUEST_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/cron/${job}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-cron-secret": secret },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs)
      });
      const body = await response.text();
      if (response.ok) return body ? JSON.parse(body) : {};

      const error = Object.assign(new Error(`${job} returned ${response.status}: ${body}`), {
        retryable: response.status >= 500
      });
      if (response.status < 500 || attempt === TRANSIENT_REQUEST_ATTEMPTS) throw error;
      lastError = error;
      console.warn("Transient cron request failed; retrying", { job, attempt, status: response.status });
    } catch (error) {
      lastError = error;
      if (error?.retryable === false || attempt === TRANSIENT_REQUEST_ATTEMPTS) throw error;
      console.warn("Transient cron request failed; retrying", {
        job,
        attempt,
        error: error instanceof Error ? error.message : String(error)
      });
    }
    await wait(500 * (2 ** (attempt - 1)));
  }
  throw lastError;
}

async function runWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      try {
        results[index] = { status: "fulfilled", value: await worker(items[index]) };
      } catch (error) {
        results[index] = { status: "rejected", reason: error instanceof Error ? error.message : String(error) };
      }
    }
  }));
  return results;
}

export async function handler(event = {}) {
  const baseUrl = process.env.APP_BASE_URL?.replace(/\/$/, "");
  const secret = process.env.CRON_SECRET;
  if (!baseUrl || !secret) throw new Error("APP_BASE_URL and CRON_SECRET are required");

  if (event.job !== "generate-news") {
    const result = await postJob(baseUrl, secret, "publish-scheduled", {}, 50_000);
    console.log(JSON.stringify(result));
    return { statusCode: 200, body: JSON.stringify(result) };
  }

  const { plan } = await postJob(baseUrl, secret, "generate-news", { action: "plan" }, 50_000);
  const jobs = Array.isArray(plan?.jobs) ? plan.jobs : plan?.categories;
  if (!Array.isArray(jobs)) throw new Error("generate-news returned an invalid generation plan");

  if (plan.mode === "legacy-single-author") {
    const result = await postJob(baseUrl, secret, "generate-news", {}, 180_000);
    console.log(JSON.stringify(result));
    return { statusCode: 200, body: JSON.stringify(result) };
  }

  const categoryRuns = await runWithConcurrency(jobs, 2, (generationKey) =>
    postJob(baseUrl, secret, "generate-news", { action: "generate-category", generationKey }, 180_000)
  );
  const failures = categoryRuns
    .map((result, index) => result.status === "rejected" ? { generationKey: jobs[index], error: result.reason } : null)
    .filter(Boolean);
  if (failures.length) {
    console.error("AI category generation failures", JSON.stringify(failures));
    throw new Error(`AI generation failed for ${failures.length} categories; retry will resume incomplete categories`);
  }

  const finalization = await postJob(baseUrl, secret, "generate-news", { action: "finalize" }, 60_000);
  const result = { plan, categoryRuns: categoryRuns.map((entry) => entry.value), finalization };
  console.log(JSON.stringify(result));
  return { statusCode: 200, body: JSON.stringify(result) };
}
