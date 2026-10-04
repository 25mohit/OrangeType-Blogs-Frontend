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
import { BlogMeta } from "@/components/blog-meta";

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
  const updatedDate = formatPublishedDate(post.updatedAt);
  const showLastUpdated = new Date(post.updatedAt).getTime() > new Date(post.createdAt).getTime();

  return (
    <>
      <section className="page-shell py-10 sm:py-16">
        <article>
          <header className="mx-auto max-w-4xl">
            <p className="text-sm font-semibold text-orange-700">{post.category}</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-stone-950 sm:text-6xl">{post.title}</h1>
            <p className="mt-5 text-lg leading-8 text-stone-600">{post.excerpt}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-stone-200 pt-5 text-sm text-stone-500">
              <Link href={`/u/${post.author.publicId}`} className="font-semibold text-stone-900 transition hover:text-orange-700">{post.author.name}</Link>
              {showLastUpdated && <span>Updated {updatedDate}</span>}
              <BlogMeta createdAt={post.createdAt} readTime={post.readTime} views={post.views} />
            </div>
          </header>

          <div className="relative mt-10 aspect-[16/8] overflow-hidden rounded-2xl bg-stone-100">
            <Image 
              src={coverImage} 
              alt=""
              fill
              priority
              sizes="(min-width: 1280px) 1216px, 100vw"
              className="object-cover" 
            />
          </div>
          <div className="mx-auto max-w-3xl py-8 sm:py-12">
            <BlogActions
              slug={post.slug}
              initialLikesCount={post.likesCount || 0}
              initialFavoritesCount={post.favoritesCount || 0}
            />
            <div
              className="blog-rich-content mt-10 max-w-none font-display text-lg leading-8 ql-editor"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            <div className="mt-10 flex flex-wrap gap-2 border-t border-stone-200 pt-6">
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-stone-300 px-3 py-1.5 text-sm text-stone-600">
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
