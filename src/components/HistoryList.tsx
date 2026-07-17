"use client";

import { useState } from "react";
import Link from "next/link";
import OutputKit from "./OutputKit";
import type { ScriptRow } from "@/lib/types";

export default function HistoryList({ scripts }: { scripts: ScriptRow[] }) {
  const [selected, setSelected] = useState<ScriptRow | null>(null);

  if (scripts.length === 0) {
    return (
      <div className="card flex min-h-[240px] flex-col items-center justify-center text-center">
        <div className="mb-3 text-4xl">🗂️</div>
        <h3 className="text-lg font-semibold">Abhi tak koi script nahi</h3>
        <p className="mt-2 text-sm text-neutral-400">
          Jo bhi generate karoge wo yahan save ho jaayega.
        </p>
        <Link href="/app" className="btn-primary mt-4">
          Pehla script banao
        </Link>
      </div>
    );
  }

  if (selected) {
    return (
      <div>
        <button
          onClick={() => setSelected(null)}
          className="mb-4 text-sm text-neutral-400 hover:text-white"
        >
          ← Back to history
        </button>
        <div className="mb-3">
          <h2 className="text-xl font-bold">{selected.topic}</h2>
          <p className="mt-1 text-xs text-neutral-500">
            {selected.language} · {selected.video_type} · {selected.length} · {selected.tone} ·{" "}
            {new Date(selected.created_at).toLocaleString()}
          </p>
        </div>
        <OutputKit topic={selected.topic} output={selected.output} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {scripts.map((s) => (
        <button
          key={s.id}
          onClick={() => setSelected(s)}
          className="card flex w-full items-center justify-between gap-4 text-left transition hover:border-neutral-600"
        >
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-neutral-100">{s.topic}</h3>
            <p className="mt-1 flex flex-wrap gap-2 text-xs text-neutral-500">
              <span className="chip">{s.language}</span>
              <span className="chip">{s.video_type}</span>
              <span className="chip">{s.length}</span>
              <span className="chip">{s.tone}</span>
            </p>
          </div>
          <div className="shrink-0 text-right">
            <span className="text-xs text-neutral-500">
              {new Date(s.created_at).toLocaleDateString()}
            </span>
            <div className="mt-1 text-brand-500">Reopen →</div>
          </div>
        </button>
      ))}
    </div>
  );
}
