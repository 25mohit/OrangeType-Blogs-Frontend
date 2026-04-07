/**
 * Site origin without trailing slash, for canonical URLs and Open Graph.
 * Set NEXT_PUBLIC_SITE_URL in env (e.g. https://blogs.orangetype.in).
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) return raw.replace(/\/$/, "");
  return "https://blogs.orangetype.in";
}
