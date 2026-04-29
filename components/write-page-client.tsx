"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPost, getCategories, getOwnedBlog, updatePost } from "@/lib/api";
import { BLOG_EXCERPT_MAX_LENGTH, BLOG_TITLE_MAX_LENGTH } from "@/lib/blog-rules";
import { HtmlEditor } from "@/components/editor/html-editor";
import { WritePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { Category } from "@/lib/types";

type WritePageClientProps = {
  mode?: "create" | "edit";
  slug?: string;
};

export function WritePageClient({ mode = "create", slug = "" }: WritePageClientProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingPost, setIsLoadingPost] = useState(mode === "edit");
  const submitLockRef = useRef(false);
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [currentSlug, setCurrentSlug] = useState(slug);

  useEffect(() => {
    async function loadCategories() {
      const result = await getCategories();
      setCategories(result);

      if (result.length > 0 && !selectedCategory && mode === "create") {
        setSelectedCategory(result[0].name);
      }
    }

    loadCategories();
  }, [mode, selectedCategory]);

  useEffect(() => {
    if (mode !== "edit" || !slug) {
      return;
    }

    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      router.push("/login");
      return;
    }

    const authToken = token;

    async function loadOwnedPost() {
      try {
        const post = await getOwnedBlog(slug, authToken);
        setTitle(post.title || "");
        setExcerpt(post.excerpt || "");
        setContent(post.content || "");
        setSelectedCategory(post.category || "");
        setCoverImage(post.coverImage || "");
        setTagsInput((post.tags || []).join(", "));
        setCurrentSlug(post.slug || slug);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Unable to load blog for editing.");
      } finally {
        setIsLoadingPost(false);
      }
    }

    loadOwnedPost();
  }, [mode, router, slug]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      setMessage("Login or register first so a token is available in local storage.");
      return;
    }

    if (!content || content === "<p><br></p>") {
      setMessage("Please add blog content before saving.");
      return;
    }

    if (!title.trim()) {
      setMessage("Please add a title before saving.");
      return;
    }

    if (!excerpt.trim()) {
      setMessage("Please add a short excerpt before saving.");
      return;
    }

    if (!selectedCategory) {
      setMessage("Please choose a category.");
      return;
    }

    try {
      submitLockRef.current = true;
      setIsSubmitting(true);
      setMessage("");

      const payload = {
        title: title.trim(),
        excerpt: excerpt.trim(),
        content,
        category: selectedCategory,
        coverImage: coverImage.trim(),
        tags: tagsInput
          .split(/[,\s]+/) // split by comma OR any whitespace
          .map((tag) => tag.replace(/^#/, "").trim()) // remove starting #
          .filter(Boolean)
      };

      const result = mode === "edit"
        ? await updatePost(currentSlug, payload, token)
        : await createPost(payload, token);

      if (result?.blog?.slug || result?.slug) {
        const blog = result.blog || result;
        const nextSlug = blog.slug;
        const nextStatus = blog.status;

        if (mode === "edit") {
          if (nextStatus === "published") {
            router.push(`/blog/${nextSlug}`);
          } else {
            router.push(`/preview/${nextSlug}`);
          }
        } else {
          router.push(`/preview/${nextSlug}`);
        }

        return;
      }

      setMessage(result.message || "Request completed.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Backend request failed. Start the API server and try again.");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (mode === "edit" && isLoadingPost) {
    return (
      <section className="page-shell py-14 max-sm:py-7">
        <div className="section-card mx-auto max-w-4xl p-8 text-sm text-slate-600">Loading blog editor...</div>
      </section>
    );
  }

  return (
    <>
      <section className="page-shell py-14 max-sm:py-7">
        <form onSubmit={handleSubmit} className="section-card max-sm:p-0 max-sm:rounded-none max-sm:border-none mx-auto max-w-4xl space-y-5 p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">
              {mode === "edit" ? "Edit your blog" : "Publish a blog"}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
              {mode === "edit" ? "Update your article" : "Write your next article"}
            </h1>
            {mode === "edit" && (
              <p className="mt-2 text-sm text-slate-500">
                Editing slug: <span className="font-semibold text-slate-700">{currentSlug}</span>
              </p>
            )}
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Title</span>
            <input
              name="title"
              value={title}
              maxLength={BLOG_TITLE_MAX_LENGTH}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
            />
            <p className="mt-2 text-xs text-slate-500">
              Recommended max: {BLOG_TITLE_MAX_LENGTH} characters. {title.length}/{BLOG_TITLE_MAX_LENGTH}
            </p>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Excerpt / Description</span>
            <textarea
              name="excerpt"
              value={excerpt}
              maxLength={BLOG_EXCERPT_MAX_LENGTH}
              onChange={(event) => setExcerpt(event.target.value)}
              className="min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
            />
            <p className="mt-2 text-xs text-slate-500">
              Recommended max: {BLOG_EXCERPT_MAX_LENGTH} characters. {excerpt.length}/{BLOG_EXCERPT_MAX_LENGTH}
            </p>
          </label>
          <div className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Content</span>
            <HtmlEditor value={content} onChange={setContent} />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-brand"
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
              <input
                name="coverImage"
                value={coverImage}
                onChange={(event) => setCoverImage(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Tags</span>
            <input
              name="tags"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="typing, productivity, software"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand"
            />

            <p className="mt-2 text-xs text-slate-500">Seperate tags with a comma</p>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-ink px-6 py-3 text-sm max-sm:text-xs max-sm:py-2 max-sm:px-3 h-fit font-semibold text-white transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (mode === "edit" ? "Updating..." : "Saving Draft...") : (mode === "edit" ? "Update Blog" : "Save Draft")}
            </button>
            {mode === "edit" && (
              <Link
                href={`/preview/${currentSlug}`}
                className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand"
              >
                Back to Preview
              </Link>
            )}
          </div>
          {message && <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">{message}</p>}
        </form>
      </section>
      <WritePageSrOnlySupplement />
    </>
  );
}
