"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createComment, getComments } from "@/lib/api";
import { BlogComment } from "@/lib/types";

type BlogCommentsProps = {
  slug: string;
};

type ReplyState = Record<string, string>;

function CommentItem({
  comment,
  replyValues,
  setReplyValues,
  onReply,
  replyingTo,
  submitDisabled
}: {
  comment: BlogComment;
  replyValues: ReplyState;
  setReplyValues: React.Dispatch<React.SetStateAction<ReplyState>>;
  onReply: (commentId: string) => void;
  replyingTo: string | null;
  submitDisabled: boolean;
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-semibold text-ink">{comment.author.name}</p>
          <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Level {comment.depth + 1}</p>
        </div>
        <p className="text-xs text-slate-400">{new Date(comment.createdAt).toLocaleDateString()}</p>
      </div>
      <p className="text-sm leading-7 text-slate-700">{comment.content}</p>
      {comment.depth < 19 && (
        <div className="space-y-3">
          <textarea
            value={replyValues[comment._id] || ""}
            onChange={(event) =>
              setReplyValues((current) => ({
                ...current,
                [comment._id]: event.target.value
              }))
            }
            placeholder="Write a reply..."
            className="min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
          />
          <button
            type="button"
            onClick={() => onReply(comment._id)}
            disabled={submitDisabled || !replyValues[comment._id]?.trim()}
            className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition disabled:pointer-events-none disabled:opacity-60 hover:border-brand hover:text-brand"
          >
            {replyingTo === comment._id ? "Replying..." : "Reply"}
          </button>
        </div>
      )}
      {comment.replies.length > 0 && (
        <div className="space-y-4 border-l border-slate-200 pl-4 sm:pl-6">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              replyValues={replyValues}
              setReplyValues={setReplyValues}
              onReply={onReply}
              replyingTo={replyingTo}
              submitDisabled={submitDisabled}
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
    <section className="page-shell max-sm:pb-7 pb-14">
      <div className="section-card mx-auto max-w-4xl p-4 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">Comments</p>
        <h2 className="mt-3 font-display text-3xl font-semibold text-ink">Join the discussion</h2>
        <form onSubmit={handleCommentSubmit} className="mt-6 space-y-4">
          <textarea
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder="Share your thoughts on this blog..."
            className="min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
          />
          <button
            type="submit"
            disabled={isSubmitting || !commentText.trim()}
            className="rounded-full bg-ink px-6 py-3 text-sm max-sm:text-xs max-sm:py-2 max-sm:px-3 h-fit font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
          >
            {isSubmitting && !replyingTo ? "Posting..." : "Post Comment"}
          </button>
        </form>
        {message && <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">{message}</p>}
        <div className="mt-8 space-y-5">
          {hasComments ? (
            comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                replyValues={replyValues}
                setReplyValues={setReplyValues}
                onReply={handleReply}
                replyingTo={replyingTo}
                submitDisabled={isSubmitting}
              />
            ))
          ) : (
            <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">No comments to show.</div>
          )}
        </div>
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => loadComments(page - 1)}
              disabled={page <= 1}
              className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition disabled:pointer-events-none disabled:opacity-60 hover:border-brand hover:text-brand"
            >
              Previous
            </button>
            <p className="text-sm text-slate-500">
              Page {page} of {totalPages}
            </p>
            <button
              type="button"
              onClick={() => loadComments(page + 1)}
              disabled={page >= totalPages}
              className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition disabled:pointer-events-none disabled:opacity-60 hover:border-brand hover:text-brand"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
