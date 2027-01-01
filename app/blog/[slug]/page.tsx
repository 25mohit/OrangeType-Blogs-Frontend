import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogComments } from "@/components/blog-comments";
import { BlogActions } from "@/components/blog-actions";
import { getPostBySlug, getPosts } from "@/lib/api";
import { getFallbackPostCoverImage, getPostCoverImage } from "@/lib/post-cover";
import { PostCoverImage } from "@/components/post-cover-image";
import { CoverImageAttribution } from "@/components/cover-image-attribution";
import { absoluteAssetUrl } from "@/lib/seo-metadata";
import { isProductionSeo } from "@/lib/seo-environment";
import { getSiteUrl } from "@/lib/site-url";
import { formatPublishedDate, formatPublishedDateTime } from "@/lib/format-date";
import type { Metadata } from "next";
import { BlogMeta } from "@/components/blog-meta";
import { Avatar } from "@/components/avatar";
import { findCategory } from "@/lib/categories";

export const dynamic = "force-static";
export const dynamicParams = true;
export const revalidate = 3600;

const STATIC_BLOG_BUILD_LIMIT = 200;

export async function generateStaticParams() {
  const posts = await getPosts();
  // The API returns newest posts first. Pre-render the hottest build-time set
  // and let dynamicParams + ISR generate the long tail on first request. This
  // keeps Amplify's deployment artifact below its Web Compute size limit as
  // the publication archive grows.
  return posts
    .slice(0, STATIC_BLOG_BUILD_LIMIT)
    .map((post) => ({ slug: post.slug }));
}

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
            <Link href={topic ? `/topics/${topic.slug}` : `/latest-posts?category=${encodeURIComponent(post.category)}`} className="text-sm font-semibold text-orange-700 hover:text-orange-900">{post.category}</Link>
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
                <span><span className="block">{post.author.name}</span>{showLastUpdated && <span className="block text-xs font-normal text-stone-500">Updated <time dateTime={post.updatedAt} title={`Updated ${formatPublishedDateTime(post.updatedAt)}`}>{updatedDate}</time></span>}</span>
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
            <CoverImageAttribution imageUrl={post.coverImage} credit={post.coverImageCredit} creditUrl={post.coverImageCreditUrl} />
          </div>
          <div className="mx-auto w-full max-w-5xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
            <BlogActions
              key={post.slug}
              slug={post.slug}
              initialLikesCount={post.likesCount || 0}
              initialFavoritesCount={post.favoritesCount || 0}
            />
          </div>
          <div className="mx-auto w-full max-w-4xl px-4 pb-8 sm:px-6 sm:pb-12">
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
