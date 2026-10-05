"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Archive, ArrowUpRight, PencilLine, RotateCcw } from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { updateBlogStatus } from "@/lib/api";
import { BlogMeta } from "@/components/blog-meta";
import { useToast } from "@/components/toast-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";

interface BlogGroupProps {
  title: string;
  description: string;
  posts: BlogPost[];
  emptyText: string;
  token: string;
  loadProfileData: () => Promise<void>;
}

export default function BlogGroup({ title, description, posts, emptyText, token, loadProfileData }: BlogGroupProps) {
  const [processingSlug, setProcessingSlug] = useState("");
  const [confirmingSlug, setConfirmingSlug] = useState("");
  const statusLockRef = useRef(false);
  const toast = useToast();

  async function handleStatusChange(slug: string, status: "inactive" | "published") {
    if (!token || statusLockRef.current) return;
    statusLockRef.current = true;
    setProcessingSlug(slug);
    try {
      await updateBlogStatus(token, slug, status);
      await loadProfileData();
      toast.success(status === "published" ? "Story published again." : "Story moved to inactive.");
      setConfirmingSlug("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update story status.");
    } finally {
      statusLockRef.current = false;
      setProcessingSlug("");
    }
  }

  return (
    <section>
      <header className="flex flex-col gap-5 py-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">Story library</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-stone-950 sm:text-4xl">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-stone-500">{description}</p>
        </div>
        <Link href="/write" className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-stone-950 px-5 text-sm font-bold text-white transition-colors hover:bg-orange-600 sm:self-auto">
          Write a new story <PencilLine className="h-4 w-4" />
        </Link>
      </header>

      <AnimatePresence mode="wait">
        <motion.div key={title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {posts.length === 0 ? (
            <div className="bg-stone-50 px-6 py-16 text-center">
              <p className="text-sm text-stone-500">{emptyText}</p>
              <Link href="/write" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-orange-700">Start a story <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          ) : (
            <div className="border-y border-stone-200">
              {posts.map((post) => {
                const destination = post.status === "published" ? `/blog/${post.slug}` : `/preview/${post.slug}`;
                return (
                  <article key={post._id} className="group grid gap-5 border-b border-stone-200 py-7 last:border-b-0 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-bold uppercase tracking-[0.14em] text-orange-600">{post.category}</span>
                        <span className="h-1 w-1 rounded-full bg-stone-300" />
                        <span className="text-xs font-semibold capitalize text-stone-400">{post.status || "published"}</span>
                      </div>
                      <Link href={destination} className="mt-3 block max-w-4xl font-display text-2xl font-bold leading-tight text-stone-950 transition-colors group-hover:text-orange-700 sm:text-[1.7rem]">
                        {post.title}
                      </Link>
                      {post.excerpt && <p className="mt-2 line-clamp-2 max-w-4xl text-sm leading-6 text-stone-500">{post.excerpt}</p>}
                      <BlogMeta createdAt={post.createdAt} readTime={post.readTime} views={post.views} dateLabel={post.status === "published" ? "Published" : "Created"} className="mt-4" />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:justify-end">
                      <Link href={`/edit/${post.slug}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-700 transition-colors hover:text-orange-700">
                        <PencilLine className="h-4 w-4" /> Edit
                      </Link>
                      <Link href={destination} className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-700 transition-colors hover:text-orange-700">
                        Open <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      {post.status === "published" && (
                        <button type="button" onClick={() => setConfirmingSlug(post.slug)} className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-400 transition-colors hover:text-rose-600">
                          <Archive className="h-4 w-4" /> Make inactive
                        </button>
                      )}
                      {post.status === "inactive" && (
                        <button type="button" onClick={() => handleStatusChange(post.slug, "published")} disabled={processingSlug === post.slug} className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-700 disabled:opacity-50">
                          <RotateCcw className="h-4 w-4" /> {processingSlug === post.slug ? "Publishing…" : "Publish again"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <ConfirmDialog
        open={Boolean(confirmingSlug)}
        title="Move this story to inactive?"
        description="It will disappear from public pages, search results, and your public profile. You can publish it again later from this workspace."
        confirmLabel="Move to inactive"
        isLoading={Boolean(processingSlug)}
        onClose={() => setConfirmingSlug("")}
        onConfirm={() => {
          if (confirmingSlug) return handleStatusChange(confirmingSlug, "inactive");
        }}
      />
    </section>
  );
}
