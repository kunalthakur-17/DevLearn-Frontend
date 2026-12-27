"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Download,
  FileText,
  FolderOpen,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  articlesService,
  categoriesService,
  formatBytes,
  resolveDownloadUrl,
  resourcesService,
} from "@/services/api";
import { ArticleCard } from "@/components/ArticleCard";
import type { ArticleListItem, Category, ContentType, StudyResource } from "@/types";

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState<ContentType | "">("");
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [resources, setResources] = useState<StudyResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const [artRes, catRes, fileRes] = await Promise.all([
          articlesService.list({
            content_type: activeType || undefined,
            sort: "popular",
            page_size: 6,
          }),
          categoriesService.list(),
          resourcesService.list({ page_size: 4 }),
        ]);
        if (!mounted) return;
        setArticles(artRes.items);
        setCategories(catRes);
        setResources(fileRes.items);
      } catch {
        // show empty states gracefully if backend is offline
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [activeType]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : "";
    router.push(`/articles${qs}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-indigo-50/40 to-cyan-50/40 p-8 sm:p-12 shadow-sm dark:border-slate-800/90 dark:from-[#0f172a] dark:via-[#0b1120] dark:to-[#090d16] dark:shadow-2xl">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Open Access · No Registration Required
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-tight dark:text-white">
            Learn faster with developer tutorials &amp;{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-cyan-400">
              interview prep.
            </span>
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Browse in-depth programming tutorials, technical articles, curated interview guides, and downloadable study resources — completely free with instant access.
          </p>

          <form onSubmit={handleSearch} className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tutorials, SQL, FastAPI, System Design..."
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/90 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500 transition"
            >
              Search
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Link
              href="/articles?content_type=tutorial"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
              Tutorials
            </Link>
            <Link
              href="/articles?content_type=interview-prep"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 hover:border-pink-400 dark:border-slate-800 dark:bg-slate-900"
            >
              <TrendingUp className="h-3.5 w-3.5 text-pink-500" />
              Interview Prep
            </Link>
            <Link
              href="/resources"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900"
            >
              <Download className="h-3.5 w-3.5 text-emerald-500" />
              Download Resources
            </Link>
          </div>
        </div>
      </section>

      {/* Categories strip */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Explore by Category
          </h2>
          <Link
            href="/categories"
            className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            View all →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/articles?category=${cat.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-400 dark:border-slate-800 dark:bg-[#111827]/70 dark:hover:border-indigo-500/50"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white font-bold text-sm"
                  style={{ backgroundColor: cat.color }}
                >
                  {cat.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                    {cat.name}
                  </h3>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {cat.articles_count} articles · {cat.resources_count} files
                  </p>
                </div>
              </div>
              <FolderOpen className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-500" />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Content with Type Tabs */}
      <section>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Featured Learning Materials
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Hand-picked tutorials, technical guides, and interview prep sheets.
            </p>
          </div>
          <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900/80">
            {[
              { id: "", label: "All" },
              { id: "tutorial", label: "Tutorials" },
              { id: "article", label: "Articles" },
              { id: "interview-prep", label: "Interview Prep" },
            ].map((tab) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActiveType(tab.id as ContentType | "")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeType === tab.id
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50"
              />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            No articles found yet. Ensure the FastAPI backend is running or add content in{" "}
            <Link href="/admin" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              /admin
            </Link>
            .
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        )}
      </section>

      {/* Downloadable Study Resources */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#0d1422]">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Downloadable Study Resources
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Cheat sheets, interview packs, notes, and starter templates — free to download.
            </p>
          </div>
          <Link
            href="/resources"
            className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            All resources →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {resources.map((res) => (
            <div
              key={res.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-slate-900 dark:text-white">
                    {res.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {res.description}
                  </p>
                  <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {res.original_filename} · {formatBytes(res.file_size_bytes)} ·{" "}
                    {res.downloads_count} downloads
                  </p>
                </div>
              </div>
              <a
                href={resolveDownloadUrl(res.download_url)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
