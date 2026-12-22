# DocuMate — AI Documentation Assistant

A modern SaaS-style AI documentation assistant built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **TensorPass AI Connect**, and the **Model Context Protocol (MCP)**.

Visitors connect their own AI account (ChatGPT, Claude, Gemini, OpenRouter, or the TensorPass plan) through **TensorPass AI Connect**, ask questions about the sample **PulseCloud API** documentation, and watch the assistant invoke real, read-only MCP documentation tools over Streamable HTTP — with **$0 server-side LLM inference cost and zero API keys stored on the backend**.

> **Live Demo:** [documate-two-ashen.vercel.app](https://documate-two-ashen.vercel.app/)
>
> **Repository:** [github.com/ranjan-vaidya/Documate](https://github.com/ranjan-vaidya/Documate)

---

## Why This Project

Built for the **TensorPass Solutions Engineer** application to demonstrate real-world integration of:

- **`@tensorpass/aiconnect`** & **`@tensorpass/aiconnect-react`** (`v0.1.26`) — `AiConnect`, `AiConnectProvider`, `useAiConnect`, `ConnectButton`, `useAiChat`, `<AnswerText>` (`@tensorpass/aiconnect-react/parts`), `McpToolSource`, and `finishSignIn` (`/callback`).
- **Real MCP Streamable HTTP server** (`/api/mcp`) built with `@modelcontextprotocol/sdk` (`WebStandardStreamableHTTPServerTransport`) in stateless mode for Vercel serverless deployment.
- **No fake responses or fake states** — every connection pill, refusal code, streaming answer, and tool invocation reflects the real SDK state.

---

## Features

- **Bring Your Own AI (TensorPass AI Connect)**
  - Works with the **AI Wallet** browser extension/app (ChatGPT, Claude, Gemini, and other supported providers).
  - Includes OAuth PKCE web sign-in fallback on `/callback` (`OpenRouter`, and **TensorPass Plan + free daily answers** when `NEXT_PUBLIC_TENSORPASS_SITE_KEY` is configured).
  - Displays real SDK connection states (`checking`, `noWallet`, `disconnected`, `connecting`, `signingIn`, `connected`, `error`, and `wallet_locked` handling) with **Disconnect** / **Sign out**.
- **Streaming Chat Experience**
  - Powered by `useAiChat` with live streaming, **Stop**, **Reset**, `dropFailedTurn()` recovery, structured refusal/error display, and guard `blocked` notices.
  - Formatted Markdown answers powered by TensorPass's own **`<AnswerText>`** (`@tensorpass/aiconnect-react/parts`) — headings, lists, tables, language-labeled code blocks with built-in **Copy code** buttons, guard-filtered links via `chat.linkAllowed`, plus a **Copy** button under each reply.
  - Expandable inline **MCP tool-activity chips** showing the exact JSON arguments and tool outputs for every call.
- **Real MCP Server (`/api/mcp`)**
  - Stateless Streamable HTTP endpoint exposing 3 read-only, Zod-validated documentation tools with `readOnlyHint: true`.
  - Same-origin `Origin` header validation (rejects cross-origin browser requests with `403`).
- **Documentation Knowledge Base & In-App Browser**
  - 5 categories and 10 realistic developer guides for the sample **PulseCloud API**.
  - Slide-over **Docs Drawer** with instant weighted keyword search, full guide reader, and one-click **"Ask DocuMate about this guide"**.
- **Responsive Linear/Vercel-Style UI**
  - Clean **Light / Dark theme toggle** (persisted in `localStorage` with a zero-flash bootstrap script) synced with TensorPass's `data-aic-theme` so the built-in **Connect AI** button and modal match the active theme, plus softened typography overrides.
  - Pinned sidebar, top header, and composer with independent message/history scrolling, persistent `localStorage` conversation history, suggested starter prompts, mobile slide-over sidebar, and keyboard accessibility (`Enter` to send, `Shift+Enter` newline, `Escape` to close drawers, `focus-visible` rings).

---

## Architecture

```mermaid
flowchart LR
    U["Visitor Browser"] --> UI["DocuMate UI (Next.js App Router, Client Entry)"]
    UI --> PROV["AiConnectProvider + useAiConnect / useAiChat"]
    PROV -->|"window.aiwallet or PKCE fallback"| WALLET["Visitor AI Account (ChatGPT / Claude / Gemini / OpenRouter / TensorPass)"]
    UI -->|"PKCE Redirect"| CB["/callback (finishSignIn)"]
    PROV -->|"McpToolSource (Streamable HTTP)"| MCP["/api/mcp Route Handler (Stateless MCP Server)"]
    MCP --> DOCS["PulseCloud Docs Corpus (src/lib/docs/*)"]
    UI --> HIST["localStorage (Saved Transcripts)"]
```

### Exposed MCP Tools

All tools are read-only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`) and validated with **Zod**:

| Tool | Parameters | Purpose |
| :--- | :--- | :--- |
| `search_docs` | `{ query: string, category?: string, limit?: number }` | Ranked keyword search returning matching slugs, headings, categories, and snippets. |
| `get_document` | `{ slug: string }` | Retrieves the full markdown content of a guide using an allow-listed slug lookup (no filesystem access). |
| `list_categories` | `{}` | Lists all documentation categories with guide counts, titles, and slugs. |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript 5.9
- **Styling:** Tailwind CSS v4 + `@tensorpass/aiconnect-react/styles.css`
- **AI Integration:** `@tensorpass/aiconnect`, `@tensorpass/aiconnect-react` (`v0.1.26`)
- **MCP:** `@modelcontextprotocol/sdk` (`WebStandardStreamableHTTPServerTransport`), `zod`
- **Icons:** `lucide-react`
- **Deployment:** Vercel (stateless Node.js route handler for `/api/mcp`)

---

## Local Setup

### Prerequisites

- **Node.js 20+** (tested on Node.js v26.15.1)
- Either the **TensorPass AI Wallet** Chrome extension, an **OpenRouter** account, or a free **TensorPass site key** (`tpk_...`)

### Installation

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
```

### Optional Environment Variable

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

```env
# Optional: Public TensorPass AI Connect site key (starts with tpk_).
# Safe to expose in frontend code. Enables free daily AI answers for visitors
# without the AI Wallet extension, "Sign in with TensorPass", and MCP connectors.
NEXT_PUBLIC_TENSORPASS_SITE_KEY=
```

Create a free site key at [plan.tensorpass.app/sites](https://plan.tensorpass.app/sites) or via:

```bash
npx @tensorpass/aiconnect site-key <your-domain>
```

Without a `siteKey`, the app still works fully via the **AI Wallet extension** and **OpenRouter PKCE** fallback.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

*(On Windows PowerShell with default script policy, use `npm.cmd run dev`.)*

### Verification Commands

```bash
npm run typecheck
npm run build
```

---

## Project Structure

```text
src/
├── app/
│   ├── layout.tsx              # Root layout + @tensorpass/aiconnect-react/styles.css
│   ├── globals.css             # Tailwind v4 + system font stack + dark scrollbars
│   ├── page.tsx                # Renders ClientEntry (SSR-safe wrapper)
│   ├── callback/
│   │   └── page.tsx            # Client-only PKCE return page calling finishSignIn()
│   └── api/
│       └── mcp/
│           └── route.ts        # Stateless MCP Streamable HTTP endpoint (Origin check)
├── components/
│   ├── client-entry.tsx        # next/dynamic(..., { ssr: false }) boundary for AI Connect
│   ├── providers.tsx           # AiConnectProvider wrapping browser-only AiConnect client
│   ├── documate-app.tsx        # App orchestrator wiring useAiChat + McpToolSource + history
│   ├── sidebar.tsx             # Navigation, history, docs trigger, live connection card
│   ├── connection-status.tsx   # ConnectionPill + ConnectionSidebarCard + ConnectButton
│   ├── chat-workspace.tsx      # Messages, tool-activity chips, banners, composer
│   ├── docs-drawer.tsx         # Live searchable docs browser + Markdown guide reader
│   ├── empty-state.tsx         # Welcome screen + suggested documentation prompts
│   └── theme-toggle.tsx        # Light/Dark toggle synced with data-aic-theme
├── lib/
│   ├── aiconnect-client.ts     # Singleton AiConnect({ siteKey?, signInCallback: '/callback' })
│   ├── mcp-client.ts           # Singleton McpToolSource('/api/mcp', 'documate')
│   ├── mcp-server.ts           # Registers search_docs, get_document, list_categories
│   ├── prompts.ts              # Grounded system prompt instructing MCP tool usage
│   ├── history.ts              # SSR-safe localStorage conversation persistence
│   ├── ui-constants.ts         # Suggested starter prompts
│   └── docs/
│       ├── data.ts             # PulseCloud API sample docs corpus (5 categories, 10 guides)
│       └── search.ts           # Weighted keyword search, snippets, and slug lookup
└── types/
    └── chat.ts                 # App-level saved thread & tool summary types
```

---

## Key Technical Decisions & Honest Limitations

### Engineering Decisions
1. **Custom chat UI (`useAiChat`) over drop-in `<AiChatPage />`:** Using `AiConnectProvider`, `ConnectButton`, `useAiConnect`, and `useAiChat` directly enabled a SaaS layout with sidebar history, a docs reader drawer, real-time refusal/error badges, and expandable MCP tool-call inspection chips.
2. **Stateless Streamable HTTP MCP (`sessionIdGenerator: undefined`, `enableJsonResponse: true`):** Designed specifically for Vercel serverless compatibility — no in-memory session maps that break across cold starts or horizontal instances.
3. **Client-only dynamic mount (`ssr: false`):** Prevents `AiConnect` browser APIs from executing during Next.js SSR prerendering while keeping `/`, `/callback`, and `/_not-found` statically prerendered.
4. **Zero network font dependency at build time:** Uses a clean system sans/mono stack in `globals.css` so builds succeed reliably even in offline/sandboxed CI environments.
5. **Security hardening on `/api/mcp`:** Enforces same-origin `Origin` checks for browser requests (`403` on mismatch), validates every tool input with Zod, restricts `get_document` to an in-memory allow-list (no filesystem traversal), and marks every tool `readOnlyHint: true`.

### Known Limitations
- **Saved past threads are read-only transcripts:** `useAiChat` keeps its internal message `transcript` ref private and does not expose a public `setTranscript` API. Rather than faking multi-turn memory when reopening an old thread from `localStorage`, DocuMate clearly labels saved transcripts as read-only and offers a **New chat** action.
- **Keyword search (not vector RAG):** The sample docs corpus uses deterministic weighted token matching. Replacing `src/lib/docs/search.ts` with hybrid/vector search is a straightforward drop-in behind the same `search_docs` MCP contract.
- **Visitor AI prerequisite:** Without `NEXT_PUBLIC_TENSORPASS_SITE_KEY`, visitors must install the AI Wallet extension or sign in via OpenRouter. Adding a free `tpk_...` site key enables free daily answers for visitors out of the box.
- **Residual prompt-injection risk:** Even with TensorPass AI Connect's built-in guards, public LLM apps retain inherent prompt-injection risk — keeping MCP tools strictly read-only and schema-validated bounds the blast radius.

---

## Verification

- `npm run typecheck` — passes cleanly.
- `npm run build` — succeeds cleanly (`/` and `/callback` static, `/api/mcp` dynamic).
- **MCP endpoint probe** (against production build via real `McpToolSource`):
  - `listTools()` returns `search_docs`, `get_document`, `list_categories` (all `readOnly: true`).
  - `list_categories` returns 5 categories / 10 documents.
  - `search_docs` returns ranked matches with snippets.
  - `get_document` returns full content for valid slugs and structured `Tool error` for invalid slugs.
  - Cross-origin `POST` (`Origin: https://evil.example`) returns `403`.
  - `GET /api/mcp` returns `405`.
- **Live end-to-end test:** Verified with the real TensorPass AI Wallet Chrome extension connected to **Gemini** (`gemini-helium-high`) on `http://localhost:3000` (streaming formatted Markdown response + live `/api/mcp` tool invocations citing `webhook-signatures` and `webhook-retries`).

---

## Deploying to Vercel

1. Push this repository to a **public GitHub repository**.
2. Import the repository in [Vercel](https://vercel.com/new) (default Next.js preset works with zero config).
3. Deploy to get your production URL (e.g. `https://<project>.vercel.app`).
4. Create a free **TensorPass site key** for that domain at [plan.tensorpass.app/sites](https://plan.tensorpass.app/sites).
5. Add `NEXT_PUBLIC_TENSORPASS_SITE_KEY=tpk_...` in **Vercel → Project Settings → Environment Variables** and trigger a **Redeploy**.
6. Update the **Live Demo** link and add screenshots/GIF in this README.

---

## License

Built as a portfolio/assignment submission demonstrating [TensorPass AI Connect](https://github.com/tensorpass/aiconnect) (Apache 2.0).
