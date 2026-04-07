import type { Metadata } from "next";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";

/** Resolve a post cover or site path to an absolute URL for Open Graph / Twitter. */
export function absoluteAssetUrl(siteUrl: string, pathOrAbsolute: string): string {
  const raw = pathOrAbsolute.trim();
  if (!raw) return `${siteUrl}/og-image.png`;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  const path = raw.startsWith("/") ? raw : `/${raw}`;
  return `${siteUrl}${path}`;
}

export type BuildPageSeoInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  /** Shorter line for og:description / Twitter when omitted uses `description`. */
  socialDescription?: string;
  ogImagePath?: string;
  ogImageAlt?: string;
  robots?: Metadata["robots"];
  /** Use homepage-style title (no `%s | OrangeType Blogs` template). */
  absoluteDocumentTitle?: true;
  /** Override Open Graph and Twitter title (default: title + brand suffix, or `title` if absolute). */
  openGraphTitle?: string;
};

export function buildPageMetadata(input: BuildPageSeoInput): Metadata {
  if (!isProductionSeo()) {
    return {
      title: input.absoluteDocumentTitle ? { absolute: input.title } : input.title,
      description: input.description,
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const path = input.path.startsWith("/") ? input.path : `/${input.path}`;
  const pageUrl = `${siteUrl}${path}`;
  const ogImageUrl = absoluteAssetUrl(siteUrl, input.ogImagePath ?? "/og-image.png");
  const socialDesc = input.socialDescription ?? input.description;
  const ogTwitterTitle =
    input.openGraphTitle ??
    (input.absoluteDocumentTitle ? input.title : `${input.title} | OrangeType Blogs`);

  return {
    title: input.absoluteDocumentTitle ? { absolute: input.title } : input.title,
    description: input.description,
    ...(input.keywords?.length ? { keywords: input.keywords } : {}),
    alternates: { canonical: pageUrl },
    openGraph: {
      title: ogTwitterTitle,
      description: socialDesc,
      url: pageUrl,
      siteName: "OrangeType Blogs",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: input.ogImageAlt ?? "OrangeType Blogs",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTwitterTitle,
      description: socialDesc,
      images: [ogImageUrl],
    },
    robots: input.robots ?? { index: true, follow: true },
  };
}

export function buildPublicWriterMetadata(input: {
  publicId: string;
  name: string;
  description: string;
  keywords?: string[];
}): Metadata {
  return buildPageMetadata({
    title: `${input.name} — writer profile and published articles`,
    description: input.description,
    path: `/u/${input.publicId}`,
    keywords:
      input.keywords ??
      [
        input.name,
        "OrangeType Blogs",
        "writer profile",
        "typing blog",
        "published articles",
        "software writing",
      ],
    ogImageAlt: `${input.name} — OrangeType Blogs writer`,
  });
}
