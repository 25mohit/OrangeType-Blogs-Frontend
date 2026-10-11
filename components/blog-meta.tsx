import { CalendarDays, Clock3, Eye } from "lucide-react";
import { formatPublishedDate, formatPublishedDateTime } from "@/lib/format-date";

type BlogMetaProps = {
  createdAt?: string;
  readTime?: string;
  views?: number;
  dateLabel?: string;
  showDate?: boolean;
  showReadTime?: boolean;
  showViews?: boolean;
  className?: string;
};

export function BlogMeta({
  createdAt,
  readTime,
  views,
  dateLabel = "Published",
  showDate = true,
  showReadTime = true,
  showViews = true,
  className = "",
}: BlogMetaProps) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-stone-500 ${className}`}>
      {showDate && createdAt && (
        <span className="inline-flex items-center gap-1.5 font-medium" title={`${dateLabel} ${formatPublishedDateTime(createdAt)}`}>
          <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className="sr-only">{dateLabel}: </span>
          <time dateTime={createdAt}>{formatPublishedDate(createdAt)}</time>
        </span>
      )}
      {showReadTime && readTime && (
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0" />
          {readTime}
        </span>
      )}
      {showViews && typeof views === "number" && (
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Eye aria-hidden="true" className="h-4 w-4 shrink-0" />
          {views.toLocaleString()} <span>{views === 1 ? "view" : "views"}</span>
        </span>
      )}
    </div>
  );
}
