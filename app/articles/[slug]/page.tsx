"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Eye,
  MessageSquare,
  Send,
  ThumbsUp,
} from "lucide-react";
import { articlesService } from "@/services/api";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import type { ArticleDetail, CommentItem } from "@/types";

export default function ArticleDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "");

  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liked, setLiked] = useState(false);

  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentMsg, setCommentMsg] = useState("");
  const [posting, setPosting] = useState(false);

  const loadArticle = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError("");
    try {
      const [detail, comms] = await Promise.all([
        articlesService.get(slug),
        articlesService.getComments(slug),
      ]);
      setArticle(detail);
      setComments(comms);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Article not found.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  const handleLike = async () => {
    if (!article || liked) return;
    try {
      const res = await articlesService.like(article.slug);
      setArticle({ ...article, likes_count: res.likes_count });
      setLiked(true);
    } catch {
      // ignore
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article) return;
    setPosting(true);
    setCommentMsg("");
    try {
      const created = await articlesService.addComment(article.slug, {
        author_name: authorName.trim(),
        author_email: authorEmail.trim() || undefined,
        content: commentText.trim(),
      });
      setComments([created, ...comments]);
      setAuthorName("");
      setAuthorEmail("");
      setCommentText("");
      setCommentMsg("Comment posted!");
    } catch (err) {
      setCommentMsg(err instanceof Error ? err.message : "Could not post comment.");
    } finally {
      setPosting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-slate-500 dark:text-slate-400">
        Loading article...
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Article not found</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to articles
        </Link>
      </div>
    );
  }

  const displayDate = new Date(article.published_at || article.created_at).toLocaleDateString(
    "en-US",
    { month: "long", day: "numeric", year: "numeric" }
  );

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <Link
        href="/articles"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all articles
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30 uppercase tracking-wide">
            {article.content_type.replace("-", " ")}
          </span>
          {article.category && (
            <Link
              href={`/articles?category=${article.category.slug}`}
              className="rounded-full px-3 py-1 border"
              style={{
                color: article.category.color,
                borderColor: `${article.category.color}40`,
                backgroundColor: `${article.category.color}15`,
              }}
            >
              {article.category.name}
            </Link>
          )}
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white leading-tight">
          {article.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
          {article.summary}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {article.author?.full_name || "DevLearn Team"}
            </span>
            <span>{displayDate}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.reading_time_minutes} min read
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {article.views_count} views
            </span>
          </div>
          <button
            type="button"
            onClick={handleLike}
            disabled={liked}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
              liked
                ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                : "border-slate-300 bg-white text-slate-700 hover:border-emerald-400 hover:text-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            {liked ? "Helpful" : "Mark Helpful"} ({article.likes_count})
          </button>
        </div>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm dark:border-slate-800 dark:bg-[#0d1422]">
        <MarkdownRenderer content={article.content} />
      </div>

      {article.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <Link
              key={tag}
              href={`/articles?q=${encodeURIComponent(tag)}`}
              className="rounded-lg bg-slate-200/70 px-3 py-1 text-xs font-mono text-slate-700 hover:bg-indigo-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      {/* Visitor Comments (No Registration Required) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-[#0d1422] space-y-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-indigo-500" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Discussion ({comments.length})
          </h2>
        </div>

        <form onSubmit={handleComment} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Leave a question or feedback — no registration required.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              minLength={2}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name *"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <input
              type="email"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              placeholder="Email (optional, kept private)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <textarea
            required
            minLength={2}
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Share your thoughts or ask a question..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-emerald-600 dark:text-emerald-400">{commentMsg}</span>
            <button
              type="submit"
              disabled={posting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {posting ? "Posting..." : "Post Comment"}
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {comments.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Be the first to leave a comment on this guide.
            </p>
          ) : (
            comments.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {c.author_name}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {new Date(c.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {c.content}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </article>
  );
}
