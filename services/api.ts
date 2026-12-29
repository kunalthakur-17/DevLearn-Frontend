import type {
  AdminCommentItem,
  AdminOverview,
  AdminUser,
  ArticleDetail,
  ArticleListItem,
  Category,
  CommentItem,
  ContentType,
  PaginatedArticles,
  PaginatedResources,
  StudyResource,
} from "@/types";

/**
 * Resolve the FastAPI base URL for local dev vs deployed Vercel environments.
 * Ignores stale localhost:8000 overrides when running locally on port 8001.
 */
function resolveApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured && !configured.includes("localhost:8000")) {
    return configured.replace(/\/+$/, "");
  }
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    return "http://127.0.0.1:8001/api/v1";
  }
  return "https://dev-learn-backend.vercel.app/api/v1";
}

export const API_BASE = resolveApiBase();

export const API_ORIGIN = API_BASE.replace(/\/api\/v1\/?$/, "");

const TOKEN_KEY = "devlearn_admin_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

export function resolveDownloadUrl(downloadUrl: string): string {
  if (downloadUrl.startsWith("http")) return downloadUrl;
  return `${API_ORIGIN}${downloadUrl}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Shared fetch wrapper that attaches the stored admin Bearer token when present
 * and preserves browser-generated multipart boundaries for FormData uploads.
 */
async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = body.detail || body.message || message;
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }

  return res.json();
}

export const authService = {
  login(email: string, password: string) {
    return apiFetch<{ access_token: string; token_type: string; user: AdminUser }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
  },
  me() {
    return apiFetch<AdminUser>("/auth/me");
  },
};

export const categoriesService = {
  list() {
    return apiFetch<Category[]>("/categories");
  },
  create(payload: {
    name: string;
    slug?: string;
    description?: string;
    color?: string;
    icon?: string;
  }) {
    return apiFetch<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  update(
    id: number,
    payload: Partial<{
      name: string;
      slug: string;
      description: string;
      color: string;
      icon: string;
    }>
  ) {
    return apiFetch<Category>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  remove(id: number) {
    return apiFetch<{ message: string; id: number }>(`/categories/${id}`, {
      method: "DELETE",
    });
  },
};

export const articlesService = {
  list(params?: {
    q?: string;
    category?: string;
    content_type?: ContentType | "";
    sort?: "latest" | "popular";
    page?: number;
    page_size?: number;
  }) {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.category) sp.set("category", params.category);
    if (params?.content_type) sp.set("content_type", params.content_type);
    if (params?.sort) sp.set("sort", params.sort);
    if (params?.page) sp.set("page", String(params.page));
    if (params?.page_size) sp.set("page_size", String(params.page_size));
    const qs = sp.toString();
    return apiFetch<PaginatedArticles>(`/articles${qs ? `?${qs}` : ""}`);
  },
  get(idOrSlug: string | number) {
    return apiFetch<ArticleDetail>(`/articles/${idOrSlug}`);
  },
  like(idOrSlug: string | number) {
    return apiFetch<{ id: number; likes_count: number }>(
      `/articles/${idOrSlug}/like`,
      { method: "POST" }
    );
  },
  getComments(idOrSlug: string | number) {
    return apiFetch<CommentItem[]>(`/articles/${idOrSlug}/comments`);
  },
  addComment(
    idOrSlug: string | number,
    payload: { author_name: string; author_email?: string; content: string }
  ) {
    return apiFetch<CommentItem>(`/articles/${idOrSlug}/comments`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  create(payload: {
    title: string;
    summary: string;
    content: string;
    content_type: ContentType;
    category_id?: number | null;
    tags: string[];
    status: "draft" | "published";
  }) {
    return apiFetch<ArticleDetail>("/articles", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  update(
    id: number,
    payload: Partial<{
      title: string;
      summary: string;
      content: string;
      content_type: ContentType;
      category_id: number | null;
      tags: string[];
      status: "draft" | "published";
    }>
  ) {
    return apiFetch<ArticleDetail>(`/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  remove(id: number) {
    return apiFetch<{ message: string; id: number }>(`/articles/${id}`, {
      method: "DELETE",
    });
  },
};

export const resourcesService = {
  list(params?: {
    q?: string;
    category?: string;
    resource_type?: string;
    page?: number;
    page_size?: number;
  }) {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.category) sp.set("category", params.category);
    if (params?.resource_type) sp.set("resource_type", params.resource_type);
    if (params?.page) sp.set("page", String(params.page));
    if (params?.page_size) sp.set("page_size", String(params.page_size));
    const qs = sp.toString();
    return apiFetch<PaginatedResources>(`/resources${qs ? `?${qs}` : ""}`);
  },
  upload(formData: FormData) {
    return apiFetch<StudyResource>("/resources", {
      method: "POST",
      body: formData,
    });
  },
  update(
    id: number,
    payload: Partial<{
      title: string;
      description: string;
      resource_type: string;
      category_id: number | null;
      is_published: boolean;
    }>
  ) {
    return apiFetch<StudyResource>(`/resources/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  remove(id: number) {
    return apiFetch<{ message: string; id: number }>(`/resources/${id}`, {
      method: "DELETE",
    });
  },
};

export const adminService = {
  overview() {
    return apiFetch<AdminOverview>("/admin/overview");
  },
  articles(params?: { q?: string; status?: "draft" | "published" | "" }) {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.status) sp.set("status", params.status);
    const qs = sp.toString();
    return apiFetch<ArticleListItem[]>(`/admin/articles${qs ? `?${qs}` : ""}`);
  },
  resources() {
    return apiFetch<StudyResource[]>("/admin/resources");
  },
  comments(params?: { q?: string; approved?: boolean }) {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (typeof params?.approved === "boolean") {
      sp.set("approved", String(params.approved));
    }
    const qs = sp.toString();
    return apiFetch<AdminCommentItem[]>(`/admin/comments${qs ? `?${qs}` : ""}`);
  },
  moderateComment(id: number, is_approved: boolean) {
    return apiFetch<CommentItem>(`/admin/comments/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_approved }),
    });
  },
  deleteComment(id: number) {
    return apiFetch<{ message: string; id: number }>(`/admin/comments/${id}`, {
      method: "DELETE",
    });
  },
};
