"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import { deleteTokenAction } from "@/app/(app)/ayarlar/actions";

export function DeleteTokenButton({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`${name} anahtarını sil`}
      onClick={() => start(() => deleteTokenAction(id))}
      className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
    >
      <Trash2 aria-hidden className="size-5" />
    </button>
  );
}
