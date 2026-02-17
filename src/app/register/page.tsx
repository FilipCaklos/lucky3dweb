"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    setLoading(false);

    if (!response.ok) {
      setError("Could not create account");
      return;
    }

    router.push("/login");
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold text-white">Create account</h1>
      <p className="mb-6 text-sm text-slate-300">Start uploading and sharing your printable models.</p>
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-6">
        <div className="space-y-1">
          <label className="text-sm text-slate-300">Name</label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-md border border-white/20 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-300"
            required
            minLength={2}
            maxLength={50}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-slate-300">Email</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-md border border-white/20 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-300"
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-slate-300">Password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-md border border-white/20 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-300"
            required
            minLength={8}
          />
        </div>
        <p className="text-xs text-slate-400">Password must include upper/lower case letters and a number.</p>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
    </main>
  );
}
