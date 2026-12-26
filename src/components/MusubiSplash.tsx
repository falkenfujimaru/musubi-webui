"use client";

import { useEffect, useState } from "react";

export interface MusubiSplashProps {
  ready?: boolean;
  onExitComplete?: () => void;
  statusLabel?: string;
  microLabel?: string;
  version?: string;
}

export default function MusubiSplash({
  ready = false,
  onExitComplete,
  statusLabel,
  microLabel = "FUTAGO · SOVEREIGN WIREGUARD MESH",
  version = "v0.1.0",
}: MusubiSplashProps) {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!ready) return;
    setLeaving(true);
    const timer = setTimeout(() => {
      setGone(true);
      onExitComplete?.();
    }, 480);
    return () => clearTimeout(timer);
  }, [ready, onExitComplete]);

  if (gone) return null;

  const badge = statusLabel ?? (ready ? "READY" : "BOOTING");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Starting Musubi"
      className={`ms-splash${leaving ? " ms-splash-out" : ""}`}
    >
      <div className="ms-splash-top">
        <span className="ms-splash-ver">
          <span aria-hidden className="ms-splash-pip" />
          {version}
        </span>
        <span>02°00&apos;S · 118°00&apos;E</span>
        <span className="ms-splash-state">{badge}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 20px" }}>
          <span
            aria-hidden
            style={{
              width: 4,
              height: 52,
              borderRadius: 999,
              background: "#FF003C",
              boxShadow: "0 0 18px rgba(255,0,60,0.9)",
            }}
          />
          <span
            lang="ja"
            style={{
              fontFamily: "'Noto Sans JP', sans-serif",
              fontWeight: 900,
              fontSize: "clamp(40px, 7vw, 60px)",
              lineHeight: 1,
              letterSpacing: "0.12em",
              color: "#FF003C",
              textShadow: "0 0 28px rgba(255,0,60,0.48)",
            }}
          >
            ムスビ
          </span>
        </div>

        <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 24, height: 1, background: "rgba(255,255,255,0.14)" }} />
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.42em",
              textTransform: "uppercase",
              color: "rgba(247,242,244,0.9)",
            }}
          >
            MUSUBI
          </span>
          <span style={{ width: 24, height: 1, background: "rgba(255,255,255,0.14)" }} />
        </div>

        <p
          style={{
            margin: "8px 0 0",
            fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', ui-monospace, monospace",
            fontSize: 9.5,
            fontWeight: 600,
            letterSpacing: "0.34em",
            textTransform: "uppercase",
            color: "rgba(255,0,60,0.82)",
          }}
        >
          MESH NETWORK
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div className="ms-splash-rail">
          <span className="ms-splash-rail-fill" />
        </div>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-jetbrains-mono), 'JetBrains Mono', ui-monospace, monospace",
            fontSize: 8.5,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "rgba(161,150,155,0.82)",
          }}
        >
          {microLabel}
        </p>
      </div>
    </div>
  );
}
