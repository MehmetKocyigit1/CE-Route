# CE-Route tasarım sistemi (ana kurallar)

Bu dosya [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) veri setinden
(ürün tipleri, renk paletleri, yazı tipi eşleşmeleri, UX kuralları) seçilerek hazırlandı.
Sayfa yaparken önce bu dosyaya bakılır.

## Ürün tipi ve stil
- Ürün tipi: **Eğitim uygulaması + üretkenlik aracı** (yol haritası, görev listesi, ilerleme takibi).
- Stil: **Düz (flat) tasarım + küçük etkileşim animasyonları**. Sade, okunaklı, hızlı.
- Kaçınılacaklar: ikon yerine emoji, yalnızca renkle anlatılan durumlar, 12px altı yazı,
  sayfa kaydırınca yatay taşma, odak çerçevesini kaldırmak.

## Renkler (anlamsal isimlerle; bileşende ham hex yazılmaz)
| Token | Açık tema | Koyu tema | Kullanım |
|---|---|---|---|
| primary | #4F46E5 | #818CF8 | Ana buton, bağlantı, seçili öğe |
| on-primary | #FFFFFF | #1E1B4B | Ana buton yazısı |
| accent | #EA580C | #FB923C | Vurgu, "popüler" etiketi |
| success | #16A34A | #4ADE80 | Tamamlanan görev, ilerleme |
| background | #F8FAFC | #0B1020 | Sayfa zemini |
| card | #FFFFFF | #131A2E | Kartlar |
| foreground | #1E1B4B | #E2E8F0 | Ana yazı |
| muted | #EEF2FF | #1C2440 | Pasif zemin |
| muted-foreground | #475569 | #94A3B8 | İkincil yazı |
| border | #E2E8F0 | #27304D | Çizgiler |
| destructive | #DC2626 | #F87171 | Silme, hata |

Kaynak: "Educational App" paleti (indigo + turuncu) + "Language Learning" paletindeki ilerleme yeşili.

## Yazı tipi
- **Plus Jakarta Sans** (Friendly SaaS eşleşmesi; Türkçe karakter destekli, `latin-ext`).
- Gövde 16px, satır yüksekliği 1.5. Kod için JetBrains Mono.

## Boşluk ve düzen
- 4/8px ritmi; bölüm aralıkları 16/24/32/48.
- Önce telefon (375px), sonra `sm`, `md`, `lg` kırılımları. Uzun metin en fazla ~70 karakter genişlik.
- Telefonda alt gezinme çubuğu (en fazla 5 öğe), masaüstünde üst menü.

## Etkileşim
- Dokunma alanı en az 44x44px.
- Geçişler 150–200ms; `prefers-reduced-motion` açıksa animasyon yok.
- Her butonun yüklenme/devre dışı hâli görünür olmalı.

## Erişilebilirlik
- Metin kontrastı en az 4.5:1 (iki temada da).
- Form alanlarında görünür etiket; hata mesajı alanın hemen altında.
- İkon tek başına buton ise `aria-label` şart; yazının yanındaki ikon `aria-hidden`.
- İkon seti: lucide-react (tek aile, 2px çizgi).
