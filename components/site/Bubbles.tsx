"use client";

import { useEffect, useRef } from "react";

/* Rising droplets, taken from the dot swirl in the Orex logo. They drift away from the pointer. */
export default function Bubbles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0;
    const mouse = { x: -999, y: -999 };
    let dots: { x: number; y: number; r: number; v: number; p: number }[] = [];

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = Array.from({ length: Math.min(70, Math.round(w / 20)) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 1 + Math.random() ** 3 * 9, v: 0.15 + Math.random() * 0.45, p: Math.random() * 6
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        if (!still) {
          d.y -= d.v;
          d.x += Math.sin(t / 1400 + d.p) * 0.2;
          const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 0) { d.x += (dx / dist) * 1.6; d.y += (dy / dist) * 1.6; }
          if (d.y < -12) { d.y = h + 12; d.x = Math.random() * w; }
        }
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(96,184,240,0.13)"; ctx.fill();
        ctx.strokeStyle = "rgba(160,215,255,0.28)"; ctx.lineWidth = 0.8; ctx.stroke();
      }
      if (!still) raf = requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const resize = () => { size(); if (still) draw(0); };
    size(); draw(0);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="bubbles" aria-hidden="true" />;
}
