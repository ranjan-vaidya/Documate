"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Loader2,
  Lock,
  LogOut,
  PlugZap,
  Sparkles,
} from "lucide-react";
import { ConnectButton, useAiConnect } from "@tensorpass/aiconnect-react";
import { answeringState } from "@tensorpass/aiconnect";

function sourceLabel(account?: string): string {
  if (!account) return "AI Wallet";
  if (account === "tensorpass") return "TensorPass Plan";
  if (account === "openrouter") return "OpenRouter";
  return account;
}

export function ConnectionPill() {
  const { state, openPicker } = useAiConnect();
  const active = answeringState(state);

  if (state.status === "checking") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
        <span className="hidden sm:inline">Checking wallet…</span>
      </span>
    );
  }

  if (state.status === "connecting" || state.status === "signingIn") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
        <span className="hidden sm:inline">
          {state.status === "signingIn" ? "Signing in…" : "Connecting…"}
        </span>
      </span>
    );
  }

  if (state.status === "connected") {
    return (
      <button
        type="button"
        onClick={openPicker}
        title={`Connected via ${sourceLabel(state.account)} — ${state.providerName}${state.model ? ` (${state.model})` : ""}`}
        className="inline-flex max-w-[200px] items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800 transition hover:border-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200 dark:hover:border-emerald-800/70"
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400"
          aria-hidden="true"
        />
        <span className="truncate">{state.model ?? state.providerName}</span>
      </button>
    );
  }

  if (active) {
    return (
      <button
        type="button"
        onClick={openPicker}
        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs text-sky-800 transition hover:border-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200 dark:hover:border-sky-800/70"
      >
        <Sparkles
          className="h-3 w-3 shrink-0 text-sky-600 dark:text-sky-400"
          aria-hidden="true"
        />
        <span className="hidden sm:inline">Free answers active</span>
        <span className="sm:hidden">Free</span>
      </button>
    );
  }

  if (state.status === "error") {
    const isLocked = state.code === "wallet_locked";
    return (
      <button
        type="button"
        onClick={openPicker}
        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800 transition hover:border-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200 dark:hover:border-amber-800"
      >
        {isLocked ? (
          <Lock
            className="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
        ) : (
          <AlertTriangle
            className="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
        )}
        <span className="hidden sm:inline">
          {isLocked ? "Wallet locked" : "Connection error"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openPicker}
      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-500"
    >
      <PlugZap
        className="h-3 w-3 shrink-0 text-zinc-500 dark:text-zinc-400"
        aria-hidden="true"
      />
      <span>Connect AI</span>
    </button>
  );
}

export function ConnectionSidebarCard() {
  const { client, state, openPicker } = useAiConnect();
  const [disconnecting, setDisconnecting] = useState(false);

  const handleDisconnect = async () => {
    if (disconnecting) return;
    setDisconnecting(true);
    try {
      if (state.status === "connected" && state.account) {
        await client.signOut();
      } else {
        await client.disconnect();
      }
    } finally {
      setDisconnecting(false);
    }
  };

  if (state.status === "connected") {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
            {state.providerName}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[11px] text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
            <span
              className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400"
              aria-hidden="true"
            />
            Connected
          </span>
        </div>

        <p className="mt-1 truncate text-[11px] text-zinc-600 dark:text-zinc-400">
          {sourceLabel(state.account)}
          {state.model ? ` · ${state.model}` : ""}
        </p>

        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={openPicker}
            className="flex-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-800 transition hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-500"
          >
            Manage
          </button>
          <button
            type="button"
            onClick={handleDisconnect}
            disabled={disconnecting}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-500"
          >
            <LogOut className="h-3 w-3" aria-hidden="true" />
            {state.account ? "Sign out" : "Disconnect"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800/80 dark:bg-zinc-900/60">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
          AI Account
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-600 dark:border-zinc-700/80 dark:bg-zinc-950 dark:text-zinc-400">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              state.status === "checking" ||
              state.status === "connecting" ||
              state.status === "signingIn"
                ? "bg-amber-400"
                : state.status === "error"
                  ? "bg-red-500 dark:bg-red-400"
                  : "bg-zinc-400 dark:bg-zinc-500"
            }`}
            aria-hidden="true"
          />
          {state.status === "checking"
            ? "Checking"
            : state.status === "connecting"
              ? "Connecting"
              : state.status === "signingIn"
                ? "Signing in"
                : state.status === "noWallet"
                  ? "No wallet"
                  : state.status === "error"
                    ? state.code === "wallet_locked"
                      ? "Locked"
                      : "Error"
                    : "Disconnected"}
        </span>
      </div>

      <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
        {state.status === "noWallet"
          ? state.signInFailure
            ? `Sign-in issue: ${state.signInFailure.message}`
            : state.free && !state.free.ended
              ? state.free.left !== null
                ? `${state.free.left} free ${state.free.left === 1 ? "answer" : "answers"} available, or connect your own AI account.`
                : "Free answers available, or connect your own AI account."
              : "No AI Wallet detected. Connect via OpenRouter, TensorPass, or install the wallet."
          : state.status === "error"
            ? state.code === "wallet_locked"
              ? "Your AI Wallet is locked. Unlock it to continue."
              : state.message
            : "Connect your ChatGPT, Claude, Gemini, or OpenRouter account."}
      </p>

      <div className="mt-2.5 [&_button]:w-full [&_button]:justify-center">
        <ConnectButton />
      </div>
    </div>
  );
}
