"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { PostCard } from "@/components/post-card";
import { PaginationControls } from "@/components/pagination-controls";
import { BlogPost } from "@/lib/types";
import { getPublicProfile } from "@/lib/api";

interface PublicProfileBlogsProps {
  initialPosts: BlogPost[];
  initialPagination: { page: number; totalPages: number; totalPosts?: number; limit?: number };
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
  const [pageSize, setPageSize] = useState<number>(initialPagination.limit || 9);
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getPublicProfile(publicId, {
        page: currentPage,
        limit: pageSize,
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
  }, [publicId, currentPage, pageSize, selectedCategory]);

  useEffect(() => {
    if (firstLoadRef.current) {
      firstLoadRef.current = false;
      if (initialPosts.length === 0) void loadData();
      return;
    }
    loadData();
  }, [currentPage, selectedCategory, initialPosts.length, loadData]);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "");
    setCurrentPage(Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1));
    setPageSize(Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || String(initialPagination.limit || 9), 10) || initialPagination.limit || 9)));
  }, [initialPagination.limit, searchParams]);

  function updateUrl(category: string, page: number, limit: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (category) params.set("category", category);
    else params.delete("category");
    if (page > 1) params.set("page", String(page));
    else params.delete("page");
    if (limit !== 9) params.set("limit", String(limit));
    else params.delete("limit");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function selectCategory(category: string) {
    setSelectedCategory(category);
    setCurrentPage(1);
    updateUrl(category, 1, pageSize);
  }

  function selectPage(page: number) {
    setCurrentPage(page);
    updateUrl(selectedCategory, page, pageSize);
    document.getElementById("public-profile-posts")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function selectPageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setCurrentPage(1);
    updateUrl(selectedCategory, 1, nextPageSize);
    document.getElementById("public-profile-posts")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="py-10 sm:py-14">
      <div>
        <p className="text-sm font-semibold text-orange-700">Published writing</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-stone-950 sm:text-4xl">
          Stories from {writerName}
        </h2>
        <p className="mt-3 max-w-2xl text-stone-600">
          Browse the public articles this writer has published on OrangeType Blogs.
        </p>
      </div>

      {availableCategories.length > 0 && (
        <div role="group" aria-label="Filter stories by category" className="mt-8 flex flex-wrap items-center gap-2 sm:mt-10">
          {availableCategories.length > 1 && (
            <button
              type="button"
              onClick={() => selectCategory("")}
              className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 ${selectedCategory === "" ? "text-white" : "bg-stone-100 text-stone-600 hover:bg-orange-50 hover:text-orange-800"}`}
            >
              <span className="relative z-10">All</span>
              {selectedCategory === "" && (
                <motion.div
                  layoutId="activePublicCategory"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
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
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 ${isActive ? "text-white" : "bg-stone-100 text-stone-600 hover:bg-orange-50 hover:text-orange-800"}`}
              >
                <span className="relative z-10">{catName}</span>
                {isActive && (
                  <motion.div
                    layoutId="activePublicCategory"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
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

              <PaginationControls
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                pageSize={pagination.limit || pageSize}
                totalItems={pagination.totalPosts}
                disabled={loading}
                onPageChange={selectPage}
                onPageSizeChange={selectPageSize}
                className="mt-14"
              />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-8 rounded-3xl bg-stone-100 p-12 text-center text-stone-500"
            >
              No articles found in this category.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
