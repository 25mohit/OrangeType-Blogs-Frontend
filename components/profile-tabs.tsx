"use client";

import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { motion } from "framer-motion";

type BlogTab = "draft" | "scheduled" | "published" | "inactive";

interface ProfileTabsProps {
  activeBlogTab: BlogTab;
  setActiveBlogTab: (tab: BlogTab) => void;
  data: {
    stats: { published?: number; drafts?: number; scheduled?: number; inactive?: number };
    availableCategories?: string[];
  };
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  setCurrentPage: (page: number) => void;
}

export default function ProfileTabs({ activeBlogTab, setActiveBlogTab, data, selectedCategory, setSelectedCategory, setCurrentPage }: ProfileTabsProps) {
  const router = useRouter();
  const pathname = usePathname();

  function updateUrl(params: URLSearchParams) {
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleTabChange(nextTab: BlogTab) {
    setActiveBlogTab(nextTab);
    setSelectedCategory("");
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    if (nextTab === "published") params.delete("tab");
    else params.set("tab", nextTab);
    params.delete("category");
    params.delete("page");
    updateUrl(params);
  }

  function handleCategoryChange(category: string) {
    setSelectedCategory(category);
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    if (category) params.set("category", category);
    else params.delete("category");
    params.delete("page");
    updateUrl(params);
  }

  const tabs: Array<{ id: BlogTab; label: string; count: number }> = [
    { id: "published", label: "Published", count: data.stats.published || 0 },
    { id: "draft", label: "Drafts", count: data.stats.drafts || 0 },
    { id: "scheduled", label: "Scheduled", count: data.stats.scheduled || 0 },
    { id: "inactive", label: "Inactive", count: data.stats.inactive || 0 },
  ];

  return (
    <div className="flex flex-col gap-5 py-7 lg:flex-row lg:items-center lg:justify-between">
      <div className="no-scrollbar flex w-fit max-w-full gap-1.5 overflow-x-auto" aria-label="Story status">
        {tabs.map((tab) => {
          const isActive = tab.id === activeBlogTab;
          return (
            <button key={tab.id} type="button" onClick={() => handleTabChange(tab.id)} aria-current={isActive ? "page" : undefined} className={`relative min-h-10 shrink-0 rounded-xl px-3.5 text-sm font-bold transition-colors ${isActive ? "text-stone-950" : "text-stone-400 hover:text-stone-700"}`}>
              {isActive && (
                <motion.span
                  layoutId="profile-status-active"
                  className="absolute inset-0 rounded-xl bg-stone-100"
                  transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.75 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
              {tab.count > 0 && <span className={`relative z-10 ml-2 text-xs ${isActive ? "text-orange-700" : "text-stone-400"}`}>{tab.count}</span>}
            </button>
          );
        })}
      </div>
      {(data.availableCategories || []).length > 0 && (
        <label className="relative flex w-full items-center gap-2 rounded-full bg-stone-100 px-4 text-sm text-stone-600 sm:w-auto">
          <SlidersHorizontal className="h-4 w-4 text-stone-400" />
          <span className="sr-only">Filter by topic</span>
          <select value={selectedCategory} onChange={(event) => handleCategoryChange(event.target.value)} className="min-h-11 min-w-48 appearance-none bg-transparent pr-7 text-sm font-semibold text-stone-700 outline-none">
            <option value="">All topics</option>
            {(data.availableCategories || []).map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 h-4 w-4 text-stone-400" />
        </label>
      )}
    </div>
  );
}
