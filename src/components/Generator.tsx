"use client";

import { useState } from "react";
import Link from "next/link";
import AppHeader from "./AppHeader";
import OutputKit from "./OutputKit";
import type {
  GenerationOutput,
  Language,
  Tone,
  VideoLength,
  VideoType,
} from "@/lib/types";

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi" },
  { value: "hinglish", label: "Hinglish" },
  { value: "gujarati", label: "Gujarati" },
];
const VIDEO_TYPES: VideoType[] = [
  "Tutorial",
  "Product Review",
  "Vlog",
  "Listicle",
  "Story",
  "Educational",
  "Shorts",
];
const LENGTHS: VideoLength[] = ["Shorts <60s", "5–8 min", "10–15 min"];
const TONES: Tone[] = ["Energetic", "Calm", "Funny", "Professional"];

export default function Generator({ initialCredits }: { initialCredits: number }) {
  const [credits, setCredits] = useState(initialCredits);
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState<Language>("hinglish");
  const [videoType, setVideoType] = useState<VideoType>("Product Review");
  const [length, setLength] = useState<VideoLength>("5–8 min");
  const [tone, setTone] = useState<Tone>("Energetic");
  const [audience, setAudience] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<GenerationOutput | null>(null);
  const [outTopic, setOutTopic] = useState("");

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          language,
          video_type: videoType,
          length,
          tone,
          audience: audience.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        if (res.status === 402) setCredits(0);
        return;
      }
      setOutput(data.output);
      setOutTopic(topic.trim());
      if (typeof data.credits === "number") setCredits(data.credits);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const outOfCredits = credits <= 0;

  return (
    <div className="min-h-screen">
      <AppHeader credits={credits} />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          {/* Form */}
          <form onSubmit={handleGenerate} className="card h-fit space-y-4">
            <h1 className="text-xl font-bold">Naya script banao</h1>

            <div>
              <label className="label" htmlFor="topic">
                Topic
              </label>
              <textarea
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="e.g. Best budget mixer grinder under ₹2000 — honest review"
                className="input resize-none"
                required
              />
            </div>

            <div>
              <span className="label">Language</span>
              <div className="grid grid-cols-2 gap-2">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.value}
                    type="button"
                    onClick={() => setLanguage(l.value)}
                    className={`rounded-xl border px-3 py-2 text-sm transition ${
                      language === l.value
                        ? "border-brand-500 bg-brand-600/15 text-white"
                        : "border-neutral-700 text-neutral-300 hover:border-neutral-500"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="videoType">
                Video type
              </label>
              <select
                id="videoType"
                value={videoType}
                onChange={(e) => setVideoType(e.target.value as VideoType)}
                className="input"
              >
                {VIDEO_TYPES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="length">
                  Length
                </label>
                <select
                  id="length"
                  value={length}
                  onChange={(e) => setLength(e.target.value as VideoLength)}
                  className="input"
                >
                  {LENGTHS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="tone">
                  Tone
                </label>
                <select
                  id="tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as Tone)}
                  className="input"
                >
                  {TONES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="audience">
                Target audience <span className="text-neutral-600">(optional)</span>
              </label>
              <input
                id="audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                maxLength={200}
                placeholder="e.g. college students, home cooks"
                className="input"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-800 bg-red-950/50 p-3 text-sm text-red-300">
                {error}
                {outOfCredits && (
                  <Link href="/pricing" className="mt-2 block font-semibold text-red-200 underline">
                    Buy credits →
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || outOfCredits || !topic.trim()}
              className="btn-primary w-full"
            >
              {loading
                ? "Generating…"
                : outOfCredits
                ? "Out of credits"
                : "⚡ Generate upload kit (1 credit)"}
            </button>
            {outOfCredits && !error && (
              <Link href="/pricing" className="block text-center text-sm text-brand-400 underline">
                Buy more credits →
              </Link>
            )}
          </form>

          {/* Output */}
          <div>
            {loading && <LoadingSkeleton />}
            {!loading && output && <OutputKit topic={outTopic} output={output} />}
            {!loading && !output && <EmptyState />}
          </div>
        </div>
      </main>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card flex min-h-[300px] flex-col items-center justify-center text-center">
      <div className="mb-3 text-5xl">🎬</div>
      <h3 className="text-lg font-semibold">Aapka upload kit yahan aayega</h3>
      <p className="mt-2 max-w-sm text-sm text-neutral-400">
        Topic likho, language chuno, aur Generate dabao. Script, titles, description, tags aur
        thumbnail text — sab 30 seconds mein.
      </p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="card">
      <div className="mb-4 h-6 w-40 animate-pulse rounded bg-neutral-800" />
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-neutral-800/60" />
        ))}
      </div>
      <p className="mt-4 text-center text-sm text-neutral-500">
        AI aapka script likh raha hai… (~15–30s)
      </p>
    </div>
  );
}
