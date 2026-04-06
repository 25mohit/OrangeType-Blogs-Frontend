"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getProfile } from "@/lib/api";
import { BlogPost, ProfileResponse } from "@/lib/types";

function BlogGroup({ title, description, posts, emptyText }: { title: string; description: string; posts: BlogPost[]; emptyText: string }) {
  return (
    <section className="section-card p-8">
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
      </div>
      {posts.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">{emptyText}</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Link
              key={post._id}
              href={post.status === "draft" ? `/preview/${post.slug}` : `/blog/${post.slug}`}
              className="block rounded-2xl border border-slate-200 p-5 transition hover:border-orange"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-orange">{post.category}</p>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                  {post.status}
                </span>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-ink">{post.title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                <span>{post.readTime}</span>
                <span>{post.views.toLocaleString()} views</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      router.push("/login");
      return;
    }

    const authToken = token;

    async function loadProfile() {
      try {
        const result = await getProfile(authToken);
        setData(result);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  const drafts = useMemo(() => data?.posts.filter((post) => post.status === "draft") || [], [data]);
  const published = useMemo(() => data?.posts.filter((post) => post.status === "published") || [], [data]);
  const inactive = useMemo(() => data?.posts.filter((post) => post.status === "inactive") || [], [data]);

  if (loading) {
    return (
      <section className="page-shell py-14">
        <div className="section-card p-8 text-sm text-slate-600">Loading your profile...</div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="page-shell py-14">
        <div className="section-card p-8 text-sm text-slate-600">{error || "Profile unavailable."}</div>
      </section>
    );
  }

  return (
    <section className="page-shell py-14">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="section-card p-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange/15 font-display text-2xl font-semibold text-orange">
            {data.user.name.slice(0, 2).toUpperCase()}
          </div>
          <h1 className="mt-5 font-display text-4xl font-semibold text-ink">{data.user.name}</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">{data.user.bio || "Update your bio from account settings."}</p>
          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <p>Draft blogs: {data.stats.drafts}</p>
            <p>Published blogs: {data.stats.published}</p>
            <p>Inactive blogs: {data.stats.inactive}</p>
            <p>Total views: {data.stats.totalViews.toLocaleString()}</p>
          </div>
        </aside>
        <div className="space-y-6">
          <BlogGroup
            title="Draft Blogs"
            description="Continue editing or publish drafts from preview."
            posts={drafts}
            emptyText="You have no draft blogs yet."
          />
          <BlogGroup
            title="Published Blogs"
            description="These blogs are live and visible publicly on the platform."
            posts={published}
            emptyText="You have not published any blogs yet."
          />
          <BlogGroup
            title="Inactive Blogs"
            description="These blogs are stored but not currently active on the public site."
            posts={inactive}
            emptyText="You have no inactive blogs."
          />
        </div>
      </div>
    </section>
  );
}
