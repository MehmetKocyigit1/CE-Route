# CE-Route

Bilgisayar mühendisliği öğrencileri için kişisel öğrenme yol haritası ve haftalık takip platformu.
Proje planı ve kararlar: [docs/PROJE.md](docs/PROJE.md).

## Yerelde çalıştırma

Gerekenler: Node.js 22+, Docker.

```bash
npm install
cp .env.example .env          # ayarları kopyala; BETTER_AUTH_SECRET ve API_KEY_ENCRYPTION_SECRET için `openssl rand -base64 36` ile değer üret
docker compose up -d          # yerel MySQL'i başlat
npm run db:migrate            # tabloları oluştur
npm run db:seed               # alan/dal/konu içeriğini yükle
npm run dev                   # http://localhost:3000
```

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Üretim derlemesi |
| `npm run lint` / `npm run typecheck` | Kod kontrolü |
| `npm test` | Birim testleri (planlayıcı, içerik, tekrar, seri, tempo) |
| `npm run db:generate` | Şema değişince yeni migration üretir |
| `npm run db:migrate` | Migration'ları veritabanına uygular |
| `npm run db:seed` | Alan, dal ve konu içeriğini veritabanına yükler |
| `npm run mcp` | Yerel MCP sunucusu (Claude uygulaması çalıştırır, bkz. docs/MCP.md) |
| `npm run ai:smoke` | "YZ ile planı iyileştir" uçtan uca denemesi (bkz. docs/YZ-ANAHTARI.md) |
| `graphify update src` | Kod haritası (graphify, `pip install graphifyy`): `src/graphify-out/` altında grafik ve rapor üretir, repoya eklenmez |
| `npm run mcp:smoke` | MCP sunucusunu uçtan uca dener |
| `npm run db:studio` | Veritabanını tarayıcıda gösterir |

## Klasörler

- `src/app` — sayfalar ve API uçları (Next.js App Router)
- `src/db` — veritabanı bağlantısı ve şema
- `src/lib/auth.ts` — hesap sistemi (Better Auth); `getSession()` / `requireUser()`
- `src/components` — arayüz bileşenleri
- `src/mcp` — MCP sunucusu ve araçları
- `src/content` — alanlar, dallar ve konu listeleri (içerik burada yazılır)
- `scripts/` — seed gibi yardımcı komutlar
- `drizzle/` — migration dosyaları
- `design-system/` — renk, yazı tipi ve arayüz kuralları
- `docs/` — proje planı ve veri modeli
