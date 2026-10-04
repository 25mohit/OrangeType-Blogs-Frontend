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
import { BookOpenText, Heart, Users } from "lucide-react";

const buttonClassForSmallScreen = 'max-sm:text-xs max-sm:py-2 max-sm:px-3 h-fit'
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
        limit: 10
      });
      setData(result);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }, [token, activeBlogTab, selectedCategory, currentPage]);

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

  const scheduled = useMemo(() => data?.posts.filter((post) => post.status === "scheduled") || [], [data]);

  if (loading && !data) {
    return (
      <section className="page-shell py-14 max-sm:py-7">
        <div className="section-card p-8 text-sm text-slate-600">Loading your profile...</div>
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

  const currentTabCount = activeBlogTab === "published" ? (data?.stats?.published || 0) :
    activeBlogTab === "draft" ? (data?.stats?.drafts || 0) :
      activeBlogTab === "scheduled" ? (data?.stats?.scheduled || 0) :
        (data?.stats?.inactive || 0);
  const profileSections = [
    { id: "blogs" as const, label: "Blogs", count: (data.stats.published || 0) + (data.stats.drafts || 0) + (data.stats.scheduled || 0) + (data.stats.inactive || 0), Icon: BookOpenText },
    { id: "favorites" as const, label: "Favorites", count: data.favoritePosts.length, Icon: Heart },
    { id: "following" as const, label: "Following", count: data.followingUsers.length, Icon: Users },
  ];

  return (
    <section className="page-shell py-14 max-sm:py-7">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
        <ProfileLeftSide data={data} />
        <div className="space-y-6">
          {error && <div className="section-card p-4 text-sm text-rose-700">{error}</div>}
          <nav aria-label="Profile sections" className="grid gap-3 sm:grid-cols-3">
            {profileSections.map(({ id, label, count, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => selectSection(id)}
                aria-current={activeSection === id ? "page" : undefined}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${activeSection === id ? "border-orange-600 bg-orange-600 text-white shadow-lg shadow-orange-500/20" : "border-slate-200 bg-white text-slate-700 hover:border-orange-200 hover:bg-orange-50/50"}`}
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${activeSection === id ? "bg-white/15" : "bg-slate-100 text-slate-500"}`}><Icon className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{label}</span><span className={`block text-xs ${activeSection === id ? "text-orange-100" : "text-slate-400"}`}>{count} {count === 1 ? "item" : "items"}</span></span>
              </button>
            ))}
          </nav>

          {activeSection === "blogs" && (
            <>
              <ProfileTabs
                activeBlogTab={activeBlogTab}
                setActiveBlogTab={setActiveBlogTab}
                data={data}
                buttonClassForSmallScreen={buttonClassForSmallScreen}
                currentTabCount={currentTabCount}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                setCurrentPage={setCurrentPage}
              />
              <div id="profile-blog-results" className={`scroll-mt-28 transition-opacity duration-200 ${loading ? "pointer-events-none opacity-55" : ""}`} aria-busy={loading}>
                {activeBlogTab === "scheduled" ? (
                  <ProfileScheduled posts={scheduled} token={token} setError={setError} loadProfileData={loadProfileData} />
                ) : (
                  <BlogGroup
                    title={activeBlogTab === "draft" ? "Draft Blogs" : activeBlogTab === "published" ? "Published Blogs" : "Inactive Blogs"}
                    description={activeBlogTab === "draft" ? "Continue editing or publish drafts from preview." : activeBlogTab === "published" ? "These blogs are live and visible publicly on the platform." : "These blogs are stored but not currently active on the public site."}
                    posts={data?.posts || []}
                    emptyText={activeBlogTab === "draft" ? "You have no draft blogs yet." : activeBlogTab === "published" ? "You have not published any blogs yet." : "You have no inactive blogs."}
                    token={token}
                    loadProfileData={loadProfileData}
                    setError={setError}
                  />
                )}
              </div>

              {data.pagination && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8 py-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <button
                onClick={() => selectPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1 || loading}
                className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none"
              >
                Previous
              </button>
              <span className="text-sm font-semibold text-slate-600">
                Page {currentPage} of {data.pagination.totalPages}
              </span>
              <button
                onClick={() => selectPage(Math.min(data.pagination!.totalPages, currentPage + 1))}
                disabled={currentPage === data.pagination.totalPages || loading}
                className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none"
              >
                Next
              </button>
            </div>
              )}
            </>
          )}
          {activeSection === "following" && <ProfileFollowing followingUsers={data.followingUsers} token={token} setError={setError} setData={setData} buttonClassForSmallScreen={buttonClassForSmallScreen} />}
          {activeSection === "favorites" && <ProfileFavorites favoritePosts={data.favoritePosts} token={token} setError={setError} setData={setData} buttonClassForSmallScreen={buttonClassForSmallScreen} />}
        </div>
      </div >
      <ProfilePageSrOnlySupplement />
    </section >
  );
}
