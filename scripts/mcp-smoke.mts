/**
 * Yerel MCP sunucusunu uçtan uca dener: sunucuyu başlatır, araçları listeler, birkaç aracı çağırır.
 * Çalıştırma: CE_ROUTE_EMAIL=sen@ornek.com npm run mcp:smoke (ya da CE_ROUTE_TOKEN=cer_...)
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({ name: "ce-route-smoke", version: "1.0.0" });
await client.connect(
  new StdioClientTransport({
    command: "npm",
    args: ["run", "--silent", "mcp"],
    env: { ...(process.env as Record<string, string>) },
    stderr: "inherit",
  }),
);
const { tools } = await client.listTools();
console.log("Araçlar:", tools.map((t) => t.name).join(", "));
const text = (r: Awaited<ReturnType<typeof client.callTool>>) =>
  (r.content as { type: string; text: string }[]).map((c) => c.text).join("\n");

const plans = JSON.parse(text(await client.callTool({ name: "plan_getir", arguments: {} })));
console.log("Planlar:", plans.map((p: { dal: string }) => p.dal).join(", "));
const planId = plans[0].plan_id;
const week = JSON.parse(text(await client.callTool({ name: "haftalik_gorevler", arguments: { plan_id: planId } })));
console.log("Bu hafta görev:", week.gorevler.length);
const added = JSON.parse(text(await client.callTool({ name: "gorev_ekle", arguments: { plan_id: planId, baslik: "MCP'den eklenen görev", dakika: 20 } })));
console.log("Eklendi:", added.title, added.dueDate);
const done = JSON.parse(text(await client.callTool({ name: "gorevi_tamamla", arguments: { gorev_id: added.id } })));
console.log("Tamamlandı:", done.durum);
const bad = await client.callTool({ name: "gorevi_tamamla", arguments: { gorev_id: "00000000-0000-4000-8000-000000000000" } });
console.log("Başkasının/olmayan görev:", bad.isError ? text(bad) : "HATA: erişildi!");
const reorder = await client.callTool({ name: "plani_duzenle", arguments: { plan_id: planId, sira: ["olmayan.konu"] } });
console.log("Liste dışı konu:", reorder.isError ? text(reorder) : "HATA: kabul edildi!");
const ozet = JSON.parse(text(await client.callTool({ name: "haftalik_ozet", arguments: { plan_id: planId } })));
console.log("Özet:", ozet.done, "/", ozet.total, "· seri:", ozet.seri?.gun, "gün · tempo:", ozet.tempo?.carpan);
const tekrar = JSON.parse(text(await client.callTool({ name: "tekrarlar", arguments: {} })));
console.log("Bugünün tekrarları:", tekrar.length);
const badReview = await client.callTool({ name: "tekrarlar", arguments: { tekrar_id: "00000000-0000-4000-8000-000000000000", cevaplar: [0] } });
console.log("Olmayan tekrar:", badReview.isError ? text(badReview) : "HATA: kabul edildi!");
await client.close();
process.exit(0);
