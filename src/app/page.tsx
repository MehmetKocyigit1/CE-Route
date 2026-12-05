import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { areas, branches } from "@/content/catalog";
import { getSession } from "@/lib/auth";
import { lineStyle } from "@/lib/line";

/** Platformun akışı: gerçekten bir sıra olduğu için hat üzerinde duraklar olarak çizilir */
const steps = [
  { title: "Dalını seç", text: "Yapay zekâ, siber güvenlik ya da ağlar: alanın içinden bir dal." },
  { title: "Seviyeni belirle", text: "Bildiğin konuları söyle, kısa sorularla doğrulansın." },
  { title: "Yol haritanı al", text: "Konular ön koşullara ve hedefine göre sıralanır." },
  { title: "Her hafta ilerle", text: "Ayırdığın saate göre günlük görevler, hafta sonunda kontrol." },
  { title: "Yapay zekânı bağla", text: "Claude veya ChatGPT planını MCP ile sohbetten yönetsin." },
];

export default async function Home({ searchParams }: { searchParams: Promise<{ hesap?: string }> }) {
  const session = await getSession();
  const { hesap } = await searchParams;
  return (
    <div className="flex flex-1 flex-col">
      {hesap === "silindi" && (
        <p role="status" className="bg-success/15 px-4 py-3 text-center text-sm font-medium text-success">
          Hesabın ve bütün verilerin silindi.
        </p>
      )}
      <section className="bg-bar text-on-bar">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pb-16 pt-4 sm:px-6 sm:pb-20">
          <header className="flex items-center justify-between gap-4">
            <Logo tone="bar" />
            {!session && (
              <ButtonLink href="/giris" variant="bar">
                Giriş yap
              </ButtonLink>
            )}
          </header>
          <div className="flex max-w-3xl flex-col gap-5 pt-6 sm:pt-12">
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Öğrenme yolunu planla, her hafta bir durak ilerle.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-on-bar/80">
              Bilgisayar mühendisliği öğrencileri için dal seçimi, seviye tespiti, kişisel yol haritası ve
              haftalık takip tek yerde.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {session ? (
                <ButtonLink href="/panel" variant="signal">
                  Panele git
                </ButtonLink>
              ) : (
                <ButtonLink href="/kayit" variant="signal">
                  Ücretsiz hesap aç
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-4 py-14 sm:px-6">
        <section aria-labelledby="nasil" className="flex flex-col gap-8">
          <h2 id="nasil" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Nasıl ilerlersin
          </h2>
          {/* Telefonda dikey, geniş ekranda yatay hat */}
          <ol className="relative grid gap-6 md:grid-cols-5 md:gap-4">
            <span aria-hidden className="absolute bottom-3 left-3 top-3 w-1.5 -translate-x-1/2 rounded-full bg-signal md:left-3 md:right-[calc((100%_-_4rem)/5_-_0.75rem)] md:bottom-auto md:top-3 md:h-1.5 md:w-auto md:translate-x-0 md:-translate-y-1/2" />
            {steps.map((s, i) => (
              <li key={s.title} className="relative flex gap-4 md:flex-col md:gap-3">
                <span
                  aria-hidden
                  className={`relative mt-0 size-6 shrink-0 rounded-full border-[5px] border-signal ${i === steps.length - 1 ? "bg-signal" : "bg-background"}`}
                />
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-extrabold leading-snug">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="hatlar" className="flex flex-col gap-6">
          <h2 id="hatlar" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Üç hat, {branches.length} dal
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {areas.map((a) => {
              const own = branches.filter((b) => b.areaId === a.id);
              return (
                <li key={a.id} style={lineStyle(a.id)} className="flex flex-col gap-3 rounded-xl border-t-8 border-line bg-card p-5">
                  <h3 className="text-xl font-extrabold">{a.name}</h3>
                  <p className="text-sm text-muted-foreground">{a.description}</p>
                  <p className="mt-auto text-sm font-bold text-line">{own.length} dal</p>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
