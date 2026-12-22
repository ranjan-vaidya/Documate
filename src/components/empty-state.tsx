"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import { SUGGESTED_PROMPTS } from "@/lib/ui-constants";

interface EmptyStateProps {
  onSelectPrompt: (prompt: string) => void;
}

export function EmptyState({ onSelectPrompt }: EmptyStateProps) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/90">
        <Sparkles
          className="h-5 w-5 text-zinc-700 dark:text-zinc-200"
          aria-hidden="true"
        />
      </div>

      <h2 className="text-center text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Ask PulseCloud Docs
      </h2>
      <p className="mt-2 max-w-md text-center text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Your documentation assistant powered by your own AI account via{" "}
        <span className="font-medium text-zinc-900 dark:text-zinc-200">
          TensorPass AI Connect
        </span>{" "}
        — zero server API keys, live MCP tool lookups.
      </p>

      <div className="mt-8 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
        {SUGGESTED_PROMPTS.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => onSelectPrompt(item.prompt)}
            className="group flex flex-col items-start rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-left transition hover:border-zinc-300 hover:bg-zinc-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/80 dark:focus-visible:ring-zinc-500"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {item.title}
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-zinc-400 transition group-hover:text-zinc-700 dark:text-zinc-500 dark:group-hover:text-zinc-300"
                aria-hidden="true"
              />
            </div>
            <span className="mt-1 text-xs leading-relaxed text-zinc-500">
              {item.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
