"use client";

import {
  BookOpen,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { ConversationThread } from "@/types/chat";
import { formatRelativeTime } from "@/lib/history";
import { ConnectionSidebarCard } from "./connection-status";

interface SidebarProps {
  threads: ConversationThread[];
  activeThreadId: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
  onDeleteThread: (id: string) => void;
  onClearHistory: () => void;
  onOpenDocs: () => void;
}

export function Sidebar({
  threads,
  activeThreadId,
  mobileOpen,
  onCloseMobile,
  onNewChat,
  onSelectThread,
  onDeleteThread,
  onClearHistory,
  onOpenDocs,
}: SidebarProps) {
  const sidebarContent = (
    <div className="flex h-full min-h-0 flex-col bg-zinc-50 text-zinc-900 dark:bg-[#0c0c0e] dark:text-zinc-100">
      {/* Brand header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800/80">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 bg-white shadow-xs dark:border-zinc-700/80 dark:bg-zinc-900 dark:shadow-none">
            <Sparkles
              className="h-3.5 w-3.5 text-zinc-800 dark:text-zinc-100"
              aria-hidden="true"
            />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              DocuMate
            </p>
            <p className="text-[11px] text-zinc-500">PulseCloud API Docs</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500 lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Primary actions */}
      <div className="space-y-1.5 p-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex w-full items-center gap-2 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New chat
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenDocs();
            onCloseMobile();
          }}
          className="flex w-full items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500"
        >
          <BookOpen
            className="h-4 w-4 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
          Browse documentation
        </button>
      </div>

      {/* Conversation history */}
      <div className="flex min-h-0 flex-1 flex-col border-t border-zinc-200/80 dark:border-zinc-800/60">
        <div className="flex items-center justify-between px-4 pb-2 pt-3">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            History
          </span>
          {threads.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-[11px] text-zinc-500 transition hover:text-zinc-800 focus-visible:outline-none focus-visible:underline dark:hover:text-zinc-300"
            >
              Clear all
            </button>
          )}
        </div>

        <nav
          aria-label="Conversation history"
          className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-3"
        >
          {threads.length === 0 ? (
            <p className="px-2.5 py-6 text-center text-xs leading-relaxed text-zinc-500">
              No saved conversations yet. Your questions will appear here.
            </p>
          ) : (
            threads.map((thread) => {
              const isActive = thread.id === activeThreadId;
              return (
                <div
                  key={thread.id}
                  className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 transition ${
                    isActive
                      ? "bg-zinc-200/80 text-zinc-900 dark:bg-zinc-800/80 dark:text-zinc-100"
                      : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectThread(thread.id);
                      onCloseMobile();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-500"
                  >
                    <MessageSquare
                      className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">
                        {thread.title}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {formatRelativeTime(thread.updatedAt)}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteThread(thread.id)}
                    aria-label={`Delete conversation ${thread.title}`}
                    className="shrink-0 rounded p-1 text-zinc-400 opacity-0 transition hover:bg-zinc-300/70 hover:text-zinc-900 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 group-hover:opacity-100 dark:text-zinc-500 dark:hover:bg-zinc-700/70 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })
          )}
        </nav>
      </div>

      {/* Live TensorPass AI Connect status card */}
      <div className="shrink-0 border-t border-zinc-200 p-3 dark:border-zinc-800/80">
        <ConnectionSidebarCard />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden h-full min-h-0 w-64 shrink-0 border-r border-zinc-200 dark:border-zinc-800/80 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px] dark:bg-black/70"
          />
          <div className="relative z-50 h-full w-72 max-w-[85vw] border-r border-zinc-200 dark:border-zinc-800">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
