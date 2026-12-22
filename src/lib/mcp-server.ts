import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getDocBySlug, listDocCategories, searchDocs } from "./docs/search";
import { DOC_CATEGORIES, DOC_PAGES } from "./docs/data";

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

const validCategoryIds = DOC_CATEGORIES.map((c) => c.id);
const validSlugs = DOC_PAGES.map((p) => p.slug);

/**
 * Creates a fresh stateless MCP server exposing read-only PulseCloud
 * documentation tools. Called per request on /api/mcp for Vercel serverless
 * compatibility.
 */
export function createDocsMcpServer(): McpServer {
  const server = new McpServer({
    name: "documate-pulsecloud-docs",
    version: "1.0.0",
  });

  server.registerTool(
    "search_docs",
    {
      title: "Search PulseCloud Documentation",
      description:
        "Search the PulseCloud API documentation knowledge base by keyword or question. Returns ranked matching documents with slugs, categories, headings, and short snippets.",
      inputSchema: {
        query: z
          .string()
          .trim()
          .min(1, "Search query cannot be empty")
          .max(200, "Search query is too long")
          .describe("Keywords or question to search for in the docs"),
        category: z
          .string()
          .trim()
          .optional()
          .describe(
            `Optional category id filter. Valid values: ${validCategoryIds.join(", ")}`
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(10)
          .optional()
          .describe("Maximum number of results to return (default 5, max 10)"),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ query, category, limit }) => {
      if (category && !validCategoryIds.includes(category.toLowerCase())) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unknown category "${category}". Valid categories: ${validCategoryIds.join(", ")}.`,
            },
          ],
        };
      }

      const results = searchDocs({ query, category, limit });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                query,
                totalMatches: results.length,
                results,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.registerTool(
    "get_document",
    {
      title: "Get Documentation Page",
      description:
        "Retrieve the full markdown content of a specific PulseCloud documentation page by its slug.",
      inputSchema: {
        slug: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .describe(`Document slug. Valid slugs: ${validSlugs.join(", ")}`),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ slug }) => {
      const doc = getDocBySlug(slug);
      if (!doc) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Document "${slug}" not found. Valid slugs: ${validSlugs.join(", ")}.`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                slug: doc.slug,
                title: doc.title,
                category: doc.category,
                categoryName: doc.categoryName,
                summary: doc.summary,
                updatedAt: doc.updatedAt,
                headings: doc.headings,
                content: doc.content,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.registerTool(
    "list_categories",
    {
      title: "List Documentation Categories",
      description:
        "List all available PulseCloud documentation categories along with document counts, titles, and slugs.",
      inputSchema: {},
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async () => {
      const categories = listDocCategories();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                totalCategories: categories.length,
                totalDocuments: DOC_PAGES.length,
                categories,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  return server;
}
