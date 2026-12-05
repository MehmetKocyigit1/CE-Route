import { ApiKeyForm, DeleteApiKeyButton } from "@/components/settings/api-key-form";
import { DeleteTokenButton } from "@/components/settings/delete-token-button";
import { TokenForm } from "@/components/settings/token-form";
import { Card } from "@/components/ui/card";
import { listAccessTokens } from "@/lib/access-tokens";
import { listApiKeys, PROVIDER_LABEL } from "@/lib/api-keys";
import { MCP_RESOURCE, requireUser } from "@/lib/auth";
import { listConnections } from "@/lib/oauth-connections";

export const metadata = { title: "Ayarlar · CE-Route" };

const dateFmt = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeZone: "Europe/Istanbul" });

export default async function AyarlarPage() {
  const user = await requireUser();
  const [tokens, connections, apiKeys] = await Promise.all([
    listAccessTokens(user.id),
    listConnections(user.id),
    listApiKeys(user.id),
  ]);
  const projectDir = process.cwd();

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Ayarlar</h1>
        <p className="text-muted-foreground">{user.email}</p>
      </header>

      <section aria-labelledby="uzak" className="flex flex-col gap-4">
        <div>
          <h2 id="uzak" className="text-xl font-extrabold">
            Yapay zekâ bağlantısı (uzak MCP)
          </h2>
          <p className="max-w-prose text-sm text-muted-foreground">
            Claude, ChatGPT gibi uygulamalarda &quot;özel bağlayıcı / connector ekle&quot; bölümüne bu adresi yaz. Uygulama seni
            CE-Route giriş ve izin sayfasına yönlendirir; anahtar kopyalaman gerekmez.
          </p>
        </div>
        <Card className="flex flex-col gap-4">
          <code className="break-all rounded-xl bg-muted px-3 py-2 font-mono text-sm">{MCP_RESOURCE}</code>
          {connections.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz bağlı uygulama yok.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {connections.map((c) => (
                <li key={c.clientId} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="font-medium">{c.name ?? c.clientId}</p>
                    <p className="text-xs text-muted-foreground">{dateFmt.format(c.createdAt)} tarihinde izin verildi</p>
                  </div>
                  <DeleteTokenButton id={c.clientId} name={c.name ?? "Uygulama"} kind="connection" />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      <section aria-labelledby="mcp" className="flex flex-col gap-4">
        <div>
          <h2 id="mcp" className="text-xl font-extrabold">
            Yapay zekâ bağlantısı (yerel MCP)
          </h2>
          <p className="max-w-prose text-sm text-muted-foreground">
            Siteyi kendi bilgisayarında çalıştırıyorsan Claude masaüstü uygulaması planına hesabının e-postasıyla
            bağlanır (aşağıdaki örnek). Bu yol yalnızca kendi bilgisayarın içindir. İstersen e-posta yerine kişisel
            anahtar da kullanabilirsin; anahtar sadece senin verine erişir ve istediğin zaman silinebilir.
          </p>
        </div>
        <Card className="flex flex-col gap-6">
          <TokenForm />
          {tokens.length > 0 && (
            <ul className="flex flex-col divide-y divide-border">
              {tokens.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      <code className="font-mono">{t.prefix}…</code> · {dateFmt.format(t.createdAt)} oluşturuldu
                      {t.lastUsedAt ? ` · son kullanım ${dateFmt.format(t.lastUsedAt)}` : " · henüz kullanılmadı"}
                    </p>
                  </div>
                  <DeleteTokenButton id={t.id} name={t.name} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="flex flex-col gap-3">
          <h3 className="font-semibold">Claude masaüstü uygulamasına ekleme</h3>
          <ol className="list-inside list-decimal space-y-1 text-sm text-muted-foreground">
            <li>Claude uygulamasında Ayarlar → Geliştirici → Yapılandırmayı düzenle&apos;yi aç.</li>
            <li>
              <code className="font-mono">claude_desktop_config.json</code> dosyasına aşağıdakini ekle (anahtarla bağlanacaksan <code className="font-mono">CE_ROUTE_EMAIL</code> yerine <code className="font-mono">CE_ROUTE_TOKEN</code> yaz).
            </li>
            <li>Claude uygulamasını yeniden başlat.</li>
          </ol>
          <pre className="overflow-x-auto rounded-xl bg-muted p-4 font-mono text-xs leading-relaxed">
{`{
  "mcpServers": {
    "ce-route": {
      "command": "npm",
      "args": ["run", "--silent", "--prefix", "${projectDir}", "mcp"],
      "env": { "CE_ROUTE_EMAIL": "${user.email}" }
    }
  }
}`}
          </pre>
        </Card>
      </section>
      <section aria-labelledby="yz-anahtar-baslik" id="yz-anahtar" className="flex scroll-mt-20 flex-col gap-4">
        <div>
          <h2 id="yz-anahtar-baslik" className="text-xl font-extrabold">
            Kendi API anahtarın (isteğe bağlı)
          </h2>
          <p className="max-w-prose text-sm text-muted-foreground">
            Claude veya OpenAI API anahtarın varsa buraya ekle; plan sayfasındaki &quot;YZ ile planı iyileştir&quot; düğmesi
            bunu kullanır. Ücreti anahtarın sahibi olarak sen ödersin. Anahtar şifreli saklanır, yalnızca istek anında
            sunucuda çözülür.
          </p>
        </div>
        <Card className="flex flex-col gap-6">
          <ApiKeyForm />
          {apiKeys.length > 0 && (
            <ul className="flex flex-col divide-y divide-border">
              {apiKeys.map((k) => (
                <li key={k.provider} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="font-medium">{PROVIDER_LABEL[k.provider]}</p>
                    <p className="text-xs text-muted-foreground">
                      <code className="font-mono">…{k.lastFour}</code> · {dateFmt.format(k.createdAt)} kaydedildi
                    </p>
                  </div>
                  <DeleteApiKeyButton provider={k.provider} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}
