"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAiChat, type ChatTurn } from "@tensorpass/aiconnect-react";
import type { ConversationThread, SavedTurn } from "@/types/chat";
import {
  createThread,
  deriveThreadTitle,
  loadThreads,
  saveThreads,
} from "@/lib/history";
import { DOCUMATE_SYSTEM_PROMPT } from "@/lib/prompts";
import { getDocsMcpSource } from "@/lib/mcp-client";
import { Sidebar } from "./sidebar";
import { ChatWorkspace } from "./chat-workspace";
import { DocsDrawer } from "./docs-drawer";

function mapChatTurns(turns: ChatTurn[]): SavedTurn[] {
  return turns.map((turn) => ({
    question: turn.question,
    answer: turn.answer,
    tools: turn.tools.map((tool) => ({
      id: tool.call.id,
      name: tool.call.name,
      arguments: tool.call.arguments,
      result: tool.result,
    })),
    ...(turn.blocked ? { blocked: turn.blocked } : {}),
    ...(turn.stopped ? { stopped: turn.stopped } : {}),
    ...(turn.failed ? { failed: turn.failed } : {}),
  }));
}

export function DocuMateApp() {
  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Tracks the history thread id corresponding to the current live useAiChat session.
  const liveThreadIdRef = useRef<string | null>(null);

  const mcpTools = useMemo(() => getDocsMcpSource(), []);

  const chat = useAiChat({
    system: DOCUMATE_SYSTEM_PROMPT,
    tools: mcpTools,
  });

  const liveTurns = useMemo(() => mapChatTurns(chat.turns), [chat.turns]);

  useEffect(() => {
    setThreads(loadThreads());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveThreads(threads);
  }, [threads, hydrated]);

  // Persist the active live conversation into localStorage history as turns arrive.
  useEffect(() => {
    if (!hydrated || liveTurns.length === 0) return;

    const now = Date.now();
    const firstQuestion = liveTurns[0]?.question ?? "New conversation";
    const title = deriveThreadTitle(firstQuestion);

    if (!liveThreadIdRef.current) {
      const fresh = createThread(title);
      liveThreadIdRef.current = fresh.id;
    }

    const id = liveThreadIdRef.current;

    setThreads((prev) => {
      const exists = prev.some((t) => t.id === id);
      if (!exists) {
        const created: ConversationThread = {
          id,
          title,
          createdAt: now,
          updatedAt: now,
          turns: liveTurns,
        };
        return [created, ...prev];
      }

      return prev.map((t) =>
        t.id === id
          ? {
              ...t,
              title,
              updatedAt: now,
              turns: liveTurns,
            }
          : t
      );
    });
  }, [liveTurns, hydrated]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setDocsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isViewingSaved =
    selectedSavedId !== null && selectedSavedId !== liveThreadIdRef.current;

  const displayedThread = selectedSavedId
    ? threads.find((t) => t.id === selectedSavedId) ?? null
    : liveThreadIdRef.current
      ? threads.find((t) => t.id === liveThreadIdRef.current) ?? null
      : null;

  const displayedTurns = isViewingSaved
    ? displayedThread?.turns ?? []
    : liveTurns;

  const activeSidebarId = isViewingSaved
    ? selectedSavedId
    : liveThreadIdRef.current;

  const handleNewChat = () => {
    if (chat.busy) {
      chat.stop();
    }
    chat.reset();
    liveThreadIdRef.current = null;
    setSelectedSavedId(null);
    setDraft("");
  };

  const handleSelectThread = (id: string) => {
    if (id === liveThreadIdRef.current) {
      setSelectedSavedId(null);
      return;
    }
    setSelectedSavedId(id);
  };

  const handleDeleteThread = (id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
    if (id === liveThreadIdRef.current) {
      chat.reset();
      liveThreadIdRef.current = null;
    }
    if (id === selectedSavedId) {
      setSelectedSavedId(null);
    }
  };

  const handleClearHistory = () => {
    if (chat.busy) chat.stop();
    chat.reset();
    liveThreadIdRef.current = null;
    setSelectedSavedId(null);
    setThreads([]);
  };

  const handleSubmit = async (question: string) => {
    if (!chat.answering || isViewingSaved || chat.busy) return;
    setDraft("");
    setSelectedSavedId(null);
    await chat.send(question);
  };

  const handleReset = () => {
    handleNewChat();
  };

  const handleAskAboutDoc = (prompt: string) => {
    if (isViewingSaved) {
      handleNewChat();
    }
    setDraft(prompt);
  };

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Sidebar
        threads={threads}
        activeThreadId={activeSidebarId}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNewChat={handleNewChat}
        onSelectThread={handleSelectThread}
        onDeleteThread={handleDeleteThread}
        onClearHistory={handleClearHistory}
        onOpenDocs={() => setDocsOpen(true)}
      />

      <ChatWorkspace
        title={displayedThread ? displayedThread.title : "New conversation"}
        turns={displayedTurns}
        draft={draft}
        onDraftChange={setDraft}
        busy={chat.busy}
        answering={chat.answering}
        isViewingSaved={isViewingSaved}
        error={chat.error}
        refusal={chat.refusal}
        onRetryFailed={chat.dropFailedTurn}
        onStartNewChat={handleNewChat}
        onSubmit={handleSubmit}
        onStop={chat.stop}
        onReset={handleReset}
        linkAllowed={chat.linkAllowed}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenDocs={() => setDocsOpen(true)}
      />

      <DocsDrawer
        open={docsOpen}
        onClose={() => setDocsOpen(false)}
        onAskAboutDoc={handleAskAboutDoc}
      />
    </div>
  );
}
