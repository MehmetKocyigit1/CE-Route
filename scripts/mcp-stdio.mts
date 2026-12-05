/**
 * Yerel MCP sunucusu (stdio). Claude masaüstü uygulaması bu komutu çalıştırır.
 * Çalıştırma: npm run mcp  (CE_ROUTE_EMAIL ya da CE_ROUTE_TOKEN ortam değişkeni gerekli)
 * Not: stdout MCP mesajlarına ayrılmıştır; loglar stderr'e yazılır.
 */
import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Claude uygulaması komutu başka bir klasörden çalıştırabilir; .env dosyasını proje kökünden oku
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(root, ".env"), quiet: true });

const { main } = await import("../src/mcp/stdio");
await main();
