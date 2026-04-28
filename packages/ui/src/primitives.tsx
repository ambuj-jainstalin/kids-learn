import { useEffect, useState } from "react";

// ── Bumi — the friendly purple bear mascot ──────────────────────────────────
interface BumiProps {
  size?: number;
  mood?: "happy" | "excited" | "cheer" | "sleepy";
  className?: string;
  style?: React.CSSProperties;
}

export function Bumi({ size = 120, mood = "happy", className, style }: BumiProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} style={style}>
      <defs>
        <radialGradient id="bumiBody" cx="50%" cy="40%">
          <stop offset="0%" stopColor="#B59BFF" />
          <stop offset="100%" stopColor="#9D7DEC" />
        </radialGradient>
        <radialGradient id="bumiBelly" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#FFE5B4" />
          <stop offset="100%" stopColor="#FFD093" />
        </radialGradient>
      </defs>
      {/* Ears */}
      <circle cx="28" cy="32" r="14" fill="url(#bumiBody)" />
      <circle cx="92" cy="32" r="14" fill="url(#bumiBody)" />
      <circle cx="28" cy="32" r="7" fill="#FFB6D1" />
      <circle cx="92" cy="32" r="7" fill="#FFB6D1" />
      {/* Head */}
      <ellipse cx="60" cy="62" rx="42" ry="40" fill="url(#bumiBody)" />
      {/* Snout */}
      <ellipse cx="60" cy="78" rx="22" ry="16" fill="url(#bumiBelly)" />
      {/* Cheeks */}
      <circle cx="28" cy="72" r="7" fill="#FF8FBC" opacity="0.7" />
      <circle cx="92" cy="72" r="7" fill="#FF8FBC" opacity="0.7" />
      {/* Eyes */}
      <ellipse cx="44" cy="56" rx="5" ry="6.5" fill="#2C1A4A" />
      <ellipse cx="76" cy="56" rx="5" ry="6.5" fill="#2C1A4A" />
      <circle cx="46" cy="54" r="2" fill="#fff" />
      <circle cx="78" cy="54" r="2" fill="#fff" />
      {/* Nose */}
      <ellipse cx="60" cy="73" rx="5" ry="3.5" fill="#2C1A4A" />
      {/* Mouth */}
      {mood === "excited" ? (
        <path d="M 50 84 Q 60 96 70 84" stroke="#2C1A4A" strokeWidth="3" fill="#FF6B9D" strokeLinecap="round" />
      ) : mood === "cheer" ? (
        <ellipse cx="60" cy="86" rx="6" ry="5" fill="#2C1A4A" />
      ) : (
        <path d="M 52 84 Q 60 90 68 84" stroke="#2C1A4A" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

// ── SpeechBubble ─────────────────────────────────────────────────────────────
interface SpeechBubbleProps {
  children: React.ReactNode;
  color?: string;
  style?: React.CSSProperties;
}

export function SpeechBubble({ children, color = "#FFFFFF", style }: SpeechBubbleProps) {
  return (
    <div
      style={{
        position: "relative",
        background: color,
        borderRadius: 24,
        padding: "12px 18px",
        fontFamily: "Baloo 2, sans-serif",
        fontWeight: 700,
        color: "var(--ink-900)",
        boxShadow: "var(--shadow-soft)",
        ...style,
      }}
    >
      {children}
      <div
        style={{
          position: "absolute",
          bottom: -10,
          left: 28,
          width: 0,
          height: 0,
          borderLeft: "10px solid transparent",
          borderRight: "10px solid transparent",
          borderTop: `12px solid ${color}`,
        }}
      />
    </div>
  );
}

// ── Confetti — balloons + crackers + falling pieces ──────────────────────────
const BALLOON_COLORS = ["#FF6B9D", "#FFD93D", "#4ECDC4", "#9D7DEC", "#FF8A65"];
const CONFETTI_COLORS = ["#FFD93D", "#FF6B9D", "#4ECDC4", "#9D7DEC", "#7FD66D", "#FF8A65"];

interface ConfettiProps {
  run?: boolean;
}

export function Confetti({ run = false }: ConfettiProps) {
  const [pieces] = useState(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      shape: i % 3 === 1 ? "circle" : "square",
      delay: Math.random() * 0.8,
      duration: 2 + Math.random() * 1.5,
    }))
  );

  const [balloons] = useState(() =>
    Array.from({ length: 5 }, (_, i) => ({
      id: i,
      color: BALLOON_COLORS[i],
      left: 8 + i * 19 + (i % 2 === 0 ? -3 : 3),
      delay: Math.random() * 0.4,
      duration: 3.2 + Math.random() * 0.8,
      size: 56 + Math.floor(Math.random() * 16),
    }))
  );

  const [crackers] = useState(() =>
    Array.from({ length: 3 }, (_, i) => ({
      id: i,
      cx: 20 + i * 28 + Math.random() * 8,
      cy: 18 + Math.random() * 30,
      burstColor: BALLOON_COLORS[(i + 1) % BALLOON_COLORS.length],
      flashColor: BALLOON_COLORS[i % BALLOON_COLORS.length],
      delay: 0.2 + i * 0.25,
    }))
  );

  if (!run) return null;

  return (
    <div className="kl-confetti-layer">
      {balloons.map((b) => (
        <div
          key={b.id}
          style={{
            position: "absolute",
            left: `${b.left}%`,
            bottom: 0,
            animation: `kl-balloon-rise ${b.duration}s ease-out ${b.delay}s forwards`,
            transformOrigin: "bottom center",
          }}
        >
          <div style={{ animation: "kl-balloon-sway 1.6s ease-in-out infinite" }}>
            <svg width={b.size} height={b.size * 1.5} viewBox="0 0 60 90">
              <defs>
                <radialGradient id={`bg-${b.id}`} cx="35%" cy="35%">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.7" />
                  <stop offset="40%" stopColor={b.color} stopOpacity="0.95" />
                  <stop offset="100%" stopColor={b.color} />
                </radialGradient>
              </defs>
              <ellipse cx="30" cy="32" rx="22" ry="28" fill={`url(#bg-${b.id})`} stroke="#2C1A4A" strokeWidth="1.5" />
              <path d="M 26 60 L 34 60 L 30 64 Z" fill={b.color} stroke="#2C1A4A" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M 30 64 Q 26 75 32 86" stroke="#2C1A4A" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              <ellipse cx="22" cy="22" rx="4" ry="6" fill="#fff" opacity="0.5" />
            </svg>
          </div>
        </div>
      ))}

      {crackers.map((c) => (
        <div key={c.id} style={{ position: "absolute", left: `${c.cx}%`, top: `${c.cy}%`, width: 0, height: 0 }}>
          <div
            style={{
              position: "absolute", left: -30, top: -30, width: 60, height: 60, borderRadius: "50%",
              background: `radial-gradient(circle, ${c.flashColor} 0%, ${c.flashColor}00 70%)`,
              animation: `kl-cracker-flash 0.9s ease-out ${c.delay}s forwards`,
            }}
          />
          {Array.from({ length: 12 }, (_, r) => {
            const angle = (r / 12) * Math.PI * 2;
            const dist = 70 + Math.random() * 20;
            return (
              <div
                key={r}
                style={{
                  position: "absolute", left: -5, top: -5, width: 10, height: 10,
                  borderRadius: "50%",
                  background: BALLOON_COLORS[r % BALLOON_COLORS.length],
                  ["--dx" as string]: `${Math.cos(angle) * dist}px`,
                  ["--dy" as string]: `${Math.sin(angle) * dist}px`,
                  animation: `kl-cracker-burst 1.1s cubic-bezier(.2,.7,.4,1) ${c.delay}s forwards`,
                }}
              />
            );
          })}
          <div
            style={{
              position: "absolute", left: -14, top: -14,
              fontSize: 28, animation: `kl-cracker-flash 0.9s ease-out ${c.delay}s forwards`,
              color: c.burstColor, fontWeight: 900, fontFamily: "Baloo 2",
            }}
          >✦</div>
        </div>
      ))}

      {pieces.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: 0,
            width: p.shape === "circle" ? 14 : 16,
            height: p.shape === "circle" ? 14 : 8,
            background: p.color,
            borderRadius: p.shape === "circle" ? "50%" : 2,
            animation: `kl-confetti-fall ${p.duration}s linear ${p.delay}s forwards`,
            zIndex: 50,
          }}
        />
      ))}
    </div>
  );
}

// ── WrongShake wrapper ────────────────────────────────────────────────────────
interface ShakeProps {
  children: React.ReactNode;
  active: boolean;
}

export function Shake({ children, active }: ShakeProps) {
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (active) {
      setShaking(true);
      const t = window.setTimeout(() => setShaking(false), 500);
      return () => window.clearTimeout(t);
    }
  }, [active]);

  return (
    <div className={shaking ? "kl-shake" : undefined} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
