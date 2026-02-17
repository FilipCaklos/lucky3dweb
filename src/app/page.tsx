import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const models = await prisma.model.findMany({
    include: {
      owner: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 24,
  });

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <section className="rounded-xl border border-black/10 p-6">
        <h1 className="text-3xl font-bold">3D Printing Model Hub</h1>
        <p className="mt-2 text-black/70">
          Browse and preview STL, OBJ, GLB, and GLTF models directly in the browser.
        </p>
        <div className="mt-4 flex gap-3">
          <Link href="/dashboard" className="rounded-md bg-black px-4 py-2 text-white">
            Upload models
          </Link>
          <Link href="/register" className="rounded-md border border-black/20 px-4 py-2">
            Create account
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {models.length === 0 ? (
          <p className="text-black/60">No models yet. Be the first to upload one.</p>
        ) : (
          models.map((model) => (
            <article key={model.id} className="rounded-xl border border-black/10 p-4">
              <h2 className="font-semibold">{model.title}</h2>
              <p className="text-xs uppercase text-black/60">{model.format}</p>
              <p className="mt-2 text-sm text-black/70">
                by {model.owner.name ?? model.owner.email}
              </p>
              <Link href={`/models/${model.id}`} className="mt-3 inline-block text-sm underline">
                Open 3D viewer
              </Link>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
