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
    <div className="space-y-4 rounded-2xl bg-white p-5 shadow-[0_8px_24px_rgba(28,25,23,0.05)]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-semibold text-stone-950">{comment.author.name}</p>
          <p className="text-xs text-stone-400">Reply level {comment.depth + 1}</p>
        </div>
        <p className="text-xs text-stone-400">{new Date(comment.createdAt).toLocaleDateString()}</p>
      </div>
      <p className="text-sm leading-7 text-stone-700">{comment.content}</p>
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
            className="field-control min-h-24 resize-y"
          />
          <button
            type="button"
            onClick={() => onReply(comment._id)}
            disabled={submitDisabled || !replyValues[comment._id]?.trim()}
            className="secondary-action min-h-10 px-5"
          >
            {replyingTo === comment._id ? "Replying..." : "Reply"}
          </button>
        </div>
      )}
      {comment.replies.length > 0 && (
        <div className="space-y-4 rounded-2xl bg-stone-100/80 p-3 sm:ml-4 sm:p-4">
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
    <section className="bg-[#f5f1eb] py-12 sm:py-16">
      <div className="page-shell mx-auto max-w-4xl">
        <p className="text-sm font-semibold text-orange-700">Community discussion</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-stone-950">Add to the conversation</h2>
        <p className="mt-2 text-sm leading-6 text-stone-600">Share a useful perspective, question, or experience related to this story.</p>
        <form onSubmit={handleCommentSubmit} className="mt-6 space-y-4">
          <textarea
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder="Write a thoughtful comment…"
            className="field-control min-h-32 resize-y bg-white"
          />
          <button
            type="submit"
            disabled={isSubmitting || !commentText.trim()}
            className="primary-action"
          >
            {isSubmitting && !replyingTo ? "Posting..." : "Post Comment"}
          </button>
        </form>
        {message && <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm text-stone-700">{message}</p>}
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
            <div className="rounded-2xl bg-white px-5 py-8 text-center text-sm text-stone-600">No comments yet. Start the conversation.</div>
          )}
        </div>
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => loadComments(page - 1)}
              disabled={page <= 1}
              className="secondary-action min-h-10 px-5"
            >
              Previous
            </button>
            <p className="text-sm text-stone-500">
              Page {page} of {totalPages}
            </p>
            <button
              type="button"
              onClick={() => loadComments(page + 1)}
              disabled={page >= totalPages}
              className="secondary-action min-h-10 px-5"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
