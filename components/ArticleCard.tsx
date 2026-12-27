import Link from "next/link";
import { Clock, Eye, MessageSquare, ThumbsUp } from "lucide-react";
import type { ArticleListItem } from "@/types";

const TYPE_STYLES: Record<string, { label: string; cls: string }> = {
  tutorial: {
    label: "Tutorial",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
  },
  article: {
    label: "Article",
    cls: "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30",
  },
  "interview-prep": {
    label: "Interview Prep",
    cls: "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30",
  },
};

export function ArticleCard({ article }: { article: ArticleListItem }) {
  const displayDate = article.published_at || article.created_at;
  const formattedDate = new Date(displayDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const badge = TYPE_STYLES[article.content_type] || TYPE_STYLES.tutorial;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-400 hover:shadow-lg dark:border-slate-800/90 dark:bg-[#111827]/80 dark:hover:border-indigo-500/50 dark:hover:bg-[#131c2e]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
              {badge.label}
            </span>
            {article.category && (
              <Link
                href={`/articles?category=${article.category.slug}`}
                className="text-xs font-medium hover:underline"
                style={{ color: article.category.color }}
              >
                {article.category.name}
              </Link>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {article.reading_time_minutes} min
          </span>
        </div>

        <Link href={`/articles/${article.slug}`} className="block">
          <h3 className="text-lg font-bold leading-snug text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300 transition-colors line-clamp-2">
            {article.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3">
            {article.summary}
          </p>
        </Link>

        {article.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {article.tags.slice(0, 4).map((tag) => (
              <Link
                key={tag}
                href={`/articles?q=${encodeURIComponent(tag)}`}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-600 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700 transition"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        <span>{formattedDate}</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1" title="Views">
            <Eye className="h-3.5 w-3.5" />
            {article.views_count}
          </span>
          <span className="inline-flex items-center gap-1" title="Likes">
            <ThumbsUp className="h-3.5 w-3.5 text-emerald-500" />
            {article.likes_count}
          </span>
          <span className="inline-flex items-center gap-1" title="Comments">
            <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />
            {article.comments_count}
          </span>
        </div>
      </div>
    </article>
  );
}
