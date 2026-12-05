/**
 * Katalog içeriğini (alanlar, dallar, konular) veritabanına aktarır.
 * Çalıştırma: npm run db:seed  (tekrar tekrar çalıştırılabilir; kullanıcı verisine dokunmaz)
 */
import "dotenv/config";
import { inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../src/db/schema";
import { areas, branchContents, branches, topicId } from "../src/content";
import { validateContent } from "../src/content/validate";

async function main() {
  const errors = validateContent(branches, branchContents);
  if (errors.length) {
    console.error("İçerik hataları:\n- " + errors.join("\n- "));
    process.exit(1);
  }

  const conn = await mysql.createConnection({
    uri: process.env.DATABASE_URL!,
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined,
  });
  const db = drizzle(conn, { schema, mode: "default" });
  const readyBranches = new Set(branchContents.map((c) => c.branchId));

  await db.transaction(async (tx) => {
    for (const [i, a] of areas.entries()) {
      await tx
        .insert(schema.area)
        .values({ ...a, sortOrder: i })
        .onDuplicateKeyUpdate({ set: { name: a.name, description: a.description, sortOrder: i } });
    }
    for (const [i, b] of branches.entries()) {
      const row = { ...b, isReady: readyBranches.has(b.id), sortOrder: i };
      await tx.insert(schema.branch).values(row).onDuplicateKeyUpdate({ set: row });
    }

    for (const c of branchContents) {
      const ids = c.topics.map((t) => topicId(c.branchId, t.slug));
      for (const [i, t] of c.topics.entries()) {
        const row = {
          id: topicId(c.branchId, t.slug),
          branchId: c.branchId,
          title: t.title,
          description: t.description,
          level: t.level,
          estimatedHours: t.estimatedHours,
          isOptional: t.optional ?? false,
          subtasks: t.subtasks,
          sortOrder: i,
        };
        await tx.insert(schema.topic).values(row).onDuplicateKeyUpdate({ set: row });
      }
      // Konuya bağlı alt kayıtları baştan yaz (kullanıcı verisi bunlara bağlı değil)
      await tx.delete(schema.topicPrerequisite).where(inArray(schema.topicPrerequisite.topicId, ids));
      await tx.delete(schema.topicResource).where(inArray(schema.topicResource.topicId, ids));
      await tx.delete(schema.checkQuestion).where(inArray(schema.checkQuestion.topicId, ids));
      for (const t of c.topics) {
        const id = topicId(c.branchId, t.slug);
        if (t.prerequisites?.length)
          await tx.insert(schema.topicPrerequisite).values(
            t.prerequisites.map((p) => ({ topicId: id, prerequisiteId: topicId(c.branchId, p) })),
          );
        if (t.resources.length)
          await tx.insert(schema.topicResource).values(t.resources.map((r) => ({ ...r, topicId: id })));
        if (t.questions.length)
          await tx.insert(schema.checkQuestion).values(
            t.questions.map((q) => ({ ...q, explanation: q.explanation ?? null, topicId: id })),
          );
      }
    }
  });

  const [[counts]] = (await conn.query(
    "SELECT (SELECT COUNT(*) FROM area) a, (SELECT COUNT(*) FROM branch) b, (SELECT COUNT(*) FROM topic) t, (SELECT COUNT(*) FROM check_question) q",
  )) as unknown as [[{ a: number; b: number; t: number; q: number }]];
  console.log(`Tamam: ${counts.a} alan, ${counts.b} dal, ${counts.t} konu, ${counts.q} kontrol sorusu.`);
  await conn.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
