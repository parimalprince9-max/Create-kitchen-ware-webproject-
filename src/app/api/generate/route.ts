import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateScript } from "@/lib/anthropic";
import { rateLimit } from "@/lib/ratelimit";
import type {
  GenerateRequest,
  Language,
  Tone,
  VideoLength,
  VideoType,
} from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LANGUAGES: Language[] = ["english", "hindi", "hinglish", "gujarati"];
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

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function validate(body: any): GenerateRequest | null {
  if (!body || typeof body !== "object") return null;
  const topic = typeof body.topic === "string" ? body.topic.trim() : "";
  if (!topic || topic.length > 300) return null;
  if (!LANGUAGES.includes(body.language)) return null;
  if (!VIDEO_TYPES.includes(body.video_type)) return null;
  if (!LENGTHS.includes(body.length)) return null;
  if (!TONES.includes(body.tone)) return null;
  const audience =
    typeof body.audience === "string" ? body.audience.trim().slice(0, 200) : undefined;
  return {
    topic: topic.slice(0, 300),
    language: body.language,
    video_type: body.video_type,
    length: body.length,
    tone: body.tone,
    audience,
  };
}

export async function POST(req: NextRequest) {
  // 1. Verify session
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // 2. Rate limit — per user AND per IP (5/min each)
  const ip = getClientIp(req);
  const userLimit = rateLimit(`gen:user:${user.id}`);
  const ipLimit = rateLimit(`gen:ip:${ip}`);
  if (!userLimit.allowed || !ipLimit.allowed) {
    const retryAfter = Math.max(userLimit.retryAfterSec, ipLimit.retryAfterSec);
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  // 3. Validate input
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = validate(body);
  if (!parsed) {
    return NextResponse.json({ error: "Invalid or missing fields" }, { status: 400 });
  }

  const admin = createAdminClient();

  // 4. Check credits > 0
  const { data: profile, error: profileErr } = await admin
    .from("profiles")
    .select("credits")
    .eq("id", user.id)
    .single();

  if (profileErr || !profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  if (profile.credits <= 0) {
    return NextResponse.json(
      { error: "You're out of credits. Buy a pack to keep generating." },
      { status: 402 }
    );
  }

  // 5. Call Anthropic
  let output;
  try {
    output = await generateScript(parsed);
  } catch (err) {
    console.error("Generation failed:", err);
    return NextResponse.json(
      { error: "Generation failed. Please try again — you were not charged a credit." },
      { status: 502 }
    );
  }

  // 6. On success, atomically decrement 1 credit (no read-then-write race)
  const { data: newBalance, error: consumeErr } = await admin.rpc("consume_credit", {
    p_user_id: user.id,
  });

  if (consumeErr || newBalance === null || newBalance === undefined) {
    // Ran out between the check and the decrement — do not return the output.
    return NextResponse.json(
      { error: "You're out of credits. Buy a pack to keep generating." },
      { status: 402 }
    );
  }

  // 7. Insert into scripts (best-effort; failure shouldn't block the result)
  const { data: inserted, error: insertErr } = await admin
    .from("scripts")
    .insert({
      user_id: user.id,
      topic: parsed.topic,
      language: parsed.language,
      video_type: parsed.video_type,
      length: parsed.length,
      tone: parsed.tone,
      output,
    })
    .select("id")
    .single();

  if (insertErr) {
    console.error("Failed to save script:", insertErr);
  }

  return NextResponse.json({
    id: inserted?.id ?? null,
    output,
    credits: newBalance,
  });
}
