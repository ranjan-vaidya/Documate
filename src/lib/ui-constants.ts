export interface SuggestedPrompt {
  title: string;
  description: string;
  prompt: string;
}

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    title: "Authentication & API keys",
    description: "Learn how to authenticate requests with scoped tokens",
    prompt: "How do I authenticate requests to the PulseCloud API using API keys and OAuth tokens?",
  },
  {
    title: "Webhook verification",
    description: "Validate HMAC signatures and handle retry policies",
    prompt: "How should I verify webhook signatures and handle retries safely?",
  },
  {
    title: "Rate limits & backoff",
    description: "Understand plan quotas, headers, and retry strategies",
    prompt: "What are the PulseCloud API rate limits and how should my client handle 429 responses?",
  },
  {
    title: "Explore available docs",
    description: "List documentation categories using MCP tools",
    prompt: "What documentation categories are available right now?",
  },
];
