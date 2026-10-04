import { Bookmark, Heart, MessageCircle, UserPlus } from "lucide-react";
import moment from "moment";
import { NotificationItem } from "@/lib/types";

export function NotificationContent({
  notification,
  compact = false,
}: {
  notification: NotificationItem;
  compact?: boolean;
}) {
  const actorName = notification.actor.name;
  const actionText = notification.message.startsWith(actorName)
    ? notification.message.slice(actorName.length)
    : ` ${notification.message}`;
  const Icon = notification.type === "like"
    ? Heart
    : notification.type === "favorite"
      ? Bookmark
      : notification.type === "comment"
        ? MessageCircle
        : UserPlus;

  return (
    <>
      <span className={`flex shrink-0 items-center justify-center rounded-full ${compact ? "h-8 w-8" : "h-11 w-11"} ${notification.isRead ? "bg-slate-100 text-slate-500" : "bg-orange-100 text-orange-700"}`}>
        <Icon aria-hidden="true" className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium leading-6 text-slate-700">
          <span className="font-bold text-orange-700">{actorName}</span>
          {actionText}
        </span>
        {notification.blog?.title && (
          <span className="mt-0.5 block truncate text-xs font-medium text-slate-500">{notification.blog.title}</span>
        )}
        <span className="mt-1 block text-xs text-slate-500" title={moment(notification.createdAt).format("D MMMM YYYY, h:mm a")}>
          {moment(notification.createdAt).fromNow()}
        </span>
      </span>
      {!notification.isRead && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-orange-600" aria-label="Unread" />}
    </>
  );
}
