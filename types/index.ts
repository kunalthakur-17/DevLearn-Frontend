export type ContentType = "tutorial" | "article" | "interview-prep";
export type ResourceType =
  | "cheatsheet"
  | "interview-prep"
  | "notes"
  | "template"
  | "pdf"
  | "other";

export interface AdminUser {
  id: number;
  email: string;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  color: string;
  icon: string;
  articles_count: number;
  resources_count: number;
  created_at?: string | null;
}

export interface ArticleAuthor {
  id: number;
  username: string;
  full_name: string;
}

export interface ArticleListItem {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content_type: ContentType;
  tags: string[];
  cover_image?: string | null;
  status: "draft" | "published";
  reading_time_minutes: number;
  views_count: number;
  likes_count: number;
  comments_count: number;
  category?: Category | null;
  author?: ArticleAuthor | null;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleDetail extends ArticleListItem {
  content: string;
}

export interface PaginatedArticles {
  items: ArticleListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CommentItem {
  id: number;
  article_id: number;
  author_name: string;
  content: string;
  is_approved: boolean;
  created_at: string;
}

export interface AdminCommentItem extends CommentItem {
  author_email?: string | null;
  article_title: string;
  article_slug: string;
}

export interface StudyResource {
  id: number;
  title: string;
  slug: string;
  description: string;
  resource_type: ResourceType;
  original_filename: string;
  content_type: string;
  file_size_bytes: number;
  downloads_count: number;
  is_published: boolean;
  category?: Category | null;
  download_url: string;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResources {
  items: StudyResource[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AdminOverview {
  total_articles: number;
  published_articles: number;
  draft_articles: number;
  total_categories: number;
  total_resources: number;
  total_downloads: number;
  total_comments: number;
  pending_comments: number;
  total_views: number;
  total_likes: number;
}
