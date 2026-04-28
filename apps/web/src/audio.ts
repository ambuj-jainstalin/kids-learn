/**
 * Audio playback utility.
 *
 * Priority:
 *   1. Pre-generated ElevenLabs mp3 in /audio/<id>.mp3
 *   2. Browser Web Speech API (TTS) as fallback
 *
 * The textToAudioId() function MUST stay in sync with the same function
 * in scripts/generate-audio.ts.
 */

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Overrides for texts whose filename doesn't follow the default derivation.
 * Single uppercase letters → letter-x.mp3 (avoids ambiguity with other categories).
 */
const AUDIO_OVERRIDES: Record<string, string> = {
  ...Object.fromEntries(
    Array.from({ length: 26 }, (_, i) => {
      const l = String.fromCharCode(65 + i); // A-Z
      return [l, `letter-${l.toLowerCase()}`];
    }),
  ),
};

/** Convert spoken text → audio file id (matches generate-audio.ts, always lowercase) */
export function textToAudioId(text: string): string {
  if (AUDIO_OVERRIDES[text]) return AUDIO_OVERRIDES[text];
  return text
    .replace(/['"!?,.\u{1F300}-\u{1F9FF}]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase(); // normalize so filenames are always lowercase
}

// ── State ─────────────────────────────────────────────────────────────────────

let currentAudio: HTMLAudioElement | null = null;
let ttsTimer: number | null = null;

function stopAll() {
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio = null;
  }
  if (ttsTimer !== null) {
    window.clearTimeout(ttsTimer);
    ttsTimer = null;
  }
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch (_) { /* */ }
}

// ── TTS fallback ──────────────────────────────────────────────────────────────

function speakTTS(text: string, times: number) {
  try {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    let remaining = Math.max(1, times);
    const sayIt = () => {
      const utt = new SpeechSynthesisUtterance(text);
      utt.rate = 0.9; utt.pitch = 1.3; utt.volume = 1;
      utt.onend = () => {
        remaining--;
        if (remaining > 0) ttsTimer = window.setTimeout(sayIt, 400);
      };
      window.speechSynthesis.speak(utt);
    };
    sayIt();
  } catch (_) { /* silently ignore */ }
}

// ── Main playback function ────────────────────────────────────────────────────

/**
 * Play audio for the given text.
 * Tries /audio/<id>.mp3 first; falls back to Web Speech API.
 *
 * @param text   The text to speak (used to derive audio file name).
 * @param times  How many times to repeat (default: 1).
 */
export function playAudio(text: string, times = 1): void {
  if (!text) return;
  stopAll();

  const id  = textToAudioId(text);
  const src = `/audio/${id}.mp3`;

  const audio = new Audio(src);
  currentAudio = audio;

  let remaining = Math.max(1, times);

  audio.onended = () => {
    remaining--;
    if (remaining > 0) {
      audio.currentTime = 0;
      audio.play().catch(() => { /* ignore */ });
    }
  };

  audio.onerror = () => {
    // File doesn't exist yet – fall back to TTS
    currentAudio = null;
    speakTTS(text, times);
  };

  audio.play().catch(() => {
    // Autoplay blocked by browser – fall back to TTS
    currentAudio = null;
    speakTTS(text, times);
  });
}

/** Stop all audio immediately */
export { stopAll as stopAudio };
