"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  LogOut,
  MessageSquare,
  Plus,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  adminService,
  articlesService,
  categoriesService,
  formatBytes,
  resolveDownloadUrl,
  resourcesService,
} from "@/services/api";
import { useAuth } from "@/hooks/useAuth";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import type {
  AdminCommentItem,
  AdminOverview,
  ArticleListItem,
  Category,
  ContentType,
  StudyResource,
} from "@/types";

type AdminTab = "overview" | "articles" | "categories" | "resources" | "comments";

export default function AdminDashboardPage() {
  const { admin, loading: authLoading, logout } = useAuth();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [resources, setResources] = useState<StudyResource[]>([]);
  const [comments, setComments] = useState<AdminCommentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  // Article editor state
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<number | null>(null);
  const [previewMd, setPreviewMd] = useState(false);
  const [artTitle, setArtTitle] = useState("");
  const [artSummary, setArtSummary] = useState("");
  const [artContent, setArtContent] = useState("");
  const [artType, setArtType] = useState<ContentType>("tutorial");
  const [artCategoryId, setArtCategoryId] = useState<string>("");
  const [artTags, setArtTags] = useState("");
  const [artStatus, setArtStatus] = useState<"draft" | "published">("published");

  // Category form state
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catColor, setCatColor] = useState("#6366f1");

  // Resource upload form state
  const [resTitle, setResTitle] = useState("");
  const [resDesc, setResDesc] = useState("");
  const [resType, setResType] = useState("cheatsheet");
  const [resCategoryId, setResCategoryId] = useState("");
  const [resFile, setResFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Comment filter
  const [commentFilter, setCommentFilter] = useState<"all" | "approved" | "hidden">("all");

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadAll = useCallback(async () => {
    if (!admin) return;
    setLoading(true);
    try {
      const [ov, arts, cats, files, comms] = await Promise.all([
        adminService.overview(),
        adminService.articles(),
        categoriesService.list(),
        adminService.resources(),
        adminService.comments(),
      ]);
      setOverview(ov);
      setArticles(arts);
      setCategories(cats);
      setResources(files);
      setComments(comms);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [admin]);

  useEffect(() => {
    if (admin) {
      loadAll();
    }
  }, [admin, loadAll]);

  // Article actions
  const openNewArticle = () => {
    setEditingArticleId(null);
    setArtTitle("");
    setArtSummary("");
    setArtContent("## Introduction\n\nWrite your tutorial or guide in Markdown...\n");
    setArtType("tutorial");
    setArtCategoryId(categories[0] ? String(categories[0].id) : "");
    setArtTags("");
    setArtStatus("published");
    setPreviewMd(false);
    setArticleModalOpen(true);
  };

  const openEditArticle = async (item: ArticleListItem) => {
    try {
      const full = await articlesService.get(item.id);
      setEditingArticleId(full.id);
      setArtTitle(full.title);
      setArtSummary(full.summary);
      setArtContent(full.content);
      setArtType(full.content_type);
      setArtCategoryId(full.category ? String(full.category.id) : "");
      setArtTags(full.tags.join(", "));
      setArtStatus(full.status);
      setPreviewMd(false);
      setArticleModalOpen(true);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Failed to load article.");
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: artTitle.trim(),
      summary: artSummary.trim(),
      content: artContent,
      content_type: artType,
      category_id: artCategoryId ? Number(artCategoryId) : null,
      tags: artTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status: artStatus,
    };
    try {
      if (editingArticleId) {
        await articlesService.update(editingArticleId, payload);
        flash("Article updated.");
      } else {
        await articlesService.create(payload);
        flash("Article created.");
      }
      setArticleModalOpen(false);
      await loadAll();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save article.");
    }
  };

  const toggleArticleStatus = async (art: ArticleListItem) => {
    await articlesService.update(art.id, {
      status: art.status === "published" ? "draft" : "published",
    });
    flash("Article status updated.");
    await loadAll();
  };

  const handleDeleteArticle = async (id: number) => {
    await articlesService.remove(id);
    flash("Article deleted.");
    await loadAll();
  };

  // Category actions
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCatId) {
        await categoriesService.update(editingCatId, {
          name: catName.trim(),
          description: catDesc.trim(),
          color: catColor,
        });
        flash("Category updated.");
      } else {
        await categoriesService.create({
          name: catName.trim(),
          description: catDesc.trim(),
          color: catColor,
        });
        flash("Category created.");
      }
      setEditingCatId(null);
      setCatName("");
      setCatDesc("");
      setCatColor("#6366f1");
      await loadAll();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save category.");
    }
  };

  const handleDeleteCategory = async (id: number) => {
    await categoriesService.remove(id);
    flash("Category deleted.");
    await loadAll();
  };

  // Resource upload actions
  const handleUploadResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resFile) {
      flash("Please choose a file to upload.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("title", resTitle.trim());
      fd.append("description", resDesc.trim());
      fd.append("resource_type", resType);
      if (resCategoryId) fd.append("category_id", resCategoryId);
      fd.append("is_published", "true");
      fd.append("file", resFile);
      await resourcesService.upload(fd);
      setResTitle("");
      setResDesc("");
      setResFile(null);
      flash("Study resource uploaded!");
      await loadAll();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const toggleResourcePublished = async (res: StudyResource) => {
    await resourcesService.update(res.id, { is_published: !res.is_published });
    flash("Resource visibility updated.");
    await loadAll();
  };

  const handleDeleteResource = async (id: number) => {
    await resourcesService.remove(id);
    flash("Resource deleted.");
    await loadAll();
  };

  // Comment moderation
  const toggleCommentApproved = async (c: AdminCommentItem) => {
    await adminService.moderateComment(c.id, !c.is_approved);
    flash(c.is_approved ? "Comment hidden." : "Comment approved.");
    await loadAll();
  };

  const handleDeleteComment = async (id: number) => {
    await adminService.deleteComment(id);
    flash("Comment deleted.");
    await loadAll();
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
        Checking admin session...
      </div>
    );
  }

  if (!admin) {
    return <AdminLoginGate />;
  }

  const filteredComments = comments.filter((c) => {
    if (commentFilter === "approved") return c.is_approved;
    if (commentFilter === "hidden") return !c.is_approved;
    return true;
  });

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "articles", label: `Articles (${articles.length})`, icon: FileText },
    { id: "categories", label: `Categories (${categories.length})`, icon: FolderPlus },
    { id: "resources", label: `Study Files (${resources.length})`, icon: Upload },
    { id: "comments", label: `Comments (${comments.length})`, icon: MessageSquare },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            DevLearn Admin Panel (/admin)
          </div>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            Manage Platform Content
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Signed in as <span className="font-semibold">{admin.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openNewArticle}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
          >
            <Plus className="h-4 w-4" />
            New Article
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 transition"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200">
          {toast}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading && (
        <p className="text-xs text-slate-500 dark:text-slate-400">Refreshing data...</p>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Articles", value: overview.total_articles, sub: `${overview.published_articles} published · ${overview.draft_articles} drafts`, icon: FileText, cls: "text-indigo-500" },
              { label: "Categories", value: overview.total_categories, sub: "Active learning topics", icon: FolderPlus, cls: "text-cyan-500" },
              { label: "Uploaded Files", value: overview.total_resources, sub: `${overview.total_downloads} total downloads`, icon: Download, cls: "text-emerald-500" },
              { label: "Visitor Comments", value: overview.total_comments, sub: `${overview.pending_comments} hidden / pending`, icon: MessageSquare, cls: "text-pink-500" },
              { label: "Total Views", value: overview.total_views, sub: "Across all published guides", icon: Eye, cls: "text-amber-500" },
              { label: "Total Likes", value: overview.total_likes, sub: "Helpful votes from visitors", icon: ThumbsUp, cls: "text-emerald-500" },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1422]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {card.label}
                    </span>
                    <Icon className={`h-4 w-4 ${card.cls}`} />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ARTICLES */}
      {tab === "articles" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0d1422]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Stats</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {articles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{art.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {art.category?.name || "Uncategorized"} · {art.reading_time_minutes} min
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium capitalize text-slate-600 dark:text-slate-300">
                      {art.content_type.replace("-", " ")}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          art.status === "published"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                        }`}
                      >
                        {art.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {art.views_count} views · {art.likes_count} likes · {art.comments_count} comments
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {art.status === "published" && (
                          <Link
                            href={`/articles/${art.slug}`}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                            title="Open live article"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleArticleStatus(art)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          {art.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditArticle(art)}
                          className="rounded-lg border border-slate-200 p-1.5 text-indigo-600 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-400"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === "categories" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-4 h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-[#0d1422]"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingCatId ? "Edit Category" : "Create Category"}
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Name *
              </label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Docker & DevOps"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Description
              </label>
              <textarea
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short summary of this category..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Badge Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={catColor}
                  onChange={(e) => setCatColor(e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-transparent"
                />
                <span className="text-xs font-mono text-slate-500">{catColor}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                {editingCatId ? "Update" : "Add Category"}
              </button>
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatName("");
                    setCatDesc("");
                    setCatColor("#6366f1");
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1422]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    {cat.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white">{cat.name}</h3>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      /{cat.slug} · {cat.articles_count} articles · {cat.resources_count} files
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(cat.id);
                      setCatName(cat.name);
                      setCatDesc(cat.description);
                      setCatColor(cat.color);
                    }}
                    className="rounded-lg border border-slate-200 p-1.5 text-indigo-600 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-400"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDY FILES / RESOURCES */}
      {tab === "resources" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleUploadResource}
            className="lg:col-span-4 h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-[#0d1422]"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Upload Study Resource
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Title *
              </label>
              <input
                type="text"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="e.g. DSA Patterns Cheat Sheet"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Description
              </label>
              <textarea
                rows={2}
                value={resDesc}
                onChange={(e) => setResDesc(e.target.value)}
                placeholder="What will visitors learn from this file?"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={resType}
                onChange={(e) => setResType(e.target.value)}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="cheatsheet">Cheat Sheet</option>
                <option value="interview-prep">Interview Prep</option>
                <option value="notes">Study Notes</option>
                <option value="template">Template</option>
                <option value="pdf">PDF</option>
                <option value="other">Other</option>
              </select>
              <select
                value={resCategoryId}
                onChange={(e) => setResCategoryId(e.target.value)}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="">No Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                File (PDF, MD, TXT, ZIP, Code, etc.) *
              </label>
              <input
                type="file"
                required
                onChange={(e) => setResFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-500 dark:text-slate-300"
              />
            </div>
            <button
              type="submit"
              disabled={uploading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload File"}
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {resources.map((res) => (
              <div
                key={res.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1422]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-white">{res.title}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        res.is_published
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {res.is_published ? "Public" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs font-mono text-slate-500 dark:text-slate-400">
                    {res.original_filename} · {formatBytes(res.file_size_bytes)} ·{" "}
                    {res.downloads_count} downloads
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={resolveDownloadUrl(res.download_url)}
                    className="rounded-lg border border-slate-200 p-1.5 text-emerald-600 hover:bg-emerald-50 dark:border-slate-700 dark:text-emerald-400"
                    title="Download"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleResourcePublished(res)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                    title={res.is_published ? "Hide" : "Publish"}
                  >
                    {res.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteResource(res.id)}
                    className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COMMENTS */}
      {tab === "comments" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["all", "approved", "hidden"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setCommentFilter(f)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize border ${
                  commentFilter === f
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredComments.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-800">
                No comments in this view.
              </p>
            ) : (
              filteredComments.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1422]"
                >
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {c.author_name}
                      </span>{" "}
                      {c.author_email && <span className="font-mono">({c.author_email})</span>} on{" "}
                      <Link
                        href={`/articles/${c.article_slug}`}
                        className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {c.article_title}
                      </Link>
                    </p>
                    <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {c.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleCommentApproved(c)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        c.is_approved
                          ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                          : "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {c.is_approved ? "Hide" : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(c.id)}
                      className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Article Editor Modal */}
      {articleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0d1422]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {editingArticleId ? "Edit Article" : "New Article / Tutorial"}
              </h2>
              <button
                type="button"
                onClick={() => setArticleModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  placeholder="Article title *"
                  className="sm:col-span-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={artSummary}
                  onChange={(e) => setArtSummary(e.target.value)}
                  placeholder="Short summary (optional)"
                  className="sm:col-span-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <select
                  value={artType}
                  onChange={(e) => setArtType(e.target.value as ContentType)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="tutorial">Tutorial</option>
                  <option value="article">Technical Article</option>
                  <option value="interview-prep">Interview Prep</option>
                </select>
                <select
                  value={artCategoryId}
                  onChange={(e) => setArtCategoryId(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={artTags}
                  onChange={(e) => setArtTags(e.target.value)}
                  placeholder="Tags (comma-separated, e.g. FastAPI, SQL)"
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <select
                  value={artStatus}
                  onChange={(e) => setArtStatus(e.target.value as "draft" | "published")}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Markdown Content *
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewMd(!previewMd)}
                    className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {previewMd ? "Back to Editor" : "Preview Markdown"}
                  </button>
                </div>
                {previewMd ? (
                  <div className="min-h-[260px] rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <MarkdownRenderer content={artContent} />
                  </div>
                ) : (
                  <textarea
                    required
                    rows={12}
                    value={artContent}
                    onChange={(e) => setArtContent(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setArticleModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-6 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  {editingArticleId ? "Save Changes" : "Create Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
