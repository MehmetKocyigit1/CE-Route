// Adım 8 uçtan uca deneme: şifreleme, anahtar kaydı, öneri uygulama (gerçek API çağrısı yapmadan)
import "dotenv/config";
import assert from "node:assert/strict";

const { decryptSecret, encryptSecret } = await import("../src/lib/secret-box");
const keys = await import("../src/lib/api-keys");
const { applyAdvice, buildAdviceInput, improvePlan } = await import("../src/lib/ai/improve");
const { db } = await import("../src/db");
const { plan, task, apiKey } = await import("../src/db/schema");
const { eq, and } = await import("drizzle-orm");

const enc = encryptSecret("sk-ant-deneme-1234567890abcdefghij");
assert.notEqual(enc, "sk-ant-deneme-1234567890abcdefghij");
assert.equal(decryptSecret(enc), "sk-ant-deneme-1234567890abcdefghij");
const [iv, tag, data] = enc.split(".");
const bad = Buffer.from(data, "base64");
bad[0] ^= 1;
assert.throws(() => decryptSecret([iv, tag, bad.toString("base64")].join(".")));
console.log("✓ şifreleme");

const p = await db.query.plan.findFirst({ where: eq(plan.status, "aktif") });
assert.ok(p, "aktif plan yok");
const uid = p.userId;
await keys.saveApiKey(uid, "anthropic", "sk-ant-gecersiz-anahtar-0000000000000000");
const row = await db.query.apiKey.findFirst({ where: and(eq(apiKey.userId, uid), eq(apiKey.provider, "anthropic")) });
assert.ok(row && !row.encryptedKey.includes("sk-ant"));
assert.equal(await keys.getDecryptedKey(uid, "anthropic"), "sk-ant-gecersiz-anahtar-0000000000000000");
assert.equal(await keys.getDecryptedKey("baska-kullanici", "anthropic"), null);
console.log("✓ anahtar şifreli kaydedildi, sadece sahibi çözebiliyor");

const input = await buildAdviceInput(uid, p.id);
console.log(`  plan: ${input.branchTitle}, ${input.currentOrder.length} konu sırada, ${input.topics.length} dal konusu`);

// Ön koşula aykırı öneri: hiçbir şey değişmemeli
const reversed = [...input.currentOrder].reverse();
await assert.rejects(
  applyAdvice(uid, p.id, input, { siralama: reversed, aciklama: "ters", ek_gorevler: [] }, "anthropic"),
  /kurallara uymadı/,
);
const after1 = await buildAdviceInput(uid, p.id);
assert.deepEqual(after1.currentOrder, input.currentOrder);
console.log("✓ ön koşula aykırı öneri reddedildi, plan aynı kaldı");

// Geçerli öneri: aynı sıra, son konuyu çıkar + 1 görev
const removedId = input.currentOrder.at(-1)!;
const res = await applyAdvice(
  uid,
  p.id,
  input,
  { siralama: input.currentOrder.slice(0, -1), aciklama: "Son konu şimdilik gerekmez.", ek_gorevler: [{ baslik: "YZ deneme görevi", dakika: 40, not: "" }] },
  "anthropic",
);
console.log("  sonuç:", res);
assert.equal(res.removed.length, 1);
assert.equal(res.tasksAdded, 1);
const t = await db.query.task.findFirst({ where: and(eq(task.planId, p.id), eq(task.title, "YZ deneme görevi")) });
assert.equal(t?.source, "yz");
assert.equal(t?.estimatedMinutes, 45);
console.log("✓ geçerli öneri uygulandı, görev YZ etiketiyle eklendi");

// Geri al: eski sırayı yükle
await applyAdvice(uid, p.id, await buildAdviceInput(uid, p.id), { siralama: input.currentOrder, aciklama: "", ek_gorevler: [] }, "anthropic");
await db.delete(task).where(eq(task.id, t!.id));
assert.ok((await buildAdviceInput(uid, p.id)).currentOrder.includes(removedId));
console.log("✓ geri alındı");

// Geçersiz anahtarla gerçek çağrı: anlaşılır hata dönmeli
try {
  await improvePlan(uid, p.id, "anthropic");
  console.log("? beklenmedik başarı");
} catch (e) {
  console.log("✓ geçersiz anahtar hatası:", (e as Error).message);
}
await keys.deleteApiKey(uid, "anthropic");
await assert.rejects(improvePlan(uid, p.id, "openai"), /kayıtlı değil/);
console.log("✓ anahtar silindi; anahtarsız istek anlaşılır hata veriyor");
process.exit(0);
