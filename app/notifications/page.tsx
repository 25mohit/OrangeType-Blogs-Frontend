"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getNotifications, markNotificationRead } from "@/lib/api";
import { NotificationItem } from "@/lib/types";
import moment from "moment";
import { Bell, ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");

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

  async function handleNotificationClick(notification: NotificationItem) {
    const token = window.localStorage.getItem("orangetype_token");

    if (token && !notification.isRead) {
      setProcessingId(notification._id);
      try {
        await markNotificationRead(notification._id, token);
        setNotifications((current) =>
          current.map((item) => (item._id === notification._id ? { ...item, isRead: true } : item))
        );
      } catch (error) {
        console.error(error);
      } finally {
        setProcessingId("");
      }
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

  return (
    <div className="bg-slate-50/50 min-h-screen py-8 sm:py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => router.back()}
            className="h-10 w-10 flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-brand hover:border-brand transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
        </div>

        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="premium-card p-12 text-center">
              <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <Bell className="h-8 w-8" />
              </div>
              <p className="text-slate-600">No notifications yet.</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <button
                key={notification._id}
                onClick={() => handleNotificationClick(notification)}
                disabled={processingId === notification._id}
                className={`w-full premium-card p-5 text-left flex items-start gap-4 transition-all hover:scale-[1.01] ${
                  notification.isRead ? "opacity-75" : "border-brand/20 bg-brand/[0.02]"
                }`}
              >
                <div className={`mt-1 h-3 w-3 rounded-full shrink-0 ${
                  notification.isRead ? "bg-slate-200" : "bg-orange-600"
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-slate-900 font-medium leading-relaxed">
                    {notification.message}
                  </p>
                  <p className="text-xs text-slate-500 mt-2 font-medium">
                    {moment(notification.createdAt).fromNow()}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
