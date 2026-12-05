import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Giriş yap · CE-Route" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  // OAuth (uzak MCP) akışında imzalı sorgu gelir; o durumda giriş formu gösterilir
  const oauth = Boolean(params.sig && params.client_id);
  if (!oauth && (await getSession())) redirect("/panel");
  const query = oauth ? new URLSearchParams(params as Record<string, string>).toString() : undefined;
  return <AuthForm mode="giris" oauthQuery={query} />;
}
