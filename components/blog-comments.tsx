"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpDown, CornerUpLeft, Heart, Send } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { createComment, getComments, toggleCommentLike } from "@/lib/api";
import { BlogComment } from "@/lib/types";
import { PaginationControls } from "@/components/pagination-controls";
import { useToast } from "@/components/toast-provider";
import { Avatar } from "@/components/avatar";

type BlogCommentsProps = {
  slug: string;
};

type ReplyState = Record<string, string>;
type CommentSort = "newest" | "oldest";

function formatCommentTime(createdAt: string, now: number) {
  const date = new Date(createdAt);
  const elapsedMs = Math.max(0, now - date.getTime());
  const minutes = Math.floor(elapsedMs / 60_000);
  const hours = Math.floor(elapsedMs / 3_600_000);
  const days = Math.floor(elapsedMs / 86_400_000);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (Number.isNaN(date.getTime())) return "Recently";
  if (minutes < 60) {
    return new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit"
    }).format(date);
  }
  if (hours < 24) return `${hours} ${hours === 1 ? "hr" : "hrs"} ago`;
  if (days < 2) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 14) return "Last week";
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  if (months < 2) return "Last month";
  if (months < 12) return `${months} months ago`;
  if (years < 2) return "Last year";
  return `${years} years ago`;
}

function formatExactCommentTime(createdAt: string) {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function CommentItem({
  comment,
  replyValues,
  setReplyValues,
  onReply,
  onLike,
  activeReplyId,
  onToggleReply,
  replyingTo,
  submitDisabled,
  likingCommentId,
  now,
  nested = false,
  isLast = false
}: {
  comment: BlogComment;
  replyValues: ReplyState;
  setReplyValues: React.Dispatch<React.SetStateAction<ReplyState>>;
  onReply: (commentId: string) => void;
  onLike: (commentId: string) => void;
  activeReplyId: string | null;
  onToggleReply: (commentId: string | null) => void;
  replyingTo: string | null;
  submitDisabled: boolean;
  likingCommentId: string | null;
  now: number;
  nested?: boolean;
  isLast?: boolean;
}) {
  const isReplyOpen = activeReplyId === comment._id;
  const profileHref = comment.author.publicId ? `/u/${comment.author.publicId}` : null;
  const formattedDate = formatCommentTime(comment.createdAt, now);
  const exactDate = formatExactCommentTime(comment.createdAt);
  const avatar = <Avatar src={comment.author.avatar} name={comment.author.name} className="h-10 w-10" fallbackClassName="bg-orange-100 text-sm text-orange-800" />;

  return (
    <div id={`comment-${comment._id}`} className={`relative scroll-mt-28 ${nested ? "before:absolute before:-left-6 before:top-5 before:z-10 before:h-px before:w-6 before:bg-stone-200" : ""} ${nested && isLast ? "after:absolute after:-left-6 after:bottom-0 after:top-5 after:z-10 after:w-px after:bg-white" : ""}`}>
      {comment.replies.length > 0 && (
        <span aria-hidden="true" className="absolute bottom-0 left-5 top-10 w-px bg-stone-200" />
      )}
      <div className="flex items-start gap-3.5">
        {profileHref ? (
          <Link
            href={profileHref}
            aria-label={`View ${comment.author.name}'s profile`}
            className="relative z-20 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
          >
            {avatar}
          </Link>
        ) : (
          <span className="relative z-20 shrink-0">
            {avatar}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {profileHref ? (
              <Link href={profileHref} className="font-semibold text-stone-950 transition-colors hover:text-orange-700">
                {comment.author.name}
              </Link>
            ) : (
              <p className="font-semibold text-stone-950">{comment.author.name}</p>
            )}
            <time dateTime={comment.createdAt} title={exactDate} className="text-xs text-stone-400">{formattedDate}</time>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-[15px] leading-7 text-stone-700">{comment.content}</p>

          <div className="mt-2 flex items-center gap-4">
            <button
              type="button"
              onClick={() => onLike(comment._id)}
              disabled={likingCommentId === comment._id || !comment.canLike}
              aria-pressed={comment.isLiked}
              title={!comment.canLike ? "You cannot like your own comment" : undefined}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors disabled:cursor-default ${comment.isLiked ? "text-rose-600" : "text-stone-500 hover:text-rose-600"}`}
            >
              <Heart aria-hidden="true" className={`h-3.5 w-3.5 ${comment.isLiked ? "fill-current" : ""}`} />
              {likingCommentId === comment._id ? "Updating..." : `Like${comment.likesCount > 0 ? ` (${comment.likesCount})` : ""}`}
            </button>
            {comment.depth < 9 && (
              <button
                type="button"
                onClick={() => onToggleReply(isReplyOpen ? null : comment._id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition-colors hover:text-orange-700"
                aria-expanded={isReplyOpen}
              >
                <CornerUpLeft aria-hidden="true" className="h-3.5 w-3.5" />
                Reply
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isReplyOpen && (
          <motion.div
            key={`reply-composer-${comment._id}`}
            initial={{ height: 0, opacity: 0, y: -6 }}
            animate={{ height: "auto", opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="ml-[3.35rem] overflow-hidden"
          >
            <div className="mt-3 rounded-xl bg-stone-50 p-3">
              <textarea
                value={replyValues[comment._id] || ""}
                onChange={(event) =>
                  setReplyValues((current) => ({
                    ...current,
                    [comment._id]: event.target.value
                  }))
                }
                placeholder="Write a reply..."
                autoFocus
                className="field-control min-h-20 resize-y bg-white text-sm"
              />
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onReply(comment._id)}
                  disabled={submitDisabled || !replyValues[comment._id]?.trim()}
                  className="inline-flex min-h-9 items-center justify-center rounded-lg bg-orange-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
                >
                  {replyingTo === comment._id ? "Posting..." : "Post reply"}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleReply(null)}
                  className="min-h-9 px-3 text-xs font-semibold text-stone-500 hover:text-stone-900"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {comment.replies.length > 0 && (
        <div className="ml-11 mt-4 space-y-5">
          {comment.replies.map((reply, index) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              replyValues={replyValues}
              setReplyValues={setReplyValues}
              onReply={onReply}
              onLike={onLike}
              activeReplyId={activeReplyId}
              onToggleReply={onToggleReply}
              replyingTo={replyingTo}
              submitDisabled={submitDisabled}
              likingCommentId={likingCommentId}
              now={now}
              nested
              isLast={index === comment.replies.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function BlogComments({ slug }: BlogCommentsProps) {
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(30);
  const [totalComments, setTotalComments] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [sortOrder, setSortOrder] = useState<CommentSort>("newest");
  const toast = useToast();
  const [commentText, setCommentText] = useState("");
  const [replyValues, setReplyValues] = useState<ReplyState>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [likingCommentId, setLikingCommentId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const submitLockRef = useRef(false);
  const commentLikeLockRef = useRef(false);

  const loadComments = useCallback(async (nextPage: number) => {
    const token = window.localStorage.getItem("orangetype_token");
    const result = await getComments(slug, nextPage, pageSize, sortOrder, token);
    setComments(result.comments);
    setPage(result.page);
    setPageSize(result.limit);
    setTotalComments(result.total);
    setTotalPages(result.totalPages);
  }, [pageSize, slug, sortOrder]);

  useEffect(() => {
    loadComments(1);
  }, [loadComments]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!comments.length || !window.location.hash.startsWith("#comment-")) return;
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [comments]);

  const hasComments = useMemo(() => comments.length > 0, [comments]);

  function selectCommentPageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
    setActiveReplyId(null);
  }

  async function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      toast.info("Sign in to leave a comment.");
      return;
    }

    if (submitLockRef.current || isSubmitting || !commentText.trim()) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      await createComment(slug, token, { content: commentText.trim() });
      setCommentText("");
      await loadComments(1);
      toast.success("Comment posted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to add comment.");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleReply(commentId: string) {
    const token = window.localStorage.getItem("orangetype_token");
    const reply = replyValues[commentId];

    if (!token) {
      toast.info("Sign in to reply.");
      return;
    }

    if (!reply?.trim() || submitLockRef.current || isSubmitting) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setReplyingTo(commentId);

    try {
      await createComment(slug, token, { content: reply.trim(), parentCommentId: commentId });
      setReplyValues((current) => ({ ...current, [commentId]: "" }));
      setActiveReplyId(null);
      await loadComments(page);
      toast.success("Reply posted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to add reply.");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
      setReplyingTo(null);
    }
  }

  function updateCommentLikeState(items: BlogComment[], commentId: string, state: { likesCount: number; isLiked: boolean; canLike: boolean }): BlogComment[] {
    return items.map((item) => item._id === commentId
      ? { ...item, ...state }
      : { ...item, replies: updateCommentLikeState(item.replies, commentId, state) });
  }

  async function handleLike(commentId: string) {
    const token = window.localStorage.getItem("orangetype_token");
    if (!token) {
      toast.info("Sign in to like this comment.");
      return;
    }
    if (commentLikeLockRef.current) return;

    commentLikeLockRef.current = true;
    setLikingCommentId(commentId);
    try {
      const state = await toggleCommentLike(slug, commentId, token);
      setComments((current) => updateCommentLikeState(current, commentId, state));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update comment like.");
    } finally {
      commentLikeLockRef.current = false;
      setLikingCommentId(null);
    }
  }

  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold text-orange-700">Community discussion</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-stone-950">Add to the conversation</h2>
        <p className="mt-2 text-sm leading-6 text-stone-600">Share a useful perspective, question, or experience related to this story.</p>
        <form onSubmit={handleCommentSubmit} className="mt-7">
          <textarea
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder="Write a thoughtful comment…"
            className="field-control min-h-24 resize-y bg-stone-100"
          />
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !commentText.trim()}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
            >
              <Send aria-hidden="true" className="h-4 w-4" />
              {isSubmitting && !replyingTo ? "Posting..." : "Post comment"}
            </button>
          </div>
        </form>
        {hasComments && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-stone-900">Discussion</p>
            <label className="flex items-center gap-2 rounded-lg bg-stone-100 px-3 py-2 text-sm text-stone-600">
              <ArrowUpDown aria-hidden="true" className="h-4 w-4 text-orange-600" />
              <span className="sr-only">Sort comments</span>
              <select
                value={sortOrder}
                onChange={(event) => {
                  setSortOrder(event.target.value as CommentSort);
                  setPage(1);
                  setActiveReplyId(null);
                }}
                className="cursor-pointer appearance-none bg-transparent pr-4 text-sm font-semibold text-stone-700 outline-none focus-visible:text-orange-700"
                aria-label="Sort comments"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>
        )}
        <div className={`${hasComments ? "mt-6" : "mt-10"} space-y-8`}>
          {hasComments ? (
            comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                replyValues={replyValues}
                setReplyValues={setReplyValues}
                onReply={handleReply}
                onLike={handleLike}
                activeReplyId={activeReplyId}
                onToggleReply={setActiveReplyId}
                replyingTo={replyingTo}
                submitDisabled={isSubmitting}
                likingCommentId={likingCommentId}
                now={now}
              />
            ))
          ) : (
            <div className="rounded-xl bg-stone-50 px-5 py-8 text-center text-sm text-stone-600">No comments yet. Start the conversation.</div>
          )}
        </div>
        <PaginationControls
          currentPage={page}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={totalComments}
          pageSizeOptions={[10, 20, 30]}
          onPageChange={loadComments}
          onPageSizeChange={selectCommentPageSize}
          className="mt-10"
        />
      </div>
    </section>
  );
}
