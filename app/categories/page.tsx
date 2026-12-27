"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, FileText } from "lucide-react";
import { categoriesService } from "@/services/api";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoriesService
      .list()
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Learning Categories
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Pick a topic to explore tutorials, interview guides, and downloadable study notes.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-400 dark:border-slate-800 dark:bg-[#0d1422] dark:hover:border-indigo-500/50"
            >
              <div>
                <div
                  className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white"
                  style={{ backgroundColor: cat.color }}
                >
                  {cat.name.slice(0, 2).toUpperCase()}
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {cat.name}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {cat.description || "Tutorials and curated study resources."}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {cat.articles_count}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    {cat.resources_count}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-semibold text-indigo-600 dark:text-indigo-400">
                  <Link href={`/articles?category=${cat.slug}`} className="inline-flex items-center gap-1 hover:underline">
                    Articles <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link href={`/resources?category=${cat.slug}`} className="hover:underline">
                    Files
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
