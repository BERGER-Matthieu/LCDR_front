import type { ApiError, Book, Comment, Community, Post, User } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export class ApiRequestError extends Error {
  code: number;
  constructor(err: ApiError) {
    super(err.message);
    this.code = err.code;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { query?: Record<string, string | number | undefined> } = {}
): Promise<T> {
  const { query, ...init } = options;

  let url = `${API_BASE}${path}`;
  if (query) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "") params.set(key, String(value));
    }
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    if (data && typeof data === "object" && "message" in data) {
      throw new ApiRequestError(data as ApiError);
    }
    throw new ApiRequestError({ code: res.status, message: "Something went wrong. Please try again." });
  }

  return data as T;
}

function authHeader(token: string) {
  return { Authorization: `${token}` };
}

/* ---------------------------- Users / Auth ---------------------------- */

export const usersApi = {
  get: (params: { id?: string; name?: string; skip?: number; limit?: number } = {}) =>
    request<User | User[]>("/api/users/", { method: "GET", query: params }),

  login: (email: string, password: string) =>
    request<string>("/api/users/login", { method: "GET", query: { email, password } }),

  register: (data: { name?: string; email: string; password: string; description?: string }) =>
    request<string>("/api/users/register", { method: "POST", body: JSON.stringify(data) }),

  updateMe: (token: string, data: Partial<{ name: string; email: string; password: string; description: string }>) =>
    request<User>("/api/users/", { method: "PATCH", headers: authHeader(token), body: JSON.stringify(data) }),

  deleteMe: (token: string) =>
    request<User>("/api/users/", { method: "DELETE", headers: authHeader(token) }),
};

/* ------------------------------ Communities ----------------------------- */

export const communitiesApi = {
  list: (params: { id?: string; name?: string; skip?: number; limit?: number } = {}) =>
    request<Community | Community[]>("/api/communities/", { method: "GET", query: params }),

  create: (token: string, data: { name: string; description?: string }) =>
    request<Community>("/api/communities/", { method: "POST", headers: authHeader(token), body: JSON.stringify(data) }),

  update: (token: string, id: string, data: Partial<{ name: string; description: string }>) =>
    request<Community>(`/api/communities/${id}`, { method: "PATCH", headers: authHeader(token), body: JSON.stringify(data) }),

  remove: (token: string, id: string) =>
    request<Community>(`/api/communities/${id}`, { method: "DELETE", headers: authHeader(token) }),
};

/* --------------------------------- Books --------------------------------- */

export const booksApi = {
  list: (params: { id?: string; name?: string; communityId?: string; skip?: number; limit?: number } = {}) =>
    request<Book | Book[]>("/api/books/", { method: "GET", query: params }),

  create: (token: string, data: { name: string; description?: string; communityId: string }) =>
    request<Book>("/api/books/", { method: "POST", headers: authHeader(token), body: JSON.stringify(data) }),

  update: (token: string, id: string, data: Partial<{ name: string; description: string }>) =>
    request<Book>(`/api/books/${id}`, { method: "PATCH", headers: authHeader(token), body: JSON.stringify(data) }),

  remove: (token: string, id: string) =>
    request<Book>(`/api/books/${id}`, { method: "DELETE", headers: authHeader(token) }),
};

/* --------------------------------- Posts --------------------------------- */

export const postsApi = {
  list: (params: { id?: string; bookId?: string; skip?: number; limit?: number } = {}) =>
    request<Post | Post[]>("/api/posts/", { method: "GET", query: params }),

  create: (token: string, data: { bookId: string; content?: string }) =>
    request<Post>("/api/posts/", { method: "POST", headers: authHeader(token), body: JSON.stringify(data) }),

  update: (token: string, id: string, data: Partial<{ content: string }>) =>
    request<Post>(`/api/posts/${id}`, { method: "PATCH", headers: authHeader(token), body: JSON.stringify(data) }),

  remove: (token: string, id: string) =>
    request<Post>(`/api/posts/${id}`, { method: "DELETE", headers: authHeader(token) }),
};

/* -------------------------------- Comments ------------------------------- */

export const commentsApi = {
  list: (params: { id?: string; postId?: string; skip?: number; limit?: number } = {}) =>
    request<Comment | Comment[]>("/api/comments/", { method: "GET", query: params }),

  create: (token: string, data: { postId: string; content: string }) =>
    request<Comment>("/api/comments/", { method: "POST", headers: authHeader(token), body: JSON.stringify(data) }),

  update: (token: string, id: string, data: Partial<{ content: string }>) =>
    request<Comment>(`/api/comments/${id}`, { method: "PATCH", headers: authHeader(token), body: JSON.stringify(data) }),

  remove: (token: string, id: string) =>
    request<Comment>(`/api/comments/${id}`, { method: "DELETE", headers: authHeader(token) }),
};

export function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}
