"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, FileText, Search } from "lucide-react";
import {
  categoriesService,
  formatBytes,
  resolveDownloadUrl,
  resourcesService,
} from "@/services/api";
import type { Category, StudyResource } from "@/types";

const RESOURCE_TYPES = [
  { value: "", label: "All Types" },
  { value: "cheatsheet", label: "Cheat Sheet" },
  { value: "interview-prep", label: "Interview Prep" },
  { value: "notes", label: "Study Notes" },
  { value: "template", label: "Template" },
  { value: "pdf", label: "PDF" },
  { value: "other", label: "Other" },
];

function ResourcesContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [resourceType, setResourceType] = useState("");
  const [resources, setResources] = useState<StudyResource[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [resData, catData] = await Promise.all([
        resourcesService.list({
          q: query.trim() || undefined,
          category: category || undefined,
          resource_type: resourceType || undefined,
          page_size: 24,
        }),
        categoriesService.list(),
      ]);
      setResources(resData.items);
      setCategories(catData);
    } finally {
      setLoading(false);
    }
  }, [query, category, resourceType]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Downloadable Study Resources
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Cheat sheets, PDF guides, interview prep packs, and templates — instant download with no registration required.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12 dark:border-slate-800 dark:bg-[#0d1422]">
        <div className="relative md:col-span-6">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search study files by title or filename..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="md:col-span-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={resourceType}
          onChange={(e) => setResourceType(e.target.value)}
          className="md:col-span-3 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          {RESOURCE_TYPES.map((t) => (
            <option key={t.label} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50"
            />
          ))}
        </div>
      ) : resources.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No study resources matched your filters.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((res) => (
            <div
              key={res.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-400 dark:border-slate-800 dark:bg-[#0d1422] dark:hover:border-emerald-500/50"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    {res.resource_type.replace("-", " ")}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatBytes(res.file_size_bytes)}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-slate-900 dark:text-white line-clamp-2">
                      {res.title}
                    </h2>
                    <p className="mt-0.5 truncate text-xs font-mono text-slate-500 dark:text-slate-400">
                      {res.original_filename}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                  {res.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {res.category ? (
                    <span className="font-medium" style={{ color: res.category.color }}>
                      {res.category.name}
                    </span>
                  ) : (
                    <span>General</span>
                  )}{" "}
                  · {res.downloads_count} downloads
                </div>
                <a
                  href={resolveDownloadUrl(res.download_url)}
                  onClick={() =>
                    setResources((prev) =>
                      prev.map((item) =>
                        item.id === res.id
                          ? { ...item, downloads_count: item.downloads_count + 1 }
                          : item
                      )
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResourcesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl p-10 text-sm text-slate-500">Loading resources...</div>}>
      <ResourcesContent />
    </Suspense>
  );
}
