import Link from "next/link";
import { Code2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white dark:border-slate-800/80 dark:bg-[#070a12]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400 border border-indigo-500/20">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">DevLearn</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Next.js · FastAPI · PostgreSQL · Educational Blogging Platform
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Link href="/articles" className="hover:text-indigo-600 dark:hover:text-white transition">
            Tutorials &amp; Articles
          </Link>
          <Link href="/articles?content_type=interview-prep" className="hover:text-indigo-600 dark:hover:text-white transition">
            Interview Prep
          </Link>
          <Link href="/resources" className="hover:text-indigo-600 dark:hover:text-white transition">
            Study Resources
          </Link>
          <Link href="/categories" className="hover:text-indigo-600 dark:hover:text-white transition">
            Categories
          </Link>
          <Link href="/admin" className="hover:text-indigo-600 dark:hover:text-white transition">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
