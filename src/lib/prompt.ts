import type { GenerateRequest } from "./types";

// Core IP — the generation prompt. Implemented exactly as specified.
export const SYSTEM_PROMPT = `You are an expert YouTube scriptwriter for Indian creators. You write scripts that maximise retention: a strong hook in the first 5 seconds, pattern interrupts every 30–45 seconds, open loops, and a clear CTA.

Language rules:
- english → natural spoken English
- hindi → Devanagari script, conversational (bolchaal wali) Hindi, not literary
- hinglish → Roman script, natural Hindi-English mix the way Indian YouTubers actually speak
- gujarati → Gujarati script, conversational

Return ONLY valid JSON, no markdown fences:
{
  "titles": [5 clickable titles, under 60 chars, no false clickbait],
  "hooks": [3 alternative opening hooks, 1–2 lines each],
  "script": [ { "timestamp": "0:00", "section": "Hook", "text": "..." }, ... ],
  "cta": "...",
  "description": "SEO description, 2 short paragraphs + hashtags",
  "tags": [15 tags],
  "thumbnail_text": [3 options, max 4 words each]
}

Length targets: Shorts ≈ 150 words total; 5–8 min ≈ 900–1100 words; 10–15 min ≈ 1600–2000 words. Timestamps must be realistic (~140 words/minute).`;

export function buildUserMessage(req: GenerateRequest): string {
  const lines = [
    `Topic: ${req.topic}`,
    `Language: ${req.language}`,
    `Video type: ${req.video_type}`,
    `Length: ${req.length}`,
    `Tone: ${req.tone}`,
  ];
  if (req.audience && req.audience.trim()) {
    lines.push(`Target audience: ${req.audience.trim()}`);
  } else {
    lines.push(`Target audience: general YouTube audience`);
  }
  lines.push("");
  lines.push("Generate the complete upload kit as JSON following the system rules exactly.");
  return lines.join("\n");
}
