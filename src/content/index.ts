import agTemelleri from "./branches/ag-temelleri";
import llmUygulamalari from "./branches/llm-uygulamalari";
import yzAjanlari from "./branches/yz-ajanlari";
import type { BranchContent } from "./types";

export { areas, branches } from "./catalog";

/** Konu listesi hazır olan dallar. Yeni dal içeriği eklenince buraya da eklenir. */
export const branchContents: BranchContent[] = [yzAjanlari, llmUygulamalari, agTemelleri];

export const topicId = (branchId: string, slug: string) => `${branchId}.${slug}`;
