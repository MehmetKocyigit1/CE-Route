"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import { deleteTokenAction, revokeConnectionAction } from "@/app/(app)/ayarlar/actions";

export function DeleteTokenButton({ id, name, kind = "token" }: { id: string; name: string; kind?: "token" | "connection" }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={kind === "token" ? `${name} anahtarını sil` : `${name} bağlantısını kaldır`}
      onClick={() => start(() => (kind === "token" ? deleteTokenAction(id) : revokeConnectionAction(id)))}
      className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
    >
      <Trash2 aria-hidden className="size-5" />
    </button>
  );
}
