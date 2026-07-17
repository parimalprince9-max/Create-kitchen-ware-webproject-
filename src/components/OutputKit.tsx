"use client";

import { useState } from "react";
import type { GenerationOutput } from "@/lib/types";
import { formatFullKit, formatScriptText } from "@/lib/format";
import CopyButton from "./CopyButton";

type Tab = "script" | "titles" | "desc" | "thumb";

const TABS: { id: Tab; label: string }[] = [
  { id: "script", label: "Script" },
  { id: "titles", label: "Titles" },
  { id: "desc", label: "Description + Tags" },
  { id: "thumb", label: "Thumbnail ideas" },
];

export default function OutputKit({
  topic,
  output,
}: {
  topic: string;
  output: GenerationOutput;
}) {
  const [tab, setTab] = useState<Tab>("script");

  return (
    <div className="card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                tab === t.id
                  ? "bg-brand-600 text-white"
                  : "border border-neutral-700 text-neutral-300 hover:border-neutral-500"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <CopyButton
          text={formatFullKit(topic, output)}
          label="📋 Copy full kit"
          className="border-brand-600 text-brand-100"
        />
      </div>

      {tab === "script" && (
        <div>
          <div className="mb-3 flex justify-end">
            <CopyButton text={formatScriptText(output)} label="Copy script" />
          </div>
          <div className="space-y-4">
            {output.script.map((s, i) => (
              <div key={i} className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                <div className="mb-1 flex items-center gap-2">
                  <span className="rounded bg-brand-600/20 px-2 py-0.5 font-mono text-xs text-brand-100">
                    {s.timestamp}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                    {s.section}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-200">
                  {s.text}
                </p>
              </div>
            ))}
            <div className="rounded-xl border border-brand-700/40 bg-brand-600/10 p-4">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-200">
                CTA
              </div>
              <p className="text-sm text-neutral-100">{output.cta}</p>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-neutral-300">Alternative hooks</h4>
              <CopyButton text={output.hooks.join("\n\n")} label="Copy hooks" />
            </div>
            <ul className="space-y-2">
              {output.hooks.map((h, i) => (
                <li
                  key={i}
                  className="rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-sm text-neutral-200"
                >
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === "titles" && (
        <div>
          <div className="mb-3 flex justify-end">
            <CopyButton text={output.titles.join("\n")} label="Copy titles" />
          </div>
          <ol className="space-y-2">
            {output.titles.map((t, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-lg border border-neutral-800 bg-neutral-950 p-3"
              >
                <span className="font-mono text-xs text-neutral-500">{i + 1}</span>
                <span className="text-sm text-neutral-100">{t}</span>
                <span className="ml-auto shrink-0 text-xs text-neutral-500">{t.length} chars</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {tab === "desc" && (
        <div className="space-y-6">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-neutral-300">Description</h4>
              <CopyButton text={output.description} label="Copy description" />
            </div>
            <p className="whitespace-pre-wrap rounded-lg border border-neutral-800 bg-neutral-950 p-4 text-sm leading-relaxed text-neutral-200">
              {output.description}
            </p>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-neutral-300">
                Tags ({output.tags.length})
              </h4>
              <CopyButton text={output.tags.join(", ")} label="Copy tags" />
            </div>
            <div className="flex flex-wrap gap-2">
              {output.tags.map((t, i) => (
                <span key={i} className="chip">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "thumb" && (
        <div>
          <div className="mb-3 flex justify-end">
            <CopyButton text={output.thumbnail_text.join("\n")} label="Copy thumbnail text" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {output.thumbnail_text.map((t, i) => (
              <div
                key={i}
                className="flex aspect-video items-center justify-center rounded-xl border border-neutral-700 bg-gradient-to-br from-neutral-800 to-neutral-950 p-4 text-center"
              >
                <span className="text-lg font-extrabold uppercase leading-tight text-white">
                  {t}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-neutral-500">
            Max 4 words each — bold, high-contrast text works best on thumbnails.
          </p>
        </div>
      )}
    </div>
  );
}
