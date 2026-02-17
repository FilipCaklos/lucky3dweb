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
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 p-8 shadow-2xl shadow-blue-950/20">
        <p className="mb-3 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-200">
          Production-ready 3D catalog
        </p>
        <h1 className="text-4xl font-bold text-white sm:text-5xl">3D Printing Model Hub</h1>
        <p className="mt-3 max-w-2xl text-slate-300">
          Browse and preview STL, OBJ, GLB, and GLTF models directly in the browser.
        </p>
        <div className="mt-4 flex gap-3">
          <Link
            href="/dashboard"
            className="rounded-md bg-cyan-400 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-300"
          >
            Upload models
          </Link>
          <Link
            href="/register"
            className="rounded-md border border-white/20 px-4 py-2 font-medium text-slate-100 hover:bg-white/5"
          >
            Create account
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {models.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-white/5 p-4 text-slate-300">
            No models yet. Be the first to upload one.
          </p>
        ) : (
          models.map((model) => (
            <article
              key={model.id}
              className="rounded-xl border border-white/10 bg-slate-900/50 p-4 transition hover:border-cyan-300/40 hover:bg-slate-900"
            >
              <h2 className="font-semibold text-white">{model.title}</h2>
              <p className="text-xs uppercase text-slate-400">{model.format}</p>
              <p className="mt-2 text-sm text-slate-300">
                by {model.owner.name ?? model.owner.email}
              </p>
              <Link
                href={`/models/${model.id}`}
                className="mt-3 inline-block text-sm font-medium text-cyan-300 hover:text-cyan-200"
              >
                Open 3D viewer
              </Link>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
