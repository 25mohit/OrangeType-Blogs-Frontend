"use client";

import Link from "next/link";
import { Dribbble, Github, Gitlab, Globe, Instagram, Linkedin, Twitter } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import DatePicker from "react-datepicker";
import moment from "moment";
import { ProfilePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { getCategories, getProfile, schedulePost, toggleBlogFavorite, toggleFollow, updateBlogStatus } from "@/lib/api";
import { BlogPost, Category, ProfileResponse } from "@/lib/types";
import ProfileTabs from "@/components/profile-tabs";
import ProfileFollowing from "@/components/profile-following";
import ProfileFavorites from "@/components/profile-favorites";
import ProfileLeftSide from "@/components/profile-left-side";
import BlogGroup from "@/components/blog-group";
import ProfileScheduled from "@/components/profile-scheduled";

const buttonClassForSmallScreen = 'max-sm:text-xs max-sm:py-2 max-sm:px-3 h-fit'
type BlogTab = "draft" | "scheduled" | "published" | "inactive";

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

    const tabFromUrl = getTabFromParam(new URLSearchParams(window.location.search).get("tab"));

    if (tabFromUrl) {
      setActiveBlogTab(tabFromUrl);
    }
  }, []);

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

  return (
    <section className="page-shell py-14 max-sm:py-7">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
        <ProfileLeftSide data={data} />
        <div className={`space-y-6 transition-opacity duration-300 ${loading ? "opacity-50 pointer-events-none" : ""}`}>
          {error && <div className="section-card p-4 text-sm text-rose-700">{error}</div>}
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
          {activeBlogTab === "scheduled" ? (
            <ProfileScheduled
              posts={scheduled}
              token={token}
              setError={setError}
              loadProfileData={loadProfileData}
            />
          ) : (
            <BlogGroup
              title={activeBlogTab === "draft" ? "Draft Blogs" : activeBlogTab === "published" ? "Published Blogs" : "Inactive Blogs"}
              description={
                activeBlogTab === "draft"
                  ? "Continue editing or publish drafts from preview."
                  : activeBlogTab === "published"
                    ? "These blogs are live and visible publicly on the platform."
                    : "These blogs are stored but not currently active on the public site."
              }
              posts={data?.posts || []}
              emptyText={
                activeBlogTab === "draft"
                  ? "You have no draft blogs yet."
                  : activeBlogTab === "published"
                    ? "You have not published any blogs yet."
                    : "You have no inactive blogs."
              }
              token={token}
              loadProfileData={loadProfileData}
              setError={setError}
            />
          )}

          {data.pagination && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8 py-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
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
                Page {currentPage} of {data.pagination.totalPages}
              </span>
              <button
                onClick={() => {
                  setCurrentPage((p) => Math.min(data.pagination!.totalPages, p + 1));
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                disabled={currentPage === data.pagination.totalPages}
                className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand disabled:opacity-40 disabled:pointer-events-none"
              >
                Next
              </button>
            </div>
          )}
          <ProfileFollowing
            followingUsers={data.followingUsers}
            token={token}
            setError={setError}
            setData={setData}
            buttonClassForSmallScreen={buttonClassForSmallScreen}
          />
          <ProfileFavorites
            favoritePosts={data.favoritePosts}
            token={token}
            setError={setError}
            setData={setData}
            buttonClassForSmallScreen={buttonClassForSmallScreen}
          />
        </div>
      </div >
      <ProfilePageSrOnlySupplement />
    </section >
  );
}
