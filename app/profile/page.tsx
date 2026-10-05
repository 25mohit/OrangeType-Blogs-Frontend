"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ProfilePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { getProfile } from "@/lib/api";
import { ProfileResponse } from "@/lib/types";
import ProfileTabs from "@/components/profile-tabs";
import ProfileFollowing from "@/components/profile-following";
import ProfileFavorites from "@/components/profile-favorites";
import ProfileLeftSide from "@/components/profile-left-side";
import BlogGroup from "@/components/blog-group";
import ProfileScheduled from "@/components/profile-scheduled";
import { PaginationControls } from "@/components/pagination-controls";
import { BookOpenText, Heart, Users } from "lucide-react";
import { motion } from "framer-motion";
type BlogTab = "draft" | "scheduled" | "published" | "inactive";
type ProfileSection = "blogs" | "following" | "favorites";

function getTabFromParam(value: string | null): BlogTab | null {
  if (value === "draft" || value === "scheduled" || value === "published" || value === "inactive") {
    return value;
  }

  return null;
}


export default function ProfilePage() {
  const router = useRouter();
  const pathname = usePathname();
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [activeBlogTab, setActiveBlogTab] = useState<BlogTab>("published");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [activeSection, setActiveSection] = useState<ProfileSection>("blogs");

  useEffect(() => {
    const storedToken = window.localStorage.getItem("orangetype_token");

    if (!storedToken) {
      router.push("/login");
      return;
    }

    const authToken = storedToken;
    setToken(authToken);
  }, [router]);

  const loadProfileData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const result = await getProfile(token, {
        status: activeBlogTab,
        category: selectedCategory || undefined,
        page: currentPage,
        limit: pageSize
      });
      setData(result);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }, [token, activeBlogTab, selectedCategory, currentPage, pageSize]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const tabFromUrl = getTabFromParam(params.get("tab"));
      const section = params.get("section");
      setActiveBlogTab(tabFromUrl || "published");
      setSelectedCategory(params.get("category") || "");
      setCurrentPage(Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1));
      setPageSize(Math.min(50, Math.max(1, Number.parseInt(params.get("limit") || "10", 10) || 10)));
      setActiveSection(section === "following" || section === "favorites" ? section : "blogs");
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  function updateProfileUrl(updates: Record<string, string | null>) {
    const params = new URLSearchParams(window.location.search);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function selectSection(section: ProfileSection) {
    setActiveSection(section);
    updateProfileUrl({ section: section === "blogs" ? null : section });
  }

  function selectPage(page: number) {
    setCurrentPage(page);
    updateProfileUrl({ page: page > 1 ? String(page) : null });
    document.getElementById("profile-blog-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function selectPageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setCurrentPage(1);
    updateProfileUrl({ page: null, limit: nextPageSize !== 10 ? String(nextPageSize) : null });
    document.getElementById("profile-blog-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const scheduled = useMemo(() => data?.posts.filter((post) => post.status === "scheduled") || [], [data]);

  if (loading && !data) {
    return (
      <section className="min-h-[70vh] bg-white">
        <div className="bg-stone-950">
          <div className="page-shell animate-pulse py-16">
            <div className="h-4 w-36 rounded bg-stone-700" />
            <div className="mt-5 h-12 w-72 max-w-full rounded bg-stone-800" />
            <div className="mt-5 h-5 w-[32rem] max-w-full rounded bg-stone-800" />
          </div>
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="page-shell py-14 max-sm:py-7">
        <div className="section-card p-8 text-sm text-slate-600">{error || "Profile unavailable."}</div>
      </section>
    );
  }

  const profileSections = [
    { id: "blogs" as const, label: "Stories", count: (data.stats.published || 0) + (data.stats.drafts || 0) + (data.stats.scheduled || 0) + (data.stats.inactive || 0), Icon: BookOpenText },
    { id: "favorites" as const, label: "Saved", count: data.favoritePosts.length, Icon: Heart },
    { id: "following" as const, label: "Following", count: data.followingUsers.length, Icon: Users },
  ];

  return (
    <section className="bg-white">
      <div className="bg-stone-950">
        <ProfileLeftSide data={data} />
      </div>

      <div className="page-shell py-10 sm:py-14">
        <div>
          {error && <div className="mb-6 bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</div>}
          <nav aria-label="Workspace sections" className="no-scrollbar flex w-fit max-w-full items-center gap-1.5 overflow-x-auto">
            {profileSections.map(({ id, label, count, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => selectSection(id)}
                aria-current={activeSection === id ? "page" : undefined}
                className={`relative flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-left transition-colors ${activeSection === id ? "text-stone-950" : "text-stone-400 hover:text-stone-700"}`}
              >
                {activeSection === id && (
                  <motion.span
                    layoutId="profile-section-active"
                    className="absolute inset-0 rounded-xl bg-orange-100/80"
                    transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.75 }}
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 text-sm font-bold">{label}</span>
                {count > 0 && <span className={`relative z-10 text-xs font-medium ${activeSection === id ? "text-orange-700" : "text-stone-400"}`}>{count}</span>}
              </button>
            ))}
          </nav>

          {activeSection === "blogs" && (
            <>
              <ProfileTabs
                activeBlogTab={activeBlogTab}
                setActiveBlogTab={setActiveBlogTab}
                data={data}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                setCurrentPage={setCurrentPage}
              />
              <div id="profile-blog-results" className={`scroll-mt-28 transition-opacity duration-200 ${loading ? "pointer-events-none opacity-55" : ""}`} aria-busy={loading}>
                {activeBlogTab === "scheduled" ? (
                  <ProfileScheduled posts={scheduled} token={token} loadProfileData={loadProfileData} />
                ) : (
                  <BlogGroup
                    title={activeBlogTab === "draft" ? "Draft stories" : activeBlogTab === "published" ? "Published stories" : "Inactive stories"}
                    description={activeBlogTab === "draft" ? "Continue writing before these stories meet their readers." : activeBlogTab === "published" ? "Your live work, organized for quick review and management." : "Stories kept off your public profile until you are ready to restore them."}
                    posts={data?.posts || []}
                    emptyText={activeBlogTab === "draft" ? "You have no draft stories yet." : activeBlogTab === "published" ? "You have not published any stories yet." : "You have no inactive stories."}
                    token={token}
                    loadProfileData={loadProfileData}
                  />
                )}
              </div>

              {data.pagination && (
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={data.pagination.totalPages}
                  pageSize={data.pagination.limit}
                  totalItems={data.pagination.totalPosts}
                  pageSizeOptions={[5, 10, 20, 50]}
                  disabled={loading}
                  onPageChange={selectPage}
                  onPageSizeChange={selectPageSize}
                  className="mt-8"
                />
              )}
            </>
          )}
          {activeSection === "following" && <ProfileFollowing followingUsers={data.followingUsers} token={token} setData={setData} />}
          {activeSection === "favorites" && <ProfileFavorites favoritePosts={data.favoritePosts} token={token} setData={setData} />}
        </div>
      </div>
      <ProfilePageSrOnlySupplement />
    </section >
  );
}
