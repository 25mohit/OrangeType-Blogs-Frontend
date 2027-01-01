"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, Link2, Share2, Star } from "lucide-react";
import { getBlogReactions, reportBlog, toggleBlogFavorite, toggleBlogLike, type BlogReactionState } from "@/lib/api";
import { useToast } from "@/components/toast-provider";
import { ReportBlogDialog } from "@/components/report-blog-dialog";

type BlogActionsProps = {
  slug: string;
  initialLikesCount: number;
  initialFavoritesCount: number;
};

const baseButtonClass =
  "inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-stone-500 transition-colors hover:text-stone-950 disabled:pointer-events-none disabled:opacity-50 max-sm:text-xs";

function getBlogUrl(slug: string) {
  if (typeof window === "undefined") {
    return "";
  }

  return `${window.location.origin}/blog/${slug}`;
}

export function BlogActions({ slug, initialLikesCount, initialFavoritesCount }: BlogActionsProps) {
  const [loadedReactions, setLoadedReactions] = useState<BlogReactionState>({
    likesCount: initialLikesCount,
    favoritesCount: initialFavoritesCount,
    isLiked: false,
    isFavorited: false,
    canReact: true
  });
  // Confirmed toggle results win over the initial load, which may resolve later with an older snapshot.
  const [confirmedReactions, setConfirmedReactions] = useState<Partial<BlogReactionState>>({});
  const reactionState: BlogReactionState = {
    ...loadedReactions,
    ...confirmedReactions,
    canReact: confirmedReactions.canReact ?? loadedReactions.canReact
  };
  const toast = useToast();
  const [isLiking, setIsLiking] = useState(false);
  const [isFavoriting, setIsFavoriting] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const likeLockRef = useRef(false);
  const favoriteLockRef = useRef(false);
  const reportTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      return;
    }
    const authToken = token;

    async function loadReactions() {
      try {
        const state = await getBlogReactions(slug, authToken);
        setLoadedReactions(state);
      } catch {
        // Keep post payload counts as fallback.
      }
    }

    loadReactions();
  }, [slug]);

  const shareUrl = useMemo(() => getBlogUrl(slug), [slug]);

  const likeLabel = reactionState.likesCount > 0 ? `Like (${reactionState.likesCount})` : "Like";
  const favoriteLabel = reactionState.favoritesCount > 0 ? `Favorite (${reactionState.favoritesCount})` : "Favorite";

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
      setConfirmedReactions((current) => ({
        ...current,
        likesCount: state.likesCount,
        isLiked: state.isLiked,
        canReact: state.canReact ?? current.canReact
      }));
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
      setConfirmedReactions((current) => ({
        ...current,
        favoritesCount: state.favoritesCount,
        isFavorited: state.isFavorited,
        canReact: state.canReact ?? current.canReact
      }));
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
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    await handleCopyLink();
  }

  function openReportDialog() {
    const token = window.localStorage.getItem("orangetype_token");
    if (!token) {
      toast.info("Please sign in to report this blog.");
      return;
    }
    if (reactionState.canReact === false) {
      toast.info("You cannot report your own blog.");
      return;
    }
    setIsReportOpen(true);
  }

  async function handleReport(reason: string, details: string) {
    const token = window.localStorage.getItem("orangetype_token");
    if (!token || isReporting) return;
    setIsReporting(true);
    try {
      const result = await reportBlog(slug, token, { reason, details });
      setIsReportOpen(false);
      toast.success(result.message || "Report submitted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to submit the report.");
    } finally {
      setIsReporting(false);
    }
  }

  return (
    <div className="mt-6">
      <div className="flex items-start justify-between gap-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <button
            type="button"
            onClick={handleLike}
            disabled={!reactionState.canReact || isLiking}
            aria-label={reactionState.canReact ? "Like this blog" : "Like count"}
            title={reactionState.canReact ? undefined : "Authors cannot like their own blog"}
            className={`${baseButtonClass} ${reactionState.isLiked ? "text-stone-950" : ""} ${!reactionState.canReact ? "cursor-default" : ""}`}
          >
            <Heart className={`h-4 w-4 shrink-0 ${reactionState.isLiked ? "fill-current" : ""}`} />
            {isLiking ? "Updating..." : likeLabel}
          </button>
          <button
            type="button"
            onClick={handleFavorite}
            disabled={!reactionState.canReact || isFavoriting}
            aria-label={reactionState.canReact ? "Favorite this blog" : "Favorite count"}
            title={reactionState.canReact ? undefined : "Authors cannot favorite their own blog"}
            className={`${baseButtonClass} ${reactionState.isFavorited ? "text-stone-950" : ""} ${!reactionState.canReact ? "cursor-default" : ""}`}
          >
            <Star className={`h-4 w-4 shrink-0 ${reactionState.isFavorited ? "fill-current" : ""}`} />
            {isFavoriting ? "Updating..." : favoriteLabel}
          </button>
          <button type="button" onClick={handleCopyLink} className={baseButtonClass}>
            <Link2 className="h-4 w-4 shrink-0" />
            Copy Link
          </button>
          <button type="button" onClick={handleShare} className={baseButtonClass}>
            <Share2 className="h-4 w-4 shrink-0" />
            Share
          </button>
        </div>
        <button
          type="button"
          ref={reportTriggerRef}
          onClick={openReportDialog}
          className={`${baseButtonClass} shrink-0 text-stone-400 hover:text-rose-700`}
        >
          Report
        </button>
      </div>
      <ReportBlogDialog open={isReportOpen} isSubmitting={isReporting} returnFocusRef={reportTriggerRef} onClose={() => setIsReportOpen(false)} onSubmit={handleReport} />
    </div>
  );
}
