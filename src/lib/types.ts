export type Language = "english" | "hindi" | "hinglish" | "gujarati";
export type VideoType =
  | "Tutorial"
  | "Product Review"
  | "Vlog"
  | "Listicle"
  | "Story"
  | "Educational"
  | "Shorts";
export type VideoLength = "Shorts <60s" | "5–8 min" | "10–15 min";
export type Tone = "Energetic" | "Calm" | "Funny" | "Professional";

export interface ScriptSegment {
  timestamp: string;
  section: string;
  text: string;
}

// Shape returned by the model and stored in scripts.output
export interface GenerationOutput {
  titles: string[];
  hooks: string[];
  script: ScriptSegment[];
  cta: string;
  description: string;
  tags: string[];
  thumbnail_text: string[];
}

export interface GenerateRequest {
  topic: string;
  language: Language;
  video_type: VideoType;
  length: VideoLength;
  tone: Tone;
  audience?: string;
}

export interface ScriptRow {
  id: string;
  user_id: string;
  topic: string;
  language: Language;
  video_type: string;
  length: string;
  tone: string;
  output: GenerationOutput;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  credits: number;
  plan: string;
  created_at: string;
}
