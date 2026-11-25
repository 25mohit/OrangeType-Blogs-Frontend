"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { PostCard } from "@/components/post-card";
import { PaginationControls } from "@/components/pagination-controls";
import { BlogPost } from "@/lib/types";
import { getPaginatedPosts } from "@/lib/api";

interface LatestPostsBlogsProps {
  initialPosts: BlogPost[];
  initialPagination: { page: number; totalPages: number; totalPosts: number; limit: number };
  availableCategories: string[];
  initialCategory?: string;
  fixedCategory?: string;
}

export default function LatestPostsBlogs({
  initialPosts,
  initialPagination,
  availableCategories,
  initialCategory = "",
  fixedCategory = ""
}: LatestPostsBlogsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const firstLoadRef = useRef(true);
  const [selectedCategory, setSelectedCategory] = useState<string>(fixedCategory || initialCategory);
  const [currentPage, setCurrentPage] = useState<number>(initialPagination.page);
  const [pageSize, setPageSize] = useState<number>(initialPagination.limit);
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getPaginatedPosts({
        page: currentPage,
        limit: pageSize,
        category: selectedCategory || undefined
      });
      if (result) {
        setPosts(result.posts);
        setPagination(result.pagination);
      }
    } catch (error) {
      console.error("Failed to load latest posts:", error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, selectedCategory]);

  useEffect(() => {
    if (firstLoadRef.current) {
      firstLoadRef.current = false;
      // Recover in the browser if an older deployment served an empty ISR
      // snapshot. A valid empty publication also only incurs this one check.
      if (initialPosts.length === 0) void loadData();
      return;
    }
    loadData();
  }, [currentPage, selectedCategory, initialPosts.length, loadData]);

  useEffect(() => {
    const nextCategory = fixedCategory || searchParams.get("category") || "";
    const nextPage = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
    const nextLimit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || String(initialPagination.limit), 10) || initialPagination.limit));
    setSelectedCategory(nextCategory);
    setCurrentPage(nextPage);
    setPageSize(nextLimit);
  }, [fixedCategory, initialPagination.limit, searchParams]);

  function updateUrl(category: string, page: number, limit: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (fixedCategory) params.delete("category");
    else if (category) params.set("category", category);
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
    document.getElementById("latest-posts-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function selectPageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setCurrentPage(1);
    updateUrl(selectedCategory, 1, nextPageSize);
    document.getElementById("latest-posts-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div>
      {availableCategories.length > 0 && (
        <div role="group" aria-label="Filter posts by category" className="mb-10 flex flex-wrap items-center gap-2">
          {availableCategories.length > 1 && (
            <button
              type="button"
              onClick={() => selectCategory("")}
              className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-200 ${selectedCategory === "" ? "text-white" : "bg-stone-100 text-stone-600 hover:bg-orange-50 hover:text-orange-800"}`}
            >
              <span className="relative z-10">All</span>
              {selectedCategory === "" && (
                <motion.div
                  layoutId="activeLatestCategory"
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
                    layoutId="activeLatestCategory"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      <div id="latest-posts-results" className="relative min-h-[400px] scroll-mt-28">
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
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>

              <PaginationControls
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                pageSize={pagination.limit}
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
              className="rounded-3xl bg-stone-100 p-12 text-center text-stone-500"
            >
              No articles found in this category.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
