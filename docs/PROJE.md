# CE-Route: Kişisel Öğrenme Yol Haritası ve Takip Platformu

> Bu dosya projenin fikrini, kapsamını, alınan kararları ve yapılacakları tek yerde tutar.
> Yeni bir karar alındığında **Kararlar** bölümüne ve en alttaki **Değişiklik günlüğü**ne eklenir.

Son güncelleme: 2026-12-05

> **Kural:** Her yeni işe başlamadan önce bu dosya okunur, işin buradaki kararlara ve sıraya uyduğu kontrol edilir. İş bitince **Mevcut durum** ve ilgili bölümler güncellenir.

---

## 0. Mevcut durum

- **Şu anki adım:** 1-8. adımlar bitti. 9. adım (yayına alma) Mehmet'in isteğiyle **ertelendi** (2026-12-05); şimdilik her şey yerelde kullanılıyor.
- **Biten:** 1-8. adımlar (MCP araçları, uzak MCP + OAuth, kendi anahtarınla "YZ ile planı iyileştir") ve ek özellikler: aralıklı tekrar, çalışma serisi + ısı haritası, odak sayacı + tempo (karar 14); Ayarlar/hesap özellikleri (karar 15).
- **Sıradaki iş:** Yayına alma ertelendi. İstenince 9. adım: önce veritabanı servisi seçilir (TiDB Cloud Starter önerildi), sonra Vercel.
- **Son iş:** Ayarlar ve hesap bölümü genişletildi (karar 15): profil (ad, saat dilimi, hafta başlangıcı), şifre değiştirme ve oturum yönetimi, verini indir + hesabı sil, plan ayarları (hedef/saat/gün, sıfırla, arşivle), tema seçici, PWA.
- **Bekleyen kararlar:** E-postayla yapılan işler (şifremi unuttum, e-posta doğrulama, bildirimler) e-posta servisi gerektirdiği için yayına almaya kaldı; 2FA/passkey de yayın öncesi düşünülecek. MySQL servisi, yayına alma zamanı gelince (TiDB Cloud Starter ücretsiz; Aiven'in ücretsiz MySQL planı kalktı, en ucuzu 5 $/ay). Üç dalın konu listeleri taslak; gözden geçirme bekleniyor.
- **Kod:** `src/` altında. Kurulum için README'ye bakın. Veri modeli: [VERI-MODELI.md](VERI-MODELI.md), MCP: [MCP.md](MCP.md), API anahtarı: [YZ-ANAHTARI.md](YZ-ANAHTARI.md).

---

## 1. Proje özeti

Bilgisayar mühendisliği öğrencilerine (önce bana, sonra herkese) yönelik bir web platformu. Platform:

1. Bir alan ve o alanın içinden bir dal seçmeyi sağlar.
2. Kullanıcının bu daldaki mevcut bilgisini ve hedefini ölçer (seviye tespiti).
3. Seviyeye ve hedefe göre bir öğrenme yol haritası oluşturur.
4. Yol haritasını günlük/haftalık görevlere böler (to-do list).
5. Haftalık çalışma kontrolü yapar: ne yapıldı, ne kaldı, plan nasıl güncellenmeli.
6. Her kullanıcının kendi yapay zekâsını (Claude, ChatGPT vb.) MCP ile bağlayıp planını sohbetten yönetmesini sağlar.

---

## 2. Alanlar ve dallar

Her dalın kısa bir açıklaması, popülerlik etiketi ve kendine ait yol haritası olacak.
Listeye yeni alanlar ve dallar eklenebilir; sistem buna uygun tasarlanmalı.

İşaret: ⭐ = ilk detaylı hazırlanacak dallar

### Yapay Zekâ
- ⭐ Üretken Yapay Zekâ / LLM Uygulamaları (chatbot, RAG, prompt mühendisliği)
- ⭐ Yapay Zekâ Ajanları (araç kullanan, çok adımlı sistemler, MCP)
- Makine Öğrenmesi Mühendisliği / MLOps (eğitim, canlıya alma, izleme)
- Veri Bilimi (analiz, istatistik, tahmin modelleri)
- Derin Öğrenme Araştırması (mimariler, eğitim yöntemleri, makale okuma)
- Bilgisayarlı Görü (sınıflandırma, nesne tespiti, tıbbi görüntüleme)
- Doğal Dil İşleme (metin sınıflandırma, çeviri, duygu analizi)
- Pekiştirmeli Öğrenme ve Robotik
- Yapay Zekâ Güvenliği ve Etiği (model saldırıları, önyargı, hizalama)

### Siber Güvenlik
- Sızma Testi / Etik Hackerlık
- SOC Analistliği / Mavi Takım
- Web Uygulama Güvenliği (OWASP, bug bounty)
- Bulut Güvenliği (AWS, Azure, GCP)
- Adli Bilişim ve Olay Müdahalesi
- Zararlı Yazılım Analizi ve Tersine Mühendislik
- Kriptografi
- Yönetişim, Risk ve Uyum (GRC: ISO 27001, KVKK)

### Ağlar
- ⭐ Ağ Temelleri ve Yönetimi (TCP/IP, yönlendirme, anahtarlama, CCNA seviyesi)
- Bulut Ağları (VPC, yük dengeleme, hibrit bağlantı)
- Ağ Otomasyonu / NetDevOps (Python, Ansible)
- Ağ Güvenliği (güvenlik duvarı, VPN, IDS/IPS)
- Kablosuz ve Mobil Ağlar (Wi-Fi, 5G)
- Yazılım Tanımlı Ağlar (SDN) ve Ağ Sanallaştırma
- Veri Merkezi Ağları

---

## 3. Kapsam

Hepsi baştan yapılacak; "sonraya" bırakılan özellik yok.

### Temel özellikler
- [x] Alan ve dal seçimi (açıklama + popülerlik ile)
- [x] Seviye tespiti
- [x] Seçilen dal için yol haritası (konu listesi)
- [x] Haftalık ayrılabilecek saate göre görev dağıtımı
- [x] Günlük/haftalık görev listesi, görev işaretleme
- [x] Haftalık ilerleme özeti ve plan güncelleme
- [x] Telefonda da düzgün çalışan (responsive) arayüz

### Çok kullanıcılı yapı
- [x] Hesap sistemi (kayıt, giriş, oturum)
- [ ] Her kullanıcının verisi ayrı ve izole
- [x] Güvenlik: şifreler güvenli saklanmalı, bir kullanıcı başkasının verisine erişememeli

### Yapay zekâ entegrasyonu
- [ ] **MCP (ana yöntem):** Platformun verilerini (seviye, yol haritası, görevler, ilerleme) okuyup yazan bir MCP sunucusu. Hem yerel (kendi Claude uygulamam için) hem uzak (internetteki kullanıcılar için) çalışabilmeli.
- [x] **Uzak MCP + OAuth:** Her kullanıcı kendi yapay zekâsına platformun MCP adresini ekleyip kendi hesabıyla yetkilendirir; yapay zekâ sadece o kullanıcının verisine erişir.
- [x] **API anahtarı (ek seçenek):** API anahtarı olan kullanıcılar anahtarını girip plan üretimini doğrudan site içinden yaptırabilir. Anahtarlar güvenli saklanmalı.

### Yayına alma
- [ ] Her şey önce yerelde (localhost) geliştirilip test edilecek.
- [ ] Sonra internete açılacak (bkz. Kararlar: Barındırma).

---

## 4. Kararlar

| # | Konu | Karar | Neden / not | Tarih |
|---|------|-------|-------------|-------|
| 1 | Teknoloji yığını | **Next.js + TypeScript** (frontend ve backend tek projede) | Tek dil, tek proje; Vercel'e kolay yayın | 2026-12-05 |
| 2 | Veritabanı | **MySQL** | Tercih edilen veritabanı (PostgreSQL de önerildi, MySQL'de kalındı) | 2026-12-05 |
| 3 | Hesap sistemi | **Better Auth** (proje içine gömülü kütüphane, veriler kendi MySQL'imizde) | MCP için gereken OAuth desteği var; dış servise bağımlı değil | 2026-12-05 |
| 4 | Seviye tespiti | **Karışık:** öz değerlendirme + "rahatım" denen konularda 1-2 kontrol sorusu + ayrıca hedef sorusu | Hızlı ama kendini fazla/az değerlendirmeyi düzeltir | 2026-12-05 |
| 5 | Yol haritası içeriği | **Karışık:** her dal için sabit konu listesi (ön koşul, tahmini süre, kaynaklar). Site, kurallarla seviyeye ve haftalık saate göre sıralayıp görevlere böler. Yapay zekâ bağlıysa liste içinde ince ayar yapar | İçerik güvenilir kalır, kişiselleştirme de olur | 2026-12-05 |
| 6 | MCP araçları | **İşe göre 8-10 araç** (aşağıda). Her araç yalnızca o kullanıcının verisine erişir | Yapay zekâ için anlaşılır, güvenli sınırlar | 2026-12-05 |
| 7 | Barındırma | **Vercel + ücretsiz MySQL servisi** (TiDB Cloud veya Aiven) | Ücretsiz başlangıç, Next.js ile uyumlu | 2026-12-05 |
| 8 | İlk detaylanacak dallar | **Yapay Zekâ Ajanları, Üretken YZ/LLM Uygulamaları, Ağ Temelleri (CCNA)** (üçü birlikte) | — | 2026-12-05 |
| 9 | ORM (veritabanı katmanı) | **Drizzle ORM** | TypeScript ile aynı dilde, hafif, Vercel'de hızlı; Better Auth ve TiDB/Aiven ile uyumlu (Prisma ve Kysely de sunuldu) | 2026-12-05 |
| 10 | Veri modeli | Katalog (alan/dal/konu) repodaki dosyalardan seed ile dolar; kullanıcı tablolarının hepsinde `user_id` var. Ayrıntı: [VERI-MODELI.md](VERI-MODELI.md) | İçerik Git'te takip edilir; izolasyon her sorguda `user_id` ile | 2026-12-05 |
| 11 | Arayüz tasarımı | **"Metro hattı"** (2026-12-05'te yenilendi): her alan bir hat rengi, yol haritası dikey metro hattı, konular durak; lacivert + tabela sarısı, Overpass yazı tipi, lucide ikonları. Ayrıntı: `design-system/MASTER.md` | Sitenin adındaki "Route" fikrini gösterir, ilerleme bir bakışta okunur, yeni alan yeni hat rengi alır. İlk sistem (UI UX Pro Max: indigo + Plus Jakarta Sans) sıradan bulundu; "mühendis defteri" ve "mevcudu cilalamak" yönleri de sunuldu | 2026-12-05 |
| 12 | API anahtarı seçeneği | **Claude + ChatGPT, şifreli kayıt:** iki sağlayıcının anahtarı Ayarlar'dan girilir, AES-256-GCM ile şifreli saklanır; "YZ ile planı iyileştir" kayıtlı olanı kullanır | Kullanıcı anahtarı bir kez girer, anahtar veritabanında okunamaz | 2026-12-05 |
| 13 | Yerel MCP bağlantısı | **Yerel komut + e-posta:** Claude uygulaması `npm run mcp` komutunu çalıştırır, hesap `CE_ROUTE_EMAIL` ile seçilir. Kişisel anahtar (`CE_ROUTE_TOKEN`) isteğe bağlı daha güvenli yol olarak kalır | En kolay kurulum; yalnızca kendi bilgisayarında kullanım için (bilgisayara erişen biri başka hesabı seçebilir) | 2026-12-05 |
| 14 | Ek özellikler (araştırmadan) | **Üçü birden:** (1) *Aralıklı tekrar* (Anki): biten konunun kontrol soruları 1, 3, 7, 21, 60 gün sonra sorulur; yanlışta 1 güne döner, sonuncuda konu "kalıcı" olur. (2) *Seri + izin hakkı + ısı haritası* (Duolingo, GitHub): görev ya da tekrar yapılan gün sayılır, yalnız çalışma günleri seriyi bozabilir, haftada kaçırılan ilk gün affedilir; panelde son 18 haftanın takvimi. (3) *Odak sayacı + tempo* (Pomodoro): görevde sayaç, ölçülen süre kaydedilir; en az 3 ölçümden sonra plan yeni görevlerin süresini kişinin temposuyla (0,5-2 kat) çarpar. MCP araç sayısı 10'da kaldı (yeni: `tekrarlar`) | Öğrenileni kalıcı yapar, alışkanlık kazandırır, plan kişinin gerçek hızına uyar. Hepsi kurallarla, ek maliyetsiz. Diğer fikirler (mini proje durakları, takvime aktarma, rozet/sertifika, konu notları, hatırlatma e-postası, ligler) seçilmedi | 2026-12-05 |
| 15 | Ayarlar ve hesap | **Önerilen üçü + tema + PWA + profil:** (1) *Güvenlik:* şifre değiştir, açık oturumlar listesi, tek oturumu ya da diğer bütün cihazları kapat. (2) *Verilerin (KVKK md. 11):* bütün veriyi JSON indir (şifre ve anahtarların kendisi hariç), şifre + e-posta onayıyla hesabı sil (tablolarda ON DELETE CASCADE). (3) *Plan ayarları:* hedef, haftalık saat, çalışma günlerini sonradan değiştir; seviye tespitini yeniden yap; arşive kaldır / geri al. (4) *Profil:* ad, saat dilimi ("bugün" buna göre), hafta pazartesi ya da pazar başlar. (5) *Tema:* sistem/açık/koyu, cihazda saklanır. (6) *PWA:* ana ekrana eklenir, çevrimdışı sayfası | Gerçek eksikleri kapatır, para tutmaz, e-posta servisi gerektirmez. E-postalı işler (sıfırlama, doğrulama, bildirim), 2FA/passkey, bağlı YZ uygulaması etkinlik günlüğü seçilmedi | 2026-12-05 |

### Seviye tespiti ve plan kuralları (4. adımda uygulandı)
- Öz değerlendirme: 0 hiç bilmiyorum, 1 biraz, 2 rahatım, 3 çok iyi.
- 2 ve 3 denen konularda kontrol soruları sorulur. "Rahatım" için hepsi doğru, "çok iyi" için en az yarısı doğru olmalı; o zaman konu "biliyorsun" sayılıp atlanır.
- "Biraz biliyorum" denen konunun süresi %40 kısalır.
- Hedef: *Temelleri öğrenmek* = başlangıç + orta zorunlu konular; *İşe hazır* = tüm zorunlu konular; *Derinleşmek* = isteğe bağlılar dahil hepsi. Seçilen konunun ön koşulu her zaman plana girer.
- Sıralama: ön koşullar önce, sonra seviye, sonra içerikteki sıra. Aynı dalda yeni plan yapılırsa eskisi arşivlenir.
- Doğru cevaplar tarayıcıya gönderilmez, puanlama sunucuda yapılır. Kod: `src/lib/planner.ts`.

### Görev ve haftalık takip kuralları (5. adımda uygulandı)
- Her konunun alt adımları birer görevdir; konunun saati alt adımlara eşit bölünür (15 dk'ya yuvarlanır).
- Hafta planlanırken önce geçmişten kalan bitmemiş görevler taşınır, kalan süre sıradaki alt adımlarla doldurulur. Günlük kapasite = haftalık saat / çalışma günü sayısı. Geçmiş günlere görev konmaz.
- Ertele: görev bir sonraki çalışma gününe kayar, kaç kez ertelendiği tutulur.
- Bir konunun bütün alt adımları bitince konu "bitti", biri bitince "devam" olur.
- Haftalık kontrol: biten/kalan/ertelenen sayıları, öneri (%90+ → süreyi artır, %60 altı → azalt), not ve yeni haftalık saat. "Haftayı kapat" özeti kaydeder ve sonraki haftayı planlar.
- Kullanıcı kendi görevini ekleyip silebilir; plandan gelen görevler silinmez, ertelenir. Kod: `src/lib/scheduler.ts`, `src/lib/tasks.ts`.

### MCP araçları (6. adımda yazıldı, ayrıntı: [MCP.md](MCP.md))
1. `plan_getir`: planı ve seviyeyi getir
2. `haftalik_gorevler`: bu haftanın görevlerini getir
3. `bugunun_gorevleri`: bugünün görevleri (tüm planlar)
4. `gorevi_tamamla`: görevi tamamlandı olarak işaretle
5. `gorev_ekle`: görev ekle
6. `gorevi_ertele`: görevi ertele
7. `haftalik_ozet`: haftalık özeti getir / haftayı kapat
8. `plani_duzenle`: planı sabit konu listesi içinden yeniden düzenle
9. `dal_listesi`: dal ve konu listesini getir
10. `tekrarlar`: günü gelmiş tekrar sorularını getir / cevapları puanla (karar 14)

### Tekrar, seri ve tempo kuralları (karar 14)
- Tekrar: konu "bitti" olunca açılır, ilk tekrar ertesi gün. Sorular konunun kontrol soruları; doğru şık tarayıcıya gönderilmez, puanlama sunucuda. Hepsi doğru → sonraki aralık (1 → 3 → 7 → 21 → 60 gün → kalıcı); bir yanlış → yarın yeniden. Kod: `src/lib/review.ts`, `src/lib/reviews.ts`.
- Seri: görev tamamlanan ya da tekrar yapılan gün "çalışılmış" sayılır. Çalışma günü olmayan günler nötr. Her hafta kaçırılan ilk çalışma günü seriyi bozmaz (izin hakkı). Bugün henüz çalışılmadıysa seri bozulmuş sayılmaz. Isı haritasında görev için ölçülen süre (yoksa tahmini), tekrar için 5 dk sayılır. Kod: `src/lib/streak.ts`, `src/lib/activity.ts`.
- Sayaç: aynı anda tek sayaç çalışır; başka görevde başlatılınca önceki durur. Unutulan sayaç bir seferde en fazla 240 dk sayar. Görev tamamlanınca sayaç durur.
- Tempo: plandaki son 20 ölçümde gerçek süre / tahmini süre; en az 3 ölçüm gerekir, 0,5-2 arasında tutulur. Yeni hafta planlanırken alt adım süresi bununla çarpılır (haftalık saat aynı kalır, yani yavaşsan haftaya daha az görev girer). Kod: `paceFactor` (`src/lib/scheduler.ts`).

### Henüz karar verilmemiş konular
- MySQL servisi: TiDB Cloud mı, Aiven mı?
- İlk üç dalın konu listeleri: taslak eklendi (`src/content/branches/`), gözden geçirilecek

---

## 5. Geliştirme sırası

Hepsi yapılacak; sıra yalnızca her adımın bir öncekinin üzerine kurulması için.

- [x] 1. Teknoloji yığını ve veri modeli (baştan çok kullanıcılı). *Next.js + Drizzle + MySQL, 16 tablo.*
- [x] 2. Hesap sistemi (Better Auth). *E-posta + şifre, 30 günlük oturum, /panel korumalı.*
- [x] 3. Alan/dal seçimi + yol haritası içeriği (önce ⭐ işaretli üç dal). *YZ Ajanları 15, LLM 12, CCNA 15 konu; içerik `src/content/` altında.*
- [x] 4. Seviye tespiti. *4 adımlı sihirbaz: hedef + haftalık saat/günler, öz değerlendirme, kontrol soruları, özet → plan.*
- [x] 5. Görev listesi, haftalık takip ve ilerleme özeti. *Haftalık görev dağıtma, işaretleme, erteleme, görev ekleme, haftalık kontrol.*
- [x] 6. MCP sunucusu (önce yerel). *9 araç, yerel stdio sunucu (`npm run mcp`), hesap e-postayla seçilir (karar 13).*
- [x] 7. Uzak MCP + OAuth. *Better Auth MCP eklentisi: `/api/mcp` adresi, giriş + izin sayfası, Ayarlar'da bağlı uygulamalar. Gerçek Claude/ChatGPT ile deneme yayına alınca (9. adım).*
- [x] 8. API anahtarı seçeneği. *Claude ve OpenAI anahtarı şifreli kayıt (Ayarlar), plan sayfasında "YZ ile planı iyileştir"; öneri kurallarla denetlenir. Ayrıntı: [YZ-ANAHTARI.md](YZ-ANAHTARI.md).*
- [x] Ek: Arayüz yenileme. *"Metro hattı" tasarımı: giriş sayfası, panel, keşfet, plan sayfasında hat çizimi; açık/koyu tema, telefon uyumu.*
- [x] Ek: Aralıklı tekrar, çalışma serisi + ısı haritası, odak sayacı + tempo (karar 14). *Yeni tablolar `topic_review`, `review_log`; `task`'a sayaç alanları; MCP'ye `tekrarlar` aracı.*
- [x] Ek: Ayarlar ve hesap (karar 15). *`user` tablosuna `timezone`, `week_starts_on` (migration `0005_profil`); `/ayarlar/disa-aktar`; plan sayfasında "Plan ayarları"; `manifest.webmanifest`, `public/sw.js`, simgeler.*
- [ ] 9. Yayına alma (Vercel + MySQL servisi). *Ertelendi (2026-12-05): şimdilik yerelde kullanılıyor.*

---

## 6. Çalışma şekli

Bir şeyi yapalım dendiğinde doğrudan koda geçilmez. Önce:

1. Konu araştırılır (gerekirse güncel kaynaklar, benzer projeler, ör. roadmap.sh).
2. **2-3 farklı yol** sunulur: her birinin artısı, eksisi, zorluğu ve maliyeti kısaca yazılır.
3. Hangisinin önerildiği ve nedeni söylenir.
4. Seçimden sonra o yolla ilerlenir.

Önemli bir karar verildiğinde bu dosyanın **Kararlar** bölümü güncellenir.

---

## 7. Değişiklik günlüğü

- **2026-12-05:** Ayarlar ve hesap (karar 15). Ayarlar sayfası bölümlere ayrıldı (Profil, Görünüm, Güvenlik, Yapay zekâ, Verilerin). Profil: ad, saat dilimi, hafta başlangıcı; "bugün", haftalık plan, seri ve tekrarlar artık kullanıcının saatine ve hafta başlangıcına göre (`src/lib/clock.ts`); hafta başlangıcı değişince görevler ve haftalık özetler yeniden gruplanır. Güvenlik: şifre değiştirme (istenirse diğer oturumları kapatır), oturum listesi. Verilerin: JSON dışa aktarma, hesabı silme. Plan ayarları: hedef değişince konu listesi seviye tespiti cevaplarıyla yeniden kurulur (biten/başlanan konular kalır), saat/gün değişince bu haftanın kalan görevleri yeniden dağıtılır; arşivlenen planlar panelde ayrı listelenir ve görevleri "bugün"de görünmez. Tema seçici (açık/koyu/sistem). PWA: manifest, simgeler, çevrimdışı sayfası. Migration `0005_profil`.

- **2026-12-05:** Benzer uygulamalar (roadmap.sh, Duolingo, Anki, LeetCode, Todoist, Pomodoro) araştırıldı; Mehmet üç özelliği birden seçti (karar 14). Eklendi: aralıklı tekrar (panelde "Tekrar zamanı", plan sayfasında "Tekrarlar"), seri kartı + ısı haritası (panel), görevde odak sayacı ve tempo notu (plan sayfası), MCP `tekrarlar` aracı, `gorevi_tamamla`'ya `harcanan_dakika`, `haftalik_ozet`'e seri/tempo/tekrar. Soru ve şıklardaki `kod` parçaları artık kod olarak görünüyor. Migration `0004_tekrar_seri_sayac`.

- **2026-12-05:** Arayüz yenilendi (karar 11 değişti): "Metro hattı" tasarımı. Overpass yazı tipi, lacivert üst çubuk, tabela sarısı, alan başına hat rengi (`src/lib/line.ts`), plan sayfasında dikey hat (`RouteLine`), panelde küçük hat (`MiniRoute`), yeni giriş sayfası. `design-system/MASTER.md` yeniden yazıldı.
- **2026-12-05:** Yayına alma (9. adım) ertelendi; veritabanı servisi seçimi de o zamana kaldı.
- **2026-12-05:** Karar 12 (API anahtarı: Claude + ChatGPT, şifreli kayıt) ve karar 13 (yerel MCP: e-postayla hesap seçimi) eklendi. Yerel MCP sunucusu `CE_ROUTE_EMAIL` ile çalışır hale getirildi.
- **2026-12-05:** 8. adım kodu: kullanıcı API anahtarları AES-256-GCM ile şifreli (`API_KEY_ENCRYPTION_SECRET`), Ayarlar'da anahtar ekleme/silme, plan sayfasında "YZ ile planı iyileştir" (Claude `claude-opus-5-5` veya OpenAI; yapılandırılmış JSON, sabit liste + ön koşul denetimi, en fazla 3 YZ görevi), `npm run ai:smoke`.
- **2026-12-05:** 7. adım kodu: uzak MCP adresi (`/api/mcp`, Streamable HTTP), OAuth 2.1 (Better Auth `mcp` eklentisi: dinamik istemci kaydı, PKCE, 1 saatlik erişim anahtarı), keşif adresleri (`/.well-known/...`), izin sayfası (`/izin`), Ayarlar'da bağlı uygulamalar ve bağlantıyı kaldırma. OAuth tabloları eklendi.
- **2026-12-05:** 6. adım kodu: 9 MCP aracı (`src/mcp/server.ts`), yerel stdio sunucu (`npm run mcp`), kişisel erişim anahtarı (`access_token` tablosu, Ayarlar sayfası), uçtan uca deneme betiği (`npm run mcp:smoke`).
- **2026-12-05:** 5. adım bitti: haftalık görev dağıtıcı ve testleri, plan sayfasında haftalık görünüm (önceki/sonraki hafta), görev işaretleme/erteleme/ekleme/silme, haftalık kontrol ve geçmiş haftalar, panelde bugünün görevleri. `task` tablosuna `subtask_index` ve `postpone_count` eklendi.
- **2026-12-05:** 4. adım bitti: seviye tespiti sihirbazı (/seviye/[dal]), kural tabanlı planlayıcı ve testleri, plan sayfası (/plan/[id]), panelde plan listesi.
- **2026-12-05:** 3. adım bitti: 3 alan ve 24 dallık katalog (açıklama + popülerlik), ⭐ üç dalın konu listeleri (ön koşul, süre, alt adımlar, kaynaklar, kontrol soruları), `npm run db:seed` komutu, /kesfet ve /kesfet/[dal] sayfaları. CCNA listesi v2.0 sınav konularına göre (v2.0, 3 Şubat 2027'den itibaren geçerli).
- **2026-12-05:** 2. adım bitti: Better Auth ile e-posta/şifre kaydı ve girişi (şifreler scrypt ile özetlenir), oturum çerezi, giriş gerektiren sayfalar (/panel), telefonda alt menü.
- **2026-12-05:** 1. adım bitti: Next.js iskeleti, Drizzle ORM (karar 9), veri modeli (karar 10), yerel MySQL, tasarım sistemi (karar 11).
- **2026-12-05:** "Mevcut durum" bölümü ve CLAUDE.md eklendi (her işten önce bu dosya kontrol edilecek).
- **2026-12-05:** Dosya oluşturuldu. Teknoloji, veritabanı, hesap sistemi, seviye tespiti, yol haritası içeriği, MCP araçları, barındırma ve ilk dallar kararları eklendi.
