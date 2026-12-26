"use client";

import { useEffect, useRef } from "react";

interface GlyphCell {
  x: number;
  y: number;
  nx: number;
  ny: number;
  edge: boolean;
  rnd: number;
  phase: number;
}

export default function FooterMonument() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const host = canvas.parentElement;
    if (!host) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cells: GlyphCell[] = [];
    let tileSize = 6;
    let rafId = 0;
    let visible = false;
    let hasRevealed = false;
    let revealProgress = 0;
    let time = 0;
    let lastTs = 0;

    const pointer = { x: -9999, y: -9999, active: false, strength: 0 };

    const prefersReduced = () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function renderFrame(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const bgStep = 22;
      ctx.fillStyle = "rgba(255, 80, 120, 0.08)";
      for (let gy = 11; gy < height; gy += bgStep) {
        for (let gx = 11; gx < width; gx += bgStep) {
          ctx.fillRect(gx, gy, 2, 2);
        }
      }

      const prog = hasRevealed ? revealProgress : 1;
      const scanPos = ((t * (prefersReduced() ? 0.12 : 0.26)) % 1.45) - 0.22;
      const px = pointer.x;
      const py = pointer.y;
      const pStr = pointer.strength;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const cellDelay = cell.nx * 0.62 + cell.rnd * 0.18;
        const localP = Math.max(0, Math.min(1, (prog - cellDelay) / 0.28));
        if (localP <= 0.01) continue;
        const ease = 1 - Math.pow(1 - localP, 4);

        let drawX = cell.x;
        let drawY = cell.y + (1 - ease) * 18;
        let size = tileSize;
        let fill = cell.edge ? "#ff2457" : "#080408";

        if (localP < 0.85 && cell.edge) {
          fill = cell.rnd > 0.5 ? "#ffffff" : "#ff5c8a";
        }

        const waveDist = Math.abs(cell.nx + cell.ny * 0.22 - scanPos);
        if (waveDist < 0.072) {
          const wFactor = 1 - waveDist / 0.072;
          if (cell.edge && Math.sin(t * 9 + cell.phase) > 0.12) {
            drawY -= wFactor * 3;
            fill =
              cell.rnd > 0.65
                ? "#ffffff"
                : cell.rnd > 0.32
                  ? "#ff6b98"
                  : "#00e5ff";
          } else if (!cell.edge && wFactor > 0.72 && cell.rnd > 0.84) {
            fill = "#2d0613";
          }
        }

        if (pStr > 0.01) {
          const dx = cell.x - px;
          const dy = cell.y - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15625) {
            const dist = Math.sqrt(distSq) || 1;
            const force = Math.pow(1 - dist / 125, 2) * pStr;
            const push = force * (cell.edge ? 16 : 9);
            drawX +=
              (dx / dist) * push + Math.sin(t * 14 + cell.phase) * force * 3;
            drawY +=
              (dy / dist) * push + Math.cos(t * 12 + cell.phase) * force * 3;
            if (force > 0.32) {
              fill =
                cell.rnd > 0.6
                  ? "#ffffff"
                  : cell.rnd > 0.3
                    ? "#ff2a85"
                    : "#00e5ff";
            } else if (force > 0.16 && cell.edge) {
              size = Math.max(3, tileSize - 1);
            }
          }
        }

        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(drawX), Math.round(drawY), size, size);
      }
    }

    function buildGlyphCells() {
      if (!host || !ctx || !canvas) return;
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");
      if (!octx) return;

      const text = "フタゴ";
      const padX = Math.max(24, width * 0.045);
      const targetH = height * 0.78;
      let fontSize = Math.min(targetH, (width - padX * 2) * 0.34);
      fontSize = Math.max(58, fontSize);

      octx.font = `900 ${Math.round(fontSize)}px "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif`;
      const letterSpacing = -fontSize * 0.06;
      const chars = Array.from(text);
      const widths = chars.map((ch) => octx.measureText(ch).width);
      const totalTextW =
        widths.reduce((a, b) => a + b, 0) + letterSpacing * (chars.length - 1);

      const barW = Math.max(10, Math.round(fontSize * 0.095));
      const barGap = Math.max(16, Math.round(fontSize * 0.16));
      const totalGroupW = barW + barGap + totalTextW;

      const availW = width - padX * 2;
      const scale = totalGroupW > availW ? availW / totalGroupW : 1;

      const finalFont = Math.round(fontSize * scale);
      const finalBarW = Math.max(8, Math.round(barW * scale));
      const finalBarH = Math.round(finalFont * 0.82);
      const finalGap = Math.round(barGap * scale);
      const finalSpacing = letterSpacing * scale;

      octx.clearRect(0, 0, width, height);
      octx.fillStyle = "#000";
      octx.font = `900 ${finalFont}px "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif`;
      octx.textBaseline = "middle";
      octx.textAlign = "left";

      const finalWidths = chars.map((ch) => octx.measureText(ch).width);
      const finalTextW =
        finalWidths.reduce((a, b) => a + b, 0) +
        finalSpacing * (chars.length - 1);
      const groupW = finalBarW + finalGap + finalTextW;
      const startX = (width - groupW) * 0.5;
      const centerY = height * 0.52;

      octx.fillRect(startX, centerY - finalBarH * 0.52, finalBarW, finalBarH);

      let cursorX = startX + finalBarW + finalGap;
      for (let i = 0; i < chars.length; i++) {
        octx.fillText(chars[i], cursorX, centerY);
        cursorX += finalWidths[i] + finalSpacing;
      }

      const img = octx.getImageData(0, 0, width, height).data;
      const step = width < 520 ? 5 : width < 960 ? 6 : 7;
      tileSize = Math.max(4, step - 1);

      const nextCells: GlyphCell[] = [];
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const idx = (y * width + x) * 4 + 3;
          const alpha = img[idx];
          if (alpha > 96) {
            const up = y >= step ? img[((y - step) * width + x) * 4 + 3] : 0;
            const dn =
              y + step < height ? img[((y + step) * width + x) * 4 + 3] : 0;
            const lt = x >= step ? img[(y * width + (x - step)) * 4 + 3] : 0;
            const rt =
              x + step < width ? img[(y * width + (x + step)) * 4 + 3] : 0;
            const edge = up < 96 || dn < 96 || lt < 96 || rt < 96;
            const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
            const rnd = h - Math.floor(h);
            nextCells.push({
              x,
              y,
              nx: x / width,
              ny: y / height,
              edge,
              rnd,
              phase: rnd * Math.PI * 2,
            });
          }
        }
      }
      cells = nextCells;
      renderFrame(time);
    }

    function tick(ts: number) {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      time += dt;

      if (hasRevealed && revealProgress < 1) {
        revealProgress = Math.min(1, revealProgress + dt * 1.15);
      }
      if (pointer.active) {
        pointer.strength = Math.min(1, pointer.strength + dt * 6);
      } else {
        pointer.strength = Math.max(0, pointer.strength - dt * 3);
      }

      renderFrame(time);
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

    function checkVisibilityFallback() {
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const inView =
        rect.top < (window.innerHeight || 900) + 120 && rect.bottom > -80;
      if (inView) {
        visible = true;
        if (!hasRevealed) {
          hasRevealed = true;
          revealProgress = 0;
        }
        start();
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries[0] ? entries[0].isIntersecting : false;
          if (visible) {
            if (!hasRevealed) {
              hasRevealed = true;
              revealProgress = 0;
            }
            start();
          } else {
            stop();
          }
        },
        { threshold: 0.02 },
      );
      io.observe(host);
    } else {
      visible = true;
      hasRevealed = true;
      revealProgress = 1;
    }

    window.addEventListener("scroll", checkVisibilityFallback, { passive: true });

    const onVisibility = () => (document.hidden ? stop() : visible && start());
    document.addEventListener("visibilitychange", onVisibility);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(buildGlyphCells);
      ro.observe(host);
    } else {
      window.addEventListener("resize", buildGlyphCells);
    }

    buildGlyphCells();
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        buildGlyphCells();
        checkVisibilityFallback();
      });
    }
    checkVisibilityFallback();

    return () => {
      stop();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", checkVisibilityFallback);
      document.removeEventListener("visibilitychange", onVisibility);
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", buildGlyphCells);
    };
  }, []);

  return (
    <footer className="sh-footer" id="footer-monument">
      <div className="sh-wrap sh-footer-top">
        <div className="sh-footer-brand">
          <div className="sh-brand-footer">
            <span className="sh-brand-bar" aria-hidden="true" />
            <span className="sh-brand-copy">
              <span className="sh-brand-jp-row">
                <span className="sh-brand-jp" lang="ja">
                  ムスビ
                </span>
                <span className="sh-brand-name-footer">Musubi</span>
              </span>
              <span className="sh-brand-sub">
                WireGuard® P2P Mesh · Post-Quantum Rosenpass · Zero Trust
              </span>
            </span>
          </div>

          <div className="sh-footer-crafted">
            <span className="sh-crafted-label">Crafted By</span>
            <span className="sh-crafted-name">乍丹し片ヨ几 乍凵勹工冊代理凵</span>
          </div>
        </div>

        <div className="sh-footer-columns">
          <div className="sh-footer-col">
            <span className="sh-footer-col-title">Mesh Network</span>
            <a href="#mesh">P2P Topology</a>
            <a href="#surfaces">20+ Surfaces</a>
            <a href="#zero-trust">Zero Trust</a>
            <a href="#agents">AI Agents</a>
            <a href="#compare">Compare</a>
          </div>
          <div className="sh-footer-col">
            <span className="sh-footer-col-title">Futago Ecosystem</span>
            <a href="https://shinobi.futago.dev/">シノビ Shinobi Hub</a>
            <a href="https://futa.futago.dev/">フタ Futa 2FA Vault</a>
            <a href="https://tsuji.futago.dev/">ツジ Tsuji Gateway</a>
            <a href="/peers">Open Mesh Console</a>
            <a href="#top" className="sh-back-top">
              Back to top &uarr;
            </a>
          </div>
        </div>
      </div>

      <div className="sh-wrap sh-footer-bar">
        <p className="sh-copyright">
          &copy; 2026 FUTAGO DEV. PRIVATE BY DEFAULT.
        </p>
        <p className="sh-mark">
          ムスビ MUSUBI // WIREGUARD® MESH &amp; ZERO-TRUST NETWORK
        </p>
      </div>

      <div className="sh-footer-monument" aria-label="FUTAGO DEV">
        <canvas
          ref={canvasRef}
          id="footer-katakana-canvas"
          className="sh-footer-canvas"
          aria-hidden="true"
        />
        <span className="sr-only" lang="ja">
          フタゴ — FUTAGO DEV
        </span>
      </div>
    </footer>
  );
}
