"use client";

import { useState } from "react";
import { Bookmark, Heart, MessageCircle, UserPlus } from "lucide-react";
import moment from "moment";
import { NotificationItem } from "@/lib/types";

const notificationAppearance = {
  like: {
    Icon: Heart,
    containerClass: "bg-rose-100 text-rose-600",
    iconClass: "fill-current"
  },
  commentLike: {
    Icon: Heart,
    containerClass: "bg-rose-100 text-rose-600",
    iconClass: "fill-current"
  },
  favorite: {
    Icon: Bookmark,
    containerClass: "bg-amber-100 text-amber-700",
    iconClass: "fill-current"
  },
  comment: {
    Icon: MessageCircle,
    containerClass: "bg-sky-100 text-sky-700",
    iconClass: ""
  },
  follow: {
    Icon: UserPlus,
    containerClass: "bg-emerald-100 text-emerald-700",
    iconClass: ""
  }
} satisfies Record<NotificationItem["type"], {
  Icon: typeof Heart;
  containerClass: string;
  iconClass: string;
}>;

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
  const appearance = notificationAppearance[notification.type];
  const Icon = appearance.Icon;
  const [avatarFailed, setAvatarFailed] = useState(false);
  const showAvatar = Boolean(notification.actor.avatar) && !avatarFailed;

  return (
    <>
      <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full ${compact ? "h-8 w-8" : "h-11 w-11"} ${showAvatar ? "bg-stone-100" : appearance.containerClass} ${notification.isRead ? "opacity-80" : ""}`}>
        {showAvatar ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={notification.actor.avatar} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" onError={() => setAvatarFailed(true)} />
        ) : (
          <Icon aria-hidden="true" className={`${compact ? "h-4 w-4" : "h-5 w-5"} ${appearance.iconClass}`} />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium leading-6 text-slate-700">
          <span className="font-bold text-slate-950">{actorName}</span>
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
