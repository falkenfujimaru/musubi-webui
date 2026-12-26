"use client";

import { useEffect, useRef } from "react";

interface DissolveCell {
  x: number;
  y: number;
  size: number;
  alpha: number;
  sparkKind: "none" | "crimson" | "cyan";
  phase: number;
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export default function HeroPixelDissolve() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host = canvas.parentElement;
    if (!host) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let step = 8;
    let cells: DissolveCell[] = [];
    let rafId = 0;
    let visible = true;
    let time = 0;
    let lastTs = 0;

    const prefersReduced = () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function buildCells() {
      cells = [];
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;

      for (let r = 0; r < rows; r++) {
        const v = r / Math.max(1, rows - 1);
        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(1, cols - 1);
          const wave =
            Math.sin(nx * 7.2 + 0.4) * 0.14 +
            Math.cos(nx * 19.0 - 1.1) * 0.1 +
            Math.sin(nx * 41.0 + 2.1) * 0.06 +
            (hash(c * 5.31) - 0.5) * 0.22;

          const noise = (hash2(c, r) - 0.5) * 0.36;
          const lockedBottom = r >= rows - 3;
          const raw = lockedBottom
            ? 1
            : v * 1.12 - 0.08 + wave * (1 - v * 0.8) + noise * (1 - v * 0.88);
          if (!lockedBottom && raw < 0.24) continue;

          const alpha = lockedBottom ? 1 : Math.min(1, Math.round(raw * 4) / 4);
          if (alpha <= 0) continue;

          const sparkRoll =
            !lockedBottom && alpha >= 0.45 && alpha <= 0.78
              ? hash2(c * 7, r * 11)
              : 0;
          const sparkKind: DissolveCell["sparkKind"] =
            sparkRoll > 0.982 ? "crimson" : sparkRoll > 0.972 ? "cyan" : "none";

          cells.push({
            x: c * step,
            y: r * step,
            size: alpha >= 0.75 ? step + 0.5 : step - 1,
            alpha,
            sparkKind,
            phase: hash2(c, r) * Math.PI * 2,
          });
        }
      }
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const animate = !prefersReduced();

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (animate && cell.sparkKind !== "none") {
          const pulse = Math.sin(time * 2.4 + cell.phase) * 0.5 + 0.5;
          if (pulse > 0.66) {
            ctx.fillStyle =
              cell.sparkKind === "crimson"
                ? "rgba(230, 0, 54, 0.52)"
                : "rgba(0, 229, 255, 0.48)";
            ctx.fillRect(cell.x, cell.y, step - 1, step - 1);
            continue;
          }
        }
        ctx.fillStyle = `rgba(244, 245, 249, ${cell.alpha})`;
        ctx.fillRect(cell.x, cell.y, cell.size, cell.size);
      }
    }

    function resize() {
      if (!host || !ctx || !canvas) return;
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = width < 640 ? 9 : 8;
      buildCells();
      draw();
    }

    function tick(ts: number) {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      time += dt;
      draw();
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (!rafId && visible && !document.hidden && !prefersReduced()) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries[0] ? entries[0].isIntersecting : true;
          if (visible) start();
          else stop();
        },
        { threshold: 0.01 },
      );
      io.observe(canvas);
    }

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(host);
    } else {
      window.addEventListener("resize", resize);
    }

    resize();
    start();

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="sh-hero-dissolve-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="sh-hero-dissolve-canvas" />
    </div>
  );
}
