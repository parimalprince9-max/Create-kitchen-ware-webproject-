import type { GenerationOutput } from "./types";

// Builds a single plain-text "full kit" string for the copy-all button.
export function formatFullKit(topic: string, out: GenerationOutput): string {
  const parts: string[] = [];
  parts.push(`TOPIC: ${topic}`);
  parts.push("");
  parts.push("=== TITLES ===");
  out.titles.forEach((t, i) => parts.push(`${i + 1}. ${t}`));
  parts.push("");
  parts.push("=== HOOKS ===");
  out.hooks.forEach((h, i) => parts.push(`${i + 1}. ${h}`));
  parts.push("");
  parts.push("=== SCRIPT ===");
  out.script.forEach((s) => parts.push(`[${s.timestamp}] ${s.section}\n${s.text}\n`));
  parts.push(`CTA: ${out.cta}`);
  parts.push("");
  parts.push("=== DESCRIPTION ===");
  parts.push(out.description);
  parts.push("");
  parts.push("=== TAGS ===");
  parts.push(out.tags.join(", "));
  parts.push("");
  parts.push("=== THUMBNAIL TEXT ===");
  out.thumbnail_text.forEach((t, i) => parts.push(`${i + 1}. ${t}`));
  return parts.join("\n");
}

export function formatScriptText(out: GenerationOutput): string {
  const lines = out.script.map((s) => `[${s.timestamp}] ${s.section}\n${s.text}`);
  lines.push("");
  lines.push(`CTA: ${out.cta}`);
  return lines.join("\n\n");
}
