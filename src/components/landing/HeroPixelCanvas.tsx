"use client";

import { useEffect, useRef } from "react";

interface PixelStream {
  col: number;
  y: number;
  speed: number;
  len: number;
  kind: "crimson" | "obsidian" | "prism";
  hueBase: number;
  brightness: number;
}

interface FadeCell {
  x: number;
  y: number;
  size: number;
  color: string;
  isSpark: boolean;
  phase: number;
}

interface PointerSpark {
  x: number;
  y: number;
  vy: number;
  kind: "crimson" | "obsidian" | "cyan";
  life: number;
}

const PRISM_STOPS: ReadonlyArray<[number, number, number]> = [
  [230, 0, 54],
  [255, 72, 92],
  [24, 27, 40],
  [230, 0, 54],
  [124, 58, 237],
  [0, 168, 204],
];

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function samplePrism(t: number): [number, number, number] {
  const wrapped = ((t % 1) + 1) % 1;
  const scaled = wrapped * (PRISM_STOPS.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = PRISM_STOPS[idx];
  const b = PRISM_STOPS[Math.min(idx + 1, PRISM_STOPS.length - 1)];
  return [
    Math.round(a[0] + (b[0] - a[0]) * frac),
    Math.round(a[1] + (b[1] - a[1]) * frac),
    Math.round(a[2] + (b[2] - a[2]) * frac),
  ];
}

export default function HeroPixelCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    const host = canvas.parentElement;
    if (!host) return;

    const HERO_RGB: [number, number, number] = [255, 255, 255];
    const NEXT_RGB: [number, number, number] = [244, 245, 249];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let step = 9;
    let tile = 5;
    let cols = 0;
    let rows = 0;
    let streams: PixelStream[] = [];
    let fadeGrid: FadeCell[] = [];
    const pointerSparks: PointerSpark[] = [];
    let rafId = 0;
    let visible = true;
    let time = 0;
    let lastTs = 0;

    const prefersReduced = () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function createStream(colIdx: number, initialSpread: boolean): PixelStream {
      const r1 = Math.random();
      const len = 6 + Math.floor(Math.random() * 14);
      let kind: PixelStream["kind"] = "obsidian";
      if (r1 > 0.76) kind = "prism";
      else if (r1 > 0.34) kind = "crimson";

      return {
        col: colIdx,
        y: initialSpread
          ? Math.random() * (rows + len) - len * 0.4
          : -(len + Math.random() * 16),
        speed: 4.8 + Math.random() * 11,
        len,
        kind,
        hueBase: Math.random(),
        brightness: 0.36 + Math.random() * 0.46,
      };
    }

    function buildIrregularFadeGrid() {
      fadeGrid = [];
      const bandRows = Math.max(16, Math.min(32, Math.floor(rows * 0.28)));
      const startRow = Math.max(0, rows - bandRows);

      for (let r = startRow; r < rows; r++) {
        const v = (r - startRow) / Math.max(1, rows - 1 - startRow);
        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(1, cols - 1);
          const waveOffset =
            Math.sin(nx * 6.5 + 0.5) * 0.16 +
            Math.cos(nx * 16.0 - 1.2) * 0.12 +
            Math.sin(nx * 37.0 + 2.3) * 0.08 +
            (hash(c * 4.73) - 0.5) * 0.24;

          const cellNoise = (hash2(c, r) - 0.5) * 0.34;
          const rawT =
            v + waveOffset * (1 - v * 0.85) + cellNoise * (1 - v * 0.92);

          const lockedBottom = r >= rows - 2;
          const clamped = lockedBottom ? 1 : Math.max(0, Math.min(1, rawT));
          if (clamped < 0.14) continue;

          const level = lockedBottom ? 1 : Math.round(clamped * 5) / 5;
          const rr = Math.round(
            HERO_RGB[0] + (NEXT_RGB[0] - HERO_RGB[0]) * level,
          );
          const gg = Math.round(
            HERO_RGB[1] + (NEXT_RGB[1] - HERO_RGB[1]) * level,
          );
          const bb = Math.round(
            HERO_RGB[2] + (NEXT_RGB[2] - HERO_RGB[2]) * level,
          );
          const isSpark =
            !lockedBottom &&
            level >= 0.4 &&
            level <= 0.6 &&
            hash2(c * 3, r * 5) > 0.96;

          fadeGrid.push({
            x: c * step,
            y: r * step,
            size: level >= 0.8 ? step + 1 : tile + 1,
            color: `rgb(${rr},${gg},${bb})`,
            isSpark,
            phase: hash2(c, r) * Math.PI * 2,
          });
        }
      }
    }

    function renderFrame(dt: number) {
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "rgba(11, 12, 18, 0.048)";
      for (let r = 0; r < rows; r += 2) {
        const y = r * step;
        for (let c = 0; c < cols; c += 2) {
          ctx.fillRect(c * step, y, 2, 2);
        }
      }

      const pace = prefersReduced() ? 0.35 : 1;

      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];
        s.y += s.speed * dt * pace;
        if (s.y - s.len > rows + 2) {
          streams[i] = createStream(s.col, false);
          continue;
        }

        const headRow = Math.floor(s.y);
        const x = s.col * step;
        const centerDist = Math.abs(x / Math.max(1, width) - 0.5);
        const edgeWeight = Math.min(1, 0.28 + centerDist * 1.65);

        for (let tIdx = 0; tIdx < s.len; tIdx++) {
          const r = headRow - tIdx;
          if (r < 0 || r >= rows) continue;

          const tailRatio = 1 - tIdx / s.len;
          if (tIdx > 3 && hash2(s.col, r) > tailRatio * 1.2) continue;

          const alpha = Math.min(
            0.68,
            Math.pow(tailRatio, 1.65) * s.brightness * edgeWeight,
          );
          if (alpha < 0.03) continue;

          if (s.kind === "prism") {
            const rgb = samplePrism(s.hueBase + tIdx * 0.075 + time * 0.08);
            ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * 0.72).toFixed(2)})`;
          } else if (s.kind === "crimson") {
            ctx.fillStyle =
              tIdx === 0
                ? `rgba(230,0,54,${Math.min(0.82, alpha * 1.25).toFixed(2)})`
                : `rgba(255,0,60,${(alpha * 0.65).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(18,20,30,${(alpha * 0.52).toFixed(2)})`;
          }

          ctx.fillRect(x, r * step, tile, tile);
        }
      }

      for (let i = pointerSparks.length - 1; i >= 0; i--) {
        const sp = pointerSparks[i];
        sp.y += sp.vy * dt;
        sp.life -= dt * 1.45;
        if (sp.life <= 0) {
          pointerSparks.splice(i, 1);
          continue;
        }
        const a = Math.min(0.88, sp.life).toFixed(2);
        if (sp.kind === "crimson") ctx.fillStyle = `rgba(230,0,54,${a})`;
        else if (sp.kind === "cyan") ctx.fillStyle = `rgba(0,168,204,${a})`;
        else ctx.fillStyle = `rgba(11,12,18,${a})`;
        ctx.fillRect(
          Math.floor(sp.x / step) * step,
          Math.floor(sp.y / step) * step,
          tile,
          tile,
        );
      }

      for (let i = 0; i < fadeGrid.length; i++) {
        const cell = fadeGrid[i];
        if (cell.isSpark) {
          const pulse = Math.sin(time * 2.2 + cell.phase) * 0.5 + 0.5;
          if (pulse > 0.68) {
            ctx.fillStyle = "rgba(230, 0, 54, 0.34)";
            ctx.fillRect(cell.x, cell.y, tile, tile);
            continue;
          }
        }
        ctx.fillStyle = cell.color;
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

      step = width < 640 ? 10 : 9;
      tile = width < 640 ? 6 : 5;
      cols = Math.ceil(width / step) + 1;
      rows = Math.ceil(height / step) + 1;

      streams = [];
      for (let c = 0; c < cols; c++) {
        if (hash(c * 4.31) < 0.82) {
          streams.push(createStream(c, true));
          if (hash(c * 9.13) < 0.48) {
            const s2 = createStream(c, true);
            s2.y -= rows * 0.48;
            streams.push(s2);
          }
        }
      }

      buildIrregularFadeGrid();
      renderFrame(0);
    }

    function tick(ts: number) {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      time += dt;
      renderFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (!rafId && visible && !document.hidden) {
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

    const heroEl = canvas.closest(".sh-hero");
    const onPointerMove = (e: Event) => {
      const pe = e as PointerEvent;
      if (pointerSparks.length > 48 || prefersReduced()) return;
      const rect = canvas.getBoundingClientRect();
      const r = Math.random();
      pointerSparks.push({
        x: pe.clientX - rect.left + (Math.random() - 0.5) * 16,
        y: pe.clientY - rect.top,
        vy: 42 + Math.random() * 58,
        kind: r > 0.4 ? "crimson" : r > 0.15 ? "obsidian" : "cyan",
        life: 0.9,
      });
    };

    heroEl?.addEventListener("pointermove", onPointerMove, { passive: true });

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries[0] ? entries[0].isIntersecting : true;
          if (visible) start();
          else stop();
        },
        { threshold: 0.02 },
      );
      io.observe(canvas);
    }

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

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
      heroEl?.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="sh-hero-backdrop" aria-hidden="true">
      <canvas
        ref={canvasRef}
        id="hero-pixel-canvas"
        className="sh-hero-canvas"
      />
      <div className="sh-hero-vignette" />
    </div>
  );
}
