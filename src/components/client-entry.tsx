"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const DocuMateShell = dynamic(
  async () => {
    const [{ Providers }, { DocuMateApp }] = await Promise.all([
      import("./providers"),
      import("./documate-app"),
    ]);
    return function LoadedDocuMate() {
      return (
        <Providers>
          <DocuMateApp />
        </Providers>
      );
    };
  },
  {
    ssr: false,
    loading: () => (
      <div className="flex h-dvh w-full items-center justify-center bg-white text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading DocuMate…
        </div>
      </div>
    ),
  }
);

export function ClientEntry() {
  return <DocuMateShell />;
}
