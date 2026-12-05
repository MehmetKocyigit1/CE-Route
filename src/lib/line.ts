import type { CSSProperties } from "react";

/**
 * Metro hattı tasarımı: her alanın bir hat rengi var (design-system/MASTER.md).
 * Yeni alan eklenince buraya bir satır eklenir; eklenmezse varsayılan hat rengi kullanılır.
 */
const LINE_VARS: Record<string, string> = {
  "yapay-zeka": "var(--line-yz)",
  "siber-guvenlik": "var(--line-siber)",
  aglar: "var(--line-ag)",
};

export function lineColor(areaId: string | null | undefined) {
  return (areaId && LINE_VARS[areaId]) || "var(--line-default)";
}

/** Bir öğeye `--line` değişkeni verir; içindeki `bg-line`, `text-line`, `border-line` sınıfları bu rengi kullanır. */
export function lineStyle(areaId: string | null | undefined) {
  return { "--line": lineColor(areaId) } as CSSProperties;
}
