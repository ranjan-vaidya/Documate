import { NextRequest } from "next/server";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createDocsMcpServer } from "@/lib/mcp-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  // Non-browser MCP clients (curl, desktop hosts, inspectors) omit Origin.
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host;
    const hostHeader =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    if (!hostHeader) return false;
    return originHost === hostHeader;
  } catch {
    return false;
  }
}

function forbiddenResponse(): Response {
  return Response.json(
    {
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message: "Forbidden: cross-origin MCP request rejected.",
      },
      id: null,
    },
    { status: 403 }
  );
}

export async function POST(request: NextRequest): Promise<Response> {
  if (!isAllowedOrigin(request)) {
    return forbiddenResponse();
  }

  const server = createDocsMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  try {
    await server.connect(transport);
    return await transport.handleRequest(request);
  } catch (error) {
    console.error("[/api/mcp] Request handling error:", error);
    return Response.json(
      {
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal MCP server error",
        },
        id: null,
      },
      { status: 500 }
    );
  } finally {
    await transport.close().catch(() => {});
    await server.close().catch(() => {});
  }
}

export async function GET(request: NextRequest): Promise<Response> {
  if (!isAllowedOrigin(request)) {
    return forbiddenResponse();
  }

  return Response.json(
    {
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message: "Method not allowed. Use POST for stateless MCP Streamable HTTP.",
      },
      id: null,
    },
    {
      status: 405,
      headers: { Allow: "POST" },
    }
  );
}

export async function DELETE(request: NextRequest): Promise<Response> {
  if (!isAllowedOrigin(request)) {
    return forbiddenResponse();
  }

  return Response.json(
    {
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message: "Method not allowed. This MCP server is stateless.",
      },
      id: null,
    },
    {
      status: 405,
      headers: { Allow: "POST" },
    }
  );
}
