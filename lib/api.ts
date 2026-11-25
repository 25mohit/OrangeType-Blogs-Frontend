import {
  BlogComment,
  BlogPost,
  Category,
  CommentsResponse,
  NotificationItem,
  ProfileResponse,
  PublicProfileResponse,
  TopWriter,
  PublicUser
} from "@/lib/types";
import { backendUrl } from "@/lib/backend";

export const API_BASE = typeof window === "undefined" ? backendUrl("/api") : "/api";

function fetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const target = typeof input === "string" ? input : input.toString();
  const headers = new Headers(init.headers);
  if (typeof window === "undefined" && target.startsWith(API_BASE)) {
    const secret = process.env.BACKEND_PROXY_SECRET?.trim();
    if (secret) headers.set("x-backend-proxy-secret", secret);
  }
  return globalThis.fetch(input, {
    ...init,
    headers,
    credentials: target.startsWith(API_BASE) ? "include" : init.credentials
  });
}

// Route handlers that need to call the protected backend directly must use
// the same authenticated fetch path as the rest of this module.
export { fetch as authenticatedApiFetch };

export async function requiredGetJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  return parseJsonResponse(response) as Promise<T>;
}

export type BlogReactionState = {
  likesCount: number;
  favoritesCount: number;
  isLiked: boolean;
  isFavorited: boolean;
  canReact?: boolean;
};

export type FollowState = {
  isFollowing: boolean;
  canFollow: boolean;
  followersCount: number;
};

async function parseJsonResponse(response: Response) {
  const responseText = await response.text();
  let data: any;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    data = { message: responseText || "Request failed" };
  }

  if (!response.ok) {
    const message = typeof data.message === "string"
      ? data.message
      : typeof data.error === "string"
        ? data.error
        : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

function authHeaders(token?: string): Record<string, string> {
  return token && token !== "cookie" ? { Authorization: `Bearer ${token}` } : {};
}

async function safeGetJson<T>(
  path: string,
  fallback: T,
  init?: RequestInit & { next?: { revalidate?: number; tags?: string[] } },
  fallbackStatuses: number[] = []
): Promise<T> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init
    });

    if (!response.ok) {
      if (fallbackStatuses.includes(response.status)) return fallback;
      return await parseJsonResponse(response) as T;
    }

    return response.json();
  } catch (error) {
    console.error("API read failed", {
      path,
      message: error instanceof Error ? error.message : "Unknown error"
    });

    // Server failures must escape so ISR keeps the last successful page and
    // retries later. Returning an empty fallback here would cache a fake
    // successful response and make a temporary outage look like no content.
    if (typeof window === "undefined") throw error;
    return fallback;
  }
}

export async function getPosts(): Promise<BlogPost[]> {
  return safeGetJson<BlogPost[]>("/blogs", [], {
    next: { revalidate: 3600, tags: ["blogs"] }
  });
}

export async function getPaginatedPosts(params?: { page?: number; limit?: number; category?: string }): Promise<{
  posts: BlogPost[];
  pagination: { page: number; totalPages: number; totalPosts: number; limit: number };
  availableCategories: string[];
} | undefined> {
  const query = new URLSearchParams();
  if (params?.page) query.append("page", String(params.page));
  if (params?.limit) query.append("limit", String(params.limit));
  if (params?.category) query.append("category", params.category);

  const queryString = query.toString();
  const endpoint = `/blogs${queryString ? `?${queryString}` : ""}`;

  return safeGetJson<any>(endpoint, undefined, {
    next: { revalidate: 900, tags: ["blogs"] }
  });
}

export async function getTopWriters(): Promise<TopWriter[]> {
  return safeGetJson<TopWriter[]>("/users/top-writers", [], {
    next: { revalidate: 3600, tags: ["top-writers"] }
  });
}

export async function getAllAuthors(): Promise<PublicUser[]> {
  return safeGetJson<PublicUser[]>("/users/authors", [], {
    next: { revalidate: 3600, tags: ["authors"] }
  });
}

export async function searchPosts(query: string, limit = 7): Promise<BlogPost[]> {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) {
    return [];
  }

  const encodedQuery = encodeURIComponent(normalizedQuery);
  const encodedLimit = encodeURIComponent(String(limit));
  return safeGetJson<BlogPost[]>(`/blogs/search?q=${encodedQuery}&limit=${encodedLimit}`, [], {
    cache: "no-store"
  });
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  return safeGetJson<BlogPost | undefined>(`/blogs/${slug}`, undefined, {
    next: { revalidate: 3600, tags: [`blog:${slug}`, "blogs"] }
  }, [404]);
}

export async function getDraftPreview(slug: string, token: string): Promise<BlogPost> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/preview`, {
    headers: authHeaders(token),
    cache: "no-store"
  });

  return parseJsonResponse(response);
}

export async function getOwnedBlog(slug: string, token: string): Promise<BlogPost> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/preview`, {
    headers: authHeaders(token),
    cache: "no-store"
  });

  return parseJsonResponse(response);
}

export async function getCategories(): Promise<Category[]> {
  return safeGetJson<Category[]>("/categories", [], {
    next: { revalidate: 21600, tags: ["categories"] }
  });
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  interests?: string[];
}) {
  const response = await fetch(`${API_BASE}/app-auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function loginUser(payload: { email: string; password: string }) {
  const response = await fetch(`${API_BASE}/app-auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function logoutUser() {
  const response = await fetch(`${API_BASE}/app-auth/logout`, { method: "POST" });
  return parseJsonResponse(response);
}

export async function forgotPassword(payload: { email: string }) {
  const response = await fetch(`${API_BASE}/app-auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function resetPassword(payload: { email: string; token: string; password: string }) {
  const response = await fetch(`${API_BASE}/app-auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function createPost(
  payload: {
    title: string;
    excerpt: string;
    content: string;
    category: string;
    coverImage: string;
    coverImageCredit: string;
    coverImageCreditUrl: string;
    tags: string[];
  },
  token: string
) {
  const response = await fetch(`${API_BASE}/blogs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function updatePost(
  slug: string,
  payload: {
    title: string;
    excerpt: string;
    content: string;
    category: string;
    coverImage: string;
    coverImageCredit: string;
    coverImageCreditUrl: string;
    tags: string[];
  },
  token: string
) {
  const response = await fetch(`${API_BASE}/blogs/${slug}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify(payload)
  });

  const data = await parseJsonResponse(response);
  await revalidatePublishedContent(data?.blog?.slug, data?.blog?.author?.publicId, token);
  return data;
}

export async function publishPost(slug: string, token: string) {
  const response = await fetch(`${API_BASE}/blogs/${slug}/publish`, {
    method: "POST",
    headers: authHeaders(token)
  });

  const data = await parseJsonResponse(response);
  await revalidatePublishedContent(data?.blog?.slug, data?.blog?.author?.publicId, token);
  return data;
}

export async function schedulePost(slug: string, token: string, publishAt: string) {
  const response = await fetch(`${API_BASE}/blogs/${slug}/schedule`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify({ publishAt })
  });

  return parseJsonResponse(response);
}

export async function getComments(
  slug: string,
  page = 1,
  limit = 30,
  sort: "newest" | "oldest" = "newest",
  token?: string | null
): Promise<CommentsResponse> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/comments?page=${page}&limit=${limit}&sort=${sort}`, {
    headers: authHeaders(token || undefined),
    cache: "no-store"
  });

  if (!response.ok) {
    return {
      page,
      limit,
      total: 0,
      totalPages: 1,
      comments: []
    };
  }

  return response.json();
}

export async function createComment(
  slug: string,
  token: string,
  payload: { content: string; parentCommentId?: string }
): Promise<BlogComment> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function toggleCommentLike(
  slug: string,
  commentId: string,
  token: string
): Promise<{ likesCount: number; isLiked: boolean; canLike: boolean }> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/comments/${commentId}/like`, {
    method: "POST",
    headers: authHeaders(token)
  });

  return parseJsonResponse(response);
}

export async function getBlogReactions(slug: string, token: string): Promise<BlogReactionState> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/reactions`, {
    headers: authHeaders(token),
    cache: "no-store"
  });

  return parseJsonResponse(response);
}

export async function toggleBlogLike(slug: string, token: string): Promise<BlogReactionState> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/like`, {
    method: "POST",
    headers: authHeaders(token)
  });

  return parseJsonResponse(response);
}

export async function toggleBlogFavorite(slug: string, token: string): Promise<BlogReactionState> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/favorite`, {
    method: "POST",
    headers: authHeaders(token)
  });

  return parseJsonResponse(response);
}

export async function reportBlog(slug: string, token: string, input: { reason: string; details?: string }): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/report`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify(input)
  });

  return parseJsonResponse(response);
}

export async function getOAuthProviders(): Promise<Array<"google" | "github" | "gitlab">> {
  return safeGetJson(`${API_BASE}/oauth/providers`.slice(API_BASE.length), [], { cache: "no-store" });
}

export function getOAuthStartUrl(provider: "google" | "github" | "gitlab") {
  return `${API_BASE}/oauth/${provider}/start`;
}

export async function getProfile(
  token: string,
  params?: { status?: string; category?: string; page?: number; limit?: number }
): Promise<ProfileResponse> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  if (params?.category) query.set("category", params.category);
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));

  const queryString = query.toString() ? `?${query.toString()}` : "";
  const response = await fetch(`${API_BASE}/users/profile${queryString}`, {
    headers: authHeaders(token),
    cache: "no-store"
  });

  return parseJsonResponse(response);
}

export async function getPublicProfile(
  publicId: string,
  params?: { page?: number; limit?: number; category?: string }
): Promise<PublicProfileResponse | undefined> {
  const query = new URLSearchParams();
  if (params?.page) query.append("page", String(params.page));
  if (params?.limit) query.append("limit", String(params.limit));
  if (params?.category) query.append("category", params.category);

  const queryString = query.toString();
  const endpoint = `/users/public/${publicId}${queryString ? `?${queryString}` : ""}`;

  return safeGetJson<PublicProfileResponse | undefined>(endpoint, undefined, {
    next: { revalidate: 3600, tags: [`public-profile:${publicId}`, "blogs"] }
  }, [404]);
}

export async function getFollowStatus(publicId: string, token: string): Promise<FollowState> {
  const response = await fetch(`${API_BASE}/users/public/${publicId}/follow-status`, {
    headers: authHeaders(token),
    cache: "no-store"
  });

  return parseJsonResponse(response);
}

export async function toggleFollow(publicId: string, token: string): Promise<{ isFollowing: boolean; followersCount: number }> {
  const response = await fetch(`${API_BASE}/users/public/${publicId}/follow`, {
    method: "POST",
    headers: authHeaders(token)
  });

  return parseJsonResponse(response);
}

export async function getNotifications(
  token: string,
  params?: { startDate?: string; endDate?: string; sort?: "newest" | "oldest" }
): Promise<{ unreadCount: number; availableYears: number[]; notifications: NotificationItem[] }> {
  const query = new URLSearchParams();
  if (params?.startDate) query.set("startDate", params.startDate);
  if (params?.endDate) query.set("endDate", params.endDate);
  if (params?.sort) query.set("sort", params.sort);
  const queryString = query.toString();
  const response = await fetch(`${API_BASE}/users/notifications${queryString ? `?${queryString}` : ""}`, {
    headers: authHeaders(token),
    cache: "no-store"
  });

  return parseJsonResponse(response);
}

export async function markNotificationRead(notificationId: string, token: string) {
  const response = await fetch(`${API_BASE}/users/notifications/${notificationId}/read`, {
    method: "PATCH",
    headers: authHeaders(token)
  });

  return parseJsonResponse(response);
}

export async function deleteNotification(notificationId: string, token: string) {
  const response = await fetch(`${API_BASE}/users/notifications/${notificationId}`, {
    method: "DELETE",
    headers: authHeaders(token)
  });

  return parseJsonResponse(response);
}

async function revalidatePublishedContent(slug?: string, publicId?: string, token?: string) {
  void slug;
  void publicId;
  void token;
}

export async function updateBlogStatus(token: string, slug: string, status: "inactive" | "published") {
  const response = await fetch(`${API_BASE}/blogs/${slug}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify({ status })
  });

  const data = await parseJsonResponse(response);
  await revalidatePublishedContent(data?.blog?.slug, data?.blog?.author?.publicId, token);
  return data;
}

export async function updateAccountSettings(
  token: string,
  payload: {
    name: string;
    bio: string;
    avatar?: string;
    interests: string[];
    socialLinks?: {
      twitter?: string;
      linkedin?: string;
      instagram?: string;
      github?: string;
      website?: string;
    };
  }
) {
  const response = await fetch(`${API_BASE}/users/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function requestPasswordChange(
  token: string,
  payload: { oldPassword: string; newPassword: string }
) {
  const response = await fetch(`${API_BASE}/users/password/change/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function verifyPasswordChange(token: string, payload: { otp: string }) {
  const response = await fetch(`${API_BASE}/users/password/change/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token)
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}
