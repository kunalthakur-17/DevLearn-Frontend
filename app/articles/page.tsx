"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { articlesService, categoriesService } from "@/services/api";
import { ArticleCard } from "@/components/ArticleCard";
import type { ArticleListItem, Category, ContentType } from "@/types";

function ArticlesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [contentType, setContentType] = useState<ContentType | "">(
    (searchParams.get("content_type") as ContentType) || ""
  );
  const [sort, setSort] = useState<"latest" | "popular">(
    searchParams.get("sort") === "popular" ? "popular" : "latest"
  );
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  const [items, setItems] = useState<ArticleListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "");
    setContentType((searchParams.get("content_type") as ContentType) || "");
    setSort(searchParams.get("sort") === "popular" ? "popular" : "latest");
    setPage(Number(searchParams.get("page") || 1));
  }, [searchParams]);

  const syncUrl = (next: {
    q?: string;
    category?: string;
    content_type?: string;
    sort?: string;
    page?: number;
  }) => {
    const sp = new URLSearchParams();
    if (next.q) sp.set("q", next.q);
    if (next.category) sp.set("category", next.category);
    if (next.content_type) sp.set("content_type", next.content_type);
    if (next.sort && next.sort !== "latest") sp.set("sort", next.sort);
    if (next.page && next.page > 1) sp.set("page", String(next.page));
    const qs = sp.toString();
    router.push(`/articles${qs ? `?${qs}` : ""}`);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [artRes, catRes] = await Promise.all([
        articlesService.list({
          q: query || undefined,
          category: category || undefined,
          content_type: contentType || undefined,
          sort,
          page,
          page_size: 9,
        }),
        categoriesService.list(),
      ]);
      setItems(artRes.items);
      setTotal(artRes.total);
      setTotalPages(artRes.total_pages);
      setCategories(catRes);
    } finally {
      setLoading(false);
    }
  }, [query, category, contentType, sort, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    syncUrl({ q: query.trim(), category, content_type: contentType, sort, page: 1 });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Tutorials, Articles &amp; Interview Prep
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {total} published learning resources available — no sign-up needed.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1422]">
        <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keywords, tags, or topics..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <select
            value={category}
            onChange={(e) =>
              syncUrl({
                q: query,
                category: e.target.value,
                content_type: contentType,
                sort,
                page: 1,
              })
            }
            className="md:col-span-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name} ({c.articles_count})
              </option>
            ))}
          </select>

          <select
            value={contentType}
            onChange={(e) =>
              syncUrl({
                q: query,
                category,
                content_type: e.target.value,
                sort,
                page: 1,
              })
            }
            className="md:col-span-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="">All Types</option>
            <option value="tutorial">Tutorials</option>
            <option value="article">Articles</option>
            <option value="interview-prep">Interview Prep</option>
          </select>

          <select
            value={sort}
            onChange={(e) =>
              syncUrl({
                q: query,
                category,
                content_type: contentType,
                sort: e.target.value,
                page: 1,
              })
            }
            className="md:col-span-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="latest">Latest</option>
            <option value="popular">Most Popular</option>
          </select>
        </form>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No articles matched your filters. Try clearing the search or picking another topic.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((art) => (
            <ArticleCard key={art.id} article={art} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => syncUrl({ q: query, category, content_type: contentType, sort, page: page - 1 })}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
          >
            Previous
          </button>
          <span className="px-3 text-sm text-slate-600 dark:text-slate-400">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => syncUrl({ q: query, category, content_type: contentType, sort, page: page + 1 })}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default function ArticlesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-10 text-sm text-slate-500">Loading articles...</div>}>
      <ArticlesContent />
    </Suspense>
  );
}
