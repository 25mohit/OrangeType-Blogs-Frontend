"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getNotifications, markNotificationRead } from "@/lib/api";
import { NotificationItem } from "@/lib/types";
import { Bell } from "lucide-react";
import { motion } from "framer-motion";
import { NotificationContent } from "@/components/notification-content";

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    const currentFilter = new URLSearchParams(window.location.search).get("filter");
    setFilter(currentFilter === "unread" ? "unread" : "all");
    const token = window.localStorage.getItem("orangetype_token");
    if (!token) {
      router.push("/login");
      return;
    }

    async function load() {
      try {
        const result = await getNotifications(token!);
        setNotifications(result.notifications || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [router]);

  function handleNotificationClick(notification: NotificationItem) {
    const token = window.localStorage.getItem("orangetype_token");

    if (token && !notification.isRead) {
      setNotifications((current) => current.map((item) => item._id === notification._id ? { ...item, isRead: true } : item));
      void markNotificationRead(notification._id, token).catch(() => undefined);
    }

    if (notification.blog?.slug && notification.type !== "follow") {
      const commentHash = notification.comment?._id ? `#comment-${notification.comment._id}` : "";
      router.push(`/blog/${notification.blog.slug}${commentHash}`);
      return;
    }

    router.push(`/u/${notification.actor.publicId}`);
  }

  if (loading) {
    return (
      <div className="page-shell py-12 text-center text-slate-500">
        Loading notifications...
      </div>
    );
  }

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;
  const visibleNotifications = filter === "unread"
    ? notifications.filter((notification) => !notification.isRead)
    : notifications;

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
            <div className="mb-6 inline-flex rounded-full bg-stone-100 p-1" aria-label="Notification filters">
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

            <div className="space-y-2">
              {visibleNotifications.length === 0 ? (
                <div className="rounded-3xl bg-stone-100 p-12 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-stone-400 shadow-sm"><Bell className="h-6 w-6" /></div>
                  <p className="font-semibold text-stone-800">{filter === "unread" ? "You’re all caught up" : "No notifications yet"}</p>
                  <p className="mt-1 text-sm text-stone-500">{filter === "unread" ? "There are no unread notifications." : "New activity will appear here."}</p>
                </div>
              ) : visibleNotifications.map((notification) => (
                <button key={notification._id} onClick={() => handleNotificationClick(notification)} className={`relative flex w-full items-start gap-4 overflow-hidden rounded-2xl p-5 text-left transition-colors ${notification.isRead ? "bg-stone-50 hover:bg-stone-100" : "bg-orange-50 hover:bg-orange-100/70"}`}>
                  {!notification.isRead && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange-600" />}
                  <NotificationContent notification={notification} />
                </button>
              ))}
            </div>
          </div>
      </div>
    </section>
  );
}
