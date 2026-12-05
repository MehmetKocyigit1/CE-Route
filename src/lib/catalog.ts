import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { area, branch, topic } from "@/db/schema";

export async function getAreasWithBranches() {
  return db.query.area.findMany({
    orderBy: asc(area.sortOrder),
    with: { branches: { orderBy: asc(branch.sortOrder) } },
  });
}

export async function getBranchWithTopics(branchId: string) {
  return db.query.branch.findFirst({
    where: eq(branch.id, branchId),
    with: {
      area: true,
      topics: {
        orderBy: asc(topic.sortOrder),
        with: { resources: true, prerequisites: true, questions: true },
      },
    },
  });
}

export type BranchWithTopics = NonNullable<Awaited<ReturnType<typeof getBranchWithTopics>>>;
