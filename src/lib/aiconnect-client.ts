import { AiConnect } from "@tensorpass/aiconnect";

let clientInstance: AiConnect | null = null;

/**
 * Returns a browser-only singleton AiConnect client.
 * Reads the optional public site key from NEXT_PUBLIC_TENSORPASS_SITE_KEY.
 * When no site key is set, visitors can still connect via the AI Wallet
 * extension/app or OpenRouter OAuth PKCE fallback on /callback.
 */
export function getAiConnectClient(): AiConnect {
  if (typeof window === "undefined") {
    throw new Error("AiConnect client can only be initialized in the browser.");
  }

  if (!clientInstance) {
    const siteKey = process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY?.trim();

    clientInstance = new AiConnect({
      ...(siteKey ? { siteKey } : {}),
      signInCallback: "/callback",
    });
  }

  return clientInstance;
}
