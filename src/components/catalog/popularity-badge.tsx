import { Flame, Sparkles, TrendingUp, Target } from "lucide-react";
import { POPULARITY_LABEL } from "@/content/catalog";
import type { Popularity } from "@/content/types";
import { Badge } from "@/components/ui/badge";

const icons = { "cok-populer": Flame, populer: TrendingUp, yukselen: Sparkles, nis: Target };

export function PopularityBadge({ value }: { value: Popularity }) {
  const Icon = icons[value];
  return (
    <Badge tone={value === "cok-populer" ? "accent" : value === "yukselen" ? "success" : "neutral"}>
      <Icon aria-hidden className="size-3.5" />
      {POPULARITY_LABEL[value]}
    </Badge>
  );
}
