import { BlogPost, ProfileResponse } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function parseJsonResponse(response: Response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export async function getPosts(): Promise<BlogPost[]> {
  const response = await fetch(`${API_BASE}/blogs`, {
    next: { revalidate: 60 }
  });

  if (!response.ok) {
    return [];
  }

  return response.json();
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  const response = await fetch(`${API_BASE}/blogs/${slug}`, {
    next: { revalidate: 60 }
  });

  if (!response.ok) {
    return undefined;
  }

  return response.json();
}

export async function getDraftPreview(slug: string, token: string): Promise<BlogPost> {
  const response = await fetch(`${API_BASE}/blogs/${slug}/preview`, {
    headers: {
      Authorization: `Bearer ${token}`
    },
    cache: "no-store"
  });

  return parseJsonResponse(response);
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  bio?: string;
}) {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function loginUser(payload: { email: string; password: string }) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function forgotPassword(payload: { email: string }) {
  const response = await fetch(`${API_BASE}/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function resetPassword(payload: { email: string; token: string; password: string }) {
  const response = await fetch(`${API_BASE}/auth/reset-password`, {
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
    tags: string[];
  },
  token: string
) {
  const response = await fetch(`${API_BASE}/blogs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}

export async function publishPost(slug: string, token: string) {
  const response = await fetch(`${API_BASE}/blogs/${slug}/publish`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return parseJsonResponse(response);
}

export async function getProfile(token: string): Promise<ProfileResponse> {
  const response = await fetch(`${API_BASE}/users/profile`, {
    headers: {
      Authorization: `Bearer ${token}`
    },
    cache: "no-store"
  });

  return parseJsonResponse(response);
}

export async function updateAccountSettings(
  token: string,
  payload: { name: string; bio: string; avatar?: string; interests: string[] }
) {
  const response = await fetch(`${API_BASE}/users/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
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
      Authorization: `Bearer ${token}`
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
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  return parseJsonResponse(response);
}
