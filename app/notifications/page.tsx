"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteNotification, getNotifications, markNotificationRead } from "@/lib/api";
import { NotificationItem } from "@/lib/types";
import { ArrowDownUp, Bell, CalendarRange, LoaderCircle, X } from "lucide-react";
import { motion } from "framer-motion";
import { NotificationContent } from "@/components/notification-content";
import { useToast } from "@/components/toast-provider";

type DateRangeValue = "all" | "days:7" | "days:14" | "days:30" | "days:60" | "days:90" | `year:${number}`;

function getDateRangeBounds(value: DateRangeValue) {
  if (value === "all") return { startDate: undefined, endDate: undefined };

  if (value.startsWith("days:")) {
    const days = Number(value.split(":")[1]);
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (days - 1));
    return { startDate: startDate.toISOString(), endDate: undefined };
  }

  const year = Number(value.split(":")[1]);
  const startDate = new Date(year, 0, 1, 0, 0, 0, 0);
  const endDate = new Date(year, 11, 31, 23, 59, 59, 999);
  return { startDate: startDate.toISOString(), endDate: endDate.toISOString() };
}

export default function NotificationsPage() {
  const router = useRouter();
  const toast = useToast();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [dateRange, setDateRange] = useState<DateRangeValue>("all");
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [deletingNotificationId, setDeletingNotificationId] = useState<string | null>(null);

  useEffect(() => {
    const currentFilter = new URLSearchParams(window.location.search).get("filter");
    setFilter(currentFilter === "unread" ? "unread" : "all");
  }, []);

  useEffect(() => {
    let isCancelled = false;
    const token = window.localStorage.getItem("orangetype_token");
    if (!token) {
      router.push("/login");
      return;
    }

    async function load() {
      try {
        const dateRangeBounds = getDateRangeBounds(dateRange);
        const result = await getNotifications(token!, {
          ...dateRangeBounds,
          sort: sortOrder
        });
        if (!isCancelled) {
          setNotifications(result.notifications || []);
          setAvailableYears(result.availableYears || []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    void load();
    return () => { isCancelled = true; };
  }, [dateRange, router, sortOrder]);

  function handleNotificationClick(notification: NotificationItem) {
    const token = window.localStorage.getItem("orangetype_token");

    if (token && !notification.isRead) {
      setNotifications((current) => current.map((item) => item._id === notification._id ? { ...item, isRead: true } : item));
      void markNotificationRead(notification._id, token)
        .then(() => window.dispatchEvent(new Event("orangetype-notifications-change")))
        .catch(() => undefined);
    }

    if (notification.blog?.slug && notification.type !== "follow") {
      const commentHash = notification.comment?._id ? `#comment-${notification.comment._id}` : "";
      router.push(`/blog/${notification.blog.slug}${commentHash}`);
      return;
    }

    router.push(`/u/${notification.actor.publicId}`);
  }

  async function handleDeleteNotification(notification: NotificationItem) {
    if (!window.confirm("Delete this notification?")) return;
    const token = window.localStorage.getItem("orangetype_token");
    if (!token) {
      router.push("/login");
      return;
    }

    setDeletingNotificationId(notification._id);
    try {
      await deleteNotification(notification._id, token);
      setNotifications((current) => current.filter((item) => item._id !== notification._id));
      window.dispatchEvent(new Event("orangetype-notifications-change"));
      toast.success("Notification deleted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the notification.");
    } finally {
      setDeletingNotificationId(null);
    }
  }

  const visibleNotifications = useMemo(() => {
    const bounds = getDateRangeBounds(dateRange);
    const startTime = bounds.startDate ? new Date(bounds.startDate).getTime() : null;
    const endTime = bounds.endDate ? new Date(bounds.endDate).getTime() : null;

    return notifications
      .filter((notification) => filter === "all" || !notification.isRead)
      .filter((notification) => {
        const createdTime = new Date(notification.createdAt).getTime();
        if (Number.isNaN(createdTime)) return dateRange === "all";
        if (startTime !== null && createdTime < startTime) return false;
        if (endTime !== null && createdTime > endTime) return false;
        return true;
      })
      .sort((first, second) => {
        const difference = new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime();
        return sortOrder === "oldest" ? difference : -difference;
      });
  }, [dateRange, filter, notifications, sortOrder]);

  if (loading) {
    return (
      <div className="page-shell py-12 text-center text-slate-500">
        Loading notifications...
      </div>
    );
  }

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;
  const hasDateFilter = dateRange !== "all";

  function changeFilter(nextFilter: "all" | "unread") {
    setFilter(nextFilter);
    router.push(nextFilter === "unread" ? "/notifications?filter=unread" : "/notifications", { scroll: false });
  }

  return (
    <section className="py-12 sm:py-16">
      <div className="page-shell max-w-5xl">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-orange-700">Your activity</p>
              <h1 className="mt-2 font-display text-4xl font-bold tracking-[-0.03em] text-stone-950 sm:text-5xl">Notifications</h1>
              <p className="mt-3 text-base text-stone-600">Updates about your stories and the people you follow.</p>
            </div>
            {unreadCount > 0 && (
              <div className="flex items-center gap-3 rounded-2xl bg-orange-50 px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-orange-700"><Bell className="h-4 w-4" /></span>
                <div><p className="text-lg font-bold text-stone-950">{unreadCount}</p><p className="text-xs text-stone-500">Unread</p></div>
              </div>
            )}
          </div>

          <div className="mt-10">
            <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="inline-flex self-start rounded-full bg-stone-100 p-1" aria-label="Notification filters">
                {(["all", "unread"] as const).map((option) => {
                  const isActive = filter === option;

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => changeFilter(option)}
                      aria-pressed={isActive}
                      className={`relative min-h-10 shrink-0 rounded-full px-5 text-sm font-semibold capitalize transition-colors ${isActive ? "text-white" : "text-stone-500 hover:text-stone-900"}`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="notification-filter-active"
                          className="absolute inset-0 rounded-full bg-stone-950"
                          transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.75 }}
                        />
                      )}
                      <span className="relative z-10">
                        {option}{option === "unread" && unreadCount > 0 ? ` (${unreadCount})` : ""}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-stone-100 p-2" aria-label="Notification date and sort controls">
                <label className="flex h-9 items-center gap-2 rounded-xl bg-white px-3 text-stone-500">
                  <CalendarRange aria-hidden="true" className="h-4 w-4" />
                  <span className="sr-only">Filter notifications by date</span>
                  <select value={dateRange} onChange={(event) => setDateRange(event.target.value as DateRangeValue)} className="min-w-36 bg-transparent text-sm font-medium text-stone-800 outline-none">
                    <option value="all">All time</option>
                    <optgroup label="Recent">
                      <option value="days:7">Last 7 days</option>
                      <option value="days:14">Last 14 days</option>
                      <option value="days:30">Last 30 days</option>
                      <option value="days:60">Last 60 days</option>
                      <option value="days:90">Last 90 days</option>
                    </optgroup>
                    {availableYears.length > 0 && (
                      <optgroup label="By year">
                        {availableYears.map((year) => <option key={year} value={`year:${year}`}>{year}</option>)}
                      </optgroup>
                    )}
                  </select>
                </label>
                <label className="flex h-9 items-center gap-2 rounded-xl bg-white px-3 text-stone-500">
                  <ArrowDownUp aria-hidden="true" className="h-4 w-4" />
                  <span className="sr-only">Sort notifications</span>
                  <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as "newest" | "oldest")} className="bg-transparent text-sm font-medium text-stone-800 outline-none">
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              {visibleNotifications.length === 0 ? (
                <div className="rounded-3xl bg-stone-100 p-12 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-stone-400 shadow-sm"><Bell className="h-6 w-6" /></div>
                  <p className="font-semibold text-stone-800">{hasDateFilter ? "No notifications in this date range" : filter === "unread" ? "You’re all caught up" : "No notifications yet"}</p>
                  <p className="mt-1 text-sm text-stone-500">{hasDateFilter ? "Try expanding or clearing the selected dates." : filter === "unread" ? "There are no unread notifications." : "New activity will appear here."}</p>
                </div>
              ) : visibleNotifications.map((notification) => (
                <div key={notification._id} className="group relative">
                  <button onClick={() => handleNotificationClick(notification)} disabled={deletingNotificationId === notification._id} className={`relative flex w-full items-start gap-4 overflow-hidden rounded-2xl p-5 pr-16 text-left transition-colors disabled:cursor-wait disabled:opacity-60 ${notification.isRead ? "bg-stone-50 hover:bg-stone-100" : "bg-orange-50 hover:bg-orange-100/70"}`}>
                    {!notification.isRead && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600" />}
                    <NotificationContent notification={notification} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteNotification(notification)}
                    disabled={deletingNotificationId === notification._id}
                    className="absolute right-5 top-5 flex h-6 w-6 items-center justify-center text-stone-400 opacity-100 transition-[color,opacity,transform] hover:text-rose-600 focus-visible:opacity-100 focus-visible:outline-none disabled:cursor-wait sm:translate-x-1 sm:opacity-0 sm:group-hover:translate-x-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-x-0 sm:group-focus-within:opacity-100"
                    aria-label="Delete notification"
                    title="Delete notification"
                  >
                    {deletingNotificationId === notification._id ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : <X aria-hidden="true" className="h-5 w-5" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
      </div>
    </section>
  );
}
