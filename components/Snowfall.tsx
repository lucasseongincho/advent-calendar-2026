"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; alpha: number };

const MIN_FLAKES = 60;
const MAX_FLAKES = 120;
const AREA_PER_FLAKE = 14_000; // px² of viewport per flake

function makeFlake(width: number, height: number, anywhere: boolean): Flake {
  const r = 0.8 + Math.random() * 2.4;
  return {
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : -r * 2,
    r,
    speed: 0.25 + r * 0.22,
    drift: 0.2 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.5,
  };
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastTime = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(243, 233, 210, ${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.max(MIN_FLAKES, Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE)));
      if (flakes.length > target) flakes = flakes.slice(0, target);
      while (flakes.length < target) flakes.push(makeFlake(width, height, true));
      draw();
    };

    const tick = (time: number) => {
      // Normalise to ~60fps steps so speed is the same on 120Hz screens.
      const step = lastTime ? Math.min((time - lastTime) / 16.67, 3) : 1;
      lastTime = time;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.01 * step;
        f.y += f.speed * step;
        f.x += Math.sin(f.phase) * f.drift * step;
        if (f.y - f.r > height) flakes[i] = makeFlake(width, height, false);
        else if (f.x < -5) f.x = width + 5;
        else if (f.x > width + 5) f.x = -5;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || motionQuery.matches || document.hidden) return;
      lastTime = 0;
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => {
      stop();
      draw(); // reduced motion: leave a still, gently snowy frame
      start();
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
