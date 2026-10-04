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
      <section className="min-h-[70vh] bg-[#f7f5f2] py-14 max-sm:py-7">
        <div className="page-shell">
          <div className="section-card mx-auto max-w-4xl p-8 text-sm text-stone-600">Loading writing studio...</div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="min-h-[80vh] bg-[#f7f5f2] py-12 sm:py-16">
        <form onSubmit={handleSubmit} className="page-shell grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="section-card space-y-6 p-6 sm:p-10">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand">
              {mode === "edit" ? "Edit your blog" : "Publish a blog"}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
              {mode === "edit" ? "Shape your story." : "Start with an idea."}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-600">A calm writing space for useful, specific stories. You can save a draft and return whenever you are ready.</p>
            {mode === "edit" && (
              <p className="mt-3 text-xs text-stone-500">
                Editing <span className="font-semibold text-stone-700">{currentSlug}</span>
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
              placeholder="A clear, specific headline"
              className="field-control w-full px-5 py-4 text-lg font-semibold placeholder:text-base placeholder:font-normal"
            />
            <p className="mt-2 text-xs text-stone-500">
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
              placeholder="Tell readers what they will learn"
              className="field-control min-h-28 w-full resize-y px-5 py-4"
            />
            <p className="mt-2 text-xs text-stone-500">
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
                className="field-control w-full px-4 py-3"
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
                placeholder="https://…"
                className="field-control w-full px-4 py-3"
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
              className="field-control w-full px-4 py-3"
            />

            <p className="mt-2 text-xs text-stone-500">Separate tags with a comma.</p>
          </label>
          {message && <p className="rounded-2xl bg-[#f7f3ed] px-4 py-3 text-sm text-stone-700">{message}</p>}
          </div>

          <aside className="section-card p-6 lg:sticky lg:top-32">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Publishing</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink">Ready when you are.</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">Save your work first. Preview, schedule, and publish from the next step.</p>
            <div className="mt-6 space-y-3 rounded-2xl bg-[#f7f3ed] p-4 text-sm text-stone-600">
              <p>✓ One focused idea</p>
              <p>✓ A useful summary</p>
              <p>✓ A relevant topic</p>
            </div>
            <div className="mt-6 flex flex-col gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="primary-action w-full disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (mode === "edit" ? "Updating..." : "Saving Draft...") : (mode === "edit" ? "Update Blog" : "Save Draft")}
            </button>
            {mode === "edit" && (
              <Link
                href={`/preview/${currentSlug}`}
                className="secondary-action w-full text-center"
              >
                Back to Preview
              </Link>
            )}
            </div>
          </aside>
        </form>
      </section>
      <WritePageSrOnlySupplement />
    </>
  );
}
