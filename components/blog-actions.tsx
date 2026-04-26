"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, Link2, Share2, Star } from "lucide-react";
import { getBlogReactions, toggleBlogFavorite, toggleBlogLike, type BlogReactionState } from "@/lib/api";

type BlogActionsProps = {
  slug: string;
  initialLikesCount: number;
  initialFavoritesCount: number;
};

const baseButtonClass =
  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm max-sm:text-xs max-sm:gap-1 max-sm:py-1.5 max-sm:px-3 font-semibold transition disabled:pointer-events-none disabled:opacity-60";

function getBlogUrl(slug: string) {
  if (typeof window === "undefined") {
    return "";
  }

  return `${window.location.origin}/blog/${slug}`;
}

export function BlogActions({ slug, initialLikesCount, initialFavoritesCount }: BlogActionsProps) {
  const [reactionState, setReactionState] = useState<BlogReactionState>({
    likesCount: initialLikesCount,
    favoritesCount: initialFavoritesCount,
    isLiked: false,
    isFavorited: false,
    canReact: true
  });
  const [message, setMessage] = useState("");
  const [isLiking, setIsLiking] = useState(false);
  const [isFavoriting, setIsFavoriting] = useState(false);
  const likeLockRef = useRef(false);
  const favoriteLockRef = useRef(false);

  useEffect(() => {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      return;
    }
    const authToken = token;

    async function loadReactions() {
      try {
        const state = await getBlogReactions(slug, authToken);
        setReactionState(state);
      } catch {
        // Keep post payload counts as fallback.
      }
    }

    loadReactions();
  }, [slug]);

  const shareUrl = useMemo(() => getBlogUrl(slug), [slug]);

  async function handleLike() {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      setMessage("Please login to like this blog.");
      return;
    }

    if (reactionState.canReact === false) {
      setMessage("You cannot like your own blog.");
      return;
    }

    if (likeLockRef.current || isLiking) {
      return;
    }

    likeLockRef.current = true;
    setIsLiking(true);
    setMessage("");

    try {
      const state = await toggleBlogLike(slug, token);
      setReactionState(state);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to update like.");
    } finally {
      likeLockRef.current = false;
      setIsLiking(false);
    }
  }

  async function handleFavorite() {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      setMessage("Please login to save this blog as favorite.");
      return;
    }

    if (reactionState.canReact === false) {
      setMessage("You cannot favorite your own blog.");
      return;
    }

    if (favoriteLockRef.current || isFavoriting) {
      return;
    }

    favoriteLockRef.current = true;
    setIsFavoriting(true);
    setMessage("");

    try {
      const state = await toggleBlogFavorite(slug, token);
      setReactionState(state);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to update favorite.");
    } finally {
      favoriteLockRef.current = false;
      setIsFavoriting(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setMessage("Blog link copied.");
    } catch {
      setMessage("Unable to copy link on this browser.");
    }
  }

  async function handleShare() {
    if (!shareUrl) {
      return;
    }

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "OrangeType Blog",
          url: shareUrl
        });
        setMessage("Shared successfully.");
        return;
      } catch {
        // If user cancels share, keep silent.
      }
    }

    await handleCopyLink();
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        {
          reactionState.canReact && (
            <>
              <button
                type="button"
                onClick={handleLike}
                disabled={isLiking}
                className={`${baseButtonClass} ${reactionState.isLiked
                  ? "border-orange bg-orange/10 text-orange"
                  : "border-slate-300 bg-white text-slate-700 hover:border-orange hover:text-orange"
                  }`}
              >
                <Heart className={`h-4 w-4 max-sm:h-3 max-sm:w-3 ${reactionState.isLiked ? "fill-orange" : ""}`} />
                {isLiking ? "Updating..." : `Like (${reactionState.likesCount})`}
              </button>
              <button
                type="button"
                onClick={handleFavorite}
                disabled={isFavoriting}
                className={`${baseButtonClass} ${reactionState.isFavorited
                  ? "border-orange bg-orange/10 text-orange"
                  : "border-slate-300 bg-white text-slate-700 hover:border-orange hover:text-orange"
                  }`}
              >
                <Star className={`h-4 w-4 max-sm:h-3 max-sm:w-3 ${reactionState.isFavorited ? "fill-orange" : ""}`} />
                {isFavoriting ? "Updating..." : `Favorite (${reactionState.favoritesCount})`}
              </button>
            </>
          )
        }

        <button
          type="button"
          onClick={handleShare}
          className={`${baseButtonClass} border-slate-300 bg-white text-slate-700 hover:border-orange hover:text-orange`}
        >
          <Share2 className="h-4 w-4 max-sm:h-3 max-sm:w-3" />
          Share
        </button>
        <button
          type="button"
          onClick={handleCopyLink}
          className={`${baseButtonClass} border-slate-300 bg-white text-slate-700 hover:border-orange hover:text-orange`}
        >
          <Link2 className="h-4 w-4 max-sm:h-3 max-sm:w-3" />
          Copy Link
        </button>
      </div>
      {message && <p className="mt-3 text-sm text-slate-600">{message}</p>}
    </div>
  );
}
