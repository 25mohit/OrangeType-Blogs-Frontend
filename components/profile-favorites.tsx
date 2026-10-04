"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toggleBlogFavorite } from "@/lib/api";
import { BlogMeta } from "@/components/blog-meta";
import { BlogPost } from "@/lib/types";

interface ProfileFavoritesProps {
  favoritePosts: BlogPost[];
  token: string;
  setError: (err: string) => void;
  setData: React.Dispatch<React.SetStateAction<any>>;
  buttonClassForSmallScreen?: string;
}

export default function ProfileFavorites({
  favoritePosts,
  token,
  setError,
  setData,
  buttonClassForSmallScreen
}: ProfileFavoritesProps) {
  const [processingFavoriteSlug, setProcessingFavoriteSlug] = useState("");
  const favoriteLockRef = useRef(false);

  async function handleRemoveFavorite(slug: string) {
    if (!token || favoriteLockRef.current) {
      return;
    }

    favoriteLockRef.current = true;
    setProcessingFavoriteSlug(slug);
    setError("");

    try {
      await toggleBlogFavorite(slug, token);

      setData((current: any) => {
        if (!current) return current;
        return {
          ...current,
          favoritePosts: current.favoritePosts.filter((p: any) => p.slug !== slug),
        };
      });
    } catch (favError) {
      setError(favError instanceof Error ? favError.message : "Unable to remove favorite.");
    } finally {
      favoriteLockRef.current = false;
      setProcessingFavoriteSlug("");
    }
  }

  return (
    <section className="section-card p-8 max-sm:p-5">
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold text-ink">Favorite Blogs</h2>
        <p className="mt-2 text-sm leading-7 text-stone-600">
          A personal reading shelf for stories you want to return to.
        </p>
      </div>
      {favoritePosts.length === 0 ? (
        <p className="rounded-2xl bg-[#f7f3ed] px-5 py-5 text-sm text-stone-600">
          You have no favorite blogs yet.
        </p>
      ) : (
        <div className="space-y-4">
          {favoritePosts.map((post) => (
            <article
              key={post._id}
              className="rounded-[1.5rem] bg-[#f7f3ed] p-5"
            >
              <p className="text-sm font-semibold text-brand">{post.category}</p>
              <Link href={`/blog/${post.slug}`} className="mt-3 block text-xl font-semibold text-ink transition hover:text-brand">
                {post.title}
              </Link>
              <p className="mt-2 text-sm leading-7 text-stone-600">{post.excerpt}</p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-stone-500">
                <Link href={`/u/${post.author.publicId}`} className="transition hover:text-brand">
                  {post.author.name}
                </Link>
                <BlogMeta createdAt={post.createdAt} readTime={post.readTime} views={post.views} />
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/blog/${post.slug}`}
                  className={`secondary-action ${buttonClassForSmallScreen || ''}`}
                >
                  View Blog
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemoveFavorite(post.slug)}
                  disabled={processingFavoriteSlug === post.slug}
                  className={`rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:pointer-events-none disabled:opacity-60 ${buttonClassForSmallScreen || ''}`}
                >
                  {processingFavoriteSlug === post.slug ? "Removing..." : "Remove Favorite"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
