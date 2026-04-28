"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import moment from "moment";
import DatePicker from "react-datepicker";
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
              <p className="mt-3 text-sm text-slate-500">
                Scheduled for:{" "}
                {post.scheduledFor ? moment(post.scheduledFor).format("MM-DD-YYYY hh:mm A") : "Not set"}
              </p>
              <div className="mt-4 flex flex-wrap items-end gap-3">
                <label className="w-full max-w-[240px]">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Reschedule Date</span>
                  <DatePicker
                    selected={scheduleValues[post.slug] ?? toDatePickerValue(post.scheduledFor)}
                    onChange={(value: Date | null) =>
                      setScheduleValues((current) => ({
                        ...current,
                        [post.slug]: value instanceof Date && !Number.isNaN(value.getTime()) ? value : null
                      }))
                    }
                    showTimeSelect
                    timeIntervals={15}
                    minDate={new Date()}
                    dateFormat="MM-dd-yyyy hh:mm aa"
                    placeholderText="MM-DD-YYYY hh:mm AM/PM"
                    className="profile-date-input"
                    wrapperClassName="w-full"
                    calendarClassName="profile-date-picker"
                    popperClassName="profile-date-popover"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => handleReschedule(post)}
                  disabled={processingScheduleSlug === post.slug}
                  className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:opacity-60"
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
