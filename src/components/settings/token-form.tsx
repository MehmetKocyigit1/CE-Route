"use client";

import { Check, Copy, KeyRound } from "lucide-react";
import { useActionState, useState } from "react";
import { createTokenAction } from "@/app/(app)/ayarlar/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export function TokenForm() {
  const [state, action, pending] = useActionState(createTokenAction, {});
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Field id="token-name" name="name" label="Anahtar adı" placeholder="Claude masaüstü" maxLength={80} error={state.error} />
        </div>
        <Button type="submit" disabled={pending}>
          <KeyRound aria-hidden className="size-4" /> {pending ? "Oluşturuluyor..." : "Anahtar oluştur"}
        </Button>
      </form>
      {state.token && (
        <div role="status" className="flex flex-col gap-2 rounded-xl border border-success/40 bg-success/10 p-4">
          <p className="text-sm font-semibold">Anahtarın hazır. Bunu sadece şimdi görebilirsin, bir yere kopyala.</p>
          <div className="flex items-center gap-2">
            <code data-testid="new-token" className="min-w-0 flex-1 break-all rounded-lg bg-card px-3 py-2 font-mono text-sm">
              {state.token}
            </code>
            <Button
              type="button"
              variant="secondary"
              aria-label="Anahtarı kopyala"
              onClick={async () => {
                await navigator.clipboard.writeText(state.token!);
                setCopied(true);
              }}
            >
              {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
