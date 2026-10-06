"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/post-card";
import { getPaginatedPosts, getProfile } from "@/lib/api";
import type { BlogPost } from "@/lib/types";

export function ForYouFeed() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [state, setState] = useState<"loading" | "signed-out" | "empty" | "ready">("loading");

  useEffect(() => {
    const token = window.localStorage.getItem("orangetype_token");
    if (!token) {
      setState("signed-out");
      return;
    }

    let active = true;
    async function loadFeed() {
      try {
        const profile = await getProfile(token as string, { page: 1, limit: 1 });
        const selected = (profile.user.interests || []).slice(0, 8);
        if (!active) return;
        setInterests(selected);
        if (!selected.length) {
          setState("empty");
          return;
        }

        const results = await Promise.all(selected.map((category) => getPaginatedPosts({ page: 1, limit: 6, category })));
        if (!active) return;
        const unique = new Map<string, BlogPost>();
        results.flatMap((result) => result?.posts || []).forEach((post) => unique.set(post._id, post));
        setPosts([...unique.values()].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 18));
        setState("ready");
      } catch {
        if (active) setState("signed-out");
      }
    }
    void loadFeed();
    return () => { active = false; };
  }, []);

  if (state === "loading") return <div className="min-h-80 animate-pulse rounded-2xl bg-stone-100" />;

  if (state === "signed-out") return (
    <div className="rounded-2xl bg-stone-50 px-6 py-16 text-center">
      <h2 className="font-display text-3xl font-bold text-stone-950">Make this feed yours.</h2>
      <p className="mx-auto mt-3 max-w-lg text-stone-600">Sign in and follow topics to collect relevant community stories in one place.</p>
      <Link href="/login" className="mt-7 inline-flex rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700">Sign in</Link>
    </div>
  );

  if (state === "empty") return (
    <div className="rounded-2xl bg-stone-50 px-6 py-16 text-center">
      <h2 className="font-display text-3xl font-bold text-stone-950">Choose the topics you care about.</h2>
      <p className="mx-auto mt-3 max-w-lg text-stone-600">Follow a few topics in account settings and your personalized reading list will appear here.</p>
      <Link href="/account-settings#profile" className="mt-7 inline-flex rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700">Choose topics</Link>
    </div>
  );

  return (
    <div>
      <div className="mb-9 flex flex-wrap gap-2">{interests.map((interest) => <span key={interest} className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800">{interest}</span>)}</div>
      {posts.length ? <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{posts.map((post) => <PostCard key={post._id} post={post} />)}</div> : (
        <div className="rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center text-stone-600">No stories have been published in your topics yet. Check back soon or write the first one.</div>
      )}
    </div>
  );
}

