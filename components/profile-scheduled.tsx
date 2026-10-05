"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarClock } from "lucide-react";
import moment from "moment";
import type { BlogPost } from "@/lib/types";
import { schedulePost } from "@/lib/api";
import { useToast } from "@/components/toast-provider";

interface ProfileScheduledProps {
  posts: BlogPost[];
  token: string;
  loadProfileData: () => Promise<void>;
}

export default function ProfileScheduled({ posts, token, loadProfileData }: ProfileScheduledProps) {
  const [scheduleValues, setScheduleValues] = useState<Record<string, Date | null>>({});
  const [processingSlug, setProcessingSlug] = useState("");
  const lockRef = useRef(false);
  const toast = useToast();

  function dateValue(input?: string | null) {
    if (!input) return null;
    const date = new Date(input);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  async function handleReschedule(post: BlogPost) {
    if (!token || lockRef.current) return;
    const selectedDate = scheduleValues[post.slug] ?? dateValue(post.scheduledFor);
    if (!selectedDate) {
      toast.error("Choose a valid date and time first.");
      return;
    }
    lockRef.current = true;
    setProcessingSlug(post.slug);
    try {
      const result = await schedulePost(post.slug, token, selectedDate.toISOString());
      await loadProfileData();
      setScheduleValues((current) => ({ ...current, [post.slug]: dateValue(result.blog.scheduledFor) }));
      toast.success("Publishing time updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to reschedule this story.");
    } finally {
      lockRef.current = false;
      setProcessingSlug("");
    }
  }

  return (
    <section>
      <header className="py-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">Publishing queue</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-stone-950 sm:text-4xl">Scheduled stories</h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-stone-500">Review when each story will go live and adjust the publishing time.</p>
      </header>
      {posts.length === 0 ? (
        <div className="bg-stone-50 px-6 py-16 text-center text-sm text-stone-500">You have no scheduled stories.</div>
      ) : (
        <div className="border-y border-stone-200">
          {posts.map((post) => (
            <article key={post._id} className="grid gap-6 border-b border-stone-200 py-7 last:border-b-0 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-orange-600">{post.category}</p>
                <Link href={`/preview/${post.slug}`} className="mt-3 block font-display text-2xl font-bold leading-tight text-stone-950 transition-colors hover:text-orange-700">{post.title}</Link>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-500">{post.excerpt}</p>
                <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-stone-500">
                  <CalendarClock className="h-4 w-4 text-orange-500" />
                  {post.scheduledFor ? moment(post.scheduledFor).format("D MMM YYYY, h:mm a") : "Publishing time not set"}
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <input
                  type="datetime-local"
                  value={scheduleValues[post.slug] ? moment(scheduleValues[post.slug]).format("YYYY-MM-DDTHH:mm") : post.scheduledFor ? moment(post.scheduledFor).format("YYYY-MM-DDTHH:mm") : ""}
                  onChange={(event) => setScheduleValues((current) => ({ ...current, [post.slug]: event.target.value ? new Date(event.target.value) : null }))}
                  min={moment().format("YYYY-MM-DDTHH:mm")}
                  className="min-h-11 rounded-xl bg-stone-100 px-4 text-sm font-semibold text-stone-700 outline-none focus:ring-2 focus:ring-orange-200"
                />
                <div className="flex items-center justify-between gap-4">
                  <Link href={`/preview/${post.slug}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-500 hover:text-orange-700">Preview <ArrowUpRight className="h-4 w-4" /></Link>
                  <button type="button" onClick={() => handleReschedule(post)} disabled={processingSlug === post.slug} className="text-sm font-bold text-orange-700 disabled:opacity-50">
                    {processingSlug === post.slug ? "Updating…" : "Update time"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
