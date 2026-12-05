import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssessmentWizard } from "@/components/assessment/assessment-wizard";
import { getBranchWithTopics } from "@/lib/catalog";

export const metadata = { title: "Seviye tespiti · CE-Route" };

export default async function SeviyePage({ params }: { params: Promise<{ dal: string }> }) {
  const { dal } = await params;
  const branch = await getBranchWithTopics(dal);
  if (!branch || !branch.isReady) notFound();

  // Doğru cevaplar istemciye gönderilmez; puanlama sunucuda yapılır.
  const topics = branch.topics.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    level: t.level,
    questions: t.questions.map((q) => ({ id: q.id, question: q.question, options: q.options })),
  }));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link href={`/kesfet/${branch.id}`} className="flex min-h-11 w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" /> {branch.name}
      </Link>
      <header>
        <p className="text-sm font-semibold text-primary">Seviye tespiti</p>
        <h1 className="text-3xl font-extrabold tracking-tight">{branch.name}</h1>
      </header>
      <AssessmentWizard branchId={branch.id} topics={topics} />
    </div>
  );
}
