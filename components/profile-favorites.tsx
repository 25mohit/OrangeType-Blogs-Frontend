"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookmarkX } from "lucide-react";
import { toggleBlogFavorite } from "@/lib/api";
import { BlogMeta } from "@/components/blog-meta";
import type { BlogPost, ProfileResponse } from "@/lib/types";
import { useToast } from "@/components/toast-provider";

interface ProfileFavoritesProps {
  favoritePosts: BlogPost[];
  token: string;
  setData: React.Dispatch<React.SetStateAction<ProfileResponse | null>>;
}

export default function ProfileFavorites({ favoritePosts, token, setData }: ProfileFavoritesProps) {
  const [processingSlug, setProcessingSlug] = useState("");
  const lockRef = useRef(false);
  const toast = useToast();

  async function handleRemoveFavorite(slug: string) {
    if (!token || lockRef.current) return;
    lockRef.current = true;
    setProcessingSlug(slug);
    try {
      await toggleBlogFavorite(slug, token);
      setData((current) => current ? { ...current, favoritePosts: current.favoritePosts.filter((post) => post.slug !== slug) } : current);
      toast.success("Story removed from saved items.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to remove saved story.");
    } finally {
      lockRef.current = false;
      setProcessingSlug("");
    }
  }

  return (
    <section>
      <header className="py-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">Reading shelf</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-stone-950 sm:text-4xl">Saved stories</h2>
        <p className="mt-2 text-sm leading-7 text-stone-500">The ideas you marked to revisit later.</p>
      </header>
      {favoritePosts.length === 0 ? (
        <div className="bg-stone-50 px-6 py-16 text-center text-sm text-stone-500">Your reading shelf is empty.</div>
      ) : (
        <div className="border-y border-stone-200">
          {favoritePosts.map((post) => (
            <article key={post._id} className="grid gap-5 border-b border-stone-200 py-7 last:border-b-0 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange-600">{post.category}</p>
                <Link href={`/blog/${post.slug}`} className="mt-3 block max-w-4xl font-display text-2xl font-bold leading-tight text-stone-950 transition-colors hover:text-orange-700">{post.title}</Link>
                <p className="mt-2 line-clamp-2 max-w-4xl text-sm leading-6 text-stone-500">{post.excerpt}</p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <Link href={`/u/${post.author.publicId}`} className="text-sm font-bold text-stone-700 hover:text-orange-700">{post.author.name}</Link>
                  <BlogMeta createdAt={post.createdAt} readTime={post.readTime} views={post.views} />
                </div>
              </div>
              <div className="flex items-center gap-5 lg:justify-end">
                <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-700 hover:text-orange-700">Read <ArrowUpRight className="h-4 w-4" /></Link>
                <button type="button" onClick={() => handleRemoveFavorite(post.slug)} disabled={processingSlug === post.slug} className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-400 hover:text-rose-600 disabled:opacity-50">
                  <BookmarkX className="h-4 w-4" /> {processingSlug === post.slug ? "Removing…" : "Remove"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
