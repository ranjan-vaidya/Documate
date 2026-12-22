"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  MessageSquarePlus,
  Search,
  Wrench,
  X,
} from "lucide-react";
import { AnswerText } from "@tensorpass/aiconnect-react/parts";
import { getDocBySlug, listDocCategories, searchDocs } from "@/lib/docs/search";

function isSafeDocLink(href: string): boolean {
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

interface DocsDrawerProps {
  open: boolean;
  onClose: () => void;
  onAskAboutDoc: (prompt: string) => void;
}

export function DocsDrawer({ open, onClose, onAskAboutDoc }: DocsDrawerProps) {
  const [query, setQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const categories = useMemo(() => listDocCategories(), []);
  const searchResults = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return null;
    return searchDocs({ query: trimmed, limit: 10 });
  }, [query]);

  const activeDoc = useMemo(
    () => (selectedSlug ? getDocBySlug(selectedSlug) : null),
    [selectedSlug]
  );

  if (!open) return null;

  const handleClose = () => {
    setSelectedSlug(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Documentation browser"
    >
      <button
        type="button"
        aria-label="Close documentation backdrop"
        onClick={handleClose}
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px] dark:bg-black/60"
      />
      <div className="relative z-50 flex h-full w-full max-w-lg flex-col border-l border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-[#0c0c0e] dark:text-zinc-100">
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-zinc-200 px-4 dark:border-zinc-800/80">
          <div className="flex min-w-0 items-center gap-2">
            {activeDoc ? (
              <button
                type="button"
                onClick={() => setSelectedSlug(null)}
                aria-label="Back to documentation list"
                className="rounded-md p-1 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <BookOpen
                className="h-4 w-4 shrink-0 text-zinc-600 dark:text-zinc-300"
                aria-hidden="true"
              />
            )}
            <h2 className="truncate text-sm font-semibold">
              {activeDoc ? activeDoc.title : "PulseCloud Documentation"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close documentation browser"
            className="rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {activeDoc ? (
          /* Document reader view */
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs dark:border-zinc-800/80 dark:bg-zinc-900/40">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                <span className="rounded bg-zinc-200/80 px-2 py-0.5 text-[11px] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                  {activeDoc.categoryName}
                </span>
                <code className="font-mono text-[11px] text-zinc-500">
                  {activeDoc.slug}
                </code>
              </div>
              <span className="text-[11px] text-zinc-500">
                Updated {activeDoc.updatedAt}
              </span>
            </div>

            <div className="aic-module documate-markdown flex-1 overflow-y-auto px-4 py-4">
              <AnswerText
                text={activeDoc.content}
                streaming={false}
                linkAllowed={isSafeDocLink}
              />
            </div>

            <div className="shrink-0 border-t border-zinc-200 p-3 dark:border-zinc-800/80">
              <button
                type="button"
                onClick={() => {
                  onAskAboutDoc(
                    `Using the "${activeDoc.title}" guide (${activeDoc.slug}), summarize the key steps and any important limits.`
                  );
                  handleClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                Ask DocuMate about this guide
              </button>
            </div>
          </div>
        ) : (
          /* Browse & search view */
          <>
            <div className="border-b border-zinc-200 p-3 dark:border-zinc-800/80">
              <label htmlFor="docs-drawer-search" className="sr-only">
                Search PulseCloud documentation
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  id="docs-drawer-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search guides, headers, error codes…"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:ring-zinc-600"
                />
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <div className="flex items-start gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800/80 dark:bg-zinc-900/50">
                <Wrench
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Live MCP tools enabled at{" "}
                  <code className="font-mono text-zinc-900 dark:text-zinc-200">
                    /api/mcp
                  </code>
                  :{" "}
                  <code className="font-mono text-zinc-700 dark:text-zinc-300">
                    search_docs
                  </code>
                  ,{" "}
                  <code className="font-mono text-zinc-700 dark:text-zinc-300">
                    get_document
                  </code>
                  ,{" "}
                  <code className="font-mono text-zinc-700 dark:text-zinc-300">
                    list_categories
                  </code>
                  .
                </p>
              </div>

              {searchResults !== null ? (
                searchResults.length === 0 ? (
                  <p className="py-10 text-center text-sm text-zinc-500">
                    No docs match &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                      {searchResults.length}{" "}
                      {searchResults.length === 1 ? "match" : "matches"}
                    </p>
                    {searchResults.map((result) => (
                      <button
                        key={result.slug}
                        type="button"
                        onClick={() => setSelectedSlug(result.slug)}
                        className="flex w-full flex-col items-start rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 text-left transition hover:border-zinc-300 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-500"
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {result.title}
                          </span>
                          <span className="shrink-0 rounded bg-zinc-200/80 px-1.5 py-0.5 text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                            {result.categoryName}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {result.snippet}
                        </p>
                      </button>
                    ))}
                  </div>
                )
              ) : (
                categories.map((category) => (
                  <section key={category.id} className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                          {category.name}
                        </h3>
                        <span className="text-[11px] text-zinc-500">
                          {category.documentCount} guides
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {category.description}
                      </p>
                    </div>
                    <ul className="space-y-1">
                      {category.documents.map((doc) => (
                        <li key={doc.slug}>
                          <button
                            type="button"
                            onClick={() => setSelectedSlug(doc.slug)}
                            className="flex w-full items-start gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-left transition hover:border-zinc-200 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:border-zinc-800 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-500"
                          >
                            <FileText
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                {doc.title}
                              </p>
                              <p className="truncate text-xs text-zinc-500">
                                {doc.summary}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
