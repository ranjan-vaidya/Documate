export interface DocCategory {
  id: string;
  name: string;
  description: string;
}

export interface DocPage {
  slug: string;
  category: string;
  title: string;
  summary: string;
  tags: string[];
  headings: string[];
  updatedAt: string;
  content: string;
}

export const DOC_CATEGORIES: DocCategory[] = [
  {
    id: "getting-started",
    name: "Getting Started",
    description: "Core concepts, environments, and first request walkthrough.",
  },
  {
    id: "authentication",
    name: "Authentication",
    description: "Scoped API keys, OAuth 2.0 tokens, and key rotation.",
  },
  {
    id: "webhooks",
    name: "Webhooks",
    description: "Event payloads, HMAC signature verification, and retries.",
  },
  {
    id: "billing",
    name: "Billing & Usage",
    description: "Metered usage endpoints, quotas, and rate limits.",
  },
  {
    id: "sdks",
    name: "SDKs & Errors",
    description: "TypeScript SDK usage, error codes, and cursor pagination.",
  },
];

export const DOC_PAGES: DocPage[] = [
  {
    slug: "quickstart",
    category: "getting-started",
    title: "Quickstart Guide",
    summary: "Send your first authenticated PulseCloud API request in under 5 minutes.",
    tags: ["quickstart", "install", "first request", "curl", "node"],
    headings: ["Prerequisites", "Create a sandbox API key", "Make your first request", "Next steps"],
    updatedAt: "2026-11-15",
    content: `# Quickstart Guide

PulseCloud provides a RESTful JSON API for event ingestion, usage metering, and real-time webhook notifications.

## Prerequisites
- A PulseCloud workspace (free Sandbox included).
- Node.js 20+ or any HTTP client such as \`curl\`.

## Create a sandbox API key
1. Open **Settings → API Keys** in the PulseCloud dashboard.
2. Click **Create key**, select the **Sandbox** environment, and grant the \`events:write\` and \`projects:read\` scopes.
3. Store the key in your environment as \`PULSECLOUD_API_KEY\`. Secret keys are shown only once.

## Make your first request
\`\`\`bash
curl https://sandbox.api.pulsecloud.dev/v1/projects \\
  -H "Authorization: Bearer $PULSECLOUD_API_KEY"
\`\`\`

A successful request returns HTTP \`200 OK\` with a paginated list of projects:
\`\`\`json
{
  "data": [{ "id": "proj_01J9XK", "name": "demo-app", "region": "us-east" }],
  "next_cursor": null
}
\`\`\`

## Next steps
- Read **API Environments & Base URLs** before deploying to production.
- Review **API Keys & Scopes** to enforce least-privilege access.
- Install **@pulsecloud/sdk** for built-in retries and TypeScript types.`,
  },
  {
    slug: "environments",
    category: "getting-started",
    title: "API Environments & Base URLs",
    summary: "Separate sandbox and production traffic, regional endpoints, and TLS requirements.",
    tags: ["base url", "sandbox", "production", "regions", "tls"],
    headings: ["Base URLs", "Data residency regions", "TLS & headers"],
    updatedAt: "2026-10-28",
    content: `# API Environments & Base URLs

PulseCloud isolates Sandbox and Production resources completely. API keys from one environment are rejected by the other with HTTP \`401\`.

## Base URLs
- **Sandbox:** \`https://sandbox.api.pulsecloud.dev/v1\`
- **Production (Global / US):** \`https://api.pulsecloud.dev/v1\`
- **Production (EU):** \`https://eu.api.pulsecloud.dev/v1\`

## Data residency regions
EU workspaces must send requests to \`eu.api.pulsecloud.dev\`. Requests using an EU key against the global endpoint fail with \`403 region_mismatch\`.

## TLS & headers
- TLS 1.2+ is mandatory (HTTP is redirected/rejected).
- Send \`Content-Type: application/json\` on all \`POST\`, \`PUT\`, and \`PATCH\` requests.
- Pass an optional \`X-Request-Id\` header to correlate client logs with PulseCloud support traces. All responses echo \`X-Request-Id\`.`,
  },
  {
    slug: "api-keys",
    category: "authentication",
    title: "API Keys & Scopes",
    summary: "Authenticate with bearer API keys, apply least-privilege scopes, and rotate keys safely.",
    tags: ["auth", "api key", "bearer", "scopes", "rotation", "security"],
    headings: ["Key prefixes", "Authentication header", "Available scopes", "Zero-downtime rotation"],
    updatedAt: "2026-12-01",
    content: `# API Keys & Scopes

API keys are the recommended way to authenticate server-to-server requests.

## Key prefixes
- \`pc_test_...\`: Sandbox secret key (never hits production billing).
- \`pc_live_...\`: Production secret key (keep strictly on the server; never expose in browser bundles).
- \`pc_pub_...\`: Restricted publishable key allowed only for client-side \`events:ingest\`.

## Authentication header
Pass your key as a Bearer token:
\`\`\`http
Authorization: Bearer pc_live_your_secret_key
\`\`\`

Missing or malformed headers return \`401 unauthorized\`.

## Available scopes
- \`projects:read\` / \`projects:write\`
- \`events:write\` / \`events:read\`
- \`usage:write\` / \`usage:read\`
- \`webhooks:manage\`
- \`billing:read\`

## Zero-downtime rotation
1. Create a new key with identical scopes.
2. Deploy the new key to your servers.
3. Monitor **Last Used** in the dashboard until the old key shows zero traffic for 24 hours.
4. Revoke the old key. Revocation takes effect globally within 30 seconds.`,
  },
  {
    slug: "oauth-client-credentials",
    category: "authentication",
    title: "OAuth 2.0 Client Credentials",
    summary: "Exchange short-lived OAuth 2.0 access tokens for high-security machine-to-machine integrations.",
    tags: ["oauth", "oauth2", "token", "client credentials", "jwt", "ttl"],
    headings: ["Token endpoint", "Requesting a token", "Token lifetime & caching"],
    updatedAt: "2026-11-22",
    content: `# OAuth 2.0 Client Credentials

For environments that require short-lived credentials instead of static API keys, PulseCloud supports the OAuth 2.0 Client Credentials grant (RFC 6749).

## Token endpoint
\`POST https://auth.pulsecloud.dev/oauth/token\`

## Requesting a token
\`\`\`bash
curl -X POST https://auth.pulsecloud.dev/oauth/token \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=client_credentials" \\
  -d "client_id=$PULSECLOUD_CLIENT_ID" \\
  -d "client_secret=$PULSECLOUD_CLIENT_SECRET" \\
  -d "scope=usage:write events:read"
\`\`\`

Response:
\`\`\`json
{
  "access_token": "eyJhbGciOi...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "usage:write events:read"
}
\`\`\`

## Token lifetime & caching
- Access tokens expire after **3600 seconds (1 hour)**.
- Refresh tokens are not issued for the client credentials flow; simply request a new token 60–120 seconds before expiry.
- Do not request a new token per API call — the token endpoint is limited to **30 requests/minute** per client ID.`,
  },
  {
    slug: "webhook-signatures",
    category: "webhooks",
    title: "Verifying Webhook Signatures",
    summary: "Validate HMAC-SHA256 webhook signatures and protect against replay attacks.",
    tags: ["webhooks", "hmac", "sha256", "signature", "security", "replay"],
    headings: ["Signature header format", "Verification steps", "Node.js example", "Replay protection"],
    updatedAt: "2026-12-03",
    content: `# Verifying Webhook Signatures

Every webhook POST from PulseCloud includes an \`X-Pulse-Signature\` header signed with your endpoint's webhook secret (\`whsec_...\`).

## Signature header format
\`\`\`http
X-Pulse-Signature: t=1766000000,v1=6a9f0c...hex_digest...
\`\`\`
- \`t\`: Unix timestamp (seconds) when the webhook was signed.
- \`v1\`: Hex-encoded HMAC-SHA256 digest of \`{timestamp}.{raw_request_body}\`.

## Verification steps
1. Read the **raw request body bytes/string** before any JSON parsing middleware runs.
2. Parse \`t\` and \`v1\` from \`X-Pulse-Signature\`.
3. Compute \`HMAC-SHA256(secret, \`\${t}.\${rawBody}\`)\` in hex.
4. Compare digests using a **constant-time comparison** (\`crypto.timingSafeEqual\`).
5. Reject events whose timestamp \`t\` differs from server time by more than **300 seconds (5 minutes)**.

## Node.js example
\`\`\`ts
import crypto from "node:crypto";

export function verifyPulseWebhook(rawBody: string, header: string, secret: string): boolean {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const timestamp = Number(parts.t);
  const signature = parts.v1;
  if (!Number.isFinite(timestamp) || !signature) return false;
  if (Math.abs(Date.now() / 1000 - timestamp) > 300) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(\`\${timestamp}.\${rawBody}\`)
    .digest("hex");

  const a = Buffer.from(signature, "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
\`\`\`

## Replay protection
Store processed event \`id\` values (for at least 24 hours) so retried deliveries never execute side effects twice.`,
  },
  {
    slug: "webhook-retries",
    category: "webhooks",
    title: "Delivery Guarantees & Retries",
    summary: "Understand at-least-once delivery, exponential backoff schedule, and dead-letter queues.",
    tags: ["webhooks", "retries", "backoff", "timeout", "idempotency", "dlq"],
    headings: ["Response expectations", "Retry schedule", "Idempotency", "Dead-letter queue"],
    updatedAt: "2026-11-10",
    content: `# Delivery Guarantees & Retries

PulseCloud delivers webhook events with **at-least-once** semantics.

## Response expectations
- Return any \`2xx\` status code within **10 seconds** to acknowledge receipt.
- Enqueue heavy work asynchronously and acknowledge immediately.
- Timeouts, network errors, and \`408\`, \`429\`, or \`5xx\` responses trigger automatic retries.
- Non-retryable \`4xx\` errors (such as \`400\` or \`404\`) pause after 3 attempts and notify workspace admins.

## Retry schedule
Failed deliveries are retried up to **8 times** over ~24 hours using exponential backoff with jitter:
1. 1 minute
2. 5 minutes
3. 15 minutes
4. 1 hour
5. 3 hours
6. 6 hours
7. 12 hours
8. 24 hours

## Idempotency
Every event contains a stable \`id\` (e.g., \`evt_01J9Z4\`). Deduplicate on \`event.id\` on your side.

## Dead-letter queue
After the final retry fails, the event is placed in your endpoint's **Dead-Letter Queue (DLQ)** for 14 days. You can inspect payloads and replay events from the dashboard or via \`POST /v1/webhooks/deliveries/{id}/replay\`.`,
  },
  {
    slug: "usage-metering",
    category: "billing",
    title: "Usage Metering API",
    summary: "Report metered usage events in batches with idempotency keys and UTC aggregation.",
    tags: ["billing", "usage", "metering", "batch", "idempotency"],
    headings: ["Endpoint", "Batch payload", "Idempotency rules", "Aggregation window"],
    updatedAt: "2026-11-30",
    content: `# Usage Metering API

Record billable events (API calls, compute seconds, storage GB-hours) for usage-based billing.

## Endpoint
\`POST /v1/usage/events\` (requires scope \`usage:write\`).

## Batch payload
Send up to **500 events per request** (maximum payload size: 2 MB):
\`\`\`json
{
  "events": [
    {
      "idempotency_key": "req_8f12ab99",
      "customer_id": "cust_42",
      "metric": "api_requests",
      "quantity": 1,
      "timestamp": "2026-12-20T12:00:00Z"
    }
  ]
}
\`\`\`

## Idempotency rules
- \`idempotency_key\` is required on every event and deduplicated for **45 days**.
- Re-sending an already accepted key safely returns \`accepted: 0, duplicates: 1\` instead of double-billing.

## Aggregation window
Usage is aggregated hourly in UTC. Events may be backdated up to **24 hours**; older timestamps are rejected with \`422 event_too_old\`.`,
  },
  {
    slug: "rate-limits",
    category: "billing",
    title: "Plans, Quotas & Rate Limits",
    summary: "Plan RPM limits, burst allowances, response headers, and recommended 429 retry logic.",
    tags: ["rate limit", "429", "quota", "plans", "retry-after", "headers", "backoff"],
    headings: ["Plan limits", "Response headers", "Handling 429 responses"],
    updatedAt: "2026-12-05",
    content: `# Plans, Quotas & Rate Limits

PulseCloud enforces token-bucket rate limits per workspace and environment.

## Plan limits
| Plan | Requests / min (RPM) | Burst allowance | Monthly events |
| :--- | :--- | :--- | :--- |
| **Starter** | 60 RPM | 15 req/s | 100,000 |
| **Pro** | 600 RPM | 50 req/s | 5,000,000 |
| **Enterprise** | 6,000+ RPM (custom) | Custom | Custom |

*Note: Sandbox workspaces are capped at 60 RPM regardless of plan.*

## Response headers
Every authenticated API response includes:
- \`X-RateLimit-Limit\`: Maximum requests allowed in the current window.
- \`X-RateLimit-Remaining\`: Remaining requests before throttling.
- \`X-RateLimit-Reset\`: Unix epoch timestamp (seconds) when the window resets.

When throttled, PulseCloud returns HTTP \`429 Too Many Requests\` with:
- \`Retry-After\`: Seconds to wait before retrying.

## Handling 429 responses
1. Always honor \`Retry-After\` when present.
2. Otherwise use **exponential backoff with full jitter** (e.g. 500 ms → 1 s → 2 s → 4 s, capped at 30 s, max 5 attempts).
3. Batch usage ingestion (\`POST /v1/usage/events\`) up to 500 events/request to cut RPM overhead.
4. For sustained high throughput, upgrade your plan or request a custom Enterprise quota.`,
  },
  {
    slug: "typescript-sdk",
    category: "sdks",
    title: "TypeScript SDK Reference",
    summary: "Configure @pulsecloud/sdk with timeouts, automatic retries, and typed errors.",
    tags: ["sdk", "typescript", "node", "retries", "timeout"],
    headings: ["Installation", "Initialization", "Built-in retries", "Error handling"],
    updatedAt: "2026-12-08",
    content: `# TypeScript SDK Reference

The official \`@pulsecloud/sdk\` package supports Node.js 20+, Edge runtimes, and strict TypeScript.

## Installation
\`\`\`bash
npm install @pulsecloud/sdk
\`\`\`

## Initialization
\`\`\`ts
import { PulseCloud } from "@pulsecloud/sdk";

export const pulse = new PulseCloud({
  apiKey: process.env.PULSECLOUD_API_KEY!,
  environment: "production", // or "sandbox"
  region: "us",              // or "eu"
  timeoutMs: 10_000,
  maxRetries: 3,
});
\`\`\`

## Built-in retries
The SDK automatically retries idempotent requests on network errors, \`429\`, and \`5xx\` responses using \`Retry-After\` or jittered exponential backoff. \`POST\` requests are retried only when an \`idempotencyKey\` is supplied.

## Error handling
Catch \`PulseCloudError\` to inspect \`status\`, \`code\`, \`requestId\`, and \`details\`:
\`\`\`ts
import { PulseCloudError } from "@pulsecloud/sdk";

try {
  await pulse.usage.record({ /* ... */ });
} catch (err) {
  if (err instanceof PulseCloudError) {
    console.error(err.status, err.code, err.requestId);
  }
}
\`\`\``,
  },
  {
    slug: "errors-and-pagination",
    category: "sdks",
    title: "Error Codes & Pagination",
    summary: "Standard error response format, common HTTP codes, and cursor-based pagination.",
    tags: ["errors", "status codes", "rfc7807", "pagination", "cursor"],
    headings: ["Error response format", "Common error codes", "Cursor pagination"],
    updatedAt: "2026-11-18",
    content: `# Error Codes & Pagination

PulseCloud returns consistent JSON error objects modeled after RFC 7807.

## Error response format
\`\`\`json
{
  "error": {
    "code": "invalid_scope",
    "message": "This API key does not have the billing:read scope.",
    "status": 403,
    "request_id": "req_01JA4M",
    "doc_url": "https://docs.pulsecloud.dev/errors/invalid_scope"
  }
}
\`\`\`

## Common error codes
- \`400 invalid_request\`: Malformed JSON or failed schema validation.
- \`401 unauthorized\`: Missing, invalid, or revoked API key/token.
- \`403 invalid_scope\` / \`region_mismatch\`: Key lacks required scope or targets wrong region.
- \`404 not_found\`: Resource does not exist in this workspace/environment.
- \`422 event_too_old\`: Backdated usage event exceeded the 24-hour window.
- \`429 rate_limited\`: Quota exceeded — inspect \`Retry-After\`.
- \`500 internal_error\`: Transient server issue; safe to retry with backoff.

## Cursor pagination
List endpoints accept \`limit\` (default \`25\`, max \`100\`) and \`cursor\`. Continue fetching while \`next_cursor\` is non-null:
\`\`\`bash
GET /v1/projects?limit=50&cursor=cur_01J9XK...
\`\`\``,
  },
];
