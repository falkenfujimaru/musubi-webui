"use client";

import { useState } from "react";

type StageTab = "topology" | "cli" | "agents";

interface PeerNode {
  id: string;
  label: string;
  role: string;
  ip: string;
  rtt: string;
  x: number;
  y: number;
}

const PEER_NODES: PeerNode[] = [
  { id: "futago", label: "futago", role: "Control Core", ip: "100.74.0.1", rtt: "0.4ms", x: 340, y: 92 },
  { id: "vega", label: "vega", role: "GPU Rig", ip: "100.74.0.12", rtt: "1.1ms", x: 112, y: 54 },
  { id: "yanaka", label: "yanaka", role: "DB Cluster", ip: "100.74.0.18", rtt: "1.4ms", x: 130, y: 146 },
  { id: "shibuya", label: "shibuya", role: "Dev Deck", ip: "100.74.0.24", rtt: "0.9ms", x: 565, y: 52 },
  { id: "shuriken", label: "shuriken", role: "Edge Mobile", ip: "100.74.0.41", rtt: "4.2ms", x: 552, y: 148 },
];

export default function MusubiMeshStage() {
  const [tab, setTab] = useState<StageTab>("topology");
  const [selectedNode, setSelectedNode] = useState<string>("futago");

  const activePeer =
    PEER_NODES.find((p) => p.id === selectedNode) ?? PEER_NODES[0];

  return (
    <div
      className="sh-demo-stage sh-hero-enter"
      style={{ ["--d" as string]: "380ms" }}
      aria-label="Live Musubi Mesh Interactive Stage"
    >
      <div className="sh-terminal-prism" aria-hidden="true" />

      <div className="sh-demo-bar">
        <div className="sh-terminal-dots" aria-hidden="true">
          <span className="sh-dot sh-dot-crimson" />
          <span className="sh-dot sh-dot-coral" />
          <span className="sh-dot sh-dot-violet" />
        </div>

        <div className="sh-demo-tabs" role="tablist" aria-label="Mesh demo mode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "topology"}
            className={`sh-demo-tab${tab === "topology" ? " is-active" : ""}`}
            onClick={() => setTab("topology")}
          >
            P2P Topology
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "cli"}
            className={`sh-demo-tab${tab === "cli" ? " is-active" : ""}`}
            onClick={() => setTab("cli")}
          >
            musubi up
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "agents"}
            className={`sh-demo-tab${tab === "agents" ? " is-active" : ""}`}
            onClick={() => setTab("agents")}
          >
            AI Agent Mesh
          </button>
        </div>

        <span className="sh-terminal-badge">PQ-MESH LIVE</span>
      </div>

      <div className="sh-demo-screen">
        {tab === "topology" && (
          <div>
            <svg
              viewBox="0 0 680 190"
              width="100%"
              height="182"
              role="img"
              aria-label="Interactive P2P WireGuard mesh topology"
            >
              {/* Direct P2P Encrypted Tunnels */}
              <g stroke="#00E5FF" strokeOpacity="0.45" strokeWidth="1.8" fill="none">
                <line x1="112" y1="54" x2="340" y2="92" className="ms-edge-flow" />
                <line x1="130" y1="146" x2="340" y2="92" className="ms-edge-flow" />
                <line x1="565" y1="52" x2="340" y2="92" className="ms-edge-flow" />
                <line x1="552" y1="148" x2="340" y2="92" className="ms-edge-flow" />
                <line x1="112" y1="54" x2="565" y2="52" stroke="#FF003C" strokeOpacity="0.65" className="ms-edge-flow-slow" />
                <line x1="130" y1="146" x2="552" y2="148" stroke="#FF003C" strokeOpacity="0.45" className="ms-edge-flow-slow" />
                <line x1="112" y1="54" x2="130" y2="146" strokeOpacity="0.32" />
                <line x1="565" y1="52" x2="552" y2="148" strokeOpacity="0.32" />
              </g>

              {PEER_NODES.map((node) => {
                const isSelected = node.id === activePeer.id;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x} ${node.y})`}
                    onClick={() => setSelectedNode(node.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <circle
                      r={isSelected ? 22 : 16}
                      fill={isSelected ? "rgba(255,0,60,0.2)" : "rgba(0,229,255,0.08)"}
                      stroke={isSelected ? "#FF003C" : "#00E5FF"}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <polygon
                      points="0,-9 9,0 0,9 -9,0"
                      fill={isSelected ? "#FF003C" : "#0B0C12"}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      y={31}
                      textAnchor="middle"
                      fill="#F5F7FC"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {node.label}.musubi
                    </text>
                  </g>
                );
              })}
            </svg>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                paddingTop: 8,
                borderTop: "1px solid rgba(255,255,255,0.08)",
                fontSize: "0.74rem",
              }}
            >
              <span>
                <span className="t-cmd">PEER</span> {activePeer.label}.musubi.selfhosted{" "}
                <span className="t-ok">({activePeer.ip})</span>
              </span>
              <span>
                <span className="t-gold">{activePeer.role}</span> · DIRECT P2P{" "}
                <span className="t-em">{activePeer.rtt}</span> · ROSENPASS PQ
              </span>
            </div>
          </div>
        )}

        {tab === "cli" && (
          <div>
            <div style={{ marginBottom: 10, color: "#f5f7fc" }}>
              <span className="t-cmd">$</span> musubi up --management-url https://musubi.futago.dev
            </div>
            <div>
              <span className="t-ok">[AUTH]</span> Google / GitHub SSO verified &rarr; operator@futago.dev
            </div>
            <div>
              <span className="t-ok">[WG0 ]</span> Kernel WireGuard® interface bound (100.74.0.24/16)
            </div>
            <div>
              <span className="t-warn">[PQ  ]</span> Rosenpass post-quantum PSK negotiated (McEliece + Kyber)
            </div>
            <div>
              <span className="t-em">[ICE ]</span> Direct P2P punched through CGNAT &rarr; 8/8 peers LIVE · 0.9ms
            </div>
            <div>
              <span className="t-gold">[DNS ]</span> Private zone *.musubi.selfhosted active · 0 public ports
            </div>
          </div>
        )}

        {tab === "agents" && (
          <div>
            <div style={{ marginBottom: 10, color: "#f5f7fc" }}>
              <span className="t-cmd">$</span> musubi agent attach --policy shinobi-runners --keyless
            </div>
            <div>
              <span className="t-ok">[ID  ]</span> AI Agent workload attested via short-lived SPIFFE/OIDC token
            </div>
            <div>
              <span className="t-warn">[ACL ]</span> Scoped route: tsuji.futago.dev:443 + git-internal:22 ONLY
            </div>
            <div>
              <span className="t-em">[ZERO]</span> Static LLM API keys stripped &rarr; injected at Musubi proxy edge
            </div>
            <div>
              <span className="t-gold">[LOG ]</span> Live traffic audit + egress posture check streaming to Console
            </div>
          </div>
        )}
      </div>

      <div className="sh-demo-foot">
        <span className="sh-demo-chip">KERNEL WIREGUARD®</span>
        <span className="sh-demo-chip">ROSENPASS POST-QUANTUM</span>
        <span className="sh-demo-chip">GOOGLE + GITHUB SSO</span>
        <span className="sh-demo-chip">0 PUBLIC PORTS</span>
      </div>
    </div>
  );
}
