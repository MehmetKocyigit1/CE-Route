# Veri modeli

Kod: `src/db/schema.ts` (Drizzle ORM, MySQL). Tablo değişikliği yapınca `npm run db:generate` ile
yeni bir migration dosyası üretilir, `npm run db:migrate` ile veritabanına uygulanır.

## İki tür veri

**1. Katalog (herkes için ortak).** Alanlar, dallar, konular ve konulara bağlı kaynaklar/sorular.
İçerik repodaki dosyalarda yazılır, bir "seed" komutuyla veritabanına aktarılır. Böylece içerik
Git'te takip edilir, yeni dal eklemek sadece yeni bir dosya eklemek olur.

**2. Kullanıcı verisi.** Plan, seviye tespiti cevapları, görevler, haftalık özetler, API anahtarları.
Bu tabloların hepsinde `user_id` sütunu var ve her sorgu bu sütunla filtrelenir. Kullanıcı silinirse
verisi de silinir (`ON DELETE CASCADE`).

```mermaid
erDiagram
  area ||--o{ branch : "içerir"
  branch ||--o{ topic : "içerir"
  topic ||--o{ topic_prerequisite : "ön koşul"
  topic ||--o{ topic_resource : "kaynak"
  topic ||--o{ check_question : "kontrol sorusu"
  user ||--o{ plan : "sahip"
  branch ||--o{ plan : "için"
  plan ||--o{ topic_assessment : "seviye cevapları"
  plan ||--o{ plan_topic : "sıralı konular"
  plan_topic ||--o{ task : "görevler"
  plan ||--o{ weekly_review : "haftalık özet"
  plan_topic ||--o| topic_review : "aralıklı tekrar"
  topic_review ||--o{ review_log : "cevaplar"
  user ||--o{ api_key : "şifreli anahtar"
  user ||--o{ session : "oturum"
  user ||--o{ account : "giriş yöntemi"
```

## Tablolar

| Tablo | Ne tutar |
|---|---|
| `user`, `session`, `account`, `verification` | Hesap ve oturum (Better Auth'un beklediği yapı). Şifre özeti `account.password`'da. `user.timezone` ve `user.week_starts_on` (0 = pazartesi, 6 = pazar) profil ayarlarıdır; "bugün" ve haftalar bunlara göre hesaplanır. Hesap silinince bütün kullanıcı tabloları `ON DELETE CASCADE` ile silinir. |
| `area` | Alan (Yapay Zekâ, Siber Güvenlik, Ağlar). |
| `branch` | Dal: kısa açıklama, popülerlik etiketi, içerik hazır mı (`is_ready`). |
| `topic` | Konu: seviye (başlangıç/orta/ileri), tahmini saat, isteğe bağlı mı, alt adımlar. |
| `topic_prerequisite` | Hangi konu hangisinden önce gelmeli. |
| `topic_resource` | Konu için önerilen kaynaklar (doküman, video, kurs...). |
| `check_question` | Seviye tespitinde "rahatım" denen konular için kontrol soruları. |
| `plan` | Kullanıcının bir dal için planı: hedef, haftalık saat, çalışma günleri, başlangıç tarihi. |
| `topic_assessment` | Seviye tespiti: konu başına öz değerlendirme (0-3) + kontrol sorusu sonucu → biliniyor mu. |
| `plan_topic` | Plana giren konular, sırası, durumu (bekliyor/devam/bitti/atlandı). |
| `task` | Görev: hangi haftaya ve güne ait, süre, durum (yapılacak/tamam/ertelendi), kaynağı (plan/kullanıcı/YZ). Odak sayacı için `timer_started_at` ve ölçülen `actual_minutes`. |
| `topic_review` | Aralıklı tekrar: biten her plan konusu için bir kayıt; hangi aralıkta olduğu (`step`), sonraki tekrar günü, durum (aktif/kalıcı). |
| `review_log` | Her tekrar cevabı: gün, doğru/toplam. Seri ve ısı haritasında da sayılır. |
| `weekly_review` | Hafta sonu özeti: kaç görev bitti, kaç dakika çalışıldı, not, plan değişikliği. |
| `api_key` | Kullanıcının YZ API anahtarı, AES-256-GCM ile şifreli. Ekranda yalnızca son 4 karakter görünür. |

## Kimlikler
- Katalog tablolarında kimlik okunabilir metin: `yz-ajanlari`, `yz-ajanlari.arac-kullanimi`.
  Hem içerik dosyalarında hem MCP araçlarında anlaşılır olsun diye.
- Kullanıcı verisinde kimlik rastgele UUID (tahmin edilemesin diye).

## Yeni dal veya konu eklemek

1. `src/content/catalog.ts` içine dalın satırını ekle (alan, ad, kısa açıklama, popülerlik).
2. Konu listesi hazırsa `src/content/branches/<dal-id>.ts` dosyasını oluştur ve `src/content/index.ts` içindeki listeye ekle.
3. `npm run db:seed` çalıştır. Komut önce içeriği kontrol eder (olmayan ön koşul, döngü, hatalı soru), sonra veritabanını günceller. Kullanıcı verisine dokunmaz.
