# CE-Route MCP sunucusu

Kendi yapay zekânı (Claude vb.) planına bağlayıp sohbetten yönetmeni sağlar. Araçlar `src/mcp/server.ts`
içinde; her araç yalnızca anahtarın sahibi olan kullanıcının verisine erişir.

## Araçlar

| Araç | Ne yapar | Değiştirir mi |
|---|---|---|
| `plan_getir` | Aktif planlar; `plan_id` ile tek planın hedefi, seviyesi ve sıralı konuları | Hayır |
| `haftalik_gorevler` | Bir haftanın görevleri (güne göre) | Hayır |
| `bugunun_gorevleri` | Tüm planlardan bugünün görevleri | Hayır |
| `gorevi_tamamla` | Görevi tamamlandı yap / geri al | Evet |
| `gorev_ekle` | Plana görev ekle (kaynağı "YZ" olarak görünür) | Evet |
| `gorevi_ertele` | Sonraki çalışma gününe veya verilen güne ertele | Evet |
| `haftalik_ozet` | Haftanın özeti ve geçmiş kontroller; `kapat=true` ile haftayı kapatır | `kapat` ile evet |
| `plani_duzenle` | Konu sırasını dalın sabit listesi içinden değiştirir, haftalık saati günceller | Evet |
| `dal_listesi` | Alanlar/dallar ya da bir dalın sabit konu listesi | Hayır |

`plani_duzenle` dal listesinde olmayan konuyu ve ön koşulu sonra gelen sıralamayı reddeder (karar 5).

## Yerel kurulum (Claude masaüstü)

1. Siteyi yerelde çalıştır, giriş yap, **Ayarlar → Yapay zekâ bağlantısı**'ndan bir anahtar oluştur
   (`cer_` ile başlar, sadece bir kez gösterilir; veritabanında yalnızca SHA-256 özeti tutulur).
2. Claude uygulamasında **Ayarlar → Geliştirici → Yapılandırmayı düzenle** ile `claude_desktop_config.json` dosyasına ekle:

```json
{
  "mcpServers": {
    "ce-route": {
      "command": "npm",
      "args": ["run", "--silent", "--prefix", "/CE-Route/klasorunun/tam/yolu", "mcp"],
      "env": { "CE_ROUTE_TOKEN": "cer_..." }
    }
  }
}
```

3. Claude'u yeniden başlat. MySQL'in (`docker compose up -d`) açık olması gerekir; Next.js sunucusu gerekmez.

Claude Code için: `claude mcp add ce-route -e CE_ROUTE_TOKEN=cer_... -- npm run --silent --prefix /yol/CE-Route mcp`

## Deneme

```bash
CE_ROUTE_TOKEN=cer_... npm run mcp:smoke
```

Sunucuyu başlatır, araçları listeler, görev ekleyip tamamlar ve izolasyon kontrollerini yapar.
