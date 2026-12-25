export default function MusubiSplash() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Starting Musubi"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        padding: 24,
        userSelect: "none",
        color: "#ece8ea",
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background:
          "radial-gradient(ellipse 68% 58% at 50% 48%, #0c0e1a 0%, #06070e 52%, #030308 100%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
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
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 24, height: 1, background: "rgba(255,255,255,0.14)" }} />
        <span
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.42em",
            textTransform: "uppercase",
            color: "rgba(247,242,244,0.88)",
          }}
        >
          MUSUBI
        </span>
        <span style={{ width: 24, height: 1, background: "rgba(255,255,255,0.14)" }} />
      </div>
      <p
        style={{
          margin: 0,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 9.5,
          letterSpacing: "0.34em",
          textTransform: "uppercase",
          color: "rgba(255,0,60,0.8)",
        }}
      >
        MESH NETWORK
      </p>
      <div
        style={{
          width: "min(88vw, 390px)",
          height: 2,
          borderRadius: 999,
          background: "linear-gradient(90deg, #ff003c 0%, #ff4d79 55%, #00e5ff 100%)",
          boxShadow: "0 0 12px rgba(255,0,60,0.45)",
        }}
      />
    </div>
  );
}
