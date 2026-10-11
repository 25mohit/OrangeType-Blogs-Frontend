"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createPost, getCategories, getOwnedBlog, updatePost } from "@/lib/api";
import { BLOG_EXCERPT_MAX_LENGTH, BLOG_TITLE_MAX_LENGTH } from "@/lib/blog-rules";
import { HtmlEditor } from "@/components/editor/html-editor";
import { WritePageSrOnlySupplement } from "@/components/seo-sr-only-supplements";
import { Category } from "@/lib/types";
import { useToast } from "@/components/toast-provider";

type WritePageClientProps = {
  mode?: "create" | "edit";
  slug?: string;
};

export function WritePageClient({ mode = "create", slug = "" }: WritePageClientProps) {
  const router = useRouter();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingPost, setIsLoadingPost] = useState(mode === "edit");
  const submitLockRef = useRef(false);
  const [content, setContent] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverImageCredit, setCoverImageCredit] = useState("");
  const [coverImageCreditUrl, setCoverImageCreditUrl] = useState("");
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
        setCoverImageCredit(post.coverImageCredit || "");
        setCoverImageCreditUrl(post.coverImageCreditUrl || "");
        setTagsInput((post.tags || []).join(", "));
        setCurrentSlug(post.slug || slug);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to load blog for editing.");
      } finally {
        setIsLoadingPost(false);
      }
    }

    loadOwnedPost();
  }, [mode, router, slug, toast]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLockRef.current || isSubmitting) {
      return;
    }

    const token = window.localStorage.getItem("orangetype_token");

    if (!token) {
      toast.info("Please sign in before saving your blog.");
      return;
    }

    if (!content || content === "<p><br></p>") {
      toast.info("Please add blog content before saving.");
      return;
    }

    if (!title.trim()) {
      toast.info("Please add a title before saving.");
      return;
    }

    if (!excerpt.trim()) {
      toast.info("Please add a short excerpt before saving.");
      return;
    }

    if (!selectedCategory) {
      toast.info("Please choose a category.");
      return;
    }

    try {
      submitLockRef.current = true;
      setIsSubmitting(true);

      const payload = {
        title: title.trim(),
        excerpt: excerpt.trim(),
        content,
        category: selectedCategory,
        coverImage: coverImage.trim(),
        coverImageCredit: coverImageCredit.trim(),
        coverImageCreditUrl: coverImageCreditUrl.trim(),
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

      toast.info(result.message || "Request completed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save your blog right now.");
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
        <div className="page-shell max-w-6xl">
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-orange-700">Writing studio</p>
              <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-stone-950 sm:text-6xl">
                {mode === "edit" ? "Shape your story." : "Start with an idea."}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600">A focused space for useful, specific stories. Save a draft now and return when the words are ready.</p>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
              <span className="h-2 w-2 rounded-full bg-orange-600" />
              {mode === "edit" ? "Editing draft" : "New draft"}
            </div>
          </div>

          {mode === "edit" && (
            <p className="mb-6 text-xs text-stone-500">Editing <span className="font-semibold text-stone-700">{currentSlug}</span></p>
          )}

          <form onSubmit={handleSubmit} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 rounded-[1.5rem] bg-white p-6 shadow-[0_18px_55px_rgba(28,25,23,0.08)] sm:p-10">
              <div className="space-y-8">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-stone-800">Title</span>
                  <input name="title" value={title} maxLength={BLOG_TITLE_MAX_LENGTH} onChange={(event) => setTitle(event.target.value)} placeholder="A clear, specific headline" className="field-control w-full px-5 py-4 text-lg font-semibold placeholder:text-base placeholder:font-normal" />
                  <p className="mt-2 text-xs text-stone-500">Recommended max: {BLOG_TITLE_MAX_LENGTH} characters. {title.length}/{BLOG_TITLE_MAX_LENGTH}</p>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-stone-800">Excerpt / Description</span>
                  <textarea name="excerpt" value={excerpt} maxLength={BLOG_EXCERPT_MAX_LENGTH} onChange={(event) => setExcerpt(event.target.value)} placeholder="Tell readers what they will learn" className="field-control min-h-28 w-full resize-y px-5 py-4" />
                  <p className="mt-2 text-xs text-stone-500">Recommended max: {BLOG_EXCERPT_MAX_LENGTH} characters. {excerpt.length}/{BLOG_EXCERPT_MAX_LENGTH}</p>
                </label>
                <div className="block">
                  <span className="mb-2 block text-sm font-semibold text-stone-800">Content</span>
                  <HtmlEditor value={content} onChange={setContent} />
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-stone-800">Category</span>
                    <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} className="field-control w-full px-4 py-3">
                      {categories.length > 0 ? categories.map((category) => <option key={category._id} value={category.name}>{category.name}</option>) : <option value="">No categories available</option>}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-stone-800">Cover image URL</span>
                    <input name="coverImage" value={coverImage} onChange={(event) => setCoverImage(event.target.value)} placeholder="https://…" className="field-control w-full px-4 py-3" />
                  </label>
                </div>
                <div>
                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold text-stone-800">Cover image creator <span className="font-normal text-stone-400">(optional)</span></span>
                      <input name="coverImageCredit" value={coverImageCredit} maxLength={100} onChange={(event) => setCoverImageCredit(event.target.value)} placeholder="Photographer or creator name" className="field-control w-full px-4 py-3" />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold text-stone-800">Creator credit URL <span className="font-normal text-stone-400">(optional)</span></span>
                      <input name="coverImageCreditUrl" value={coverImageCreditUrl} onChange={(event) => setCoverImageCreditUrl(event.target.value)} placeholder="https://…" className="field-control w-full px-4 py-3" />
                    </label>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-stone-500">This credits the cover image creator, not the blog author. Leave both fields empty when you own the image. Unsplash image URLs require the photographer name and their Unsplash profile URL.</p>
                </div>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-stone-800">Tags</span>
                  <input name="tags" value={tagsInput} onChange={(event) => setTagsInput(event.target.value)} placeholder="typing, productivity, software" className="field-control w-full px-4 py-3" />
                  <p className="mt-2 text-xs text-stone-500">Separate tags with a comma.</p>
                </label>
              </div>
            </div>

            <aside className="overflow-hidden rounded-[1.5rem] bg-stone-950 text-white shadow-[0_18px_55px_rgba(28,25,23,0.16)] lg:sticky lg:top-32">
              <div className="p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-400">Publishing</p>
                <h2 className="mt-4 font-display text-3xl font-bold leading-tight">Make it useful.</h2>
                <p className="mt-3 text-sm leading-6 text-stone-300">Save your work first. Preview, schedule, and publish from the next step.</p>
                <div className="mt-7 space-y-4 text-sm text-stone-200">
                  <p className="flex items-center gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500/20 text-orange-300">✓</span>One focused idea</p>
                  <p className="flex items-center gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500/20 text-orange-300">✓</span>A useful summary</p>
                  <p className="flex items-center gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500/20 text-orange-300">✓</span>A relevant topic</p>
                </div>
              </div>
              <div className="space-y-3 bg-white/5 p-6 sm:p-7">
                <button type="submit" disabled={isSubmitting} className="primary-action w-full bg-orange-600 text-white hover:bg-orange-500 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60">
                  {isSubmitting ? (mode === "edit" ? "Updating..." : "Saving draft...") : (mode === "edit" ? "Update blog" : "Save draft")}
                </button>
                {mode === "edit" && <Link href={`/preview/${currentSlug}`} className="secondary-action w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">Back to preview</Link>}
              </div>
            </aside>
          </form>
        </div>
      </section>
      <WritePageSrOnlySupplement />
    </>
  );
}
