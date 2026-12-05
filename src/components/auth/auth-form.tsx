"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

const errorText: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E-posta veya şifre hatalı.",
  USER_ALREADY_EXISTS: "Bu e-posta ile zaten bir hesap var.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Bu e-posta ile zaten bir hesap var.",
  PASSWORD_TOO_SHORT: "Şifre en az 8 karakter olmalı.",
  INVALID_EMAIL: "Geçerli bir e-posta girin.",
};

export function AuthForm({ mode, oauthQuery }: { mode: "giris" | "kayit"; oauthQuery?: string }) {
  const oauth = Boolean(oauthQuery);
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const isSignUp = mode === "kayit";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();
    if (isSignUp && password.length < 8) {
      setError("Şifre en az 8 karakter olmalı.");
      return;
    }
    setPending(true);
    const { data, error } = isSignUp
      ? await authClient.signUp.email({ email, password, name })
      : await authClient.signIn.email({ email, password });
    setPending(false);
    if (error) {
      setError(
        (error.code && errorText[error.code]) ?? error.message ?? "Bir sorun oluştu, tekrar deneyin.",
      );
      return;
    }
    // Uzak MCP (OAuth) akışından gelindiyse Better Auth bir sonraki adresi döner (izin sayfası / istemci)
    const next = data && typeof data === "object" && "url" in data ? (data as { url?: string }).url : undefined;
    if (next) {
      window.location.href = next;
      return;
    }
    router.replace("/panel");
    router.refresh();
  }

  return (
    <Card>
      <h1 className="mb-1 text-3xl font-extrabold tracking-tight">{isSignUp ? "Hesap oluştur" : "Giriş yap"}</h1>
      {oauth && (
        <p className="mb-4 rounded-xl bg-primary/10 px-3 py-2 text-sm text-primary">
          Bir yapay zekâ uygulaması CE-Route hesabına bağlanmak istiyor. Devam etmek için giriş yap.
        </p>
      )}
      <p className="mb-6 text-sm text-muted-foreground">
        {isSignUp
          ? "Yol haritanı oluşturmak için ücretsiz bir hesap aç."
          : "Planına ve görevlerine devam et."}
      </p>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {isSignUp && (
          <Field id="name" name="name" label="Ad" autoComplete="name" required maxLength={80} />
        )}
        <Field id="email" name="email" type="email" label="E-posta" autoComplete="email" required />
        <Field
          id="password"
          name="password"
          type="password"
          label="Şifre"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          hint={isSignUp ? "En az 8 karakter." : undefined}
          required
          minLength={8}
        />
        {error && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Bekleyin..." : isSignUp ? "Kayıt ol" : "Giriş yap"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isSignUp ? "Zaten hesabın var mı? " : "Hesabın yok mu? "}
        <Link href={(isSignUp ? "/giris" : "/kayit") + (oauthQuery ? `?${oauthQuery}` : "")} className="font-semibold text-primary underline-offset-4 hover:underline">
          {isSignUp ? "Giriş yap" : "Kayıt ol"}
        </Link>
      </p>
    </Card>
  );
}
