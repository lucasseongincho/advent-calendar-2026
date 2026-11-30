"use client";

import { useEffect, useRef } from "react";

// Gold sparkles drifting down over the page for the finale. Plays once and
// fades out. Only mounted when the visitor hasn't asked for reduced motion.

type Sparkle = {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  spin: number;
  angle: number;
  sway: number;
  phase: number;
  color: string;
  shape: "rect" | "dot" | "star";
};

const COLORS = ["#d4a437", "#e8c766", "#f3e9d2", "#fcd4ba", "#f6b38e", "#b3262d"];
const DURATION_MS = 6500;

function makeSparkle(width: number, height: number): Sparkle {
  const roll = Math.random();
  return {
    x: Math.random() * width,
    y: -20 - Math.random() * height * 0.6,
    size: 3 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 0.6,
    vy: 1.2 + Math.random() * 1.8,
    spin: (Math.random() - 0.5) * 0.2,
    angle: Math.random() * Math.PI,
    sway: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: roll < 0.55 ? "rect" : roll < 0.85 ? "dot" : "star",
  };
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const radius = i % 2 === 0 ? r : r * 0.35;
    const a = (i * Math.PI) / 4;
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  ctx.closePath();
  ctx.fill();
}

export default function Celebration() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(220, Math.round((width * height) / 6000));
    const sparkles = Array.from({ length: count }, () => makeSparkle(width, height));
    let start = 0;
    let last = 0;
    let frame = 0;

    const tick = (time: number) => {
      if (!start) start = last = time;
      const elapsed = time - start;
      const step = Math.min((time - last) / 16.67, 3);
      last = time;

      // Fade everything out over the last second.
      const fade = Math.max(0, Math.min(1, (DURATION_MS - elapsed) / 1000));
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = fade;

      for (const s of sparkles) {
        s.phase += 0.05 * step;
        s.x += (s.vx + Math.sin(s.phase) * s.sway) * step;
        s.y += s.vy * step;
        s.angle += s.spin * step;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.fillStyle = s.color;
        if (s.shape === "rect") {
          // Flat confetti that "flips" as it falls.
          ctx.fillRect(-s.size / 2, (-s.size / 4) * Math.abs(Math.cos(s.phase)), s.size, (s.size / 2) * Math.abs(Math.cos(s.phase)) + 0.5);
        } else if (s.shape === "dot") {
          ctx.beginPath();
          ctx.arc(0, 0, s.size / 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawStar(ctx, s.size * 0.8);
        }
        ctx.restore();
      }

      if (elapsed < DURATION_MS) frame = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, width, height);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-40 size-full" />;
}
