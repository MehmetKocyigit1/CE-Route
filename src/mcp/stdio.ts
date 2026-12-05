import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { verifyAccessToken } from "@/lib/access-tokens";
import { createMcpServer } from "./server";

/**
 * Hangi hesabın verisiyle çalışılacağını bulur.
 * Karar 13: yerel sunucu hesabı e-postayla seçer (CE_ROUTE_EMAIL). Bu yalnızca kendi bilgisayarında,
 * kendi veritabanınla kullanım içindir: bilgisayara erişen biri herhangi bir hesabı seçebilir.
 * İstenirse daha güvenli yol olarak kişisel anahtar (CE_ROUTE_TOKEN) da kabul edilir.
 */
async function resolveUser(): Promise<string> {
  const token = process.env.CE_ROUTE_TOKEN;
  if (token) {
    const userId = await verifyAccessToken(token);
    if (!userId) throw new Error("CE_ROUTE_TOKEN geçersiz ya da silinmiş.");
    return userId;
  }
  const email = process.env.CE_ROUTE_EMAIL?.trim().toLowerCase();
  if (!email) {
    throw new Error("CE_ROUTE_EMAIL tanımlı değil. Claude yapılandırmasına sitedeki hesabının e-postasını yaz.");
  }
  const row = await db.query.user.findFirst({ where: eq(user.email, email), columns: { id: true } });
  if (!row) throw new Error(`'${email}' e-postasıyla kayıtlı hesap yok.`);
  return row.id;
}

export async function main() {
  let userId: string;
  try {
    userId = await resolveUser();
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
  const server = createMcpServer(userId);
  // İstemci bağlantıyı kapatınca veritabanı havuzu süreci açık tutmasın
  server.server.onclose = () => process.exit(0);
  process.stdin.on("end", () => process.exit(0));
  await server.connect(new StdioServerTransport());
  console.error("CE-Route MCP sunucusu hazır (stdio).");
}
