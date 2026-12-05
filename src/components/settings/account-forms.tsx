"use client";

import { Download, KeyRound, LogOut, Monitor, Moon, Save, Sun, Trash2 } from "lucide-react";
import { useActionState, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import {
  changePasswordAction,
  deleteAccountAction,
  revokeOtherSessionsAction,
  revokeSessionAction,
  updateProfileAction,
} from "@/app/(app)/ayarlar/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { applyTheme, readTheme, subscribeTheme, type Theme } from "@/lib/theme";

const noop = () => () => {};

const selectClass =
  "min-h-11 w-full cursor-pointer rounded-xl border border-border bg-card px-3 text-base outline-none focus:border-primary";

function Changes({ changes }: { changes?: string[] }) {
  if (!changes) return null;
  return (
    <div role="status" className="rounded-xl bg-success/15 p-3 text-sm text-success">
      {changes.length === 0 ? (
        <p className="font-semibold">Değişiklik yok.</p>
      ) : (
        <ul className="list-inside list-disc">
          {changes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProfileForm({
  name,
  timezone,
  weekStartsOn,
  timezones,
}: {
  name: string;
  timezone: string;
  weekStartsOn: number;
  timezones: string[];
}) {
  const [state, action, pending] = useActionState(updateProfileAction, {});
  const tzRef = useRef<HTMLSelectElement>(null);
  const browserTz = useSyncExternalStore(
    noop,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => null,
  );
  const deviceTz = browserTz && browserTz !== timezone && timezones.includes(browserTz) ? browserTz : null;

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field id="pf-name" name="name" label="Adın" defaultValue={name} maxLength={80} required autoComplete="name" />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="pf-tz" className="text-sm font-medium">
          Saat dilimi
        </label>
        <select id="pf-tz" name="timezone" defaultValue={timezone} ref={tzRef} className={selectClass} aria-describedby="pf-tz-ipucu">
          {timezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <p id="pf-tz-ipucu" className="text-sm text-muted-foreground">
          &quot;Bugün&quot; ve günlük görevler bu saate göre değişir.{" "}
          {deviceTz && (
            <button
              type="button"
              className="cursor-pointer font-semibold text-foreground underline underline-offset-2"
              onClick={() => tzRef.current && (tzRef.current.value = deviceTz)}
            >
              Cihazının saat dilimini kullan ({deviceTz})
            </button>
          )}
        </p>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">Hafta hangi gün başlasın?</legend>
        <div className="flex flex-wrap gap-2">
          {[
            { v: 0, label: "Pazartesi" },
            { v: 6, label: "Pazar" },
          ].map(({ v, label }) => (
            <label
              key={v}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border px-4 has-[:checked]:border-primary has-[:checked]:font-semibold"
            >
              <input type="radio" name="weekStartsOn" value={v} defaultChecked={v === weekStartsOn} className="accent-[var(--primary)]" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Changes changes={state.changes} />
      <div>
        <Button type="submit" disabled={pending}>
          <Save aria-hidden className="size-4" /> {pending ? "Kaydediliyor..." : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "sistem", label: "Sistem", icon: Monitor },
  { value: "acik", label: "Açık", icon: Sun },
  { value: "koyu", label: "Koyu", icon: Moon },
];

export function ThemePicker() {
  const theme = useSyncExternalStore<Theme | null>(subscribeTheme, readTheme, () => null);
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">Tema</legend>
      <div className="grid grid-cols-3 gap-2 sm:max-w-md">
        {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
          <label
            key={value}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border px-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:font-semibold has-[:checked]:text-on-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"
          >
            <input
              type="radio"
              name="tema"
              value={value}
              checked={theme === value}
              onChange={() => applyTheme(value)}
              className="sr-only"
            />
            <Icon aria-hidden className="size-4" /> {label}
          </label>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">Seçim bu cihazda saklanır. &quot;Sistem&quot; cihazının açık/koyu ayarını izler.</p>
    </fieldset>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);
  return (
    <form ref={formRef} action={action} className="flex flex-col gap-4">
      <Field id="pw-current" name="currentPassword" type="password" label="Şu anki şifre" autoComplete="current-password" required />
      <Field
        id="pw-new"
        name="newPassword"
        type="password"
        label="Yeni şifre"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
        hint="En az 8 karakter."
      />
      <Field id="pw-confirm" name="confirm" type="password" label="Yeni şifre (tekrar)" autoComplete="new-password" required />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" name="revokeOthers" defaultChecked className="size-4 accent-[var(--primary)]" />
        Diğer cihazlardaki oturumları kapat
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="text-sm font-medium text-success">
          Şifren değişti.
        </p>
      )}
      <div>
        <Button type="submit" disabled={pending}>
          <KeyRound aria-hidden className="size-4" /> {pending ? "Değiştiriliyor..." : "Şifreyi değiştir"}
        </Button>
      </div>
    </form>
  );
}

export function RevokeSessionButton({ id, device }: { id: string; device: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`${device} oturumunu kapat`}
      onClick={() => start(() => revokeSessionAction(id))}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
    >
      <LogOut aria-hidden className="size-5" />
    </button>
  );
}

export function RevokeOthersButton() {
  const [pending, start] = useTransition();
  return (
    <Button variant="secondary" disabled={pending} onClick={() => start(() => revokeOtherSessionsAction())}>
      <LogOut aria-hidden className="size-4" /> {pending ? "Kapatılıyor..." : "Diğer bütün cihazlardan çık"}
    </Button>
  );
}

export function ExportButton() {
  return (
    <a href="/ayarlar/disa-aktar" download className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-bold text-foreground transition-colors hover:bg-muted">
      <Download aria-hidden className="size-4" /> Verimi indir (JSON)
    </a>
  );
}

export function DeleteAccountForm({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  // Onay alanı kontrollü: hata sonrası form sıfırlansa da yazılan e-posta kalır
  const [confirm, setConfirm] = useState("");
  const [state, action, pending] = useActionState(deleteAccountAction, {});
  if (!open)
    return (
      <div>
        <Button variant="danger" onClick={() => setOpen(true)}>
          <Trash2 aria-hidden className="size-4" /> Hesabımı sil
        </Button>
      </div>
    );
  return (
    <form action={action} className="flex flex-col gap-4 rounded-xl border border-destructive/50 p-4">
      <p className="text-sm font-semibold text-destructive">
        Bu işlem geri alınamaz. Planların, görevlerin, haftalık özetlerin, API anahtarların ve YZ bağlantıların kalıcı olarak silinir.
      </p>
      <Field id="del-pw" name="password" type="password" label="Şifren" autoComplete="current-password" required />
      <Field
        id="del-confirm"
        name="confirm"
        label={`Onay için e-posta adresini yaz: ${email}`}
        autoComplete="off"
        spellCheck={false}
        required
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="danger" disabled={pending}>
          <Trash2 aria-hidden className="size-4" /> {pending ? "Siliniyor..." : "Hesabımı kalıcı olarak sil"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Vazgeç
        </Button>
      </div>
    </form>
  );
}
