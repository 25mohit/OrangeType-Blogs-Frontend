import { CalendarDays, Clock3, Eye } from "lucide-react";
import { formatPublishedDate } from "@/lib/format-date";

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
    <div className={`flex flex-wrap items-center gap-2 text-sm ${className}`}>
      {showDate && createdAt && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1.5 text-orange-700" title={`${dateLabel} ${formatPublishedDate(createdAt)}`}>
          <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0 text-orange-500" />
          <span className="sr-only">{dateLabel}: </span>
          <time dateTime={createdAt}>{formatPublishedDate(createdAt)}</time>
        </span>
      )}
      {showReadTime && readTime && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1.5 text-blue-700">
          <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-500" />
          {readTime}
        </span>
      )}
      {showViews && typeof views === "number" && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1.5 text-violet-700">
          <Eye aria-hidden="true" className="h-4 w-4 shrink-0 text-violet-500" />
          {views.toLocaleString()} <span className="sr-only">views</span>
        </span>
      )}
    </div>
  );
}
