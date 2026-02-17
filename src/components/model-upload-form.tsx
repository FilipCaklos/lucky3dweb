"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ModelUploadForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function readErrorMessage(response: Response, fallback: string) {
    try {
      const data = (await response.json()) as { error?: string };
      return data.error ?? fallback;
    } catch {
      return fallback;
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Please choose a 3D model file");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const uploadData = new FormData();
      uploadData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });

      if (!uploadRes.ok) {
        const message = await readErrorMessage(uploadRes, "Upload failed");
        throw new Error(message);
      }

      const uploaded = (await uploadRes.json()) as {
        fileUrl: string;
        format: string;
      };

      const modelRes = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          format: uploaded.format,
          fileUrl: uploaded.fileUrl,
        }),
      });

      if (!modelRes.ok) {
        const message = await readErrorMessage(modelRes, "Failed to create model");
        throw new Error(message);
      }

      setTitle("");
      setDescription("");
      setFile(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish model");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-5"
    >
      <h2 className="text-lg font-semibold text-white">Upload model</h2>
      <div className="space-y-1">
        <label className="text-sm text-slate-300">Title</label>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded-md border border-white/20 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-300"
          required
          minLength={3}
          maxLength={120}
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm text-slate-300">Description</label>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="w-full rounded-md border border-white/20 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-cyan-300"
          rows={4}
          maxLength={1500}
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm text-slate-300">File (.stl, .obj, .glb, .gltf)</label>
        <input
          type="file"
          accept=".stl,.obj,.glb,.gltf"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="w-full rounded-md border border-white/20 bg-slate-950 px-3 py-2 text-slate-300"
          required
        />
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50"
      >
        {submitting ? "Uploading..." : "Publish model"}
      </button>
    </form>
  );
}
