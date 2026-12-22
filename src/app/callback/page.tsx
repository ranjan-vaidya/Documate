"use client";

import { useEffect, useState } from "react";
import { finishSignIn, type SignInReturn } from "@tensorpass/aiconnect/callback";

export default function AuthCallbackPage() {
  const [result, setResult] = useState<SignInReturn | "pending">("pending");

  useEffect(() => {
    setResult(finishSignIn());
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none">
        <h1 className="text-base font-semibold">
          {result === "pending"
            ? "Completing sign-in…"
            : result === "window"
              ? "Signed in"
              : result === "redirect"
                ? "Redirecting back…"
                : "No active sign-in"}
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {result === "pending"
            ? "Finalizing your AI account connection with TensorPass AI Connect."
            : result === "window"
              ? "You can close this window and return to DocuMate."
              : result === "redirect"
                ? "Returning you to DocuMate."
                : "There was no pending sign-in request for this page."}
        </p>
        {result === "none" && (
          <a
            href="/"
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Back to DocuMate
          </a>
        )}
      </div>
    </main>
  );
}
