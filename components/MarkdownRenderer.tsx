"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100 shadow-sm dark:border-slate-800">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2 text-xs text-slate-400">
        <span className="font-mono uppercase tracking-wider">{lang || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-slate-300 hover:bg-slate-800 hover:text-white transition"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-sm font-mono leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-indigo-700 dark:bg-slate-800 dark:text-indigo-300"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return tok;
  });
}

/**
 * Render tutorial Markdown with copyable fenced code blocks, headings, lists,
 * and inline bold/code formatting without requiring an external HTML sanitizer.
 */
export function MarkdownRenderer({ content }: { content: string }) {
  // Split fenced ```code``` sections first so inner blank lines stay intact
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-4 leading-relaxed text-slate-700 dark:text-slate-300">
      {blocks.map((block, idx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3);
          const firstNewline = inner.indexOf("\n");
          const lang = firstNewline >= 0 ? inner.slice(0, firstNewline).trim() : "";
          const code = firstNewline >= 0 ? inner.slice(firstNewline + 1).replace(/\n$/, "") : inner;
          return <CodeBlock key={idx} lang={lang} code={code} />;
        }

        return block.split(/\n{2,}/).map((para, pIdx) => {
          const trimmed = para.trim();
          if (!trimmed) return null;

          if (trimmed.startsWith("### ")) {
            return (
              <h3
                key={`${idx}-${pIdx}`}
                className="pt-3 text-xl font-bold text-slate-900 dark:text-white"
              >
                {renderInline(trimmed.slice(4))}
              </h3>
            );
          }
          if (trimmed.startsWith("## ")) {
            return (
              <h2
                key={`${idx}-${pIdx}`}
                className="pt-5 text-2xl font-extrabold text-slate-900 dark:text-white border-b border-slate-200 pb-2 dark:border-slate-800"
              >
                {renderInline(trimmed.slice(3))}
              </h2>
            );
          }
          if (trimmed.startsWith("# ")) {
            return (
              <h1
                key={`${idx}-${pIdx}`}
                className="pt-4 text-3xl font-extrabold text-slate-900 dark:text-white"
              >
                {renderInline(trimmed.slice(2))}
              </h1>
            );
          }

          const lines = trimmed.split("\n");
          if (lines.every((l) => l.trim().startsWith("- "))) {
            return (
              <ul
                key={`${idx}-${pIdx}`}
                className="list-disc space-y-1.5 pl-6 text-slate-700 dark:text-slate-300"
              >
                {lines.map((l, li) => (
                  <li key={li}>{renderInline(l.trim().slice(2))}</li>
                ))}
              </ul>
            );
          }

          if (lines.every((l) => /^\d+\.\s/.test(l.trim()))) {
            return (
              <ol
                key={`${idx}-${pIdx}`}
                className="list-decimal space-y-1.5 pl-6 text-slate-700 dark:text-slate-300"
              >
                {lines.map((l, li) => (
                  <li key={li}>{renderInline(l.trim().replace(/^\d+\.\s/, ""))}</li>
                ))}
              </ol>
            );
          }

          return (
            <p key={`${idx}-${pIdx}`} className="whitespace-pre-line">
              {renderInline(trimmed)}
            </p>
          );
        });
      })}
    </div>
  );
}
