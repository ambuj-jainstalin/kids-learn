import { useEffect, useMemo, useRef, useState } from "react";
import type { Activity, ActivityChoice, AssetRef } from "@kidz-learn/shared";
import { BackButton, Bumi } from "@kidz-learn/ui";
import { TiArrowRepeatOutline } from "react-icons/ti";
import { playAudio, stopAudio } from "../audio";

interface ActivityViewProps {
  categoryId: string;
  activity: Activity;
  assets: AssetRef[];
  onBack: () => void;
  onCelebrate: () => void;
}

// ── Per-category warm gradient backgrounds ─────────────────────────────────────
function getCategoryBackground(categoryId: string): string {
  const map: Record<string, string> = {
    numbers:   "linear-gradient(180deg, #FFF7E0 0%, #FFE5B4 100%)",
    alphabets: "linear-gradient(180deg, #FFF0F6 0%, #FFD6E8 100%)",
    shapes:    "linear-gradient(180deg, #F0FFF5 0%, #C8F2D8 100%)",
    colors:    "linear-gradient(180deg, #FFF6EE 0%, #FFE4CC 100%)",
    objects:   "linear-gradient(180deg, #F6F0FF 0%, #E2D0FF 100%)",
    songs:     "linear-gradient(180deg, #EEF6FF 0%, #CCE0FF 100%)",
  };
  return map[categoryId] ?? "linear-gradient(180deg, #F8F4FF 0%, #E8E0FF 100%)";
}

// ── Per-category bubble color for choice cards ─────────────────────────────────
function getBubbleColor(categoryId: string, choiceColor?: string): string {
  if (choiceColor) return choiceColor;
  const map: Record<string, string> = {
    numbers:   "#FF6B9D",
    alphabets: "#FF6B9D",
    shapes:    "#7FD66D",
    objects:   "#9D7DEC",
    songs:     "#5BA8F5",
    colors:    "#FFA94D",
  };
  return map[categoryId] ?? "#FF6B9D";
}

// ── Mascot speech bubble message ───────────────────────────────────────────────
function getMascotMessage(categoryId: string, activityType: string): string {
  if (activityType === "see-hear-sequence") {
    const byCategory: Record<string, string> = {
      numbers:   "Let's learn numbers!",
      alphabets: "Let's learn the alphabet!",
      shapes:    "Let's see some shapes!",
      colors:    "Let's explore colors!",
      songs:     "Listen and sing along!",
      objects:   "Let's learn new words!",
    };
    return byCategory[categoryId] ?? "Listen carefully!";
  }

  const categoryPrefix: Record<string, Record<string, string>> = {
    alphabets: {
      "tap-play-number":    "Tap a letter to hear it!",
      "find-number":        "Can you find the letter?",
      "phonics-sound-match":"Tap the letter!",
    },
    shapes: {
      "shape-hunt":   "Find the shape!",
      "shape-tap":    "Tap any shape!",
      "shape-match":  "Match the shapes!",
    },
    objects: {
      "object-identify": "Find the object!",
      "object-tap":      "Tap to learn!",
      "object-pick":     "Pick the right one!",
    },
  };

  const catMsg = categoryPrefix[categoryId]?.[activityType];
  if (catMsg) return catMsg;

  const byType: Record<string, string> = {
    "count-see-hear":     "Count the balloons!",
    "tap-play-number":    "Tap on a number!",
    "find-number":        "Can you find it?",
    "match-quantity":     "Count and pick the number!",
    "song-loop":          "Sing along with me!",
    "song-player":        "Sing along with me!",
    "object-identify":    "Let's find the object!",
    "color-match":        "Tap the color!",
    "color-tap":          "Tap a color!",
    "color-pick":         "Pick the right color!",
    "shape-hunt":         "Find the shape!",
    "shape-tap":          "Tap any shape!",
    "shape-match":        "Match the shape!",
    "phonics-sound-match":"Tap the letter!",
    "order-number":       "Put them in order!",
    "missing-number":     "What number is missing?",
    "number-pick":        "Pick the right number!",
    "counting":           "Let's count!",
    "letter-sound":       "Hear the sound!",
    "letter-object":      "Match the letter!",
  };
  return byType[activityType] ?? "Let's learn together!";
}

// ── Activity types that trigger confetti on correct answer ─────────────────────
const QUIZ_TYPES = new Set([
  "find-number", "match-quantity", "order-number", "missing-number",
  "number-pick", "color-match", "color-pick", "shape-hunt", "shape-match",
  "phonics-sound-match", "object-identify", "object-pick", "counting",
  "letter-sound", "letter-object",
]);

// ── Activity types whose choices render as big colorful bubbles ────────────────
const BUBBLE_TYPES = new Set([
  "tap-play-number", "find-number", "order-number", "missing-number", "number-pick",
  "counting", "match-quantity",
  "phonics-sound-match", "letter-sound", "letter-object",
  "object-identify", "object-tap", "object-pick",
]);

const BALLOON_COLORS = [
  "#FF6B9D","#5BA8F5","#7FD66D","#FFD93D",
  "#9D7DEC","#FFA94D","#FF8A65","#4ECDC4",
  "#FF6B9D","#5BA8F5",
];

export function ActivityView({ categoryId, activity, assets, onBack, onCelebrate }: ActivityViewProps) {
  void assets;
  const [sequenceIndex, setSequenceIndex] = useState(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const autoPlayTimer = useRef<number | null>(null);

  const choices = activity.content.choices ?? activity.content.items ?? [];
  const sequenceItems = useMemo<ActivityChoice[]>(
    () => activity.content.sequenceItems ?? choices,
    [activity.content.sequenceItems, choices],
  );
  const currentSequence = sequenceItems[sequenceIndex];
  const repeatCount = activity.content.repeatCount ?? 1;

  const isSequenceActivity = activity.type === "see-hear-sequence" && sequenceItems.length > 0;
  const isCountSeeHear     = activity.type === "count-see-hear" && sequenceItems.length > 0;
  const isSequenceLike     = isSequenceActivity || isCountSeeHear;
  const isSongActivity     = activity.type === "song-loop" || activity.type === "song-player";
  const isMatchQuantity    = activity.type === "match-quantity";
  const hasCountingItems   = isMatchQuantity && (activity.content.items?.length ?? 0) > 0;
  const isQuiz             = QUIZ_TYPES.has(activity.type);
  const isBubbleGrid       = BUBBLE_TYPES.has(activity.type);

  // Colors category: show solid full-opacity color swatches
  const isColorSwatch = categoryId === "colors" &&
    ["color-match", "color-tap", "color-pick", "color-around-me"].includes(activity.type);

  // Shapes category: larger emoji cards in 2-col grid
  const isShapeGrid = categoryId === "shapes" &&
    ["shape-hunt", "shape-tap", "shape-match"].includes(activity.type);

  const mascotMessage = getMascotMessage(categoryId, activity.type);
  const balloonCount  = isCountSeeHear
    ? Math.min(parseInt(currentSequence?.label ?? "0", 10) || 0, 10)
    : 0;

  // ── Audio playback (ElevenLabs mp3 → TTS fallback) ───────────────────────────
  const speak = (text: string, count = 1) => playAudio(text, count);

  useEffect(() => {
    if (!isSequenceLike || !currentSequence) return;
    const label = currentSequence.label;
    const rpt   = repeatCount;
    autoPlayTimer.current = window.setTimeout(() => playAudio(label, rpt), 300);
    return () => {
      if (autoPlayTimer.current) window.clearTimeout(autoPlayTimer.current);
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sequenceIndex, activity.id]);

  useEffect(() => {
    setSequenceIndex(0); setSelectedChoiceId(null); setFeedback("");
  }, [activity.id]);

  // ── Choice tap ───────────────────────────────────────────────────────────────
  const handleChoiceTap = (choice: ActivityChoice) => {
    const isCorrect =
      choice.isCorrect || choice.label === activity.content.answer || choice.id === activity.content.answer;
    setSelectedChoiceId(choice.id);
    playAudio(choice.label, 1);
    if (!isQuiz) { setFeedback(`${choice.label}!`); return; }
    if (isCorrect) { setFeedback("Great job! 🎉"); onCelebrate(); }
    else           { setFeedback("Try again!"); }
  };

  const goPrev = () => setSequenceIndex((i) => Math.max(i - 1, 0));
  const goNext = () => setSequenceIndex((i) => Math.min(i + 1, sequenceItems.length - 1));

  // ── Grid columns ─────────────────────────────────────────────────────────────
  const gridStyle = (() => {
    if (isSongActivity)    return { gridTemplateColumns: "1fr", alignContent: "start" };
    if (isColorSwatch)     return { gridTemplateColumns: "repeat(2, minmax(0, 1fr))", alignContent: "center" };
    if (isShapeGrid)       return { gridTemplateColumns: "repeat(2, minmax(0, 1fr))", alignContent: "center" };
    if (isBubbleGrid || isMatchQuantity) {
      const cols = choices.length <= 4 ? "repeat(2, minmax(0, 1fr))" : "repeat(3, minmax(0, 1fr))";
      return { gridTemplateColumns: cols, alignContent: "center" };
    }
    return undefined;
  })();

  return (
    <section
      className="kl-screen kl-activity-screen"
      style={{ background: getCategoryBackground(categoryId) }}
    >
      <div className="kl-blob kl-blob-yellow" />
      <div className="kl-blob kl-blob-purple" />

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="kl-header">
        <BackButton onClick={onBack} />
        <div style={{ textAlign: "center" }}>
          <h1 className="kl-title">{activity.title}</h1>
          {isSequenceLike && (
            <div className="kl-eyebrow">{sequenceIndex + 1} of {sequenceItems.length}</div>
          )}
        </div>
        <button type="button" aria-label="Settings" className="kl-round-button">•••</button>
      </div>

      {/* ── Mascot speech bubble ───────────────────────────────────────────── */}
      <div className="kl-mascot-row kl-activity-mascot-row">
        <Bumi size={80} mood="happy" className="kl-bumi" />
        <div className="kl-speech kl-activity-speech">
          {mascotMessage}
          {feedback && <span className="kl-speech-feedback">{feedback}</span>}
        </div>
      </div>

      {/* ── Count & See: balloons + number ─────────────────────────────────── */}
      {isCountSeeHear && currentSequence ? (
        <>
          <div className="kl-count-see-stage">
            <div className="kl-balloon-row">
              {Array.from({ length: balloonCount }, (_, i) => (
                <span key={i} className="kl-balloon-item"
                  style={{ filter: `hue-rotate(${i * 36}deg)`, animationDelay: `${i * 0.12}s` }}>
                  🎈
                </span>
              ))}
            </div>
            <button type="button" className="kl-seq-number-card kl-count-number-card"
              onClick={() => speak(currentSequence.label, repeatCount)}
              aria-label={`Tap to hear ${currentSequence.label}`}>
              <span className="kl-seq-number"
                style={{ color: BALLOON_COLORS[sequenceIndex % BALLOON_COLORS.length] }}>
                {currentSequence.label}
              </span>
              <span className="kl-seq-tap-hint">Tap to hear</span>
            </button>
          </div>
          <div className="kl-sequence-controls">
            <button type="button" className="kl-seq-nav-btn" onClick={goPrev} disabled={sequenceIndex === 0} aria-label="Previous">‹</button>
            <button type="button" className="kl-seq-repeat-btn" onClick={() => speak(currentSequence.label, repeatCount)} aria-label="Repeat">
              <TiArrowRepeatOutline size={32} />
            </button>
            <button type="button" className="kl-seq-nav-btn" onClick={goNext} disabled={sequenceIndex === sequenceItems.length - 1} aria-label="Next">›</button>
          </div>
        </>

      /* ── See & Hear: big item card + nav ──────────────────────────────────── */
      ) : isSequenceActivity && currentSequence ? (
        <>
          <div className="kl-sequence-stage">
            <button type="button" className="kl-seq-number-card"
              style={{
                background: currentSequence.color ? `${currentSequence.color}22` : "rgba(255,255,255,0.92)",
                borderColor: currentSequence.color ?? "transparent",
              }}
              onClick={() => speak(currentSequence.label, repeatCount)}
              aria-label={`Tap to hear ${currentSequence.label}`}>
              <span className="kl-seq-number"
                style={{ color: currentSequence.color ?? "var(--ink-900)" }}>
                {currentSequence.emojiFallback ?? currentSequence.label}
              </span>
              {currentSequence.emojiFallback && (
                <span className="kl-seq-item-label">{currentSequence.label}</span>
              )}
              <span className="kl-seq-tap-hint">Tap to hear</span>
            </button>
          </div>
          <div className="kl-sequence-controls">
            <button type="button" className="kl-seq-nav-btn" onClick={goPrev} disabled={sequenceIndex === 0} aria-label="Previous">‹</button>
            <button type="button" className="kl-seq-repeat-btn" onClick={() => speak(currentSequence.label, repeatCount)} aria-label="Repeat">
              <TiArrowRepeatOutline size={32} />
            </button>
            <button type="button" className="kl-seq-nav-btn" onClick={goNext} disabled={sequenceIndex === sequenceItems.length - 1} aria-label="Next">›</button>
          </div>
        </>

      ) : (
      /* ── Generic choice grid ────────────────────────────────────────────── */
        <>
          {hasCountingItems && (
            <div className="kl-balloon-tray">
              {activity.content.items?.map((_, i) => (
                <button key={i} type="button" className="kl-balloon-tray-item"
                  style={{ filter: `hue-rotate(${i * 36}deg)`, animationDelay: `${i * 0.1}s` }}
                  onClick={() => speak(String(i + 1), 1)} aria-label={`Balloon ${i + 1}`}>
                  🎈
                </button>
              ))}
            </div>
          )}

          <div className="kl-choice-grid" style={gridStyle}>
            {choices.map((choice) => {
              const isSelected = selectedChoiceId === choice.id;
              const isCorrect  = choice.isCorrect || choice.label === activity.content.answer || choice.id === activity.content.answer;
              const stateClass = isSelected ? (isQuiz ? (isCorrect ? "correct" : "wrong") : "correct") : "";

              // ── Color swatch card ──────────────────────────────────────────
              if (isColorSwatch && choice.color) {
                return (
                  <button key={choice.id} type="button"
                    className={`kl-choice-card kl-color-swatch ${stateClass}`}
                    onClick={() => handleChoiceTap(choice)}
                    style={{ background: choice.color }}>
                    <div className="kl-color-swatch-label">{choice.label}</div>
                  </button>
                );
              }

              // ── Shape / emoji-icon card ────────────────────────────────────
              if (isShapeGrid) {
                return (
                  <button key={choice.id} type="button"
                    className={`kl-choice-card kl-shape-card ${stateClass}`}
                    onClick={() => handleChoiceTap(choice)}
                    style={{ background: choice.color ? `${choice.color}28` : "rgba(255,255,255,0.9)" }}>
                    <div className="kl-shape-icon" style={{ color: choice.color ?? "var(--c-green)" }}>
                      {choice.emojiFallback ?? choice.label}
                    </div>
                    <div className="kl-shape-label" style={{ color: choice.color ?? "var(--ink-700)" }}>
                      {choice.label}
                    </div>
                  </button>
                );
              }

              // ── Bubble card (numbers, letters, objects, …) ─────────────────
              if (isBubbleGrid) {
                const bg = getBubbleColor(categoryId, choice.color);
                const isLetter = /^[A-Za-z]$/.test(choice.label);
                const isNum    = /^\d+$/.test(choice.label);
                const showIcon = !isLetter && !isNum && (choice.emojiFallback ?? "");
                return (
                  <button key={choice.id} type="button"
                    className={`kl-choice-card kl-bubble-choice ${stateClass}`}
                    onClick={() => handleChoiceTap(choice)}
                    style={{ background: bg }}>
                    {showIcon
                      ? <div className="kl-bubble-icon">{showIcon}</div>
                      : <div className="kl-bubble-text">{choice.label}</div>
                    }
                  </button>
                );
              }

              // ── Song / default card ────────────────────────────────────────
              return (
                <button key={choice.id} type="button"
                  className={`kl-choice-card ${stateClass}`}
                  onClick={() => handleChoiceTap(choice)}
                  style={{
                    background: choice.color ? `${choice.color}22` : "rgba(255,255,255,0.9)",
                    aspectRatio: isSongActivity ? "auto" : undefined,
                    minHeight:   isSongActivity ? 92 : undefined,
                  }}>
                  <div className="kl-choice-icon" style={{ color: choice.color ?? "var(--ink-900)" }}>
                    {choice.emojiFallback ?? choice.label}
                  </div>
                  <div className="kl-choice-label">{choice.label}</div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
