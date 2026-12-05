import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Panel · CE-Route" };

export default async function PanelPage() {
  const user = await requireUser();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Merhaba, {user.name}</h1>
      <Card className="flex flex-col items-start gap-4">
        <p className="text-muted-foreground">Henüz bir planın yok. Bir dal seçerek başla.</p>
        <ButtonLink href="/kesfet">Dalları keşfet</ButtonLink>
      </Card>
    </div>
  );
}
