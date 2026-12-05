import { CalendarCheck, Map, Plug } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { getSession } from "@/lib/auth";

const features = [
  {
    icon: Map,
    title: "Kişisel yol haritası",
    text: "Bir dal seç, seviyeni belirle; konular sana göre sıralansın.",
  },
  {
    icon: CalendarCheck,
    title: "Haftalık görevler",
    text: "Ayırabildiğin saate göre günlük ve haftalık görevler, haftalık kontrol.",
  },
  {
    icon: Plug,
    title: "Kendi yapay zekân",
    text: "Claude veya ChatGPT'yi MCP ile bağla, planını sohbetten yönet.",
  },
];

export default async function Home() {
  const session = await getSession();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-4 py-16 sm:px-6">
      <section className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-primary">CE-Route</p>
        <h1 className="text-3xl font-bold leading-tight sm:text-5xl">
          Öğrenme yolunu planla, her hafta ilerle.
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">
          Bilgisayar mühendisliği öğrencileri için alan ve dal seçimi, seviye tespiti, yol haritası
          ve haftalık takip tek yerde.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          {session ? (
            <ButtonLink href="/panel">Panele git</ButtonLink>
          ) : (
            <>
              <ButtonLink href="/kayit">Ücretsiz başla</ButtonLink>
              <ButtonLink href="/giris" variant="secondary">
                Giriş yap
              </ButtonLink>
            </>
          )}
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-border bg-card p-6">
            <Icon aria-hidden className="mb-3 size-6 text-primary" />
            <h2 className="mb-1 font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
