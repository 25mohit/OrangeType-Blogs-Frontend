"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPost, getCategories } from "@/lib/api";
import { BLOG_EXCERPT_MAX_LENGTH, BLOG_TITLE_MAX_LENGTH } from "@/lib/blog-rules";
import { HtmlEditor } from "@/components/editor/html-editor";
import { WritePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { Category } from "@/lib/types";

export function WritePageClient() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");

  useEffect(() => {
    async function loadCategories() {
      const result = await getCategories();
      setCategories(result);

      if (result.length > 0) {
        setSelectedCategory(result[0].name);
      }
    }

    loadCategories();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      setMessage("Login or register first so a token is available in local storage.");
      return;
    }

    if (!content || content === "<p><br></p>") {
      setMessage("Please add blog content before saving the draft.");
      return;
    }

    if (!title.trim()) {
      setMessage("Please add a title before saving the draft.");
      return;
    }

    if (!excerpt.trim()) {
      setMessage("Please add a short excerpt before saving the draft.");
      return;
    }

    try {
      submitLockRef.current = true;
      setIsSubmitting(true);
      let keepLocked = false;
      const result = await createPost(
        {
          title: title.trim(),
          excerpt: excerpt.trim(),
          content,
          category: selectedCategory,
          coverImage: String(formData.get("coverImage") || ""),
          tags: String(formData.get("tags") || "")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        },
        token
      );

      if (result.slug) {
        keepLocked = true;
        router.push(`/preview/${result.slug}`);
        return;
      }

      setMessage(result.message || "Request completed.");
      if (!keepLocked) {
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Backend request failed. Start the API server and try again.");
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <>
    <section className="page-shell py-14">
      <form onSubmit={handleSubmit} className="section-card mx-auto max-w-4xl space-y-5 p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange">Publish a blog</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Write your next article</h1>
        </div>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Title</span>
          <input
            name="title"
            value={title}
            maxLength={BLOG_TITLE_MAX_LENGTH}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
          />
          <p className="mt-2 text-xs text-slate-500">
            Recommended max: {BLOG_TITLE_MAX_LENGTH} characters. {title.length}/{BLOG_TITLE_MAX_LENGTH}
          </p>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Excerpt</span>
          <textarea
            name="excerpt"
            value={excerpt}
            maxLength={BLOG_EXCERPT_MAX_LENGTH}
            onChange={(event) => setExcerpt(event.target.value)}
            className="min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange"
          />
          <p className="mt-2 text-xs text-slate-500">
            Recommended max: {BLOG_EXCERPT_MAX_LENGTH} characters. {excerpt.length}/{BLOG_EXCERPT_MAX_LENGTH}
          </p>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Content</span>
          <HtmlEditor value={content} onChange={setContent} />
        </label>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-orange"
            >
              {categories.length > 0 ? (
                categories.map((category) => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))
              ) : (
                <option value="">No categories available</option>
              )}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Cover Image URL</span>
            <input name="coverImage" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange" />
          </label>
        </div>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Tags</span>
          <input name="tags" placeholder="typing, productivity, software" className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-orange" />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving Draft..." : "Save Draft"}
        </button>
        {message && <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">{message}</p>}
      </form>
    </section>
    <WritePageSrOnlySupplement />
    </>
  );
}
