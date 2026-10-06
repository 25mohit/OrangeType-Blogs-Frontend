import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogComments } from "@/components/blog-comments";
import { BlogActions } from "@/components/blog-actions";
import { getPostBySlug } from "@/lib/api";
import { getFallbackPostCoverImage, getPostCoverImage } from "@/lib/post-cover";
import { PostCoverImage } from "@/components/post-cover-image";
import { absoluteAssetUrl } from "@/lib/seo-metadata";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";
import { formatPublishedDate } from "@/lib/format-date";
import type { Metadata } from "next";
import { BlogMeta } from "@/components/blog-meta";
import { Avatar } from "@/components/avatar";
import { findCategory } from "@/lib/categories";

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
  const keywords = [...post.tags, post.category, "OrangeType Blogs", "community writing", post.author.name];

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
  const updatedDate = formatPublishedDate(post.updatedAt);
  const showLastUpdated = new Date(post.updatedAt).getTime() > new Date(post.createdAt).getTime();
  const topic = findCategory(post.category);

  return (
    <>
      <section className="py-10 sm:py-16">
        <article>
          <header className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={topic ? `/topics/${topic.slug}` : `/latest-posts?category=${encodeURIComponent(post.category)}`} className="text-sm font-semibold text-orange-700 hover:text-orange-900">{post.category}</Link>
              {post.aiGenerated && <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-violet-800">AI-assisted</span>}
            </div>
            <h1
              className="mt-4 pb-2 font-display text-4xl font-bold tracking-[-0.035em] text-stone-950 sm:text-6xl"
              style={{ lineHeight: 1.22 }}
            >
              {post.title}
            </h1>
            <p className="mt-5 text-lg leading-8 text-stone-600">{post.excerpt}</p>
            <div className="mt-8 flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href={`/u/${post.author.publicId}`} className="flex items-center gap-3 font-semibold text-stone-900 transition hover:text-orange-700">
                <Avatar src={post.author.avatar} name={post.author.name} className="h-10 w-10" fallbackClassName="bg-orange-100 text-sm text-orange-800" />
                <span><span className="block">{post.author.name}</span>{showLastUpdated && <span className="block text-xs font-normal text-stone-500">Updated {updatedDate}</span>}</span>
              </Link>
              <BlogMeta createdAt={post.createdAt} readTime={post.readTime} views={post.views} className="text-xs" />
            </div>
          </header>

          <div className="mx-auto mt-10 w-full max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="relative aspect-[16/7] overflow-hidden rounded-2xl bg-stone-100">
              <PostCoverImage
                src={coverImage}
                fallbackSrc={getFallbackPostCoverImage()}
                alt=""
                fill
                priority
                sizes="(min-width: 1280px) 1024px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
            {post.aiGenerated && (
              <aside className="mb-8 rounded-2xl border border-violet-200 bg-violet-50 p-5 text-sm leading-6 text-violet-950">
                <p className="font-semibold">About this article</p>
                <p className="mt-1 text-violet-800">This story was generated with AI from a current news lead. Verify important details with primary sources.</p>
                {post.sourceUrl && <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex font-semibold text-violet-900 underline decoration-violet-300 underline-offset-4 hover:decoration-violet-700">View the source lead{post.sourceTitle ? `: ${post.sourceTitle}` : ""}</a>}
              </aside>
            )}
            <BlogActions
              slug={post.slug}
              initialLikesCount={post.likesCount || 0}
              initialFavoritesCount={post.favoritesCount || 0}
            />
            <div
              className="blog-rich-content mt-10 max-w-none font-display text-lg leading-8 ql-editor"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            <div className="mt-10 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-stone-100 px-3 py-1.5 text-sm text-stone-600">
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
