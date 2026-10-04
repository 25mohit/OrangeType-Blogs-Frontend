"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { PostCard } from "@/components/post-card";
import { BlogPost } from "@/lib/types";
import { getPublicProfile } from "@/lib/api";

interface PublicProfileBlogsProps {
  initialPosts: BlogPost[];
  initialPagination: { page: number; totalPages: number };
  availableCategories: string[];
  publicId: string;
  writerName: string;
  initialCategory?: string;
}

export default function PublicProfileBlogs({
  initialPosts,
  initialPagination,
  availableCategories,
  publicId,
  writerName,
  initialCategory = ""
}: PublicProfileBlogsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const firstLoadRef = useRef(true);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [currentPage, setCurrentPage] = useState<number>(initialPagination.page);
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getPublicProfile(publicId, {
        page: currentPage,
        limit: 9,
        category: selectedCategory || undefined
      });
      if (result) {
        setPosts(result.posts);
        if (result.pagination) {
          setPagination(result.pagination);
        }
      }
    } catch (error) {
      console.error("Failed to load public profile blogs:", error);
    } finally {
      setLoading(false);
    }
  }, [publicId, currentPage, selectedCategory]);

  useEffect(() => {
    if (firstLoadRef.current) {
      firstLoadRef.current = false;
      return;
    }
    loadData();
  }, [currentPage, selectedCategory, loadData]);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "");
    setCurrentPage(Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1));
  }, [searchParams]);

  function updateUrl(category: string, page: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (category) params.set("category", category);
    else params.delete("category");
    if (page > 1) params.set("page", String(page));
    else params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function selectCategory(category: string) {
    setSelectedCategory(category);
    setCurrentPage(1);
    updateUrl(category, 1);
  }

  function selectPage(page: number) {
    setCurrentPage(page);
    updateUrl(selectedCategory, page);
    document.getElementById("public-profile-posts")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="py-8 sm:py-14">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-600">Published writing</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Stories from {writerName}
        </h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          Browse the public articles this writer has published on OrangeType Blogs.
        </p>
      </div>

      {availableCategories.length > 0 && (
        <div role="group" aria-label="Filter stories by category" className="flex flex-wrap max-sm:justify-start items-center justify-end gap-2 mt-8 sm:mt-12">
          {availableCategories.length > 1 && (
            <button
              type="button"
              onClick={() => selectCategory("")}
              className={`relative max-sm:px-2 max-sm:py-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 ${selectedCategory === "" ? "text-white" : "text-slate-600 hover:text-brand"}`}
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
                onClick={() => selectCategory(catName)}
                className={`relative max-sm:px-2 max-sm:py-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 ${isActive ? "text-white" : "text-slate-600 hover:text-brand"}`}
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
      <div id="public-profile-posts" className="relative min-h-[400px] scroll-mt-28">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[1px] z-10"
            >
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-brand" />
            </motion.div>
          ) : null}

          {posts.length > 0 ? (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mt-8 sm:mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-4">
                  <button
                    onClick={() => selectPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1 || loading}
                    className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Previous
                  </button>
                  <span className="text-sm font-semibold text-slate-600">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => selectPage(Math.min(pagination.totalPages, currentPage + 1))}
                    disabled={currentPage === pagination.totalPages || loading}
                    className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Next
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="section-card p-12 text-center text-slate-500 mt-8"
            >
              No articles found in this category.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
