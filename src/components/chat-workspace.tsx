"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  AlertCircle,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Info,
  Loader2,
  Menu,
  RotateCcw,
  Square,
  Wrench,
} from "lucide-react";
import { ConnectButton } from "@tensorpass/aiconnect-react";
import { AnswerText } from "@tensorpass/aiconnect-react/parts";
import type { SavedToolSummary, SavedTurn } from "@/types/chat";
import { EmptyState } from "./empty-state";
import { ConnectionPill } from "./connection-status";
import { ThemeToggle } from "./theme-toggle";

interface ChatWorkspaceProps {
  title: string;
  turns: SavedTurn[];
  draft: string;
  onDraftChange: (value: string) => void;
  busy: boolean;
  answering: boolean;
  isViewingSaved: boolean;
  error: string | null;
  refusal: string | null;
  linkAllowed: (href: string) => boolean;
  onRetryFailed?: () => void;
  onStartNewChat: () => void;
  onSubmit: (question: string) => void;
  onStop?: () => void;
  onReset?: () => void;
  onOpenMobileMenu: () => void;
  onOpenDocs: () => void;
}

function CopyAnswerButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Ignore clipboard permission errors silently.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Answer copied" : "Copy answer"}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-500"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" aria-hidden="true" />
          Copy
        </>
      )}
    </button>
  );
}

function ToolActivityBadge({ tool }: { tool: SavedToolSummary }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50 text-xs dark:border-zinc-800/80 dark:bg-zinc-900/50">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-zinc-600 transition hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-500"
      >
        <Wrench
          className="h-3 w-3 shrink-0 text-zinc-400 dark:text-zinc-500"
          aria-hidden="true"
        />
        <span className="font-mono text-[11px] text-zinc-800 dark:text-zinc-300">
          {tool.name}
        </span>
        <span className="ml-auto text-[11px] text-zinc-500">
          {tool.result === null ? "Running…" : "Done"}
        </span>
        {expanded ? (
          <ChevronDown className="h-3 w-3 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
        )}
      </button>
      {expanded && (
        <div className="space-y-2 border-t border-zinc-200 px-2.5 py-2 font-mono text-[11px] dark:border-zinc-800/80">
          <div>
            <p className="text-zinc-500">Arguments</p>
            <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
              {JSON.stringify(tool.arguments, null, 2)}
            </pre>
          </div>
          {tool.result !== null && (
            <div>
              <p className="text-zinc-500">Result</p>
              <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
                {tool.result}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ChatWorkspace({
  title,
  turns,
  draft,
  onDraftChange,
  busy,
  answering,
  isViewingSaved,
  error,
  refusal,
  linkAllowed,
  onRetryFailed,
  onStartNewChat,
  onSubmit,
  onStop,
  onReset,
  onOpenMobileMenu,
  onOpenDocs,
}: ChatWorkspaceProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [turns, busy]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [draft]);

  const canSend = answering && !isViewingSaved && !busy && draft.trim().length > 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    onSubmit(draft.trim());
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!canSend) return;
      onSubmit(draft.trim());
    }
  };

  const handleSelectPrompt = (prompt: string) => {
    onDraftChange(prompt);
    textareaRef.current?.focus();
  };

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-zinc-950">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 px-4 dark:border-zinc-800/80">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500 lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <h1 className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
            {title}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {turns.length > 0 && !isViewingSaved && onReset && (
            <button
              type="button"
              onClick={onReset}
              disabled={busy}
              aria-label="Reset current conversation"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenDocs}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500"
          >
            <BookOpen
              className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Docs</span>
          </button>

          <ThemeToggle />

          <ConnectionPill />
        </div>
      </header>

      {/* Main scroll area */}
      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {turns.length === 0 ? (
          <div className="flex min-h-full flex-col">
            <EmptyState onSelectPrompt={handleSelectPrompt} />
          </div>
        ) : (
          <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:py-8">
            {turns.map((turn, index) => (
              <div key={index} className="space-y-4">
                {/* User message */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl border border-zinc-200 bg-zinc-100 px-4 py-2.5 text-sm leading-relaxed text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                    {turn.question}
                  </div>
                </div>

                {/* Assistant response */}
                <div className="flex flex-col items-start gap-2.5">
                  {turn.tools.length > 0 && (
                    <div className="w-full max-w-xl space-y-1.5">
                      {turn.tools.map((tool) => (
                        <ToolActivityBadge key={tool.id} tool={tool} />
                      ))}
                    </div>
                  )}

                  {turn.answer ? (
                    <div className="w-full space-y-1.5">
                      <div className="aic-module documate-markdown w-full rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-3 text-zinc-800 dark:border-zinc-800/60 dark:bg-zinc-900/30 dark:text-zinc-200">
                        <AnswerText
                          text={turn.answer}
                          streaming={busy && !isViewingSaved && index === turns.length - 1}
                          linkAllowed={linkAllowed}
                          blocked={Boolean(turn.blocked)}
                        />
                      </div>
                      {!(busy && !isViewingSaved && index === turns.length - 1) && (
                        <CopyAnswerButton text={turn.answer} />
                      )}
                    </div>
                  ) : busy && index === turns.length - 1 ? (
                    <div className="inline-flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      Streaming response from your AI account…
                    </div>
                  ) : null}

                  {turn.blocked && (
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      Message was filtered by AI Connect safety guards ({turn.blocked}).
                    </p>
                  )}
                  {turn.stopped && (
                    <p className="text-xs text-zinc-500">Response stopped.</p>
                  )}
                  {turn.failed && (
                    <div className="flex items-center gap-3 text-xs text-red-600 dark:text-red-400">
                      <span>Request failed.</span>
                      {index === turns.length - 1 && onRetryFailed && (
                        <button
                          type="button"
                          onClick={onRetryFailed}
                          className="underline transition hover:text-red-700 dark:hover:text-red-300"
                        >
                          Dismiss failed turn
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contextual banners: saved thread, not connected, or error */}
      <div className="mx-auto w-full max-w-3xl px-4">
        {isViewingSaved && (
          <div
            role="status"
            className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-zinc-700/80 dark:bg-zinc-900/90 dark:text-zinc-300"
          >
            <div className="flex items-center gap-2">
              <Info
                className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400"
                aria-hidden="true"
              />
              <span>
                Viewing a saved transcript (read-only). Start a new chat to ask
                live follow-ups.
              </span>
            </div>
            <button
              type="button"
              onClick={onStartNewChat}
              className="shrink-0 font-medium text-zinc-900 underline transition hover:text-black dark:text-zinc-100 dark:hover:text-white"
            >
              New chat
            </button>
          </div>
        )}

        {!isViewingSaved && !answering && (
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <p className="leading-relaxed">
              Connect your own AI account (ChatGPT, Claude, Gemini, or
              OpenRouter) to ask questions — your API keys never touch this site.
            </p>
            <div className="shrink-0">
              <ConnectButton />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-2.5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400"
              aria-hidden="true"
            />
            <span className="leading-relaxed">
              {error}
              {refusal ? (
                <span className="ml-1.5 font-mono text-[11px] text-red-700/80 dark:text-red-300/80">
                  ({refusal})
                </span>
              ) : null}
            </span>
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 px-4 pb-4 pt-1">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex w-full max-w-3xl items-end gap-2 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-2 transition focus-within:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/70 dark:focus-within:border-zinc-700"
        >
          <label htmlFor="chat-composer" className="sr-only">
            Ask a question about PulseCloud documentation
          </label>
          <textarea
            id="chat-composer"
            ref={textareaRef}
            rows={1}
            value={draft}
            disabled={isViewingSaved}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isViewingSaved
                ? "Start a new chat to ask follow-up questions…"
                : answering
                  ? "Ask a question about PulseCloud docs…"
                  : "Connect your AI account above to send a question…"
            }
            className="max-h-44 min-h-[38px] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />

          {busy && onStop ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop response"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-zinc-200 dark:text-zinc-950 dark:hover:bg-white"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </form>
        <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-zinc-500">
          Enter to send · Shift+Enter for new line · Runs on your own AI account
          via TensorPass AI Connect
        </p>
      </div>
    </div>
  );
}
