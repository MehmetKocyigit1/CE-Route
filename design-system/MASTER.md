# CE-Route tasarım sistemi: "Metro hattı"

Sayfa yaparken önce bu dosyaya bakılır. (2026-12-05'te UI UX Pro Max'ten çıkan ilk sistemin yerine geldi;
düzen, erişilebilirlik ve etkileşim kuralları o sistemden korunarak taşındı.)

## Fikir
Sitenin adı "Route". Öğrenme yolu bir **metro hattı** gibi çizilir:
- Her **alan bir hat**, her hattın kendi rengi var (Yapay Zekâ, Siber Güvenlik, Ağlar).
- Bir dalın yol haritası o hattın üzerinde dikey bir çizgi, her **konu bir durak**.
- Geçilen durak dolu ve tikli, şu anki durak büyük halka, sıradakiler boş halka, bilinen (atlanan) konular
  küçük kesikli nokta.
- Cesaret tek yerde: hat çizimi. Geri kalan her şey sade ve düzenli.

## Renkler (anlamsal isimlerle; bileşende ham hex yazılmaz)
| Token | Açık tema | Koyu tema | Kullanım |
|---|---|---|---|
| primary | #14213D | #FFC233 | Ana buton, bağlantı, seçili öğe |
| on-primary | #FFFFFF | #14213D | Ana buton yazısı |
| signal | #FFB400 | #FFC233 | Tabela sarısı: logo halkası, aktif menü çizgisi, giriş sayfası hattı. Yalnız süs/işaret, yazı rengi değil |
| accent | #9A5B00 | #FFB86B | "Çok popüler" etiketi |
| success | #0B7A6C | #3DD6BF | Tamamlanan görev |
| bar / on-bar | #14213D / #FFFFFF | #0A101D / #E7EBF3 | Üst çubuk ve giriş sayfası başı (iki temada da koyu) |
| background | #F3F5F8 | #0D1524 | Sayfa zemini |
| card | #FFFFFF | #15203A | Kartlar |
| foreground | #14213D | #E7EBF3 | Ana yazı |
| muted / muted-foreground | #E8ECF2 / #4A5670 | #1E2A46 / #9AA6BF | Pasif zemin / ikincil yazı |
| border | #D9DFE8 | #2A3756 | Çizgiler |
| destructive | #C92A2A | #FF8787 | Silme, hata |

### Hat renkleri
| Alan | Açık | Koyu |
|---|---|---|
| Yapay Zekâ (`--line-yz`) | #C2255C | #F06595 |
| Siber Güvenlik (`--line-siber`) | #6741D9 | #9775FA |
| Ağlar (`--line-ag`) | #0B7A6C | #38D9A9 |
| Tanımsız yeni alan (`--line-default`) | #14213D | #9AA6BF |

Kullanım: öğeye `style={lineStyle(areaId)}` verilir (`src/lib/line.ts`), içinde `bg-line`, `text-line`,
`border-line` sınıfları o hattın rengini alır. **Yeni alan eklenince** `src/lib/line.ts` ve `globals.css`'e
bir renk eklenir; eklenmezse varsayılan renk kullanılır, hiçbir şey bozulmaz.

## Yazı tipi
- **Overpass** (otoyol tabelası yazısından türetilmiş; Türkçe karakter destekli, `latin-ext`). Tek aile.
- Başlıklar `font-extrabold` + `tracking-tight`; sayfa başlığı 30/36px, giriş sayfasında 36/60px.
- Gövde 16px, satır yüksekliği 1.5. Kod için JetBrains Mono.
- Kaçınılacaklar: büyük harfli etiketler, başlıklarda tek kelimeyi renklendirmek.

## Bileşenler
- `RouteLine` (`src/components/route/route-line.tsx`): plan sayfasındaki dikey hat.
- `MiniRoute`: panel kartındaki küçük yatay hat (her nokta bir konu).
- `Logo`: sarı durak halkası + "CE-Route".
- Kartlar `rounded-xl`, butonlar `rounded-lg` ve kalın yazı. Hatta ait kartın üstünde ya da solunda hat
  renginde kalın kenar.

## Boşluk ve düzen
- 4/8px ritmi; bölüm aralıkları 16/24/32/48.
- Önce telefon (375px), sonra `sm`, `md`, `lg` kırılımları. Uzun metin en fazla ~70 karakter genişlik.
- Telefonda alt gezinme çubuğu (en fazla 5 öğe; aktif öğenin üstünde sarı çizgi), masaüstünde koyu üst çubuk.

## Etkileşim
- Dokunma alanı en az 44x44px.
- Geçişler 150–200ms. Kendiliğinden hareket yalnız bir yerde: "şu anki durak" halkası sayfa açılınca iki
  kez nabız atar. `prefers-reduced-motion` açıksa animasyon yok.
- Her butonun yüklenme/devre dışı hâli görünür olmalı.

## Erişilebilirlik
- Metin kontrastı en az 4.5:1 (iki temada da). Sarı (`signal`) yazı rengi olarak kullanılmaz.
- Durak durumu yalnız renkle anlatılmaz: şekil (dolu/boş/kesikli), tik işareti ve ekran okuyucu metni de var.
- Form alanlarında görünür etiket; hata mesajı alanın hemen altında.
- İkon tek başına buton ise `aria-label` şart; yazının yanındaki ikon `aria-hidden`.
- İkon seti: lucide-react (tek aile, 2px çizgi).
