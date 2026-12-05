"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function ConsentButtons() {
  const [pending, setPending] = useState<"evet" | "hayir" | null>(null);
  const [error, setError] = useState<string>();

  async function decide(accept: boolean) {
    setPending(accept ? "evet" : "hayir");
    setError(undefined);
    const { data, error } = await authClient.oauth2.consent({ accept });
    if (error) {
      setPending(null);
      setError(error.message ?? "İşlem tamamlanamadı, tekrar deneyin.");
      return;
    }
    if (data?.url) window.location.href = data.url;
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" disabled={pending !== null} onClick={() => decide(false)}>
          {pending === "hayir" ? "Reddediliyor..." : "Reddet"}
        </Button>
        <Button disabled={pending !== null} onClick={() => decide(true)}>
          {pending === "evet" ? "İzin veriliyor..." : "İzin ver"}
        </Button>
      </div>
    </div>
  );
}
