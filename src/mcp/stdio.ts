import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { verifyAccessToken } from "@/lib/access-tokens";
import { createMcpServer } from "./server";

export async function main() {
  const token = process.env.CE_ROUTE_TOKEN;
  if (!token) {
    console.error("CE_ROUTE_TOKEN tanımlı değil. Sitede Ayarlar > Yapay zekâ bağlantısı bölümünden bir anahtar oluştur.");
    process.exit(1);
  }
  const userId = await verifyAccessToken(token);
  if (!userId) {
    console.error("CE_ROUTE_TOKEN geçersiz ya da silinmiş.");
    process.exit(1);
  }
  const server = createMcpServer(userId);
  // İstemci bağlantıyı kapatınca veritabanı havuzu süreci açık tutmasın
  server.server.onclose = () => process.exit(0);
  process.stdin.on("end", () => process.exit(0));
  await server.connect(new StdioServerTransport());
  console.error("CE-Route MCP sunucusu hazır (stdio).");
}
