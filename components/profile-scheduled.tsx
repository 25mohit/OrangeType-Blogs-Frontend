"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import moment from "moment";
import { BlogPost } from "@/lib/types";
import { schedulePost } from "@/lib/api";

interface ProfileScheduledProps {
  posts: BlogPost[];
  token: string;
  setError: (err: string) => void;
  loadProfileData: () => Promise<void>;
}

export default function ProfileScheduled({
  posts,
  token,
  setError,
  loadProfileData
}: ProfileScheduledProps) {
  const [scheduleValues, setScheduleValues] = useState<Record<string, Date | null>>({});
  const [processingScheduleSlug, setProcessingScheduleSlug] = useState("");
  const scheduleLockRef = useRef(false);

  function toDatePickerValue(dateInput?: string | null) {
    if (!dateInput) return null;
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }

  async function handleReschedule(post: BlogPost) {
    if (!token || scheduleLockRef.current) {
      return;
    }

    const selectedDate = scheduleValues[post.slug] ?? toDatePickerValue(post.scheduledFor);

    if (!selectedDate || Number.isNaN(selectedDate.getTime())) {
      setError("Please choose a valid schedule date and time.");
      return;
    }

    scheduleLockRef.current = true;
    setProcessingScheduleSlug(post.slug);
    setError("");

    try {
      const result = await schedulePost(post.slug, token, selectedDate.toISOString());
      await loadProfileData();
      setScheduleValues((current) => ({
        ...current,
        [post.slug]: toDatePickerValue(result.blog.scheduledFor)
      }));
    } catch (scheduleError) {
      setError(scheduleError instanceof Error ? scheduleError.message : "Unable to reschedule this blog.");
    } finally {
      scheduleLockRef.current = false;
      setProcessingScheduleSlug("");
    }
  }

  return (
    <section className="section-card p-8 max-sm:p-4">
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold text-ink">Scheduled Blogs</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          Review all scheduled blogs and update publish timing from here.
        </p>
      </div>
      {posts.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-600">You have no scheduled blogs.</p>
      ) : (
        <div className="divide-y divide-slate-200">
          {posts.map((post) => (
            <article key={post._id} className="py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-brand">{post.category}</p>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                  Scheduled
                </span>
              </div>
              <Link href={`/preview/${post.slug}`} className="mt-3 block text-xl font-semibold text-ink transition hover:text-brand">
                {post.title}
              </Link>
              <p className="mt-2 text-sm leading-7 text-slate-600">{post.excerpt}</p>
              <p className="mt-3 inline-flex items-center gap-2 text-sm text-slate-500">
                <Calendar aria-hidden="true" className="h-4 w-4 text-slate-400" />
                <span>
                  Scheduled for {post.scheduledFor ? moment(post.scheduledFor).format("MMMM Do YYYY, h:mm a") : "Not set"}
                </span>
              </p>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <div className="w-full max-w-[220px]">
                  <div className="relative w-full">
                    <input
                      type="datetime-local"
                      value={
                        scheduleValues[post.slug]
                          ? moment(scheduleValues[post.slug]).format("YYYY-MM-DDTHH:mm")
                          : post.scheduledFor
                            ? moment(post.scheduledFor).format("YYYY-MM-DDTHH:mm")
                            : ""
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        setScheduleValues((current) => ({
                          ...current,
                          [post.slug]: val ? new Date(val) : null
                        }));
                      }}
                      min={moment().format("YYYY-MM-DDTHH:mm")}
                      className="w-full cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleReschedule(post)}
                  disabled={processingScheduleSlug === post.slug}
                  className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
                >
                  {processingScheduleSlug === post.slug ? "Updating..." : "Reschedule"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
