# Kendi API anahtarınla "YZ ile planı iyileştir"

MCP'ye ek olarak, Claude veya OpenAI API anahtarı olan kullanıcılar planlarını doğrudan site içinden yapay zekâya düzenletebilir.

## Kullanım
1. **Ayarlar → Kendi API anahtarın**: sağlayıcıyı seç, anahtarı yapıştır, Kaydet.
2. Plan sayfasında **YZ ile planı iyileştir** kartında yapay zekâyı seç, istersen bir istek yaz ("önce pratik yapmak istiyorum"), düğmeye bas.
3. Yapay zekâ dalın sabit konu listesi içinde yeni bir sıra, kısa bir açıklama ve en fazla 3 küçük görev döndürür.

## Kurallar (site tarafında denetlenir)
- Yalnızca o dalın konu kimlikleri kabul edilir; uydurma konu atılır.
- Sıra ön koşullara uymuyorsa **hiçbir şey değişmez**, kullanıcıya nedeni gösterilir.
- Sıradan çıkarılan konu "atlandı" olur; biten konular her zaman yerinde kalır.
- Ek görevler 15-180 dakika arasına yuvarlanır ve `yz` kaynağıyla eklenir.
- Yapay zekâya yalnızca o kullanıcının planı, öz değerlendirmesi ve son 4 haftalık kontrolü gönderilir.

## Güvenlik
- Anahtar `api_key` tablosunda **AES-256-GCM** ile şifreli durur (`iv.tag.veri`, base64). Şifreleme anahtarı `API_KEY_ENCRYPTION_SECRET` ortam değişkeninden HKDF ile türetilir.
- Anahtar yalnızca istek anında sunucuda çözülür; tarayıcıya hiçbir zaman gönderilmez. Ekranda sadece son 4 karakteri görünür.
- `API_KEY_ENCRYPTION_SECRET` değişirse kayıtlı anahtarlar çözülemez; kullanıcıların yeniden girmesi gerekir.

## Modeller
| Sağlayıcı | Varsayılan model | Değiştirmek için |
|---|---|---|
| Claude (Anthropic) | `claude-opus-5-5` (yapılandırılmış JSON çıktı, effort: medium, güvenlik reddinde sunucu tarafı yedek model) | `ANTHROPIC_MODEL` |
| ChatGPT (OpenAI) | `gpt-6.2-sol` (Responses API, yapılandırılmış çıktı) | `OPENAI_MODEL` |

Ücreti anahtarın sahibi öder. Geçersiz anahtar, kota ve bağlantı hataları kullanıcıya sade Türkçe gösterilir.

## Deneme
- `npm test`: öneri temizleme ve istem testleri.
- `npm run ai:smoke`: şifreleme, anahtar kaydı, ön koşula aykırı önerinin reddi, geçerli önerinin uygulanması ve geri alınması, geçersiz anahtarla gerçek API çağrısının anlaşılır hata vermesi (veritabanında en az bir aktif plan gerekir).
