import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt";
import type { GenerateRequest, GenerationOutput } from "./types";

const MODEL = "claude-haiku-4-5-20251001";
const MAX_TOKENS = 3000;

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });
  }
  return client;
}

// Strip ```json ... ``` (or plain ``` ... ```) fences if the model added them.
function stripFences(raw: string): string {
  let text = raw.trim();
  const fenceMatch = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }
  return text;
}

function parseOutput(raw: string): GenerationOutput {
  const cleaned = stripFences(raw);
  const parsed = JSON.parse(cleaned) as GenerationOutput;
  // Minimal shape validation to catch obviously bad responses.
  if (
    !Array.isArray(parsed.titles) ||
    !Array.isArray(parsed.hooks) ||
    !Array.isArray(parsed.script) ||
    !Array.isArray(parsed.tags) ||
    !Array.isArray(parsed.thumbnail_text) ||
    typeof parsed.description !== "string"
  ) {
    throw new Error("Model response missing required fields");
  }
  return parsed;
}

function textFromMessage(msg: Anthropic.Message): string {
  return msg.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
}

// Calls Anthropic and returns parsed output. Retries ONCE on parse failure
// with an explicit "Return only valid JSON." nudge.
export async function generateScript(req: GenerateRequest): Promise<GenerationOutput> {
  const anthropic = getClient();
  const userMessage = buildUserMessage(req);

  const first = await anthropic.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const firstText = textFromMessage(first);
  try {
    return parseOutput(firstText);
  } catch {
    // Retry once, feeding back the previous (bad) response.
    const retry = await anthropic.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: userMessage },
        { role: "assistant", content: firstText },
        { role: "user", content: "Return only valid JSON." },
      ],
    });
    return parseOutput(textFromMessage(retry));
  }
}
