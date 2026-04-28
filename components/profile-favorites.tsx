"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toggleBlogFavorite } from "@/lib/api";

interface FavoritePost {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  views: number;
  readTime: string;
  author: {
    name: string;
    publicId: string;
  };
}

interface ProfileFavoritesProps {
  favoritePosts: FavoritePost[];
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
    <section className="section-card p-8 max-sm:p-4">
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold text-ink">Favorite Blogs</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          Blogs you saved as favorites. You can remove any blog from favorites here.
        </p>
      </div>
      {favoritePosts.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
          You have no favorite blogs yet.
        </p>
      ) : (
        <div className="space-y-4">
          {favoritePosts.map((post) => (
            <article
              key={post._id}
              className="rounded-2xl border border-slate-200 p-5 max-sm:border-0 max-sm:border-y max-sm:border-slate-200 max-sm:rounded-none max-sm:px-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-brand">{post.category}</p>
                <span className="text-sm text-slate-500">{post.views.toLocaleString()} views</span>
              </div>
              <Link href={`/blog/${post.slug}`} className="mt-3 block text-xl font-semibold text-ink transition hover:text-brand">
                {post.title}
              </Link>
              <p className="mt-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                <Link href={`/u/${post.author.publicId}`} className="transition hover:text-brand">
                  {post.author.name}
                </Link>
                <span>{post.readTime}</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/blog/${post.slug}`}
                  className={`rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand ${buttonClassForSmallScreen || ''}`}
                >
                  View Blog
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemoveFavorite(post.slug)}
                  disabled={processingFavoriteSlug === post.slug}
                  className={`rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60 ${buttonClassForSmallScreen || ''}`}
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
