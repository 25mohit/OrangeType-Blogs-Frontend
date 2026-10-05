"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, Link2, Share2, Star } from "lucide-react";
import { getBlogReactions, toggleBlogFavorite, toggleBlogLike, type BlogReactionState } from "@/lib/api";
import { useToast } from "@/components/toast-provider";

type BlogActionsProps = {
  slug: string;
  initialLikesCount: number;
  initialFavoritesCount: number;
};

const baseButtonClass =
  "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm max-sm:text-xs max-sm:gap-1 max-sm:px-3 font-semibold transition-colors disabled:pointer-events-none disabled:opacity-60";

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
  const toast = useToast();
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
      toast.info("Please sign in to like this blog.");
      return;
    }

    if (reactionState.canReact === false) {
      toast.info("You cannot like your own blog.");
      return;
    }

    if (likeLockRef.current || isLiking) {
      return;
    }

    likeLockRef.current = true;
    setIsLiking(true);

    try {
      const state = await toggleBlogLike(slug, token);
      setReactionState(state);
      toast.success(state.isLiked ? "Blog liked." : "Like removed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update like.");
    } finally {
      likeLockRef.current = false;
      setIsLiking(false);
    }
  }

  async function handleFavorite() {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      toast.info("Please sign in to save this blog.");
      return;
    }

    if (reactionState.canReact === false) {
      toast.info("You cannot favorite your own blog.");
      return;
    }

    if (favoriteLockRef.current || isFavoriting) {
      return;
    }

    favoriteLockRef.current = true;
    setIsFavoriting(true);

    try {
      const state = await toggleBlogFavorite(slug, token);
      setReactionState(state);
      toast.success(state.isFavorited ? "Saved to favorites." : "Removed from favorites.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update favorite.");
    } finally {
      favoriteLockRef.current = false;
      setIsFavoriting(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Blog link copied.");
    } catch {
      toast.error("Unable to copy link on this browser.");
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
        toast.success("Shared successfully.");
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
                  ? "bg-orange-100 text-orange-800"
                  : "bg-stone-100 text-stone-700 hover:bg-orange-50 hover:text-orange-800"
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
                  ? "bg-amber-100 text-amber-800"
                  : "bg-stone-100 text-stone-700 hover:bg-amber-50 hover:text-amber-800"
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
          className={`${baseButtonClass} bg-stone-100 text-stone-700 hover:bg-stone-200 hover:text-stone-950`}
        >
          <Share2 className="h-4 w-4 max-sm:h-3 max-sm:w-3" />
          Share
        </button>
        <button
          type="button"
          onClick={handleCopyLink}
          className={`${baseButtonClass} bg-stone-100 text-stone-700 hover:bg-stone-200 hover:text-stone-950`}
        >
          <Link2 className="h-4 w-4 max-sm:h-3 max-sm:w-3" />
          Copy Link
        </button>
      </div>
    </div>
  );
}
