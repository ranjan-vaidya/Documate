import { McpToolSource } from "@tensorpass/aiconnect/mcp";

let mcpSourceInstance: McpToolSource | null = null;

/**
 * Returns a browser-side MCP client talking to our same-origin Streamable HTTP
 * endpoint at /api/mcp.
 */
export function getDocsMcpSource(): McpToolSource {
  if (!mcpSourceInstance) {
    mcpSourceInstance = new McpToolSource("/api/mcp", "documate");
  }

  return mcpSourceInstance;
}
