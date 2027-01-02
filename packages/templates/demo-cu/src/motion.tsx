"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

type MotionDivComponent = React.ComponentType<{
  initial?: Record<string, number | string>;
  whileInView?: Record<string, number | string>;
  viewport?: { once?: boolean; amount?: number };
  transition?: { duration?: number; delay?: number; ease?: string };
  style?: CSSProperties;
  children?: ReactNode;
}>;

/**
 * Dynamic-import motion/react chỉ khi client mount và không bật reduced-motion,
 * giữ SSR/first-paint nhẹ (Lighthouse mobile >= 90).
 */
function useMotionDiv(): MotionDivComponent | null {
  const [MotionDiv, setMotionDiv] = useState<MotionDivComponent | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    void import("motion/react").then((mod) => {
      if (!cancelled) {
        setMotionDiv(() => mod.motion.div as unknown as MotionDivComponent);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return MotionDiv;
}

export function FadeIn({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
}) {
  const MotionDiv = useMotionDiv();
  if (!MotionDiv) {
    return <div style={style}>{children}</div>;
  }
  return (
    <MotionDiv
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      style={style}
    >
      {children}
    </MotionDiv>
  );
}

export function SlideUp({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
}) {
  const MotionDiv = useMotionDiv();
  if (!MotionDiv) {
    return <div style={style}>{children}</div>;
  }
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: "easeOut" }}
      style={style}
    >
      {children}
    </MotionDiv>
  );
}

const PETAL_SEEDS = [
  { left: "8%", delay: "0s", duration: "11s", size: 10 },
  { left: "24%", delay: "2.5s", duration: "13s", size: 12 },
  { left: "43%", delay: "1.2s", duration: "10s", size: 9 },
  { left: "61%", delay: "4s", duration: "14s", size: 11 },
  { left: "78%", delay: "0.8s", duration: "12s", size: 10 },
  { left: "90%", delay: "3.1s", duration: "11.5s", size: 8 },
];

/** CSS-first GPU-composited petal fall — zero JS runtime loop, tôn trọng prefers-reduced-motion. */
export function PetalFall({ color = "#e7a5b3" }: { color?: string }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <style>{`
        @keyframes wed-petal-fall {
          0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
          12% { opacity: 0.65; }
          88% { opacity: 0.55; }
          100% { transform: translate3d(28px, 105vh, 0) rotate(240deg); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .wed-petal-item { animation: none !important; display: none !important; }
        }
      `}</style>
      {PETAL_SEEDS.map((p, i) => (
        <span
          key={i}
          className="wed-petal-item"
          style={{
            position: "absolute",
            top: "-20px",
            left: p.left,
            width: p.size,
            height: p.size * 1.35,
            borderRadius: "65% 35% 60% 40%",
            background: color,
            opacity: 0,
            animation: `wed-petal-fall ${p.duration} linear ${p.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

function calcRemaining(targetMs: number, nowMs: number): Remaining {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    done: false,
  };
}

export function CountdownSection({ heading, target, initialNow }: { heading: string; target: Date; initialNow?: number }) {
  const targetMs = target.getTime();
  const [rem, setRem] = useState<Remaining>(() => calcRemaining(targetMs, initialNow ?? Date.now()));

  useEffect(() => {
    setRem(calcRemaining(targetMs, Date.now()));
    const timer = setInterval(() => {
      setRem(calcRemaining(targetMs, Date.now()));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetMs]);

  const boxes = [
    { label: "Ngày", value: rem.days },
    { label: "Giờ", value: rem.hours },
    { label: "Phút", value: rem.minutes },
    { label: "Giây", value: rem.seconds },
  ];

  return (
    <section style={{ padding: "2.5rem 1.5rem", textAlign: "center" }} data-testid="countdown-section">
      <h2 style={{ fontSize: "1.25rem", marginBottom: "1.25rem" }}>{heading}</h2>
      {rem.done ? (
        <p style={{ opacity: 0.8 }}>Hôm nay là ngày trọng đại!</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(60px, 88px))",
            gap: "0.65rem",
            justifyContent: "center",
          }}
        >
          {boxes.map((b) => (
            <div
              key={b.label}
              style={{
                border: "1px solid currentColor",
                borderRadius: 12,
                padding: "0.75rem 0.4rem",
                background: "rgba(127, 127, 127, 0.06)",
              }}
            >
              <div style={{ fontSize: "1.5rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                {String(b.value).padStart(2, "0")}
              </div>
              <div style={{ fontSize: "0.75rem", opacity: 0.75, marginTop: "0.2rem" }}>{b.label}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
