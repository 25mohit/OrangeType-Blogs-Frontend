import bcrypt from "bcryptjs";
import crypto from "crypto";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/server/next-auth";
import { connectDatabase } from "@/lib/server/database";
import { Blog, BlogReport, Category, Comment, Notification, User } from "@/lib/server/models";
import { canonicalCategoryName, validCategoryInterests } from "@/lib/categories";
import { APP_SESSION_COOKIE, authenticatedUser, createAppToken, createUniquePublicId, ensureUserPublicId } from "@/lib/server/auth";
import { ensureDefaultCategories, formatBlog, formatBlogSummary, populateAndFormat, uniqueSlug } from "@/lib/server/content";
import {
  ApiError, cleanText, enforceRateLimit, escapeXml, isApiError, normalizeEmail, requestIdentity,
  safeHttpUrl, sanitizeBlogHtml, slugify, validatePassword
} from "@/lib/server/security";
import { buildEventEmail, sendEmail } from "@/lib/server/email";
import { finalizeDailyNewsGeneration, generateDailyNewsBlogs, generateDailyNewsCategory, getDailyNewsPlan } from "@/lib/server/news";

type JsonRecord = Record<string, any>;
type NotificationEmailType = "follow" | "comment" | "like" | "favorite" | "commentLike";

type NotificationEmailOptions = {
  recipientId: unknown;
  actorName: string;
  type: NotificationEmailType;
  message: string;
  blogTitle?: string;
  blogSlug?: string;
  commentId?: unknown;
  actorPublicId?: string;
};

async function body(request: Request): Promise<JsonRecord> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "A valid JSON request body is required");
  }
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

function authenticatedJson(data: JsonRecord, userId: unknown, status = 200) {
  const response = json({ ...data, authenticated: true }, status);
  response.cookies.set(APP_SESSION_COOKIE, createAppToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60
  });
  return response;
}

function logout() {
  const response = json({ message: "Logged out successfully" });
  response.cookies.set(APP_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0
  });
  return response;
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, "");
}

function isUnsplashUrl(value: string) {
  if (!value) return false;
  const hostname = new URL(value).hostname.toLowerCase();
  return hostname === "unsplash.com" || hostname.endsWith(".unsplash.com");
}

function coverImageFields(input: JsonRecord) {
  const coverImage = safeHttpUrl(input.coverImage, true);
  if (!coverImage) return { coverImage: "", coverImageCredit: "", coverImageCreditUrl: "" };

  const coverImageCredit = cleanText(input.coverImageCredit, 100);
  const coverImageCreditUrl = coverImageCredit ? safeHttpUrl(input.coverImageCreditUrl, true) : "";
  if (isUnsplashUrl(coverImage) && (!coverImageCredit || !coverImageCreditUrl || !isUnsplashUrl(coverImageCreditUrl))) {
    throw new ApiError(400, "Unsplash cover images require the photographer name and their Unsplash profile URL");
  }
  return { coverImage, coverImageCredit, coverImageCreditUrl };
}

async function sendNotificationEmail(options: NotificationEmailOptions) {
  try {
    const recipient = await User.findById(options.recipientId).select("name email");
    if (!recipient?.email) return;

    const base = siteUrl();
    const commentHash = options.commentId ? `#comment-${options.commentId}` : "";
    const blogUrl = options.blogSlug ? `${base}/blog/${options.blogSlug}${commentHash}` : "";
    const actorUrl = options.actorPublicId ? `${base}/u/${options.actorPublicId}` : "";
    const ctaUrl = blogUrl || actorUrl || base;
    const ctaLabel = blogUrl ? "Open conversation" : actorUrl ? "View profile" : "Open OrangeType";
    const subjects: Record<NotificationEmailType, string> = {
      follow: `${options.actorName} started following you on OrangeType`,
      comment: `${options.actorName} added to the conversation`,
      like: `${options.actorName} liked your blog`,
      favorite: `${options.actorName} saved your blog`,
      commentLike: `${options.actorName} liked your comment`
    };
    const titles: Record<NotificationEmailType, string> = {
      follow: "You have a new follower",
      comment: "New activity on your story",
      like: "Someone liked your blog",
      favorite: "Someone saved your blog",
      commentLike: "Someone liked your comment"
    };

    await sendEmail({
      to: recipient.email,
      subject: subjects[options.type],
      text: `${options.message}${ctaUrl ? `\n\nView it here: ${ctaUrl}` : ""}`,
      html: buildEventEmail({
        preheader: options.message,
        title: titles[options.type],
        greetingName: recipient.name,
        intro: options.message,
        highlightLabel: options.blogTitle ? "Story" : "From",
        highlightValue: options.blogTitle || options.actorName,
        ctaLabel,
        ctaUrl,
        secondary: "We sent this email because your OrangeType account received a new notification."
      })
    });
  } catch (error) {
    console.error("Notification email failed", error);
  }
}

async function sendBlogReportEmail(options: {
  blogTitle: string;
  blogSlug: string;
  reporterName: string;
  reporterEmail?: string;
  reason: string;
  details: string;
}) {
  try {
    const moderatorId = (process.env.AI_USER_1_UUID || process.env.AI_USER_UUID || "").trim();
    if (!moderatorId || !mongoose.isValidObjectId(moderatorId)) {
      console.warn("Blog report email skipped because AI_USER_1_UUID is not configured with a valid user ID");
      return;
    }

    const moderator = await User.findById(moderatorId).select("name email");
    if (!moderator?.email) {
      console.warn("Blog report email skipped because AI_USER_1_UUID does not resolve to a user with an email address");
      return;
    }

    const reasonLabels: Record<string, string> = {
      spam: "Spam or misleading content",
      harassment: "Harassment or harmful content",
      misinformation: "Misinformation",
      copyright: "Copyright violation",
      other: "Other"
    };
    const reasonLabel = reasonLabels[options.reason] || options.reason;
    const blogUrl = `${siteUrl()}/blog/${options.blogSlug}`;
    const reporter = options.reporterEmail
      ? `${options.reporterName} (${options.reporterEmail})`
      : options.reporterName;
    const context = [
      `Reported by: ${reporter}.`,
      options.details ? `Additional details: ${options.details}` : "No additional details were provided."
    ].join(" ");

    const delivery = await sendEmail({
      to: moderator.email,
      subject: `Blog report: ${options.blogTitle}`,
      text: [
        "A blog was reported on OrangeType.",
        `Blog: ${options.blogTitle}`,
        `Reason: ${reasonLabel}`,
        `Reported by: ${reporter}`,
        options.details ? `Additional details: ${options.details}` : "Additional details: None",
        `Review blog: ${blogUrl}`
      ].join("\n"),
      html: buildEventEmail({
        preheader: `${options.blogTitle} was reported for ${reasonLabel}`,
        eyebrow: "Content moderation",
        title: "A blog was reported",
        greetingName: moderator.name,
        intro: "A reader submitted a new report that needs moderation review.",
        highlightLabel: "Report",
        highlightValue: `${options.blogTitle} — ${reasonLabel}`,
        secondary: context,
        ctaLabel: "Review blog",
        ctaUrl: blogUrl,
        outro: "This moderation alert was sent because your account is configured as AI_USER_1_UUID."
      })
    });

    if (!delivery.delivered) console.warn("Blog report email was not delivered because no email provider is configured");
  } catch (error) {
    console.error("Blog report email failed", error);
  }
}

async function register(request: Request) {
  const input = await body(request);
  const email = normalizeEmail(input.email);
  const name = cleanText(input.name, 100);
  const password = validatePassword(input.password);
  await enforceRateLimit("register", `${requestIdentity(request)}:${email}`, 5, 60 * 60 * 1000);
  if (!name || !email) throw new ApiError(400, "Please provide name, email, and password");
  if (await User.exists({ email })) throw new ApiError(400, "User already exists");

  const user = await User.create({
    name,
    publicId: await createUniquePublicId(),
    email,
    password: await bcrypt.hash(password, 12),
    authProvider: "local",
    interests: validCategoryInterests(input.interests),
  });
  return json({ _id: user._id, publicId: user.publicId, name, email, registered: true }, 201);
}

async function login(request: Request) {
  const input = await body(request);
  const email = normalizeEmail(input.email);
  await enforceRateLimit("login", `${requestIdentity(request)}:${email}`, 10, 15 * 60 * 1000);
  const user = await User.findOne({ email });
  if (!user) return json({ message: "Invalid email or password" }, 401);
  if (user.authProvider !== "local") return json({ message: `This email is registered with ${user.authProvider}. Please use social login.` }, 400);
  if (!(await bcrypt.compare(String(input.password ?? ""), user.password))) return json({ message: "Invalid email or password" }, 401);
  await ensureUserPublicId(user);
  return authenticatedJson({ _id: user._id, publicId: user.publicId, name: user.name, email: user.email, authProvider: user.authProvider }, user._id);
}

async function socialLogin(request: Request) {
  await enforceRateLimit("social", requestIdentity(request), 20, 15 * 60 * 1000);
  const session = await getServerSession(authOptions);
  const provider = session?.user?.provider;
  const providerId = session?.user?.providerId;
  const emailVerified = session?.user?.emailVerified === true;
  const email = normalizeEmail(session?.user?.email);
  const name = cleanText(session?.user?.name, 100);
  if (!session || !provider || !providerId || !email || !name || !["google", "github", "gitlab"].includes(provider)) {
    throw new ApiError(401, "A verified social session is required");
  }

  const identityKey = `${provider}:${providerId}`;
  const [identityUser, emailUser] = await Promise.all([
    User.findOne({
      $or: [
        { "linkedAccounts.identityKey": identityKey },
        { authProvider: provider, providerAccountId: providerId }
      ]
    }).select("+providerAccountId +linkedAccounts"),
    User.findOne({ email }).select("+providerAccountId +linkedAccounts")
  ]);

  if (identityUser && emailUser && String(identityUser._id) !== String(emailUser._id)) {
    throw new ApiError(409, "This social account is already linked to another OrangeType account.");
  }

  let user = identityUser || emailUser;

  if (emailUser && !identityUser) {
    if (emailUser.authProvider === "local" && (provider !== "google" || !emailVerified)) {
      throw new ApiError(409, "Sign in with your password first before linking this social account.");
    }
    if (emailUser.authProvider !== "local" && emailUser.authProvider !== provider) {
      throw new ApiError(409, `This email is registered with ${emailUser.authProvider}.`);
    }
    if (emailUser.authProvider === provider && emailUser.providerAccountId && emailUser.providerAccountId !== providerId) {
      throw new ApiError(403, "Social account identity does not match.");
    }
  }

  if (user) {
    user.name = name;
    user.avatar = safeHttpUrl(session.user?.image, true);
    user.linkedAccounts ??= [];
    if (!user.linkedAccounts.some((account: { identityKey?: string }) => account.identityKey === identityKey)) {
      user.linkedAccounts.push({ provider, providerAccountId: providerId, identityKey, linkedAt: new Date() });
    }
    if (user.authProvider === provider) user.providerAccountId = providerId;
    await ensureUserPublicId(user);
    await user.save();
  } else {
    user = await User.create({
      name,
      publicId: await createUniquePublicId(),
      email,
      avatar: safeHttpUrl(session.user?.image, true),
      authProvider: provider,
      providerAccountId: providerId,
      linkedAccounts: [{ provider, providerAccountId: providerId, identityKey, linkedAt: new Date() }]
    });
  }
  return authenticatedJson({
    _id: user._id,
    publicId: user.publicId,
    name: user.name,
    email: user.email,
    authProvider: user.authProvider,
    connectedProviders: Array.from(new Set([
      user.authProvider,
      ...user.linkedAccounts.map((account: { provider: string }) => account.provider)
    ]))
  }, user._id);
}

async function forgotPassword(request: Request) {
  const input = await body(request);
  const email = normalizeEmail(input.email);
  await enforceRateLimit("forgot-password", `${requestIdentity(request)}:${email}`, 4, 60 * 60 * 1000);
  const generic = { message: "If an account exists for this email, a reset link has been sent." };
  const user = await User.findOne({ email });
  if (!user || user.authProvider !== "local") return json(generic);

  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");
  user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();
  const resetUrl = `${siteUrl()}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
  await sendEmail({
    to: email,
    subject: "Reset your OrangeType Blogs password",
    text: `Reset your password using this link: ${resetUrl}`,
    html: buildEventEmail({ title: "Reset your password", greetingName: user.name, intro: "Use the secure link below within 30 minutes.", ctaLabel: "Reset password", ctaUrl: resetUrl })
  });
  return json(generic);
}

async function resetPassword(request: Request) {
  const input = await body(request);
  const email = normalizeEmail(input.email);
  const password = validatePassword(input.password);
  const token = String(input.token ?? "");
  await enforceRateLimit("reset-password", `${requestIdentity(request)}:${email}`, 8, 60 * 60 * 1000);
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({ email, resetPasswordToken: hashedToken, resetPasswordExpiresAt: { $gt: new Date() } });
  if (!user) throw new ApiError(400, "Reset link is invalid or expired");
  user.password = await bcrypt.hash(password, 12);
  user.resetPasswordToken = null;
  user.resetPasswordExpiresAt = null;
  user.passwordChangeOtp = null;
  user.passwordChangeOtpExpiresAt = null;
  user.pendingPasswordHash = null;
  await user.save();
  return json({ message: "Password reset successful. You can now login." });
}

async function listBlogs(request: Request) {
  await ensureDefaultCategories();
  const url = new URL(request.url);
  const hasPagination = url.searchParams.has("page") || url.searchParams.has("limit") || url.searchParams.has("category");
  const filter: JsonRecord = { status: "published" };
  const category = cleanText(url.searchParams.get("category"), 80);
  if (category) filter.category = canonicalCategoryName(category);

  if (!hasPagination) {
    const blogs = await Blog.find(filter).populate("author", "name bio publicId avatar").sort({ publishedAt: -1, createdAt: -1 });
    await Promise.all(blogs.map((item: any) => ensureUserPublicId(item.author)));
    return json(blogs.map((item: any) => formatBlogSummary(item)));
  }

  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit")) || 9));
  const [blogs, totalPosts, availableCategories] = await Promise.all([
    Blog.find(filter).populate("author", "name bio publicId avatar").sort({ publishedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Blog.countDocuments(filter),
    Blog.distinct("category", { status: "published" })
  ]);
  return json({ posts: blogs.map((item: any) => formatBlogSummary(item)), pagination: { page, limit, totalPosts, totalPages: Math.ceil(totalPosts / limit) }, availableCategories });
}

async function searchBlogs(request: Request) {
  const url = new URL(request.url);
  const query = cleanText(url.searchParams.get("q"), 100);
  if (!query) return json([]);
  const limit = Math.min(20, Math.max(1, Number(url.searchParams.get("limit")) || 7));
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");
  const blogs = await Blog.find({
    status: "published",
    $or: [{ title: regex }, { excerpt: regex }, { category: regex }]
  })
    .populate("author", "name bio publicId avatar").sort({ publishedAt: -1, createdAt: -1 }).limit(limit);
  return json(blogs.map((item: any) => formatBlogSummary(item)));
}

async function getBlog(slug: string) {
  const blog = await Blog.findOneAndUpdate(
    { slug, status: "published" }, { $inc: { views: 1 } }, { new: true, timestamps: false }
  ).populate("author", "name bio publicId avatar");
  if (!blog) throw new ApiError(404, "Blog not found");
  return json(await populateAndFormat(blog));
}

async function createBlog(request: Request) {
  const user = await authenticatedUser(request);
  const input = await body(request);
  const title = cleanText(input.title, 110);
  const excerpt = cleanText(input.excerpt, 250);
  const content = sanitizeBlogHtml(input.content);
  if (!title || !excerpt || !content) throw new ApiError(400, "Title, excerpt, and content are required");
  await ensureDefaultCategories();
  const categoryValue = cleanText(input.category, 80);
  const category = await Category.findOne({ $or: [{ name: categoryValue }, { slug: slugify(categoryValue) }] });
  if (!category) throw new ApiError(400, "Please choose a valid category");
  const cover = coverImageFields(input);
  const blog = await Blog.create({
    title, slug: await uniqueSlug(title), excerpt, content, category: category.name,
    ...cover,
    tags: Array.isArray(input.tags) ? input.tags.map((tag: unknown) => cleanText(tag, 40)).filter(Boolean).slice(0, 10) : [],
    featured: false, status: "draft", author: user._id
  });
  return json(await populateAndFormat(blog), 201);
}

async function updateBlog(request: Request, slug: string) {
  const user = await authenticatedUser(request);
  const input = await body(request);
  const title = cleanText(input.title, 110);
  const excerpt = cleanText(input.excerpt, 250);
  const content = sanitizeBlogHtml(input.content);
  if (!title || !excerpt || !content) throw new ApiError(400, "Title, excerpt, and content are required");
  const categoryValue = cleanText(input.category, 80);
  const category = await Category.findOne({ $or: [{ name: categoryValue }, { slug: slugify(categoryValue) }] });
  if (!category) throw new ApiError(400, "Please choose a valid category");
  const cover = coverImageFields(input);
  const blog = await Blog.findOne({ slug, author: user._id });
  if (!blog) throw new ApiError(404, "Blog not found");
  blog.title = title;
  blog.slug = await uniqueSlug(title, blog._id);
  blog.excerpt = excerpt;
  blog.content = content;
  blog.category = category.name;
  blog.coverImage = cover.coverImage;
  blog.coverImageCredit = cover.coverImageCredit;
  blog.coverImageCreditUrl = cover.coverImageCreditUrl;
  blog.tags = Array.isArray(input.tags) ? input.tags.map((tag: unknown) => cleanText(tag, 40)).filter(Boolean).slice(0, 10) : [];
  blog.editedAt = new Date();
  await blog.save();
  return json({ message: "Blog updated successfully.", blog: await populateAndFormat(blog) });
}

async function ownedBlog(request: Request, slug: string) {
  const user = await authenticatedUser(request);
  const blog = await Blog.findOne({ slug, author: user._id }).populate("author", "name bio publicId avatar");
  if (!blog) throw new ApiError(404, "Draft not found");
  return json(formatBlog(blog));
}

async function publishBlog(request: Request, slug: string) {
  const user = await authenticatedUser(request);
  const blog = await Blog.findOne({ slug, author: user._id });
  if (!blog) throw new ApiError(404, "Draft not found");
  blog.status = "published";
  blog.scheduledFor = null;
  blog.publishedAt ||= new Date();
  await blog.save();
  return json({ message: "Blog published successfully.", blog: await populateAndFormat(blog) });
}

async function scheduleBlog(request: Request, slug: string) {
  const user = await authenticatedUser(request);
  const input = await body(request);
  const publishAt = new Date(input.publishAt);
  if (!input.publishAt || Number.isNaN(publishAt.getTime()) || publishAt.getTime() <= Date.now()) throw new ApiError(400, "Scheduled time must be a valid future date.");
  const blog = await Blog.findOne({ slug, author: user._id });
  if (!blog) throw new ApiError(404, "Blog not found");
  blog.status = "scheduled";
  blog.scheduledFor = publishAt;
  await blog.save();
  return json({ message: "Blog scheduled successfully.", blog: await populateAndFormat(blog) });
}

async function updateBlogStatus(request: Request, slug: string) {
  const user = await authenticatedUser(request);
  const input = await body(request);
  if (!["inactive", "published"].includes(input.status)) throw new ApiError(400, "Invalid blog status");
  const blog = await Blog.findOne({ slug, author: user._id });
  if (!blog) throw new ApiError(404, "Blog not found");
  if (blog.status === "draft" && input.status === "inactive") throw new ApiError(400, "Draft blogs cannot be moved to inactive");
  blog.status = input.status;
  blog.scheduledFor = null;
  if (input.status === "published") blog.publishedAt ||= new Date();
  await blog.save();
  return json({ message: `Blog marked as ${input.status}.`, blog: await populateAndFormat(blog) });
}

export async function publishDueScheduledBlogs() {
  const due = await Blog.find({ status: "scheduled", scheduledFor: { $lte: new Date() } });
  await Promise.all(due.map(async (blog: any) => {
    blog.publishedAt = blog.scheduledFor || new Date();
    blog.scheduledFor = null;
    blog.status = "published";
    await blog.save();
    const author = blog.aiGenerated ? null : await User.findById(blog.author).select("name email");
    if (author?.email) {
      const blogUrl = `${siteUrl()}/blog/${blog.slug}`;
      await sendEmail({
        to: author.email,
        subject: "Your scheduled blog is live",
        text: `Your scheduled blog is now live: ${blogUrl}`,
        html: buildEventEmail({ title: "Your blog is live", greetingName: author.name, intro: "Your scheduled post was published successfully.", highlightLabel: "Published blog", highlightValue: blog.title, ctaLabel: "View blog", ctaUrl: blogUrl })
      });
    }
  }));
  return due.length;
}

function formatComment(comment: any, viewerId?: unknown): any {
  const name = comment.author?.name || "OrangeType User";
  const viewer = viewerId ? String(viewerId) : "";
  return {
    _id: comment._id,
    blog: comment.blog,
    parentComment: comment.parentComment,
    content: comment.content,
    depth: comment.depth,
    createdAt: comment.createdAt,
    author: {
      _id: comment.author?._id,
      publicId: comment.author?.publicId || "",
      name,
      avatar: comment.author?.avatar || name.split(" ").slice(0, 2).map((part: string) => part[0]).join("").toUpperCase()
    },
    likesCount: comment.likedBy?.length || 0,
    isLiked: Boolean(viewer && comment.likedBy?.some((value: unknown) => String(value) === viewer)),
    canLike: !viewer || String(comment.author?._id) !== viewer,
    replies: []
  };
}

async function optionalAuthenticatedUser(request: Request) {
  try {
    return await authenticatedUser(request);
  } catch (error) {
    if (isApiError(error) && Number(error.status) === 401) return null;
    throw error;
  }
}

async function comments(request: Request, slug: string) {
  const blog = await Blog.findOne({ slug, status: "published" });
  if (!blog) throw new ApiError(404, "Blog not found");

  if (request.method === "GET") {
    const viewer = await optionalAuthenticatedUser(request);
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const limit = Math.min(30, Math.max(1, Number(url.searchParams.get("limit")) || 30));
    const sort = url.searchParams.get("sort") === "oldest" ? 1 : -1;
    const [total, roots, all] = await Promise.all([
      Comment.countDocuments({ blog: blog._id, parentComment: null }),
      Comment.find({ blog: blog._id, parentComment: null }).sort({ createdAt: sort }).skip((page - 1) * limit).limit(limit),
      Comment.find({ blog: blog._id }).sort({ createdAt: 1 }).populate("author", "name avatar publicId")
    ]);
    const byId = new Map<string, any>();
    all.forEach((item: any) => byId.set(String(item._id), formatComment(item, viewer?._id)));
    all.forEach((item: any) => {
      const formatted = byId.get(String(item._id));
      const parentId = item.parentComment ? String(item.parentComment) : "";
      if (parentId && byId.has(parentId)) byId.get(parentId).replies.push(formatted);
    });
    const nested = roots.map((item: any) => byId.get(String(item._id))).filter(Boolean);
    return json({ page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)), comments: nested });
  }

  const user = await authenticatedUser(request);
  const input = await body(request);
  const content = cleanText(input.content, 3000);
  if (!content) throw new ApiError(400, "Comment content is required");
  await enforceRateLimit("comment", String(user._id), 30, 60 * 60 * 1000);
  let parent = null;
  let depth = 0;
  if (input.parentCommentId) {
    if (!mongoose.isValidObjectId(input.parentCommentId)) throw new ApiError(400, "Invalid parent comment");
    parent = await Comment.findOne({ _id: input.parentCommentId, blog: blog._id });
    if (!parent) throw new ApiError(404, "Parent comment not found");
    depth = parent.depth + 1;
    if (depth > 9) throw new ApiError(400, "Replies are allowed up to 10 levels only");
  }
  const comment = await Comment.create({ blog: blog._id, author: user._id, parentComment: parent?._id || null, content, depth });
  const notifications = [];
  const parentAuthorId = parent ? String(parent.author) : null;
  const blogAuthorId = String(blog.author);
  const actorId = String(user._id);

  // Notify the direct parent commenter when this comment is a reply.
  if (parentAuthorId && parentAuthorId !== actorId) {
    notifications.push({
      recipient: parent.author,
      actor: user._id,
      type: "comment",
      blog: blog._id,
      comment: comment._id,
      message: `${user.name} replied to your comment on "${blog.title}".`
    });
  }

  // Keep the blog owner informed, without creating a duplicate notification
  // when they are also the parent commenter.
  if (blogAuthorId !== actorId && blogAuthorId !== parentAuthorId) {
    notifications.push({
      recipient: blog.author,
      actor: user._id,
      type: "comment",
      blog: blog._id,
      comment: comment._id,
      message: `${user.name} commented on your blog "${blog.title}".`
    });
  }

  if (notifications.length > 0) {
    await Notification.insertMany(notifications);
    await Promise.all(notifications.map((notification) => sendNotificationEmail({
      recipientId: notification.recipient,
      actorName: user.name,
      actorPublicId: user.publicId,
      type: "comment",
      message: notification.message,
      blogTitle: blog.title,
      blogSlug: blog.slug,
      commentId: comment._id
    })));
  }
  const populated = await Comment.findById(comment._id).populate("author", "name avatar publicId");
  return json(formatComment(populated, user._id), 201);
}

async function commentLike(request: Request, slug: string, commentId: string) {
  const user = await authenticatedUser(request);
  if (!mongoose.isValidObjectId(commentId)) throw new ApiError(400, "Invalid comment id");

  const blog = await Blog.findOne({ slug, status: "published" }).select("title slug");
  if (!blog) throw new ApiError(404, "Blog not found");

  const comment = await Comment.findOne({ _id: commentId, blog: blog._id }).select("author likedBy");
  if (!comment) throw new ApiError(404, "Comment not found");
  if (String(comment.author) === String(user._id)) throw new ApiError(403, "You cannot like your own comment.");

  comment.likedBy ||= [];
  const existing = comment.likedBy?.findIndex((value: unknown) => String(value) === String(user._id)) ?? -1;
  const added = existing < 0;
  if (added) comment.likedBy.push(user._id);
  else comment.likedBy.splice(existing, 1);
  await comment.save();

  if (added) {
    await Notification.create({
      recipient: comment.author,
      actor: user._id,
      type: "commentLike",
      blog: blog._id,
      comment: comment._id,
      message: `${user.name} liked your comment on "${blog.title}".`
    });
    await sendNotificationEmail({
      recipientId: comment.author,
      actorName: user.name,
      actorPublicId: user.publicId,
      type: "commentLike",
      message: `${user.name} liked your comment on "${blog.title}".`,
      blogTitle: blog.title,
      blogSlug: blog.slug,
      commentId: comment._id
    });
  }

  return json({ likesCount: comment.likedBy.length, isLiked: added, canLike: true });
}

function reactionState(blog: any, userId: unknown) {
  const id = String(userId);
  return {
    likesCount: blog.likedBy?.length || 0,
    favoritesCount: blog.favoritedBy?.length || 0,
    isLiked: blog.likedBy?.some((value: unknown) => String(value) === id) || false,
    isFavorited: blog.favoritedBy?.some((value: unknown) => String(value) === id) || false,
    canReact: String(blog.author) !== id
  };
}

async function reactions(request: Request, slug: string, action?: "like" | "favorite") {
  const user = await authenticatedUser(request);
  const blog = await Blog.findOne({ slug, status: "published" }).select("author title likedBy favoritedBy");
  if (!blog) throw new ApiError(404, "Blog not found");
  if (!action) return json(reactionState(blog, user._id));
  if (String(blog.author) === String(user._id)) throw new ApiError(403, `You cannot ${action} your own blog.`);

  const field = action === "like" ? "likedBy" : "favoritedBy";
  const existing = blog[field].findIndex((value: unknown) => String(value) === String(user._id));
  const added = existing < 0;
  if (added) blog[field].push(user._id);
  else blog[field].splice(existing, 1);
  await blog.save();
  if (added) {
    const message = `${user.name} ${action === "like" ? "liked" : "favorited"} your blog.`;
    await Notification.create({ recipient: blog.author, actor: user._id, type: action, blog: blog._id, message });
    await sendNotificationEmail({
      recipientId: blog.author,
      actorName: user.name,
      actorPublicId: user.publicId,
      type: action,
      message,
      blogTitle: blog.title,
      blogSlug: slug
    });
  }
  return json(reactionState(blog, user._id));
}

async function reportBlog(request: Request, slug: string) {
  const user = await authenticatedUser(request);
  await enforceRateLimit("report-blog", String(user._id), 10, 60 * 60 * 1000);
  const input = await body(request);
  const reason = cleanText(input.reason, 40);
  const details = cleanText(input.details, 1000);
  const allowedReasons = new Set(["spam", "harassment", "misinformation", "copyright", "other"]);
  if (!allowedReasons.has(reason)) throw new ApiError(400, "Please choose a valid report reason");

  const blog = await Blog.findOne({ slug, status: "published" }).select("author title slug");
  if (!blog) throw new ApiError(404, "Blog not found");
  if (String(blog.author) === String(user._id)) throw new ApiError(403, "You cannot report your own blog");
  if (await BlogReport.exists({ blog: blog._id, reporter: user._id })) {
    throw new ApiError(409, "You have already reported this blog");
  }

  await BlogReport.create({ blog: blog._id, reporter: user._id, reason, details });
  await sendBlogReportEmail({
    blogTitle: blog.title,
    blogSlug: blog.slug,
    reporterName: user.name,
    reporterEmail: user.email,
    reason,
    details
  });
  return json({ message: "Report submitted. Thank you for helping keep OrangeType safe." }, 201);
}

async function profile(request: Request) {
  const user = await authenticatedUser(request);
  await ensureUserPublicId(user);
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit")) || 10));
  const status = cleanText(url.searchParams.get("status") || "published", 20);
  const category = cleanText(url.searchParams.get("category"), 80);
  const filter: JsonRecord = { author: user._id, status };
  if (category) filter.category = canonicalCategoryName(category);
  const statsFilter: JsonRecord = { author: user._id };
  if (category) statsFilter.category = canonicalCategoryName(category);

  const [posts, totalPosts, counts, viewResult, followingUsers, favorites, categories] = await Promise.all([
    Blog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Blog.countDocuments(filter),
    Blog.aggregate([{ $match: statsFilter }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    Blog.aggregate([{ $match: statsFilter }, { $group: { _id: null, totalViews: { $sum: "$views" } } }]),
    User.find({ _id: { $in: user.following || [] } }).select("name publicId bio avatar").sort({ name: 1 }),
    Blog.find({ favoritedBy: user._id, status: "published" }).populate("author", "name publicId bio avatar").sort({ publishedAt: -1 }),
    Blog.distinct("category", { author: user._id, status })
  ]);
  const stats: JsonRecord = { drafts: 0, scheduled: 0, published: 0, inactive: 0, totalViews: viewResult[0]?.totalViews || 0, followers: user.followers?.length || 0, following: user.following?.length || 0 };
  counts.forEach((item: any) => {
    const key = item._id === "draft" ? "drafts" : item._id;
    if (Object.hasOwn(stats, key)) stats[key] = item.count;
  });
  return json({
    user, stats, posts: posts.map((item: any) => formatBlog(item, user)), availableCategories: categories,
    pagination: { currentPage: page, totalPages: Math.ceil(totalPosts / limit), totalPosts, limit },
    followingUsers,
    favoritePosts: favorites.map((item: any) => formatBlog(item))
  });
}

async function publicProfile(request: Request, publicId: string) {
  const user = await User.findOne({ publicId }).select("-password -resetPasswordToken -resetPasswordExpiresAt -passwordChangeOtp -passwordChangeOtpExpiresAt -pendingPasswordHash");
  if (!user) throw new ApiError(404, "Public profile not found");
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit")) || 9));
  const category = cleanText(url.searchParams.get("category"), 80);
  const filter: JsonRecord = { author: user._id, status: "published" };
  if (category) filter.category = canonicalCategoryName(category);
  const [posts, totalPosts, allPosts] = await Promise.all([
    Blog.find(filter).sort({ publishedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Blog.countDocuments(filter),
    Blog.find({ author: user._id, status: "published" }).select("category views")
  ]);
  return json({
    user,
    stats: { published: allPosts.length, totalViews: allPosts.reduce((sum: number, item: any) => sum + item.views, 0), followers: user.followers?.length || 0 },
    pagination: { page, limit, totalPosts, totalPages: Math.ceil(totalPosts / limit) },
    availableCategories: Array.from(new Set(allPosts.map((item: any) => item.category).filter(Boolean))),
    posts: posts.map((item: any) => formatBlog(item, user))
  });
}

async function settings(request: Request) {
  const user = await authenticatedUser(request);
  const input = await body(request);
  const name = cleanText(input.name ?? user.name, 100);
  if (!name) throw new ApiError(400, "Name is required");
  const allowedSocialKeys = ["twitter", "linkedin", "instagram", "github", "gitlab", "medium", "behance", "dribbble", "website"];
  const socialLinks: JsonRecord = {};
  for (const key of allowedSocialKeys) socialLinks[key] = safeHttpUrl(input.socialLinks?.[key], true);
  user.name = name;
  user.bio = cleanText(input.bio, 500);
  user.avatar = safeHttpUrl(input.avatar, true);
  user.interests = validCategoryInterests(input.interests);
  user.socialLinks = socialLinks;
  await user.save();
  return json(user);
}

async function follow(request: Request, publicId: string, toggle: boolean) {
  const user = await authenticatedUser(request);
  const target = await User.findOne({ publicId }).select("name email publicId followers");
  if (!target) throw new ApiError(404, "User not found");
  const self = String(target._id) === String(user._id);
  const following = user.following?.some((id: unknown) => String(id) === String(target._id)) || false;
  if (!toggle) return json({ isFollowing: following, canFollow: !self, followersCount: target.followers?.length || 0 });
  if (self) throw new ApiError(400, "You cannot follow yourself.");
  if (following) {
    user.following = user.following.filter((id: unknown) => String(id) !== String(target._id));
    target.followers = target.followers.filter((id: unknown) => String(id) !== String(user._id));
  } else {
    user.following.push(target._id);
    target.followers.push(user._id);
  }
  await Promise.all([user.save(), target.save()]);
  if (!following) {
    const message = `${user.name} started following you.`;
    await Notification.create({ recipient: target._id, actor: user._id, type: "follow", message });
    await sendNotificationEmail({
      recipientId: target._id,
      actorName: user.name,
      actorPublicId: user.publicId,
      type: "follow",
      message
    });
  }
  return json({ isFollowing: !following, followersCount: target.followers.length });
}

async function notifications(request: Request, notificationId?: string) {
  const user = await authenticatedUser(request);
  if (notificationId) {
    if (!mongoose.isValidObjectId(notificationId)) throw new ApiError(400, "Invalid notification id");
    const notification = await Notification.findOne({ _id: notificationId, recipient: user._id });
    if (!notification) throw new ApiError(404, "Notification not found");
    notification.isRead = true;
    await notification.save();
    return json({ message: "Notification marked as read." });
  }
  const url = new URL(request.url);
  const dateFilter: JsonRecord = {};
  const startDate = url.searchParams.get("startDate");
  const endDate = url.searchParams.get("endDate");
  const sortDirection = url.searchParams.get("sort") === "oldest" ? 1 : -1;

  if (startDate) {
    const parsedStartDate = new Date(startDate);
    if (Number.isNaN(parsedStartDate.getTime())) throw new ApiError(400, "Invalid start date");
    dateFilter.$gte = parsedStartDate;
  }
  if (endDate) {
    const parsedEndDate = new Date(endDate);
    if (Number.isNaN(parsedEndDate.getTime())) throw new ApiError(400, "Invalid end date");
    dateFilter.$lte = parsedEndDate;
  }

  const filter: JsonRecord = { recipient: user._id };
  if (Object.keys(dateFilter).length > 0) filter.createdAt = dateFilter;
  const [records, unreadCount, notificationYears] = await Promise.all([
    Notification.find(filter).sort({ createdAt: sortDirection }).limit(50).populate("actor", "name publicId avatar").populate("blog", "slug title"),
    Notification.countDocuments({ recipient: user._id, isRead: false }),
    Notification.aggregate([
      { $match: { recipient: user._id } },
      { $group: { _id: { $year: { date: "$createdAt", timezone: "Asia/Kolkata" } } } },
      { $sort: { _id: -1 } }
    ])
  ]);
  return json({ unreadCount, availableYears: notificationYears.map((item: any) => Number(item._id)), notifications: records.map((item: any) => ({
    _id: item._id, type: item.type, message: item.message, isRead: Boolean(item.isRead), createdAt: item.createdAt,
    actor: { _id: item.actor?._id || "", name: item.actor?.name || "OrangeType User", publicId: item.actor?.publicId || "", avatar: item.actor?.avatar || "" },
    blog: item.blog ? { _id: item.blog._id, slug: item.blog.slug, title: item.blog.title } : null,
    comment: item.comment ? { _id: item.comment } : null
  })) });
}

async function deleteNotification(request: Request, notificationId: string) {
  const user = await authenticatedUser(request);
  if (!mongoose.isValidObjectId(notificationId)) throw new ApiError(400, "Invalid notification id");

  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient: user._id
  });
  if (!notification) throw new ApiError(404, "Notification not found");

  return json({ message: "Notification deleted." });
}

async function passwordChange(request: Request, verify: boolean) {
  const user = await authenticatedUser(request);
  const account = await User.findById(user._id);
  const input = await body(request);
  await enforceRateLimit("password-change", String(user._id), 8, 60 * 60 * 1000);
  if (!account || account.authProvider !== "local") throw new ApiError(400, "Password change is only available for password accounts.");

  if (!verify) {
    const newPassword = validatePassword(input.newPassword);
    if (!(await bcrypt.compare(String(input.oldPassword ?? ""), account.password))) throw new ApiError(400, "Current password is incorrect");
    if (String(input.oldPassword) === newPassword) throw new ApiError(400, "New password must be different from the old password");
    const otp = crypto.randomInt(100000, 1000000).toString();
    account.pendingPasswordHash = await bcrypt.hash(newPassword, 12);
    account.passwordChangeOtp = await bcrypt.hash(otp, 12);
    account.passwordChangeOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await account.save();
    await sendEmail({ to: account.email, subject: "Your password change OTP", text: `Your OTP is ${otp}. It expires in 10 minutes.`, html: buildEventEmail({ title: "Confirm your password change", greetingName: account.name, intro: "Use this one-time code within 10 minutes.", highlightLabel: "OTP", highlightValue: otp }) });
    return json({ message: "OTP sent to your registered email address." });
  }

  if (!account.passwordChangeOtp || !account.passwordChangeOtpExpiresAt || account.passwordChangeOtpExpiresAt < new Date()) throw new ApiError(400, "OTP is invalid or expired");
  if (!(await bcrypt.compare(String(input.otp ?? ""), account.passwordChangeOtp)) || !account.pendingPasswordHash) throw new ApiError(400, "OTP is invalid or expired");
  account.password = account.pendingPasswordHash;
  account.pendingPasswordHash = null;
  account.passwordChangeOtp = null;
  account.passwordChangeOtpExpiresAt = null;
  await account.save();
  return json({ message: "Password updated successfully." });
}

async function topWriters() {
  const grouped = await Blog.aggregate([{ $match: { status: "published" } }, { $group: { _id: "$author", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 6 }]);
  const users = await User.find({ _id: { $in: grouped.map((item: any) => item._id) } }).select("name publicId createdAt bio avatar");
  return json(grouped.map((item: any) => {
    const user = users.find((candidate: any) => String(candidate._id) === String(item._id));
    return user ? { _id: user._id, publicId: user.publicId, createdAt: user.createdAt, name: user.name, bio: user.bio, avatar: user.avatar || "", blogCount: item.count } : null;
  }).filter(Boolean));
}

async function authors() {
  const grouped = await Blog.aggregate([{ $match: { status: "published" } }, { $group: { _id: "$author", count: { $sum: 1 } } }]);
  const users = await User.find({ _id: { $in: grouped.map((item: any) => item._id) } }).select("name publicId createdAt bio avatar followers").sort({ name: 1 });
  return json(users.map((user: any) => ({
    _id: user._id, publicId: user.publicId, createdAt: user.createdAt, name: user.name, bio: user.bio, avatar: user.avatar || "",
    followersCount: user.followers?.length || 0,
    blogCount: grouped.find((item: any) => String(item._id) === String(user._id))?.count || 0
  })));
}

async function rss() {
  const blogs = await Blog.find({ status: "published" }).populate("author", "name publicId").sort({ publishedAt: -1, createdAt: -1 }).limit(50);
  const base = siteUrl();
  const items = blogs.map((blog: any) => {
    const url = `${base}/blog/${blog.slug}`;
    return `<item><title>${escapeXml(blog.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(blog.publishedAt || blog.createdAt).toUTCString()}</pubDate><description>${escapeXml(blog.excerpt)}</description><author>${escapeXml(blog.author?.name || "OrangeType Writer")}</author></item>`;
  }).join("");
  return new NextResponse(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>OrangeType Blogs</title><link>${base}</link><description>Newest insights from OrangeType authors.</description><language>en-us</language>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}

async function scheduledPublisher(request: Request) {
  authorizeCron(request);
  console.info("Scheduled publisher invoked", {
    cronConfigured: true,
    credentialProvided: true
  });
  const published = await publishDueScheduledBlogs();
  return json({ message: "Scheduled publishing completed", published });
}

function authorizeCron(request: Request) {
  const expected = process.env.CRON_SECRET;
  if (!expected) throw new ApiError(503, "CRON_SECRET is not configured");
  const supplied = request.headers.get("x-cron-secret") || request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!supplied || supplied.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) throw new ApiError(401, "Unauthorized");
}

async function newsPublisher(request: Request) {
  authorizeCron(request);
  const payload = await request.json().catch(() => ({})) as { action?: string; generationKey?: string; categorySlug?: string };
  if (payload.action === "plan") return json({ plan: await getDailyNewsPlan() });
  if (payload.action === "finalize") {
    const run = await finalizeDailyNewsGeneration();
    if (run.summaryEmail.reason === "generation-incomplete") return json({ message: "AI generation is incomplete", run }, 409);
    return json({ message: "AI generation finalized", run });
  }
  if (payload.action === "generate-category") {
    const generationKey = payload.generationKey || payload.categorySlug;
    if (!generationKey) throw new ApiError(400, "generationKey is required");
    const run = await generateDailyNewsCategory(generationKey);
    if (run.result.status === "failed") throw new ApiError(502, `AI generation failed for ${generationKey}: ${run.result.error}`);
    return json({ message: run.result.status === "generated" ? `Generated and scheduled ${generationKey}` : `Skipped ${generationKey}`, run }, run.result.status === "generated" ? 201 : 200);
  }
  const run = await generateDailyNewsBlogs();
  if (run.totals.failed > 0) throw new ApiError(502, `AI generation completed with ${run.totals.failed} failed categor${run.totals.failed === 1 ? "y" : "ies"}; the scheduler should retry`);
  return json({ message: `AI generation completed: ${run.totals.generated} scheduled, ${run.totals.skipped} skipped`, run }, run.totals.generated ? 201 : 200);
}

export async function handleApiRequest(request: Request, segments: string[]) {
  try {
    await connectDatabase();
    const [root, second, third, fourth, fifth] = segments;
    const method = request.method;

    if (root === "health" && method === "GET") return json({
      status: "ok",
      service: "orangetype-next-api",
      database: "connected",
      scheduler: process.env.CRON_SECRET ? "configured" : "not-configured",
      aiNews: process.env.GEMINI_API_KEY && (process.env.AI_USER_1_UUID || process.env.AI_USER_UUID)
        ? process.env.AI_USER_2_UUID && process.env.AI_USER_3_UUID ? "multi-author-configured" : "legacy-single-author"
        : "not-configured"
    });
    if (root === "app-auth" && second === "register" && method === "POST") return register(request);
    if (root === "app-auth" && second === "login" && method === "POST") return login(request);
    if (root === "app-auth" && second === "social" && method === "POST") return socialLogin(request);
    if (root === "app-auth" && second === "logout" && method === "POST") return logout();
    if (root === "app-auth" && second === "forgot-password" && method === "POST") return forgotPassword(request);
    if (root === "app-auth" && second === "reset-password" && method === "POST") return resetPassword(request);

    if (root === "categories" && !second && method === "GET") {
      await ensureDefaultCategories();
      return json(await Category.find().sort({ order: 1, name: 1 }));
    }

    if (root === "blogs" && !second && method === "GET") return listBlogs(request);
    if (root === "blogs" && !second && method === "POST") return createBlog(request);
    if (root === "blogs" && second === "search" && method === "GET") return searchBlogs(request);
    if (root === "blogs" && second === "rss" && method === "GET") return rss();
    if (root === "blogs" && second === "cron-trigger" && method === "POST") return newsPublisher(request);
    if (root === "blogs" && second && !third && method === "GET") return getBlog(second);
    if (root === "blogs" && second && !third && method === "PATCH") return updateBlog(request, second);
    if (root === "blogs" && third === "preview" && method === "GET") return ownedBlog(request, second);
    if (root === "blogs" && third === "comments" && fourth && fifth === "like" && method === "POST") return commentLike(request, second, fourth);
    if (root === "blogs" && third === "comments" && !fourth && (method === "GET" || method === "POST")) return comments(request, second);
    if (root === "blogs" && third === "reactions" && method === "GET") return reactions(request, second);
    if (root === "blogs" && third === "like" && method === "POST") return reactions(request, second, "like");
    if (root === "blogs" && third === "favorite" && method === "POST") return reactions(request, second, "favorite");
    if (root === "blogs" && third === "report" && method === "POST") return reportBlog(request, second);
    if (root === "blogs" && third === "publish" && method === "POST") return publishBlog(request, second);
    if (root === "blogs" && third === "schedule" && method === "POST") return scheduleBlog(request, second);
    if (root === "blogs" && third === "status" && method === "PATCH") return updateBlogStatus(request, second);

    if (root === "users" && second === "profile" && method === "GET") return profile(request);
    if (root === "users" && second === "settings" && method === "PUT") return settings(request);
    if (root === "users" && second === "top-writers" && method === "GET") return topWriters();
    if (root === "users" && second === "authors" && method === "GET") return authors();
    if (root === "users" && second === "notifications" && !third && method === "GET") return notifications(request);
    if (root === "users" && second === "notifications" && fourth === "read" && method === "PATCH") return notifications(request, third);
    if (root === "users" && second === "notifications" && third && !fourth && method === "DELETE") return deleteNotification(request, third);
    if (root === "users" && second === "public" && third && !fourth && method === "GET") return publicProfile(request, third);
    if (root === "users" && second === "public" && third && fourth === "follow-status" && method === "GET") return follow(request, third, false);
    if (root === "users" && second === "public" && third && fourth === "follow" && method === "POST") return follow(request, third, true);
    if (root === "users" && second === "password" && third === "change" && fourth === "request" && method === "POST") return passwordChange(request, false);
    if (root === "users" && second === "password" && third === "change" && fourth === "verify" && method === "POST") return passwordChange(request, true);
    if (root === "cron" && second === "publish-scheduled" && method === "POST") return scheduledPublisher(request);
    if (root === "cron" && second === "generate-news" && method === "POST") return newsPublisher(request);

    throw new ApiError(404, "API route not found");
  } catch (error) {
    if (isApiError(error)) {
      console.warn("API request rejected", { status: Number(error.status), message: error.message });
      return json({ message: error.message }, Number(error.status));
    }
    if ((error as { code?: number }).code === 11000) return json({ message: "A record with this value already exists" }, 409);
    console.error("API request failed", error);
    return json({ message: process.env.NODE_ENV === "development" && error instanceof Error ? error.message : "Server error" }, 500);
  }
}
