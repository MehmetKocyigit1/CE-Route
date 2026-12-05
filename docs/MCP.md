# CE-Route MCP sunucusu

Kendi yapay zekânı (Claude vb.) planına bağlayıp sohbetten yönetmeni sağlar. Araçlar `src/mcp/server.ts`
içinde; her araç yalnızca anahtarın sahibi olan kullanıcının verisine erişir.

## Araçlar

| Araç | Ne yapar | Değiştirir mi |
|---|---|---|
| `plan_getir` | Aktif planlar; `plan_id` ile tek planın hedefi, seviyesi ve sıralı konuları | Hayır |
| `haftalik_gorevler` | Bir haftanın görevleri (güne göre) | Hayır |
| `bugunun_gorevleri` | Tüm planlardan bugünün görevleri | Hayır |
| `gorevi_tamamla` | Görevi tamamlandı yap / geri al; `harcanan_dakika` verilirse gerçek süre kaydedilir (tempo hesabına girer) | Evet |
| `gorev_ekle` | Plana görev ekle (kaynağı "YZ" olarak görünür) | Evet |
| `gorevi_ertele` | Sonraki çalışma gününe veya verilen güne ertele | Evet |
| `haftalik_ozet` | Haftanın özeti, çalışma serisi, tempo, tekrar durumu ve geçmiş kontroller; `kapat=true` ile haftayı kapatır | `kapat` ile evet |
| `tekrarlar` | Günü gelmiş aralıklı tekrarların sorularını getirir (doğru şık gösterilmez); `tekrar_id` + `cevaplar` ile kullanıcının cevaplarını puanlar | Cevaplanınca evet |
| `plani_duzenle` | Konu sırasını dalın sabit listesi içinden değiştirir, haftalık saati günceller | Evet |
| `dal_listesi` | Alanlar/dallar ya da bir dalın sabit konu listesi | Hayır |

`plani_duzenle` dal listesinde olmayan konuyu ve ön koşulu sonra gelen sıralamayı reddeder (karar 5).

## Yerel kurulum (Claude masaüstü)

Karar 13: yerel sunucu hesabı **e-postayla** seçer (`CE_ROUTE_EMAIL`).

> ⚠️ Bu yol yalnızca kendi bilgisayarında, kendi veritabanınla kullanım içindir. Bilgisayara erişen biri
> başka bir e-posta yazarak o hesabın verisini okuyabilir. Daha güvenli seçenek olarak kişisel anahtar
> (`CE_ROUTE_TOKEN`, Ayarlar'dan oluşturulur, `cer_` ile başlar, veritabanında yalnızca SHA-256 özeti tutulur)
> hâlâ desteklenir; ikisi birden yazılırsa anahtar kullanılır.

1. Siteyi yerelde çalıştır ve bir hesap aç.
2. Claude uygulamasında **Ayarlar → Geliştirici → Yapılandırmayı düzenle** ile `claude_desktop_config.json` dosyasına ekle:

```json
{
  "mcpServers": {
    "ce-route": {
      "command": "npm",
      "args": ["run", "--silent", "--prefix", "/CE-Route/klasorunun/tam/yolu", "mcp"],
      "env": { "CE_ROUTE_EMAIL": "sen@ornek.com" }
    }
  }
}
```

3. Claude'u yeniden başlat. MySQL'in (`docker compose up -d`) açık olması gerekir; Next.js sunucusu gerekmez.

Claude Code için: `claude mcp add ce-route -e CE_ROUTE_EMAIL=sen@ornek.com -- npm run --silent --prefix /yol/CE-Route mcp`

## Uzak kurulum (internetteki kullanıcılar, OAuth)

Uzak sunucu adresi: `https://<site>/api/mcp` (yerelde `http://localhost:3000/api/mcp`). Aynı 9 araç
Streamable HTTP üzerinden sunulur.

Akış (kullanıcı hiçbir anahtar kopyalamaz):
1. Kullanıcı Claude / ChatGPT'de "özel bağlayıcı ekle" deyip adresi yazar.
2. İstemci `/api/mcp`'ye anahtarsız gelir, 401 ve `WWW-Authenticate` başlığı alır.
3. `/.well-known/oauth-protected-resource/api/mcp` → yetkilendirme sunucusu `/api/auth`.
4. `/.well-known/oauth-authorization-server/api/auth` → uç noktalar. İstemci kendini kaydeder
   (dinamik kayıt `/api/auth/oauth2/register` ya da adres tabanlı istemci kimliği, CIMD).
5. Kullanıcı CE-Route giriş sayfasına (`/giris`), sonra izin sayfasına (`/izin`) gelir, "İzin ver" der.
6. İstemci PKCE ile kodu anahtara çevirir. Erişim anahtarı JWT'dir, `/api/mcp` adresine bağlıdır (audience),
   1 saat geçerlidir; yenileme anahtarı ile yenilenir.
7. `/api/mcp` anahtarı doğrular, `sub` alanındaki kullanıcı kimliğiyle araçları çalıştırır.

Kullanıcı bağlı uygulamaları **Ayarlar → Yapay zekâ bağlantısı (uzak MCP)** bölümünde görür ve kaldırabilir.
Kaldırınca izin ve yenileme anahtarları silinir; elde kalan erişim anahtarı en fazla 1 saat daha çalışır.

Kod: `src/lib/auth.ts` (Better Auth `mcp`, `jwt`, `cimd` eklentileri), `src/app/api/mcp/route.ts`,
`src/app/.well-known/*`, `src/app/izin/page.tsx`. Tablolar: `oauth_*`, `jwks`.

Not: Claude.ai gibi bulut istemcileri `localhost`'a ulaşamaz; uzak bağlantı 9. adımda site yayına alınınca denenebilir.
Yerelde akış `npm run dev` açıkken bir OAuth test betiğiyle uçtan uca denendi.

## Deneme

```bash
CE_ROUTE_EMAIL=sen@ornek.com npm run mcp:smoke   # ya da CE_ROUTE_TOKEN=cer_...
```

Sunucuyu başlatır, araçları listeler, görev ekleyip tamamlar ve izolasyon kontrollerini yapar.
