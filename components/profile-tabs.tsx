"use client";

import { motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";

type BlogTab = "draft" | "scheduled" | "published" | "inactive";

interface ProfileTabsProps {
  activeBlogTab: BlogTab;
  setActiveBlogTab: (tab: BlogTab) => void;
  data: {
    stats: {
      published?: number;
      drafts?: number;
      scheduled?: number;
      inactive?: number;
    };
    availableCategories?: string[];
  } | null;
  buttonClassForSmallScreen: string;
  currentTabCount: number;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  setCurrentPage: (page: number | ((p: number) => number)) => void;
}

export default function ProfileTabs({
  activeBlogTab,
  setActiveBlogTab,
  data,
  buttonClassForSmallScreen,
  currentTabCount,
  selectedCategory,
  setSelectedCategory,
  setCurrentPage
}: ProfileTabsProps) {
  const router = useRouter();
  const pathname = usePathname();

  if (!data) return null;

  function handleTabChange(nextTab: BlogTab) {
    setActiveBlogTab(nextTab);
    setSelectedCategory("");
    setCurrentPage(1);

    const params = typeof window === "undefined"
      ? new URLSearchParams()
      : new URLSearchParams(window.location.search);
    if (nextTab === "published") {
      params.delete("tab");
    } else {
      params.set("tab", nextTab);
    }
    params.delete("category");
    params.delete("page");

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleCategoryChange(category: string) {
    setSelectedCategory(category);
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    if (category) params.set("category", category);
    else params.delete("category");
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <>
      <section className="section-card p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            {(["published", "draft", "scheduled", "inactive"] as BlogTab[]).map((tab) => {
              const count = tab === "published" ? (data.stats.published || 0) :
                tab === "draft" ? (data.stats.drafts || 0) :
                  tab === "scheduled" ? (data.stats.scheduled || 0) :
                    (data.stats.inactive || 0);
              const label = tab.charAt(0).toUpperCase() + tab.slice(1);
              const isActive = activeBlogTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleTabChange(tab)}
                  className={`relative rounded-full px-6 py-2.5 text-sm ${buttonClassForSmallScreen} font-semibold transition-colors duration-200 ${isActive ? "text-white" : "text-slate-600 hover:text-brand"
                    }`}
                >
                  <span className="relative z-10">
                    {label} ({count})
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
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
        </div>
      </section>
      {currentTabCount > 0 && (
        <div role="group" aria-label="Filter blogs by category" className="flex max-sm:justify-start justify-end flex-wrap items-center gap-2 w-full">
          {(data?.availableCategories || []).length > 1 && (
            <button
              type="button"
              onClick={() => handleCategoryChange("")}
              className={`relative max-sm:px-2 max-sm:py-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 ${selectedCategory === "" ? "text-white" : "text-slate-600 hover:text-brand"
                }`}
            >
              <span className="relative z-10">All</span>
              {selectedCategory === "" && (
                <motion.div
                  layoutId="activeCategory"
                  className="absolute inset-0 rounded-full bg-ink"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              {selectedCategory !== "" && (
                <div className="absolute inset-0 rounded-full border border-slate-200" />
              )}
            </button>
          )}

          {(data?.availableCategories || []).map((catName) => {
            const isActive = selectedCategory === catName;
            return (
              <button
                key={catName}
                type="button"
                onClick={() => handleCategoryChange(catName)}
                className={`relative max-sm:px-2 max-sm:py-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 ${isActive ? "text-white" : "text-slate-600 hover:text-brand"
                  }`}
              >
                <span className="relative z-10">{catName}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeCategory"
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
    </>
  );
}
