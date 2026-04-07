/**
 * Full SEO (indexing, canonicals, Open Graph, sitemap, structured data, sr-only copy)
 * runs only when this deployment is treated as the public production site.
 *
 * Default rules:
 * - `VERCEL_ENV` must be `"production"` (Vercel Production deploy, not Preview).
 * - If `NEXT_PUBLIC_SITE_URL` is set, its hostname must be `blogs.orangetype.in`
 *   (so a separate “develop” Vercel project with its own Production deploy and a
 *   `*.vercel.app` URL does not emit production SEO).
 * - If `NEXT_PUBLIC_SITE_URL` is unset, SEO is allowed on Vercel Production (fallback).
 *
 * Overrides (e.g. local testing):
 * - `NEXT_PUBLIC_ENABLE_PRODUCTION_SEO=true` → force SEO on.
 * - `NEXT_PUBLIC_DISABLE_SEO=true` → force SEO off.
 *
 * Client components rely on `NEXT_PUBLIC_VERCEL_ENV` (set from `VERCEL_ENV` in `next.config.ts`).
 */

function getVercelEnv(): string {
  return process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV ?? "";
}

function isCanonicalProductionHost(): boolean {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return true;
  }
  try {
    const host = new URL(raw).hostname;
    return host === "blogs.orangetype.in";
  } catch {
    return false;
  }
}

export function isProductionSeo(): boolean {
  if (process.env.NEXT_PUBLIC_DISABLE_SEO === "true") {
    return false;
  }
  if (process.env.NEXT_PUBLIC_ENABLE_PRODUCTION_SEO === "true") {
    return true;
  }
  if (getVercelEnv() !== "production") {
    return false;
  }
  return isCanonicalProductionHost();
}
