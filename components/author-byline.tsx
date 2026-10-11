import Link from "next/link";
import { Avatar } from "@/components/avatar";
import type { Author } from "@/lib/types";

type AuthorBylineProps = {
  author: Pick<Author, "name" | "publicId" | "avatar">;
  size?: "sm" | "md";
  className?: string;
};

export function AuthorByline({ author, size = "sm", className = "" }: AuthorBylineProps) {
  const avatarSize = size === "md" ? "h-7 w-7" : "h-6 w-6";
  const textSize = size === "md" ? "text-sm" : "text-xs";

  return (
    <Link
      href={`/u/${author.publicId}`}
      className={`inline-flex min-w-0 items-center gap-2 font-semibold text-stone-700 transition-colors hover:text-orange-700 ${textSize} ${className}`}
    >
      <Avatar
        src={author.avatar}
        name={author.name}
        className={`${avatarSize} ring-1 ring-stone-200`}
        fallbackClassName="bg-orange-50 text-[9px] text-orange-700"
      />
      <span className="truncate">{author.name}</span>
    </Link>
  );
}
