import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ModelViewer } from "@/components/model-viewer";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ModelDetailsPage({ params }: Props) {
  const { id } = await params;

  const model = await prisma.model.findUnique({
    where: { id },
    include: {
      owner: {
        select: { name: true, email: true },
      },
    },
  });

  if (!model) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">{model.title}</h1>
        <p className="text-sm text-black/60">
          Format: {model.format.toUpperCase()} • by {model.owner.name ?? model.owner.email}
        </p>
      </div>
      <ModelViewer fileUrl={model.fileUrl} format={model.format} />
      {model.description ? (
        <section className="rounded-xl border border-black/10 p-4">
          <h2 className="mb-2 font-semibold">Description</h2>
          <p className="text-sm text-black/80">{model.description}</p>
        </section>
      ) : null}
    </main>
  );
}
