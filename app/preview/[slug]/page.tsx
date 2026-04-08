"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { getDraftPreview, publishPost } from "@/lib/api";
import { getPostCoverImage } from "@/lib/post-cover";
import { BlogPost } from "@/lib/types";

export default function PreviewBlogPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const publishLockRef = useRef(false);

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
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Unable to load draft preview.");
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
    setMessage("");
    let keepLocked = false;

    try {
      const result = await publishPost(post.slug, token);
      setMessage(result.message || "Blog published successfully.");
      keepLocked = true;
      window.setTimeout(() => {
        router.push(`/blog/${post.slug}`);
      }, 700);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to publish this blog.");
    } finally {
      if (!keepLocked) {
        publishLockRef.current = false;
        setIsPublishing(false);
      }
    }
  }

  if (loading) {
    return (
      <section className="page-shell py-14">
        <div className="section-card mx-auto max-w-4xl p-8 text-sm text-slate-600">Loading draft preview...</div>
      </section>
    );
  }

  if (!post) {
    return (
      <section className="page-shell py-14">
        <div className="section-card mx-auto max-w-4xl p-8 text-sm text-slate-600">
          {message || "Draft preview not available."}
        </div>
      </section>
    );
  }

  const coverImage = getPostCoverImage(post);

  return (
    <section className="page-shell py-14">
      <article className="section-card overflow-hidden">
        <div className="border-b border-amber-200 bg-amber-50 px-6 py-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-full bg-amber-100 p-2 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
                  {post.status === "inactive" ? "Inactive Preview" : "Draft Preview"}
                </p>
                <p className="mt-1 text-sm leading-7 text-amber-900">
                  {post.status === "inactive"
                    ? "This blog is currently inactive. Review it here, then publish it again whenever you want to make it visible publicly."
                    : "This blog is currently in draft. Review it here, then click publish when you're ready to make it visible publicly."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePublish}
                disabled={isPublishing}
                className="rounded-full whitespace-nowrap bg-ink px-6 py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPublishing ? "Publishing..." : post.status === "inactive" ? "Publish Again" : "Publish Blog"}
              </button>
              <Link
                href={`/edit/${post.slug}`}
                className="rounded-full whitespace-nowrap border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange hover:text-orange"
              >
                Edit Blog
              </Link>
            </div>
          </div>
          {message && <p className="mt-4 rounded-2xl bg-white/70 px-4 py-3 text-sm text-slate-700">{message}</p>}
        </div>

        <div className="relative h-[360px]">
          <img src={coverImage} alt={post.title} className="object-cover w-full h-full" />
        </div>
        <div className="mx-auto max-w-4xl p-8 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">{post.category}</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-ink sm:text-5xl">{post.title}</h1>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
            <Link href={`/u/${post.author.publicId}`} className="transition hover:text-orange">
              {post.author.name}
            </Link>
            <span>{post.readTime}</span>
            <span className="capitalize">{post.status}</span>
          </div>
          <div
            className="blog-rich-content prose prose-slate mt-8 max-w-none text-lg leading-8 text-slate-700"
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
    </section>
  );
}
