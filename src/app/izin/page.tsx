import { eq } from "drizzle-orm";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ConsentButtons } from "@/components/oauth/consent-buttons";
import { Card } from "@/components/ui/card";
import { db } from "@/db";
import { oauthClient } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Bağlantı izni · CE-Route" };

const SCOPE_TEXT: Record<string, string> = {
  openid: "Hesabını tanıma",
  profile: "Adını görme",
  email: "E-posta adresini görme",
  offline_access: "Sen çevrimdışıyken de bağlı kalma (yenileme anahtarı)",
};

export default async function IzinPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const { client_id, scope } = await searchParams;
  const client = client_id ? await db.query.oauthClient.findFirst({ where: eq(oauthClient.clientId, client_id) }) : null;
  const name = client?.name ?? client_id ?? "Bilinmeyen uygulama";
  const scopes = (scope ?? "").split(" ").filter(Boolean);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <Link href="/" className="text-lg font-bold text-primary">
        CE-Route
      </Link>
      <Card className="flex flex-col gap-5">
        <div className="flex items-start gap-3">
          <ShieldCheck aria-hidden className="mt-1 size-6 shrink-0 text-primary" />
          <div>
            <h1 className="text-xl font-bold">{name} bağlanmak istiyor</h1>
            <p className="text-sm text-muted-foreground">{user.email} hesabı adına</p>
          </div>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="font-medium">İzin verirsen bu uygulama:</p>
          <ul className="list-inside list-disc space-y-1 text-muted-foreground">
            <li>Planını, görevlerini ve haftalık özetini okuyabilir</li>
            <li>Görev ekleyebilir, tamamlayabilir, erteleyebilir ve planını sabit konu listesi içinde düzenleyebilir</li>
            {scopes.filter((s) => SCOPE_TEXT[s]).map((s) => (
              <li key={s}>{SCOPE_TEXT[s]}</li>
            ))}
          </ul>
          <p className="text-muted-foreground">Başka kullanıcıların verisine erişemez. Bağlantıyı istediğin zaman Ayarlar&apos;dan kaldırabilirsin.</p>
        </div>
        <ConsentButtons />
      </Card>
    </main>
  );
}
