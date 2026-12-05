import { requireMcpAuth } from "@better-auth/mcp";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { auth, MCP_RESOURCE } from "@/lib/auth";
import { createMcpServer } from "@/mcp/server";

/**
 * Uzak MCP sunucusu (Streamable HTTP). İstemci OAuth ile aldığı erişim anahtarını gönderir;
 * anahtar doğrulanır ve araçlar yalnızca o kullanıcının (`sub`) verisiyle çalışır.
 * Durumsuz: her istek için yeni sunucu ve taşıma oluşturulur (Vercel'e uygun).
 */
async function handle(request: Request, userId: string) {
  const server = createMcpServer(userId);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    // Yanıt üretildikten sonra kaynakları bırak
    void server.close();
  }
}

export const POST = requireMcpAuth(
  auth,
  async (request, claims) => {
    if (!claims.sub) return new Response("Kullanıcı bulunamadı", { status: 401 });
    return handle(request, claims.sub);
  },
  { resource: MCP_RESOURCE },
);

// Durumsuz sunucuda GET (SSE akışı) ve DELETE (oturum kapatma) desteklenmiyor
export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
export const DELETE = GET;
