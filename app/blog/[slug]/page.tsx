import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogComments } from "@/components/blog-comments";
import { BlogActions } from "@/components/blog-actions";
import { getPostBySlug } from "@/lib/api";
import { getPostCoverImage } from "@/lib/post-cover";
import { absoluteAssetUrl } from "@/lib/seo-metadata";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";
import { formatPublishedDate } from "@/lib/format-date";
import type { Metadata } from "next";

function buildSeoTitle(title: string, brand = "OrangeType Blogs") {
  const maxLength = 60;

  const fullTitle = `${title} | ${brand}`;

  if (fullTitle.length <= maxLength) return title;

  // Smart trim without cutting words
  const allowed = maxLength - brand.length - 3; // for " | "
  const trimmed = title.slice(0, allowed);

  return trimmed.slice(0, trimmed.lastIndexOf(" "));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) return {};

  if (!isProductionSeo()) {
    return {
      title: buildSeoTitle(post.title),
      description: post.excerpt,
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/blog/${post.slug}`;
  const imageUrl = absoluteAssetUrl(siteUrl, post.coverImage || "");
  const keywords = [...post.tags, post.category, "OrangeType Blogs", "typing blog", post.author.name];

  return {
    title: buildSeoTitle(post.title),
    description: post.excerpt,
    keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      siteName: "OrangeType Blogs",
      locale: "en_US",
      type: "article",
      publishedTime: post.createdAt,
      authors: [post.author.name],
      images: [{ url: imageUrl, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const coverImage = getPostCoverImage(post);
  const createdDate = formatPublishedDate(post.createdAt);
  const updatedDate = formatPublishedDate(post.updatedAt);
  const showLastUpdated = new Date(post.updatedAt).getTime() > new Date(post.createdAt).getTime();

  return (
    <>
      <section className="page-shell max-sm:py-7 max-sm:bg-transparent py-14 ">
        <article className="section-card max-sm:rounded-lg max-sm:bg-transparent max-sm:shadow-none max-sm:border-none overflow-hidden">
          <div className="relative h-[360px] max-sm:h-56">
            <Image 
              src={coverImage} 
              alt={post.title} 
              fill
              priority
              className="object-cover" 
            />
          </div>
          <div className="mx-auto max-w-4xl px-0 py-4 sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">{post.category}</p>
            <h1 className="mt-4 font-display text-3xl max-sm:leading-normal font-semibold text-ink sm:text-5xl">{post.title}</h1>
            <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
              <Link href={`/u/${post.author.publicId}`} className="transition hover:text-brand">
                {post.author.name}
              </Link>
              <span>Published on {createdDate}</span>
              {showLastUpdated && <span>Last updated on {updatedDate}</span>}
              <span>{post.readTime}</span>
              <span>{post.views.toLocaleString()} views</span>
            </div>
            <BlogActions
              slug={post.slug}
              initialLikesCount={post.likesCount || 0}
              initialFavoritesCount={post.favoritesCount || 0}
            />
            <div
              className="blog-rich-content font-display mt-8 max-w-none text-lg leading-8 ql-editor"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            <div className="mt-8 flex flex-wrap gap-3">
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-brand/10 px-4 py-2 text-sm font-medium text-brand">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </article>
      </section>
      <BlogComments slug={slug} />
    </>
  );
}
