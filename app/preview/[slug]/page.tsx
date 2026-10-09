"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { getDraftPreview, publishPost, schedulePost } from "@/lib/api";
import { getFallbackPostCoverImage, getPostCoverImage } from "@/lib/post-cover";
import { PostCoverImage } from "@/components/post-cover-image";
import { BlogPost } from "@/lib/types";
import { BlogMeta } from "@/components/blog-meta";
import { useToast } from "@/components/toast-provider";

export default function PreviewBlogPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const toast = useToast();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");
  const publishLockRef = useRef(false);
  const scheduleLockRef = useRef(false);

  function toDateTimeLocalValue(dateInput?: string | null) {
    if (!dateInput) {
      const date = new Date(Date.now() + 60 * 60 * 1000);
      const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
      return localTime.toISOString().slice(0, 16);
    }

    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) {
      return "";
    }

    const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localTime.toISOString().slice(0, 16);
  }

  useEffect(() => {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      router.push("/login");
      return;
    }

    const authToken = token;

    async function loadPreview() {
      try {
        const result = await getDraftPreview(params.slug, authToken);
        setPost(result);
        setScheduleAt(toDateTimeLocalValue(result.scheduledFor));
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Unable to load draft preview.");
      } finally {
        setLoading(false);
      }
    }

    loadPreview();
  }, [params.slug, router]);

  async function handlePublish() {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token || !post || publishLockRef.current || isPublishing) {
      return;
    }

    publishLockRef.current = true;
    setIsPublishing(true);
    let keepLocked = false;

    try {
      const result = await publishPost(post.slug, token);
      toast.success(result.message || "Blog published successfully.");
      keepLocked = true;
      window.setTimeout(() => {
        router.push(`/blog/${post.slug}`);
      }, 700);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to publish this blog.");
    } finally {
      if (!keepLocked) {
        publishLockRef.current = false;
        setIsPublishing(false);
      }
    }
  }

  async function handleSchedule() {
    const token = window.localStorage.getItem("orangetype_token");

    if (!token || !post || scheduleLockRef.current || isScheduling) {
      return;
    }

    if (!scheduleAt) {
      toast.info("Please select a schedule date and time.");
      return;
    }

    const scheduleDate = new Date(scheduleAt);
    if (Number.isNaN(scheduleDate.getTime()) || scheduleDate.getTime() <= Date.now()) {
      toast.info("Please select a future schedule time.");
      return;
    }

    scheduleLockRef.current = true;
    setIsScheduling(true);

    try {
      const result = await schedulePost(post.slug, token, scheduleDate.toISOString());
      setPost(result.blog);
      setScheduleAt(toDateTimeLocalValue(result.blog?.scheduledFor));
      toast.success(result.message || "Blog scheduled successfully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to schedule this blog.");
    } finally {
      scheduleLockRef.current = false;
      setIsScheduling(false);
    }
  }

  if (loading) {
    return (
      <section className="min-h-[70vh] bg-[#f7f5f2] py-14 max-sm:py-7">
        <div className="page-shell"><div className="section-card mx-auto max-w-4xl p-8 text-sm text-stone-600">Loading draft preview...</div></div>
      </section>
    );
  }

  if (!post) {
    return (
      <section className="min-h-[70vh] bg-[#f7f5f2] py-14 max-sm:py-7">
        <div className="page-shell"><div className="section-card mx-auto max-w-4xl p-8 text-sm text-stone-600">
          {loadError || "Draft preview not available."}
        </div></div>
      </section>
    );
  }

  const coverImage = getPostCoverImage(post);

  return (
    <section className="bg-[#f7f5f2] py-10 sm:py-14">
      <div className="page-shell">
      <article>
        <div className="mb-8 rounded-[2rem] bg-[#fff0d8] px-6 py-5 shadow-[0_18px_45px_rgba(65,44,20,0.08)] sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-full bg-amber-100 p-2 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
                  {post.status === "inactive" ? "Inactive Preview" : post.status === "scheduled" ? "Scheduled Preview" : "Draft Preview"}
                </p>
                <p className="mt-1 text-sm leading-7 text-amber-900">
                  {post.status === "inactive"
                    ? "This blog is currently inactive. Review it here, then publish it again whenever you want to make it visible publicly."
                    : post.status === "scheduled"
                      ? "This blog is scheduled. You can publish immediately or reschedule it from here."
                      : "This blog is currently in draft. Review it here, then click publish when you're ready to make it visible publicly."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="datetime-local"
                value={scheduleAt}
                onChange={(event) => setScheduleAt(event.target.value)}
                className="field-control px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleSchedule}
                disabled={isScheduling}
                className="secondary-action whitespace-nowrap disabled:pointer-events-none disabled:opacity-60"
              >
                {isScheduling ? "Scheduling..." : "Schedule"}
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={isPublishing}
                className="primary-action whitespace-nowrap disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPublishing ? "Publishing..." : post.status === "inactive" ? "Publish Again" : "Publish Now"}
              </button>
              <Link
                href={`/edit/${post.slug}`}
                className="secondary-action whitespace-nowrap"
              >
                Edit Blog
              </Link>
            </div>
          </div>
        </div>

        <div className="relative h-[360px] overflow-hidden rounded-[2rem] shadow-[0_22px_65px_rgba(42,31,22,0.12)] sm:h-[520px]">
          <PostCoverImage
            src={coverImage} 
            fallbackSrc={getFallbackPostCoverImage()}
            alt={post.title} 
            fill
            priority
            className="object-cover" 
          />
        </div>
        {post.coverImageCredit && (
          <p className="mt-2 text-right text-xs text-stone-500">
            Photo by{" "}
            <a className="underline hover:text-stone-800" href={post.coverImageCreditUrl || "https://unsplash.com"} target="_blank" rel="noopener noreferrer">
              {post.coverImageCredit}
            </a>{" "}
            on Unsplash
          </p>
        )}
        <div className="mx-auto max-w-4xl px-2 py-10 sm:px-8 sm:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">{post.category}</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-ink sm:text-5xl">{post.title}</h1>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
            <Link href={`/u/${post.author.publicId}`} className="transition hover:text-orange">
              {post.author.name}
            </Link>
            <BlogMeta createdAt={post.createdAt} readTime={post.readTime} views={post.views} dateLabel="Created" />
            <span className="capitalize">{post.status}</span>
          </div>
          <div
            className="blog-rich-content prose prose-slate mt-8 max-w-none text-lg leading-8 text-slate-700 ql-editor"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
          <div className="mt-8 flex flex-wrap gap-3">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-orange/10 px-4 py-2 text-sm font-medium text-orange">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </article>
      </div>
    </section>
  );
}
