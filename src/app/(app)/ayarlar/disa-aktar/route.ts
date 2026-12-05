import { exportUserData } from "@/lib/account";
import { getSession } from "@/lib/auth";

/** Verini indir (KVKK): oturumdaki kullanıcının bütün verisi JSON dosyası olarak */
export async function GET() {
  const s = await getSession();
  if (!s) return new Response("Giriş gerekli", { status: 401 });
  const data = await exportUserData(s.user.id);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="ce-route-verilerim-${day}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
