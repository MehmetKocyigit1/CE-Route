import {
  DeleteAccountForm,
  ExportButton,
  PasswordForm,
  ProfileForm,
  RevokeOthersButton,
  RevokeSessionButton,
  ThemePicker,
} from "@/components/settings/account-forms";
import { describeDevice, listSessions } from "@/lib/account";
import { clockOf } from "@/lib/clock";
import { ApiKeyForm, DeleteApiKeyButton } from "@/components/settings/api-key-form";
import { DeleteTokenButton } from "@/components/settings/delete-token-button";
import { TokenForm } from "@/components/settings/token-form";
import { Card } from "@/components/ui/card";
import { listAccessTokens } from "@/lib/access-tokens";
import { listApiKeys, PROVIDER_LABEL } from "@/lib/api-keys";
import { getSession, MCP_RESOURCE, requireUser } from "@/lib/auth";
import { listConnections } from "@/lib/oauth-connections";

export const metadata = { title: "Ayarlar · CE-Route" };

const SECTIONS = [
  { id: "profil", label: "Profil" },
  { id: "gorunum", label: "Görünüm" },
  { id: "guvenlik", label: "Güvenlik" },
  { id: "yz", label: "Yapay zekâ" },
  { id: "veriler", label: "Verilerin" },
];

const h2 = "text-xl font-extrabold";
const sectionClass = "flex scroll-mt-20 flex-col gap-4";

export default async function AyarlarPage() {
  const user = await requireUser();
  const current = await getSession();
  const clock = clockOf(user);
  const dateFmt = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeZone: clock.timezone });
  const timeFmt = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: clock.timezone });
  const [tokens, connections, apiKeys, sessions] = await Promise.all([
    listAccessTokens(user.id),
    listConnections(user.id),
    listApiKeys(user.id),
    listSessions(user.id),
  ]);
  const timezones = Intl.supportedValuesOf("timeZone");
  if (!timezones.includes(clock.timezone)) timezones.unshift(clock.timezone);
  const projectDir = process.cwd();

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Ayarlar</h1>
        <p className="text-muted-foreground">{user.email}</p>
        <nav aria-label="Ayar bölümleri" className="mt-4 flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm font-semibold hover:bg-muted">
              {s.label}
            </a>
          ))}
        </nav>
      </header>

      <section aria-labelledby="profil-baslik" id="profil" className={sectionClass}>
        <h2 id="profil-baslik" className={h2}>
          Profil
        </h2>
        <Card>
          <ProfileForm name={user.name} timezone={clock.timezone} weekStartsOn={clock.weekStartsOn} timezones={timezones} />
        </Card>
      </section>

      <section aria-labelledby="gorunum-baslik" id="gorunum" className={sectionClass}>
        <h2 id="gorunum-baslik" className={h2}>
          Görünüm
        </h2>
        <Card className="flex flex-col gap-4">
          <ThemePicker />
          <div className="flex flex-col gap-1 border-t border-border pt-4">
            <h3 className="font-semibold">Telefona uygulama gibi kur</h3>
            <p className="text-sm text-muted-foreground">
              Android&apos;de Chrome menüsünden &quot;Uygulamayı yükle&quot;, iPhone&apos;da Safari&apos;de Paylaş → &quot;Ana Ekrana Ekle&quot;.
              CE-Route ana ekranında kendi simgesiyle, tam ekran açılır.
            </p>
          </div>
        </Card>
      </section>

      <section aria-labelledby="guvenlik-baslik" id="guvenlik" className={sectionClass}>
        <h2 id="guvenlik-baslik" className={h2}>
          Güvenlik
        </h2>
        <Card className="flex flex-col gap-4">
          <h3 className="font-semibold">Şifre değiştir</h3>
          <PasswordForm />
        </Card>
        <Card className="flex flex-col gap-4">
          <div>
            <h3 className="font-semibold">Açık oturumlar</h3>
            <p className="text-sm text-muted-foreground">Tanımadığın bir oturum görürsen kapat ve şifreni değiştir.</p>
          </div>
          <ul className="flex flex-col divide-y divide-border">
            {sessions.map((s) => {
              const device = describeDevice(s.userAgent);
              const isCurrent = s.id === current?.session.id;
              return (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {device}
                      {isCurrent && <span className="ml-2 rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">Bu cihaz</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Son etkinlik {timeFmt.format(s.updatedAt)}
                      {s.ipAddress ? ` · ${s.ipAddress}` : ""}
                    </p>
                  </div>
                  {!isCurrent && <RevokeSessionButton id={s.id} device={device} />}
                </li>
              );
            })}
          </ul>
          {sessions.length > 1 && (
            <div>
              <RevokeOthersButton />
            </div>
          )}
        </Card>
      </section>

      <section aria-labelledby="uzak" id="yz" className={sectionClass}>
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

      <section aria-labelledby="veriler-baslik" id="veriler" className={sectionClass}>
        <h2 id="veriler-baslik" className={h2}>
          Verilerin
        </h2>
        <Card className="flex flex-col gap-3">
          <h3 className="font-semibold">Verini indir</h3>
          <p className="text-sm text-muted-foreground">
            Planların, seviye tespitin, görevlerin, haftalık özetlerin, tekrarların ve bağlantıların tek bir JSON dosyasında. Şifren ve API
            anahtarlarının kendisi dosyaya konmaz.
          </p>
          <div>
            <ExportButton />
          </div>
        </Card>
        <Card className="flex flex-col gap-3 border-destructive/40">
          <h3 className="font-semibold text-destructive">Hesabı sil</h3>
          <p className="text-sm text-muted-foreground">
            Hesabın ve ona bağlı bütün veriler hemen ve kalıcı olarak silinir. İstersen önce verini indir.
          </p>
          <DeleteAccountForm email={user.email} />
        </Card>
      </section>
    </div>
  );
}
