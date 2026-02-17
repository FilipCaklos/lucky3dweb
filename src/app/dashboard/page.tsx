import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ModelUploadForm } from "@/components/model-upload-form";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const models = await prisma.model.findMany({
    where: { ownerId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-2">
      <ModelUploadForm />
      <section className="rounded-xl border border-black/10 p-4">
        <h2 className="mb-3 text-lg font-semibold">Your models</h2>
        <div className="space-y-3">
          {models.length === 0 ? (
            <p className="text-sm text-black/60">No models uploaded yet.</p>
          ) : (
            models.map((model) => (
              <article key={model.id} className="rounded-md border border-black/10 p-3">
                <h3 className="font-medium">{model.title}</h3>
                <p className="text-xs uppercase text-black/60">{model.format}</p>
                <Link href={`/models/${model.id}`} className="mt-2 inline-block text-sm underline">
                  Open viewer
                </Link>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
