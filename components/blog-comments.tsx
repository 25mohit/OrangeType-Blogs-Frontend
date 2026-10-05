"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CornerUpLeft, Send } from "lucide-react";
import { createComment, getComments } from "@/lib/api";
import { BlogComment } from "@/lib/types";
import { PaginationControls } from "@/components/pagination-controls";

type BlogCommentsProps = {
  slug: string;
};

type ReplyState = Record<string, string>;

function CommentItem({
  comment,
  replyValues,
  setReplyValues,
  onReply,
  activeReplyId,
  onToggleReply,
  replyingTo,
  submitDisabled,
  nested = false,
  isLast = false
}: {
  comment: BlogComment;
  replyValues: ReplyState;
  setReplyValues: React.Dispatch<React.SetStateAction<ReplyState>>;
  onReply: (commentId: string) => void;
  activeReplyId: string | null;
  onToggleReply: (commentId: string | null) => void;
  replyingTo: string | null;
  submitDisabled: boolean;
  nested?: boolean;
  isLast?: boolean;
}) {
  const isReplyOpen = activeReplyId === comment._id;
  const profileHref = comment.author.publicId ? `/u/${comment.author.publicId}` : null;
  const formattedDate = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(comment.createdAt));
  const avatar = comment.author.avatar ? (
    <Image
      src={comment.author.avatar}
      alt=""
      width={40}
      height={40}
      className="h-10 w-10 rounded-full object-cover"
    />
  ) : (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-800">
      {comment.author.name.slice(0, 1).toUpperCase()}
    </span>
  );

  return (
    <div className={`relative ${nested ? "before:absolute before:-left-6 before:top-5 before:z-10 before:h-px before:w-6 before:bg-stone-200" : ""} ${nested && isLast ? "after:absolute after:-left-6 after:bottom-0 after:top-5 after:z-10 after:w-px after:bg-white" : ""}`}>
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
            <time dateTime={comment.createdAt} className="text-xs text-stone-400">{formattedDate}</time>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-[15px] leading-7 text-stone-700">{comment.content}</p>

          {comment.depth < 9 && (
            <button
              type="button"
              onClick={() => onToggleReply(isReplyOpen ? null : comment._id)}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition-colors hover:text-orange-700"
              aria-expanded={isReplyOpen}
            >
              <CornerUpLeft aria-hidden="true" className="h-3.5 w-3.5" />
              Reply
            </button>
          )}
        </div>
      </div>

      {isReplyOpen && (
        <div className="ml-[3.35rem] mt-3 rounded-xl bg-stone-50 p-3">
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
      )}

      {comment.replies.length > 0 && (
        <div className="ml-11 mt-4 space-y-5">
          {comment.replies.map((reply, index) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              replyValues={replyValues}
              setReplyValues={setReplyValues}
              onReply={onReply}
              activeReplyId={activeReplyId}
              onToggleReply={onToggleReply}
              replyingTo={replyingTo}
              submitDisabled={submitDisabled}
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
  const [totalPages, setTotalPages] = useState(1);
  const [message, setMessage] = useState("");
  const [commentText, setCommentText] = useState("");
  const [replyValues, setReplyValues] = useState<ReplyState>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const submitLockRef = useRef(false);

  const loadComments = useCallback(async (nextPage: number) => {
    const result = await getComments(slug, nextPage, 30);
    setComments(result.comments);
    setPage(result.page);
    setTotalPages(result.totalPages);
  }, [slug]);

  useEffect(() => {
    loadComments(1);
  }, [loadComments]);

  const hasComments = useMemo(() => comments.length > 0, [comments]);

  async function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      setMessage("Login to leave a comment.");
      return;
    }

    if (submitLockRef.current || isSubmitting || !commentText.trim()) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setMessage("");

    try {
      await createComment(slug, token, { content: commentText.trim() });
      setCommentText("");
      await loadComments(1);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to add comment.");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleReply(commentId: string) {
    const token = window.localStorage.getItem("orangetype_token");
    const reply = replyValues[commentId];

    if (!token) {
      setMessage("Login to reply.");
      return;
    }

    if (!reply?.trim() || submitLockRef.current || isSubmitting) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setReplyingTo(commentId);
    setMessage("");

    try {
      await createComment(slug, token, { content: reply.trim(), parentCommentId: commentId });
      setReplyValues((current) => ({ ...current, [commentId]: "" }));
      setActiveReplyId(null);
      await loadComments(page);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to add reply.");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
      setReplyingTo(null);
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
        {message && <p className="mt-4 rounded-lg bg-orange-50 px-4 py-3 text-sm text-orange-900">{message}</p>}
        <div className="mt-10 space-y-8">
          {hasComments ? (
            comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                replyValues={replyValues}
                setReplyValues={setReplyValues}
                onReply={handleReply}
                activeReplyId={activeReplyId}
                onToggleReply={setActiveReplyId}
                replyingTo={replyingTo}
                submitDisabled={isSubmitting}
              />
            ))
          ) : (
            <div className="rounded-xl bg-stone-50 px-5 py-8 text-center text-sm text-stone-600">No comments yet. Start the conversation.</div>
          )}
        </div>
        {totalPages > 1 && (
          <PaginationControls currentPage={page} totalPages={totalPages} onPageChange={loadComments} className="mt-10" />
        )}
      </div>
    </section>
  );
}
