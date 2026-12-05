import type { LEVELS, POPULARITY, RESOURCE_TYPES } from "@/lib/constants";

export type Level = (typeof LEVELS)[number];
export type Popularity = (typeof POPULARITY)[number];

export type AreaContent = {
  id: string;
  name: string;
  description: string;
};

export type BranchSummary = {
  id: string;
  areaId: string;
  name: string;
  shortDescription: string;
  popularity: Popularity;
};

export type TopicContent = {
  /** Dal içinde benzersiz kısa ad; tam kimlik "dal.konu" olur */
  slug: string;
  title: string;
  description: string;
  level: Level;
  estimatedHours: number;
  optional?: boolean;
  /** Aynı daldaki konuların slug'ları */
  prerequisites?: string[];
  /** Görevlere bölünecek alt adımlar */
  subtasks: string[];
  resources: { title: string; url: string; type: (typeof RESOURCE_TYPES)[number] }[];
  /** "Rahatım" denirse sorulacak 1-2 kontrol sorusu */
  questions: { question: string; options: string[]; correctIndex: number; explanation?: string }[];
};

export type BranchContent = { branchId: string; topics: TopicContent[] };
