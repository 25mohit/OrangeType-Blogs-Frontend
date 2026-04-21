"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import DatePicker from "react-datepicker";
import { ProfilePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { getProfile, schedulePost, toggleBlogFavorite, toggleFollow, updateBlogStatus } from "@/lib/api";
import { BlogPost, ProfileResponse } from "@/lib/types";

const buttonClassForSmallScreen = 'max-sm:text-xs max-sm:py-2 max-sm:px-3 h-fit'
type BlogTab = "draft" | "scheduled" | "published" | "inactive";

function getTabFromParam(value: string | null): BlogTab | null {
  if (value === "draft" || value === "scheduled" || value === "published" || value === "inactive") {
    return value;
  }

  return null;
}

function BlogGroup({
  title,
  description,
  posts,
  emptyText,
  onStatusChange,
  processingSlug
}: {
  title: string;
  description: string;
  posts: BlogPost[];
  emptyText: string;
  onStatusChange: (slug: string, status: "inactive" | "published") => void;
  processingSlug: string;
}) {
  return (
    <section className="section-card p-8 max-sm:p-4">
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
      </div>
      {posts.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">{emptyText}</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <article key={post._id} className="rounded-2xl 
              border border-slate-200 
              p-5

              max-sm:border-0 
              max-sm:border-y 
              max-sm:border-slate-200 
              max-sm:rounded-none 
              max-sm:px-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-orange">{post.category}</p>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                  {post.status}
                </span>
              </div>
              <Link
                href={post.status === "published" ? `/blog/${post.slug}` : `/preview/${post.slug}`}
                className="mt-3 block text-xl font-semibold text-ink transition hover:text-orange"
              >
                {post.title}
              </Link>
              <p className="mt-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                <span>{post.readTime}</span>
                <span>{post.views.toLocaleString()} views</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={post.status === "published" ? `/blog/${post.slug}` : `/preview/${post.slug}`}
                  className={`rounded-full border border-slate-300 px-4 py-2 text-sm ${buttonClassForSmallScreen} font-semibold text-slate-700 transition hover:border-orange hover:text-orange`}>
                  {post.status === "published" ? "View Blog" : post.status === "draft" ? "Open Draft" : "Open Preview"}
                </Link>
                <Link
                  href={`/edit/${post.slug}`}
                  className={`rounded-full border border-slate-300 px-4 py-2 text-sm ${buttonClassForSmallScreen} font-semibold text-slate-700 transition hover:border-orange hover:text-orange`}>
                  Edit Blog
                </Link>
                {post.status === "published" && (
                  <button
                    type="button"
                    onClick={() => onStatusChange(post.slug, "inactive")}
                    disabled={processingSlug === post.slug}
                    className={`rounded-full bg-ink px-4 py-2 text-sm ${buttonClassForSmallScreen} font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60`}>
                    {processingSlug === post.slug ? "Updating..." : "Move to Inactive"}
                  </button>
                )}
                {post.status === "inactive" && (
                  <button
                    type="button"
                    onClick={() => onStatusChange(post.slug, "published")}
                    disabled={processingSlug === post.slug}
                    className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
                  >
                    {processingSlug === post.slug ? "Updating..." : "Publish Again"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [processingSlug, setProcessingSlug] = useState("");
  const [processingFavoriteSlug, setProcessingFavoriteSlug] = useState("");
  const [processingFollowPublicId, setProcessingFollowPublicId] = useState("");
  const [processingScheduleSlug, setProcessingScheduleSlug] = useState("");
  const [scheduleValues, setScheduleValues] = useState<Record<string, Date | null>>({});
  const [activeBlogTab, setActiveBlogTab] = useState<BlogTab>("published");
  const statusLockRef = useRef(false);
  const favoriteLockRef = useRef(false);
  const followLockRef = useRef(false);
  const scheduleLockRef = useRef(false);

  useEffect(() => {
    const storedToken = window.localStorage.getItem("orangetype_token");

    if (!storedToken) {
      router.push("/login");
      return;
    }

    const authToken = storedToken;
    setToken(authToken);

    async function loadProfile() {
      try {
        const result = await getProfile(authToken);
        setData(result);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  useEffect(() => {
    const tabFromUrl = getTabFromParam(searchParams.get("tab"));

    if (tabFromUrl && tabFromUrl !== activeBlogTab) {
      setActiveBlogTab(tabFromUrl);
      return;
    }

    if (!tabFromUrl && activeBlogTab !== "published") {
      setActiveBlogTab("published");
    }
  }, [searchParams, activeBlogTab]);

  function handleTabChange(nextTab: BlogTab) {
    setActiveBlogTab(nextTab);

    const params = new URLSearchParams(searchParams.toString());
    if (nextTab === "published") {
      params.delete("tab");
    } else {
      params.set("tab", nextTab);
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  async function handleStatusChange(slug: string, status: "inactive" | "published") {
    if (!token || statusLockRef.current) {
      return;
    }

    statusLockRef.current = true;
    setProcessingSlug(slug);
    setError("");

    try {
      const result = await updateBlogStatus(token, slug, status);

      setData((current) => {
        if (!current) {
          return current;
        }

        const nextPosts = current.posts.map((post) =>
          post.slug === slug ? { ...post, status: result.blog.status } : post
        );

        return {
          ...current,
          posts: nextPosts,
          stats: {
            drafts: nextPosts.filter((post) => post.status === "draft").length,
            scheduled: nextPosts.filter((post) => post.status === "scheduled").length,
            published: nextPosts.filter((post) => post.status === "published").length,
            inactive: nextPosts.filter((post) => post.status === "inactive").length,
            totalViews: nextPosts.reduce((sum, post) => sum + post.views, 0),
            followers: current.stats.followers,
            following: current.stats.following
          }
        };
      });
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Unable to update blog status.");
    } finally {
      statusLockRef.current = false;
      setProcessingSlug("");
    }
  }

  async function handleRemoveFavorite(slug: string) {
    if (!token || favoriteLockRef.current) {
      return;
    }

    favoriteLockRef.current = true;
    setProcessingFavoriteSlug(slug);
    setError("");

    try {
      await toggleBlogFavorite(slug, token);

      setData((current) => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          favoritePosts: current.favoritePosts.filter((post) => post.slug !== slug)
        };
      });
    } catch (favoriteError) {
      setError(favoriteError instanceof Error ? favoriteError.message : "Unable to remove favorite blog.");
    } finally {
      favoriteLockRef.current = false;
      setProcessingFavoriteSlug("");
    }
  }

  async function handleUnfollow(publicId: string) {
    if (!token || followLockRef.current) {
      return;
    }

    followLockRef.current = true;
    setProcessingFollowPublicId(publicId);
    setError("");

    try {
      const result = await toggleFollow(publicId, token);

      if (!result.isFollowing) {
        setData((current) => {
          if (!current) {
            return current;
          }

          return {
            ...current,
            stats: {
              ...current.stats,
              following: Math.max(0, current.stats.following - 1)
            },
            followingUsers: current.followingUsers.filter((user) => user.publicId !== publicId)
          };
        });
      }
    } catch (followError) {
      setError(followError instanceof Error ? followError.message : "Unable to update follow status.");
    } finally {
      followLockRef.current = false;
      setProcessingFollowPublicId("");
    }
  }

  function toDatePickerValue(dateInput?: string | null) {
    if (!dateInput) {
      return null;
    }

    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return date;
  }

  function formatDateTimeMMDDYY(dateInput?: string | null) {
    if (!dateInput) {
      return "Not set";
    }

    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) {
      return "Not set";
    }

    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const yyyy = String(date.getFullYear());
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    const hourText = String(hours).padStart(2, "0");
    return `${mm}-${dd}-${yyyy} ${hourText}:${minutes} ${period}`;
  }

  async function handleReschedule(post: BlogPost) {
    if (!token || scheduleLockRef.current) {
      return;
    }

    const selectedDate = scheduleValues[post.slug] ?? toDatePickerValue(post.scheduledFor);

    if (!selectedDate) {
      setError("Please choose a valid schedule date and time.");
      return;
    }

    if (Number.isNaN(selectedDate.getTime())) {
      setError("Please choose a valid schedule date and time.");
      return;
    }

    scheduleLockRef.current = true;
    setProcessingScheduleSlug(post.slug);
    setError("");

    try {
      const result = await schedulePost(post.slug, token, selectedDate.toISOString());

      setData((current) => {
        if (!current) {
          return current;
        }

        const nextPosts = current.posts.map((item) =>
          item.slug === post.slug ? { ...item, ...result.blog } : item
        );

        return {
          ...current,
          posts: nextPosts,
          stats: {
            drafts: nextPosts.filter((item) => item.status === "draft").length,
            scheduled: nextPosts.filter((item) => item.status === "scheduled").length,
            published: nextPosts.filter((item) => item.status === "published").length,
            inactive: nextPosts.filter((item) => item.status === "inactive").length,
            totalViews: nextPosts.reduce((sum, item) => sum + item.views, 0),
            followers: current.stats.followers,
            following: current.stats.following
          }
        };
      });
      setScheduleValues((current) => ({
        ...current,
        [post.slug]: toDatePickerValue(result.blog.scheduledFor)
      }));
    } catch (scheduleError) {
      setError(scheduleError instanceof Error ? scheduleError.message : "Unable to reschedule this blog.");
    } finally {
      scheduleLockRef.current = false;
      setProcessingScheduleSlug("");
    }
  }

  const drafts = useMemo(() => data?.posts.filter((post) => post.status === "draft") || [], [data]);
  const published = useMemo(() => data?.posts.filter((post) => post.status === "published") || [], [data]);
  const inactive = useMemo(() => data?.posts.filter((post) => post.status === "inactive") || [], [data]);
  const scheduled = useMemo(() => data?.posts.filter((post) => post.status === "scheduled") || [], [data]);
  const activePosts =
    activeBlogTab === "draft"
      ? drafts
      : activeBlogTab === "scheduled"
        ? scheduled
        : activeBlogTab === "published"
          ? published
          : inactive;

  if (loading) {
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

  return (
    <section className="page-shell py-14 max-sm:py-7">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
        <aside className="section-card p-8 max-sm:p-4 lg:sticky lg:top-24 lg:self-start">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange/15 font-display text-2xl font-semibold text-orange">
            {data.user.name.slice(0, 2).toUpperCase()}
          </div>
          <h1 className="mt-5 font-display text-4xl font-semibold text-ink">{data.user.name}</h1>
          <p className="mt-2 text-sm font-medium text-slate-500">Public ID: {data.user.publicId}</p>
          <p className="mt-3 text-sm leading-7 text-slate-600">{data.user.bio || "Update your bio from account settings."}</p>
          <div className="mt-6 grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-slate-600 sm:grid-cols-1">
            <p>Draft blogs: {data.stats.drafts}</p>
            <p>Scheduled blogs: {data.stats.scheduled}</p>
            <p>Published blogs: {data.stats.published}</p>
            <p>Inactive blogs: {data.stats.inactive}</p>
            <p>Total views: {data.stats.totalViews.toLocaleString()}</p>
            <p>Followers: {data.stats.followers.toLocaleString()}</p>
            <p>Following: {data.stats.following.toLocaleString()}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/u/${data.user.publicId}`}
              className={`rounded-full bg-ink px-5 py-3 text-sm ${buttonClassForSmallScreen} font-semibold text-white transition hover:opacity-90`}>
              View as Public
            </Link>
            <Link
              href="/account-settings"
              className={`rounded-full border border-slate-300 px-5 py-3 text-sm ${buttonClassForSmallScreen} font-semibold text-slate-700 transition hover:border-orange hover:text-orange`}>
              Account Settings
            </Link>
          </div>
        </aside>
        <div className="space-y-6">
          {error && <div className="section-card p-4 text-sm text-rose-700">{error}</div>}
          <section className="section-card p-5 sm:p-6">
            <div className="flex flex-wrap gap-3">

              <button
                type="button"
                onClick={() => handleTabChange("published")}
                className={`rounded-full px-5 py-2 text-sm ${buttonClassForSmallScreen} font-semibold transition ${activeBlogTab === "published"
                  ? "bg-ink text-white"
                  : "border border-slate-300 text-slate-700 hover:border-orange hover:text-orange"
                  }`}
              >
                Published ({published.length})
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("draft")}
                className={`rounded-full px-5 py-2 text-sm ${buttonClassForSmallScreen} font-semibold transition ${activeBlogTab === "draft" ? "bg-ink text-white" : "border border-slate-300 text-slate-700 hover:border-orange hover:text-orange"
                  }`}
              >
                Draft ({drafts.length})
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("scheduled")}
                className={`rounded-full px-5 py-2 text-sm ${buttonClassForSmallScreen} font-semibold transition ${activeBlogTab === "scheduled"
                  ? "bg-ink text-white"
                  : "border border-slate-300 text-slate-700 hover:border-orange hover:text-orange"
                  }`}
              >
                Scheduled ({scheduled.length})
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("inactive")}
                className={`rounded-full px-5 py-2 text-sm ${buttonClassForSmallScreen} font-semibold transition ${activeBlogTab === "inactive"
                  ? "bg-ink text-white"
                  : "border border-slate-300 text-slate-700 hover:border-orange hover:text-orange"
                  }`}
              >
                Inactive ({inactive.length})
              </button>
            </div>
          </section>
          {activeBlogTab === "scheduled" ? (
            <section className="section-card p-8">
              <div className="mb-6">
                <h2 className="font-display text-3xl font-semibold text-ink">Scheduled Blogs</h2>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Review all scheduled blogs and update publish timing from here.
                </p>
              </div>
              {scheduled.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">You have no scheduled blogs.</p>
              ) : (
                <div className="space-y-4">
                  {scheduled.map((post) => (
                    <article key={post._id} className="rounded-2xl border border-slate-200 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-orange">{post.category}</p>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                          Scheduled
                        </span>
                      </div>
                      <Link href={`/preview/${post.slug}`} className="mt-3 block text-xl font-semibold text-ink transition hover:text-orange">
                        {post.title}
                      </Link>
                      <p className="mt-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
                      <p className="mt-3 text-sm text-slate-500">
                        Scheduled for:{" "}
                        {formatDateTimeMMDDYY(post.scheduledFor)}
                      </p>
                      <div className="mt-4 flex flex-wrap items-end gap-3">
                        <label className="w-full max-w-[240px]">
                          <span className="mb-2 block text-sm font-medium text-slate-700">Reschedule Date</span>
                          <DatePicker
                            selected={scheduleValues[post.slug] ?? toDatePickerValue(post.scheduledFor)}
                            onChange={(value: Date | null) =>
                              setScheduleValues((current) => ({
                                ...current,
                                [post.slug]: value instanceof Date && !Number.isNaN(value.getTime()) ? value : null
                              }))
                            }
                            showTimeSelect
                            timeIntervals={15}
                            minDate={new Date()}
                            dateFormat="MM-dd-yyyy hh:mm aa"
                            placeholderText="MM-DD-YYYY hh:mm AM/PM"
                            className="profile-date-input"
                            wrapperClassName="w-full"
                            calendarClassName="profile-date-picker"
                            popperClassName="profile-date-popover"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleReschedule(post)}
                          disabled={processingScheduleSlug === post.slug}
                          className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
                        >
                          {processingScheduleSlug === post.slug ? "Updating..." : "Reschedule"}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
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
              posts={activePosts}
              emptyText={
                activeBlogTab === "draft"
                  ? "You have no draft blogs yet."
                  : activeBlogTab === "published"
                    ? "You have not published any blogs yet."
                    : "You have no inactive blogs."
              }
              onStatusChange={handleStatusChange}
              processingSlug={processingSlug}
            />
          )}
          <section className="section-card p-8 max-sm:p-4">
            <div className="mb-6">
              <h2 className="font-display text-3xl font-semibold text-ink">Following</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">People you follow on OrangeType Blogs.</p>
            </div>
            {data.followingUsers.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">You are not following anyone yet.</p>
            ) : (
              <div className="space-y-4">
                {data.followingUsers.map((user) => (
                  <article key={user._id} className="rounded-2xl 
              border border-slate-200 
              p-5

              max-sm:border-0 
              max-sm:border-y 
              max-sm:border-slate-200 
              max-sm:rounded-none 
              max-sm:px-0">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <Link href={`/u/${user.publicId}`} className="text-lg font-semibold text-ink transition hover:text-orange">
                          {user.name}
                        </Link>
                        <p className="mt-1 text-sm text-slate-600">{user.bio || "OrangeType community member"}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUnfollow(user.publicId)}
                        disabled={processingFollowPublicId === user.publicId}
                        className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
                      >
                        {processingFollowPublicId === user.publicId ? "Updating..." : "Unfollow"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
          <section className="section-card p-8 max-sm:p-4">
            <div className="mb-6">
              <h2 className="font-display text-3xl font-semibold text-ink">Favorite Blogs</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                Blogs you saved as favorites. You can remove any blog from favorites here.
              </p>
            </div>
            {data.favoritePosts.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                You have no favorite blogs yet.
              </p>
            ) : (
              <div className="space-y-4">
                {data.favoritePosts.map((post) => (
                  <article key={post._id} className="rounded-2xl 
              border border-slate-200 
              p-5

              max-sm:border-0 
              max-sm:border-y 
              max-sm:border-slate-200 
              max-sm:rounded-none 
              max-sm:px-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-orange">{post.category}</p>
                      <span className="text-sm text-slate-500">{post.views.toLocaleString()} views</span>
                    </div>
                    <Link href={`/blog/${post.slug}`} className="mt-3 block text-xl font-semibold text-ink transition hover:text-orange">
                      {post.title}
                    </Link>
                    <p className="mt-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                      <Link href={`/u/${post.author.publicId}`} className="transition hover:text-orange">
                        {post.author.name}
                      </Link>
                      <span>{post.readTime}</span>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-orange hover:text-orange"
                      >
                        View Blog
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveFavorite(post.slug)}
                        disabled={processingFavoriteSlug === post.slug}
                        className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
                      >
                        {processingFavoriteSlug === post.slug ? "Removing..." : "Remove Favorite"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div >
      <ProfilePageSrOnlySupplement />
    </section >
  );
}
