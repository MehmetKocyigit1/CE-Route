"use client";

import { Save, Trash2 } from "lucide-react";
import { useActionState, useTransition } from "react";
import { deleteApiKeyAction, saveApiKeyAction } from "@/app/(app)/ayarlar/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

const LABEL = { anthropic: "Claude (Anthropic)", openai: "ChatGPT (OpenAI)" } as const;
type Provider = keyof typeof LABEL;

export function ApiKeyForm() {
  const [state, action, pending] = useActionState(saveApiKeyAction, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="ai-provider" className="text-sm font-medium">
          Sağlayıcı
        </label>
        <select
          id="ai-provider"
          name="provider"
          defaultValue="anthropic"
          className="min-h-11 cursor-pointer rounded-xl border border-border bg-card px-3 text-base outline-none focus:border-primary"
        >
          {(Object.keys(LABEL) as Provider[]).map((p) => (
            <option key={p} value={p}>
              {LABEL[p]}
            </option>
          ))}
        </select>
      </div>
      <Field
        id="ai-key"
        name="key"
        type="password"
        autoComplete="off"
        spellCheck={false}
        label="API anahtarı"
        placeholder="sk-ant-..."
        error={state.error}
        hint="Anahtar şifrelenip saklanır; bir daha ekranda gösterilmez."
      />
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          <Save aria-hidden className="size-4" /> {pending ? "Kaydediliyor..." : "Kaydet"}
        </Button>
        {state.ok && (
          <p role="status" className="text-sm font-medium text-success">
            Anahtar kaydedildi.
          </p>
        )}
      </div>
    </form>
  );
}

export function DeleteApiKeyButton({ provider }: { provider: Provider }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`${LABEL[provider]} anahtarını sil`}
      onClick={() => start(() => deleteApiKeyAction(provider))}
      className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
    >
      <Trash2 aria-hidden className="size-5" />
    </button>
  );
}
