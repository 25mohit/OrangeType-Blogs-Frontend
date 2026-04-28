"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { BlogPost } from "@/lib/types";
import { updateBlogStatus } from "@/lib/api";

const buttonClassForSmallScreen = 'max-sm:text-xs max-sm:py-2 max-sm:px-3 h-fit';

interface BlogGroupProps {
  title: string;
  description: string;
  posts: BlogPost[];
  emptyText: string;
  token: string;
  loadProfileData: () => Promise<void>;
  setError: (err: string) => void;
}

export default function BlogGroup({
  title,
  description,
  posts,
  emptyText,
  token,
  loadProfileData,
  setError
}: BlogGroupProps) {
  const [processingSlug, setProcessingSlug] = useState("");
  const statusLockRef = useRef(false);

  async function handleStatusChange(slug: string, status: "inactive" | "published") {
    if (!token || statusLockRef.current) {
      return;
    }

    statusLockRef.current = true;
    setProcessingSlug(slug);
    setError("");

    try {
      await updateBlogStatus(token, slug, status);
      await loadProfileData();
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Unable to update blog status.");
    } finally {
      statusLockRef.current = false;
      setProcessingSlug("");
    }
  }

  return (
    <section className="section-card p-8 max-sm:p-4">
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {posts.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">{emptyText}</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {posts.map((post) => (
                <article key={post._id} className="py-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-brand">{post.category}</p>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                      {post.status}
                    </span>
                  </div>
                  <Link
                    href={post.status === "published" ? `/blog/${post.slug}` : `/preview/${post.slug}`}
                    className="mt-3 block text-xl font-semibold text-ink transition hover:text-brand"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span>{post.readTime}</span>
                    <span>{post.views.toLocaleString()} views</span>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={post.status === "published" ? `/blog/${post.slug}` : `/preview/${post.slug}`}
                      className={`rounded-full border border-slate-300 px-4 py-2 text-sm ${buttonClassForSmallScreen} font-semibold text-slate-700 transition hover:border-brand hover:text-orange`}>
                      {post.status === "published" ? "View Blog" : post.status === "draft" ? "Open Draft" : "Open Preview"}
                    </Link>
                    <Link
                      href={`/edit/${post.slug}`}
                      className={`rounded-full border border-slate-300 px-4 py-2 text-sm ${buttonClassForSmallScreen} font-semibold text-slate-700 transition hover:border-brand hover:text-orange`}>
                      Edit Blog
                    </Link>
                    {post.status === "published" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(post.slug, "inactive")}
                        disabled={processingSlug === post.slug}
                        className={`rounded-full bg-ink px-4 py-2 text-sm ${buttonClassForSmallScreen} font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60`}>
                        {processingSlug === post.slug ? "Updating..." : "Move to Inactive"}
                      </button>
                    )}
                    {post.status === "inactive" && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(post.slug, "published")}
                        disabled={processingSlug === post.slug}
                        className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
                      >
                        {processingSlug === post.slug ? "Updating..." : "Publish Again"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
