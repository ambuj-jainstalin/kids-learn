#!/usr/bin/env tsx
/**
 * Audio generation script using ElevenLabs TTS.
 *
 * Usage:
 *   ELEVENLABS_API_KEY=sk_... npx tsx scripts/generate-audio.ts
 *   ELEVENLABS_API_KEY=sk_... npx tsx scripts/generate-audio.ts --category alphabets
 *   ELEVENLABS_API_KEY=sk_... npx tsx scripts/generate-audio.ts --category all
 *
 * Audio files are saved to: apps/web/public/audio/<id>.mp3
 * Skip existing files automatically (safe to re-run).
 */

import { writeFileSync, mkdirSync, existsSync } from "fs";
import path from "path";

// ── Config ────────────────────────────────────────────────────────────────────
const API_KEY   = process.env.ELEVENLABS_API_KEY;
const OUTPUT_DIR = path.join(process.cwd(), "apps/web/public/audio");

// ElevenLabs voice IDs – pick one below (or export ELEVENLABS_VOICE_ID=...)
// "Aria"   9BWtsMINqrJLrRacOk9x  – warm, natural
// "Rachel" 21m00Tcm4TlvDq8ikWAM  – clear, professional  ← default
// "Elli"   MF3mGyEYCl7XYWbV9V6O  – bright, young
const VOICE_ID  = process.env.ELEVENLABS_VOICE_ID ?? "21m00Tcm4TlvDq8ikWAM";
const MODEL_ID  = "eleven_turbo_v2_5"; // fast + high quality

/** Convert spoken text → audio file id (must match textToAudioId() in audio.ts) */
export function textToAudioId(text: string): string {
  return text
    .replace(/['"!?,.\u{1F300}-\u{1F9FF}]/gu, "") // strip punctuation & emoji
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase(); // always lowercase to match filenames
}

// ── Clip definitions per category ─────────────────────────────────────────────

/** Numbers 1-10 + common UI phrases */
const NUMBERS_CLIPS: [string, string][] = [
  // spoken text                 → audio id
  ...Array.from({ length: 10 }, (_, i) => {
    const n = String(i + 1);
    return [n, textToAudioId(n)] as [string, string];
  }),
  // UI / feedback phrases
  ["Great job",                  "great-job"],
  ["Try again",                  "try-again"],
  ["Let's learn numbers",        "lets-learn-numbers"],
  ["Tap on a number",            "tap-on-number"],
  ["Count and see",              "count-and-see"],
  ["How many balloons",          "how-many-balloons"],
  ["Find the number",            "find-the-number"],
  ["What number is missing",     "what-number-is-missing"],
];

/** A-Z individual letters */
const ALPHABET_CLIPS: [string, string][] = [
  ...Array.from({ length: 26 }, (_, i) => {
    const l = String.fromCharCode(65 + i);
    return [l, `letter-${l.toLowerCase()}`] as [string, string];
  }),
  // "A for Apple" style phrases
  ["A for Apple",    "A-for-Apple"],
  ["B for Ball",     "B-for-Ball"],
  ["C for Cat",      "C-for-Cat"],
  ["D for Dog",      "D-for-Dog"],
  ["E for Elephant", "E-for-Elephant"],
  ["F for Fish",     "F-for-Fish"],
  ["G for Grapes",   "G-for-Grapes"],
  ["H for House",    "H-for-House"],
  ["I for Ice Cream","I-for-Ice-Cream"],
  ["J for Juice",    "J-for-Juice"],
  ["K for Kite",     "K-for-Kite"],
  ["L for Lion",     "L-for-Lion"],
  ["M for Moon",     "M-for-Moon"],
  ["N for Nest",     "N-for-Nest"],
  ["O for Orange",   "O-for-Orange"],
  ["P for Pig",      "P-for-Pig"],
  ["Q for Queen",    "Q-for-Queen"],
  ["R for Rainbow",  "R-for-Rainbow"],
  ["S for Star",     "S-for-Star"],
  ["T for Tree",     "T-for-Tree"],
  ["U for Umbrella", "U-for-Umbrella"],
  ["V for Van",      "V-for-Van"],
  ["W for Watermelon","W-for-Watermelon"],
  ["X for Xylophone","X-for-Xylophone"],
  ["Y for Yo-yo",    "Y-for-Yo-yo"],
  ["Z for Zebra",    "Z-for-Zebra"],
  // UI phrases
  ["Let's learn the alphabet", "lets-learn-the-alphabet"],
  ["Tap a letter to hear it",  "tap-a-letter"],
];

/** Shapes */
const SHAPES_CLIPS: [string, string][] = [
  ["Circle",    "Circle"],
  ["Square",    "Square"],
  ["Triangle",  "Triangle"],
  ["Rectangle", "Rectangle"],
  ["Star",      "Star"],
  ["Heart",     "Heart"],
  ["Diamond",   "Diamond"],
  ["Oval",      "Oval"],
  ["Pentagon",  "Pentagon"],
  ["Hexagon",   "Hexagon"],
  ["Let's see some shapes", "lets-see-shapes"],
  ["Tap any shape to hear it", "tap-any-shape"],
];

/** Colors */
const COLORS_CLIPS: [string, string][] = [
  ["Red",    "Red"],
  ["Blue",   "Blue"],
  ["Green",  "Green"],
  ["Yellow", "Yellow"],
  ["Orange", "Orange"],
  ["Purple", "Purple"],
  ["Pink",   "Pink"],
  ["Brown",  "Brown"],
  ["Black",  "Black"],
  ["White",  "White"],
  ["Gray",   "Gray"],
  ["Let's explore colors", "lets-explore-colors"],
];

const CATEGORY_MAP: Record<string, [string, string][]> = {
  numbers:   NUMBERS_CLIPS,
  alphabets: ALPHABET_CLIPS,
  shapes:    SHAPES_CLIPS,
  colors:    COLORS_CLIPS,
};

// ── API call ──────────────────────────────────────────────────────────────────
async function generateClip(text: string, audioId: string): Promise<void> {
  const outPath = path.join(OUTPUT_DIR, `${audioId}.mp3`);
  if (existsSync(outPath)) {
    console.log(`  ⏭  skip  ${audioId}  (exists)`);
    return;
  }

  const resp = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: "POST",
      headers: {
        "xi-api-key":   API_KEY!,
        "Content-Type": "application/json",
        "Accept":       "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings: {
          stability:        0.5,
          similarity_boost: 0.8,
          speed:            0.85, // slightly slower – better for kids
        },
      }),
    },
  );

  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    throw new Error(`ElevenLabs ${resp.status}: ${body}`);
  }

  const buf = await resp.arrayBuffer();
  writeFileSync(outPath, Buffer.from(buf));
  console.log(`  ✓  ${audioId}.mp3  ("${text}")`);

  // Polite rate-limit: 1 request per second to avoid hitting limits
  await new Promise((r) => setTimeout(r, 1050));
}

// ── Entry point ───────────────────────────────────────────────────────────────
async function main() {
  if (!API_KEY) {
    console.error("❌  Set ELEVENLABS_API_KEY environment variable first.");
    console.error("    ELEVENLABS_API_KEY=sk_... npx tsx scripts/generate-audio.ts");
    process.exit(1);
  }

  const args    = process.argv.slice(2);
  const catIdx  = args.indexOf("--category");
  const catArg  = catIdx !== -1 ? args[catIdx + 1] : "numbers";
  const categories = catArg === "all"
    ? Object.keys(CATEGORY_MAP)
    : [catArg];

  mkdirSync(OUTPUT_DIR, { recursive: true });

  for (const cat of categories) {
    const clips = CATEGORY_MAP[cat];
    if (!clips) {
      console.warn(`⚠  Unknown category: ${cat}. Available: ${Object.keys(CATEGORY_MAP).join(", ")}`);
      continue;
    }

    console.log(`\n📢  Generating ${clips.length} clips for: ${cat}`);
    console.log(`    Voice: ${VOICE_ID}  Model: ${MODEL_ID}`);
    console.log(`    Output: ${OUTPUT_DIR}\n`);

    for (const [text, audioId] of clips) {
      await generateClip(text, audioId);
    }
  }

  console.log("\n✅  Done! Copy the /audio folder to apps/web/public/ if not already there.");
}

main().catch((err) => {
  console.error("❌ Fatal:", err);
  process.exit(1);
});
