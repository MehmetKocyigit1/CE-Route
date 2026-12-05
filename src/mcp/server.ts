/**
 * CE-Route MCP sunucusu: araç tanımları. Hem yerel (stdio) hem uzak (HTTP + OAuth) sürüm bu dosyayı kullanır.
 * Her araç sadece `userId` ile belirlenen kullanıcının verisine erişir.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { area, branch, plan, topic, topicAssessment } from "@/db/schema";
import { getClock } from "@/lib/clock";
import { today, weekStartOf } from "@/lib/dates";
import { estimateWeeks, GOAL_LABEL, SELF_LEVEL_LABEL, type SelfLevel } from "@/lib/planner";
import { getPlan, getPlans, reorderPlan } from "@/lib/plans";
import * as tasks from "@/lib/tasks";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-AA-GG biçiminde tarih");

function ok(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

function fail(e: unknown) {
  return { isError: true, content: [{ type: "text" as const, text: e instanceof Error ? e.message : String(e) }] };
}

async function resolvePlanId(userId: string, planId?: string) {
  if (planId) return planId;
  const plans = await getPlans(userId);
  if (plans.length === 0) throw new Error("Aktif plan yok. Önce sitede bir dal seçip seviye tespiti yap.");
  if (plans.length > 1)
    throw new Error(`Birden çok aktif plan var, plan_id belirt: ${plans.map((p) => `${p.id} (${p.branch.name})`).join(", ")}`);
  return plans[0].id;
}

export function createMcpServer(userId: string) {
  const server = new McpServer(
    { name: "ce-route", version: "1.0.0" },
    {
      instructions:
        "CE-Route kullanıcının kişisel öğrenme planını tutar. Tarihler YYYY-AA-GG, haftalar pazartesi başlar, saat dilimi Türkiye. " +
        "Planı değiştirirken yalnızca dalın sabit konu listesindeki konuları kullan. Önce plan_getir ile planı oku.",
    },
  );

  const tool = <S extends z.ZodRawShape>(
    name: string,
    description: string,
    shape: S,
    handler: (args: z.infer<z.ZodObject<S>>) => Promise<unknown>,
    readOnly = false,
  ) =>
    server.registerTool(
      name,
      { description, inputSchema: shape, annotations: { readOnlyHint: readOnly, openWorldHint: false } },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (async (args: any) => {
        try {
          return ok(await handler(args));
        } catch (e) {
          return fail(e);
        }
      }) as never,
    );

  tool(
    "plan_getir",
    "Kullanıcının aktif planlarını, ya da plan_id verilirse o planın hedefini, haftalık süresini, seviye tespiti sonucunu ve sıralı konularını (durumlarıyla) getirir.",
    { plan_id: z.string().uuid().optional() },
    async ({ plan_id }) => {
      if (!plan_id) {
        const plans = await getPlans(userId);
        return plans.map((p) => ({
          plan_id: p.id,
          dal: p.branch.name,
          dal_id: p.branchId,
          hedef: GOAL_LABEL[p.goal].title,
          haftalik_saat: p.weeklyHours,
          konu_sayisi: p.topics.length,
          biten_konu: p.topics.filter((t) => t.status === "bitti").length,
        }));
      }
      const p = await getPlan(userId, plan_id);
      if (!p) throw new Error("Plan bulunamadı");
      const assessment = await db.query.topicAssessment.findMany({
        where: and(eq(topicAssessment.planId, p.id), eq(topicAssessment.userId, userId)),
      });
      const a = new Map(assessment.map((x) => [x.topicId, x]));
      return {
        plan_id: p.id,
        dal: p.branch.name,
        hedef: GOAL_LABEL[p.goal].title,
        haftalik_saat: p.weeklyHours,
        calisma_gunleri: p.studyDays,
        baslangic: p.startDate,
        tahmini_kalan_hafta: estimateWeeks(p.topics, p.weeklyHours),
        konular: p.topics.map((t) => ({
          sira: t.position + 1,
          konu_id: t.topicId,
          baslik: t.topic.title,
          seviye: t.topic.level,
          durum: t.status,
          planlanan_saat: t.plannedHours,
          oz_degerlendirme: a.has(t.topicId) ? SELF_LEVEL_LABEL[a.get(t.topicId)!.selfLevel as SelfLevel] : null,
          kontrol_sorusu: a.get(t.topicId)?.quizTotal ? `${a.get(t.topicId)!.quizCorrect}/${a.get(t.topicId)!.quizTotal}` : null,
        })),
      };
    },
    true,
  );

  tool(
    "haftalik_gorevler",
    "Bir haftanın görevlerini güne göre getirir. hafta verilmezse bu hafta. Görev id'leri tamamlama/erteleme için kullanılır.",
    { plan_id: z.string().uuid().optional(), hafta: isoDate.optional().describe("Haftanın herhangi bir günü") },
    async ({ plan_id, hafta }) => {
      const pid = await resolvePlanId(userId, plan_id);
      const clock = await getClock(userId);
      const week = weekStartOf(hafta ?? today(clock), clock.weekStartsOn);
      const list = await tasks.getWeekTasks(userId, pid, week);
      return {
        plan_id: pid,
        hafta_baslangic: week,
        bugun: today(clock),
        gorevler: list.map((t) => ({
          gorev_id: t.id,
          baslik: t.title,
          konu: t.planTopic?.topic.title ?? null,
          gun: t.dueDate,
          dakika: t.estimatedMinutes,
          durum: t.status,
          kaynak: t.source,
          ertelenme: t.postponeCount,
        })),
      };
    },
    true,
  );

  tool(
    "bugunun_gorevleri",
    "Tüm aktif planlardaki bugünün (veya verilen günün) görevlerini getirir.",
    { gun: isoDate.optional() },
    async ({ gun }) => {
      const list = await tasks.getDayTasks(userId, gun);
      return list.map((t) => ({
        gorev_id: t.id,
        baslik: t.title,
        dal: t.plan.branch.name,
        konu: t.planTopic?.topic.title ?? null,
        dakika: t.estimatedMinutes,
        durum: t.status,
      }));
    },
    true,
  );

  tool(
    "gorevi_tamamla",
    "Görevi tamamlandı olarak işaretler (tamam=false ile geri alır). Konunun durumu otomatik güncellenir.",
    { gorev_id: z.string().uuid(), tamam: z.boolean().default(true) },
    async ({ gorev_id, tamam }) => {
      const t = await tasks.setTaskDone(userId, gorev_id, tamam);
      return { gorev_id, baslik: t.title, durum: t.status };
    },
  );

  tool(
    "gorev_ekle",
    "Plana yeni bir görev ekler (ör. tekrar, ek alıştırma). gun verilmezse bugün.",
    {
      plan_id: z.string().uuid().optional(),
      baslik: z.string().min(2).max(200),
      gun: isoDate.optional(),
      dakika: z.number().int().min(5).max(600).default(30),
      not: z.string().max(1000).optional(),
    },
    async ({ plan_id, baslik, gun, dakika, not }) => {
      const pid = await resolvePlanId(userId, plan_id);
      return tasks.addTask(userId, { planId: pid, title: baslik, dueDate: gun, estimatedMinutes: dakika, notes: not, source: "yz" });
    },
  );

  tool(
    "gorevi_ertele",
    "Görevi bir sonraki çalışma gününe ya da verilen güne erteler.",
    { gorev_id: z.string().uuid(), gun: isoDate.optional() },
    async ({ gorev_id, gun }) => tasks.postponeTask(userId, gorev_id, gun),
  );

  tool(
    "haftalik_ozet",
    "Haftanın özetini (biten, kalan, ertelenen, dakika) ve geçmiş haftalık kontrolleri getirir. kapat=true ile haftayı kapatır: özet kaydedilir, bitmeyenler taşınır, sonraki hafta planlanır.",
    {
      plan_id: z.string().uuid().optional(),
      hafta: isoDate.optional(),
      kapat: z.boolean().default(false),
      not: z.string().max(1000).optional(),
      yeni_haftalik_saat: z.number().int().min(1).max(60).optional(),
    },
    async ({ plan_id, hafta, kapat, not, yeni_haftalik_saat }) => {
      const pid = await resolvePlanId(userId, plan_id);
      const clock = await getClock(userId);
      const week = weekStartOf(hafta ?? today(clock), clock.weekStartsOn);
      if (kapat) return tasks.closeWeek(userId, pid, week, { note: not, newWeeklyHours: yeni_haftalik_saat });
      const [summary, reviews] = await Promise.all([tasks.weekSummary(userId, pid, week), tasks.getReviews(userId, pid)]);
      return { ...summary, gecmis_haftalar: reviews.map((r) => ({ hafta: r.weekStart, biten: r.tasksDone, toplam: r.tasksTotal, dakika: r.minutesDone, not: r.note, degisiklik: r.adjustment })) };
    },
  );

  tool(
    "plani_duzenle",
    "Planın konu sırasını dalın sabit konu listesi içinden yeniden düzenler. sira: konu_id listesi (yeni sırayla). Listede olmayan plan konuları atlanır; daldan yeni konu eklenebilir. Ön koşullar konudan önce gelmeli. Ayrıca haftalik_saat değiştirilebilir.",
    {
      plan_id: z.string().uuid().optional(),
      sira: z.array(z.string().max(120)).min(1).optional(),
      haftalik_saat: z.number().int().min(1).max(60).optional(),
    },
    async ({ plan_id, sira, haftalik_saat }) => {
      const pid = await resolvePlanId(userId, plan_id);
      if (haftalik_saat)
        await db.update(plan).set({ weeklyHours: haftalik_saat }).where(and(eq(plan.id, pid), eq(plan.userId, userId)));
      const p = sira ? await reorderPlan(userId, pid, sira) : await getPlan(userId, pid);
      if (!p) throw new Error("Plan bulunamadı");
      return {
        plan_id: p.id,
        haftalik_saat: p.weeklyHours,
        konular: p.topics.map((t) => ({ sira: t.position + 1, konu_id: t.topicId, baslik: t.topic.title, durum: t.status })),
        not: "Yeni sıra bir sonraki hafta planlanırken kullanılır.",
      };
    },
  );

  tool(
    "dal_listesi",
    "Alanları ve dalları listeler; dal_id verilirse o dalın sabit konu listesini (seviye, süre, ön koşul, alt adımlar, kaynaklar) getirir.",
    { dal_id: z.string().max(64).optional() },
    async ({ dal_id }) => {
      if (!dal_id) {
        const areas = await db.query.area.findMany({ orderBy: asc(area.sortOrder), with: { branches: { orderBy: asc(branch.sortOrder) } } });
        return areas.map((a) => ({
          alan: a.name,
          dallar: a.branches.map((b) => ({ dal_id: b.id, ad: b.name, aciklama: b.shortDescription, populerlik: b.popularity, hazir: b.isReady })),
        }));
      }
      const b = await db.query.branch.findFirst({
        where: eq(branch.id, dal_id),
        with: { topics: { orderBy: asc(topic.sortOrder), with: { prerequisites: true, resources: true } } },
      });
      if (!b) throw new Error("Dal bulunamadı");
      return {
        dal_id: b.id,
        ad: b.name,
        konular: b.topics.map((t) => ({
          konu_id: t.id,
          baslik: t.title,
          aciklama: t.description,
          seviye: t.level,
          saat: t.estimatedHours,
          istege_bagli: t.isOptional,
          on_kosullar: t.prerequisites.map((p) => p.prerequisiteId),
          alt_adimlar: t.subtasks,
          kaynaklar: t.resources.map((r) => ({ baslik: r.title, url: r.url })),
        })),
      };
    },
    true,
  );

  return server;
}
