"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getNotifications, markNotificationRead } from "@/lib/api";
import { NotificationItem } from "@/lib/types";
import { Bell, ChevronLeft } from "lucide-react";
import { NotificationContent } from "@/components/notification-content";

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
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

    if ((notification.type === "comment" || notification.type === "like" || notification.type === "favorite") && notification.blog?.slug) {
      router.push(`/blog/${notification.blog.slug}`);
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

  return (
    <section className="bg-gradient-to-b from-orange-50/60 via-white to-white py-10 sm:py-16">
      <div className="page-shell max-w-5xl">
        <div className="overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-6 border-b border-slate-100 bg-gradient-to-r from-orange-50 to-rose-50/50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div className="flex items-start gap-4">
              <button onClick={() => router.back()} aria-label="Go back" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-orange-200 bg-white text-slate-700 transition hover:border-orange-400 hover:text-orange-700">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-600">Your activity</p>
                <h1 className="mt-1 font-display text-3xl font-bold text-slate-950 sm:text-4xl">Notifications</h1>
                <p className="mt-2 text-sm text-slate-600">Updates about your stories and community.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-orange-100 bg-white/80 px-4 py-3 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-orange-700"><Bell className="h-4 w-4" /></span>
              <div><p className="text-lg font-bold text-slate-900">{unreadCount}</p><p className="text-xs text-slate-500">Unread</p></div>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            <div className="mb-6 inline-flex rounded-2xl bg-slate-100 p-1.5" aria-label="Notification filters">
              {(["all", "unread"] as const).map((option) => (
                <button key={option} type="button" onClick={() => setFilter(option)} aria-pressed={filter === option} className={`rounded-xl px-5 py-2 text-sm font-semibold capitalize transition ${filter === option ? "bg-white text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}>
                  {option}{option === "unread" ? ` (${unreadCount})` : ""}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {visibleNotifications.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-12 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm"><Bell className="h-6 w-6" /></div>
                  <p className="font-semibold text-slate-800">{filter === "unread" ? "You’re all caught up" : "No notifications yet"}</p>
                  <p className="mt-1 text-sm text-slate-500">{filter === "unread" ? "There are no unread notifications." : "New activity will appear here."}</p>
                </div>
              ) : visibleNotifications.map((notification) => (
                <button key={notification._id} onClick={() => handleNotificationClick(notification)} className={`relative flex w-full items-start gap-4 overflow-hidden rounded-2xl border p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${notification.isRead ? "border-slate-200 bg-white" : "border-orange-200 bg-orange-50/60 shadow-sm"}`}>
                  {!notification.isRead && <span className="absolute inset-y-0 left-0 w-1 bg-orange-500" />}
                  <NotificationContent notification={notification} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
