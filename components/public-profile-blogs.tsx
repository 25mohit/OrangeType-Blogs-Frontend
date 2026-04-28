"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { PostCard } from "@/components/post-card";
import { BlogPost } from "@/lib/types";

interface PublicProfileBlogsProps {
  posts: BlogPost[];
  writerName: string;
}

export default function PublicProfileBlogs({ posts, writerName }: PublicProfileBlogsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const availableCategories = useMemo(() => {
    const cats = posts.map(p => p.category).filter(Boolean);
    return Array.from(new Set(cats));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter(p => !selectedCategory || p.category === selectedCategory);
  }, [posts, selectedCategory]);

  const totalPages = Math.ceil(filteredPosts.length / 9);
  const paginatedPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * 9;
    return filteredPosts.slice(startIndex, startIndex + 9);
  }, [filteredPosts, currentPage]);

  return (
    <div className="py-8 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-600">Published writing</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Stories from {writerName}
          </h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            Browse the public articles this writer has published on OrangeType Blogs.
          </p>
        </div>


      </div>
      {availableCategories.length > 0 && (
        <div className="flex mt-6 flex-wrap items-center gap-2">
          {availableCategories.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("");
                setCurrentPage(1);
              }}
              className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 ${selectedCategory === "" ? "text-white" : "text-slate-600 hover:text-brand"}`}
            >
              <span className="relative z-10">All</span>
              {selectedCategory === "" && (
                <motion.div
                  layoutId="activePublicCategory"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              {selectedCategory !== "" && (
                <div className="absolute inset-0 rounded-full border border-slate-200" />
              )}
            </button>
          )}

          {availableCategories.map((catName) => {
            const isActive = selectedCategory === catName;
            return (
              <button
                key={catName}
                type="button"
                onClick={() => {
                  setSelectedCategory(catName);
                  setCurrentPage(1);
                }}
                className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 ${isActive ? "text-white" : "text-slate-600 hover:text-brand"}`}
              >
                <span className="relative z-10">{catName}</span>
                {isActive && (
                  <motion.div
                    layoutId="activePublicCategory"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                {!isActive && (
                  <div className="absolute inset-0 rounded-full border border-slate-200" />
                )}
              </button>
            );
          })}
        </div>
      )}
      {paginatedPosts.length > 0 ? (
        <>
          <div className="mt-8 sm:mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {paginatedPosts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-4">
              <button
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                disabled={currentPage === 1}
                className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none"
              >
                Previous
              </button>
              <span className="text-sm font-semibold text-slate-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                disabled={currentPage === totalPages}
                className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="section-card p-6 text-sm text-slate-600 mt-8">No blogs to show.</div>
      )}
    </div>
  );
}
