"use client";

import { useState } from "react";

export interface MeshInfographicSectionsProps {
  onOpenAuth: () => void;
}

type InstallOS = "linux" | "macos" | "windows" | "docker";

const INSTALL_COMMANDS: Record<
  InstallOS,
  { label: string; cmd: string; note: string }
> = {
  linux: {
    label: "Linux / Pi / Proxmox",
    cmd: "curl -fsSL https://musubi.futago.dev/install.sh | sh && sudo musubi up --management-url https://musubi.futago.dev",
    note: "Kernel WireGuard® · systemd daemon · zero port forwarding",
  },
  macos: {
    label: "macOS",
    cmd: "brew install musubi && musubi up --management-url https://musubi.futago.dev",
    note: "Apple Silicon + Intel · native menu bar agent",
  },
  windows: {
    label: "Windows",
    cmd: "winget install Futago.Musubi && musubi up --management-url https://musubi.futago.dev",
    note: "Signed WinTun driver · background system tray service",
  },
  docker: {
    label: "Docker / K8s / FaaS",
    cmd: "docker run -d --cap-add=NET_ADMIN -e NB_SETUP_KEY=<KEY> -e NB_MANAGEMENT_URL=https://musubi.futago.dev ghcr.io/falkenfujimaru/musubi:latest",
    note: "Headless container & CI/CD runner enrollment via setup key",
  },
};

const ZERO_TRUST_PIPELINE = [
  {
    step: "01 · SSO GATE",
    title: "Google / GitHub ID",
    desc: "Identity binds the device. No shared VPN passwords or static certs.",
    tags: ["Google OAuth", "GitHub SSO", "Dex OIDC"],
    dark: false,
  },
  {
    step: "02 · CIPHER",
    title: "WireGuard® + PQ",
    desc: "Kernel-speed ChaCha20 tunnels hardened with Rosenpass post-quantum keys.",
    tags: ["Kernel WG", "Rosenpass PQ"],
    dark: false,
  },
  {
    step: "03 · NAT PUNCH",
    title: "Direct P2P Mesh",
    desc: "Pion ICE + STUN punches through CGNAT. Auto Relay kicks in if blocked.",
    tags: ["Pion ICE", "Auto Relay"],
    dark: true,
  },
  {
    step: "04 · ENFORCE",
    title: "ACL + Private DNS",
    desc: "Group policies, posture checks, and *.musubi.selfhosted DNS in real time.",
    tags: ["Zero Trust", "Posture Check"],
    dark: true,
  },
];

const CORE_ARSENAL = [
  {
    code: "BROWSER ACCESS",
    title: "SSH / RDP / VNC in Tab",
    desc: "Jump straight into any box from your browser. Zero bastion boxes, zero exposed port 22.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="3" width="20" height="16" rx="2" />
        <path d="m7 9 3 3-3 3M13 15h4" />
      </svg>
    ),
  },
  {
    code: "AUTO-TLS",
    title: "Built-In Reverse Proxy",
    desc: "Expose internal dashboards with instant TLS certs & identity auth—no Nginx spaghetti.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    code: "ROUTING",
    title: "Exit Nodes & Subnets",
    desc: "Route entire VPCs, homelab VLANs, or bounce internet egress through any trusted peer.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="5" cy="12" r="2.5" />
        <circle cx="19" cy="6" r="2.5" />
        <circle cx="19" cy="18" r="2.5" />
        <path d="M7.5 11 16.5 7M7.5 13l9 4" />
      </svg>
    ),
  },
  {
    code: "POSTURE",
    title: "Device Health Gates",
    desc: "Block outdated OS builds, wrong geo-regions, or missing daemons before packets flow.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
        <circle cx="12" cy="12" r="4" />
      </svg>
    ),
  },
  {
    code: "TELEMETRY",
    title: "Traffic & Audit Logs",
    desc: "Real-time flow visibility, peer history, and live Control Center topology graph.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 12h4l3-7 4 14 3-7h4" />
      </svg>
    ),
  },
  {
    code: "IAC READY",
    title: "Terraform + REST API",
    desc: "Declarative ACLs, setup keys, and Ansible playbooks—automate 1,000 nodes like code.",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
];

const ECOSYSTEM_NODES = [
  {
    tag: "PRIVATE CODING SURFACE",
    title: "シノビ Shinobi Hub",
    desc: "Private AI coding fleet riding strictly on Musubi peers—zero exposed dev ports.",
  },
  {
    tag: "ZERO-KNOWLEDGE 2FA",
    title: "フタ Futa Vault",
    desc: "Encrypted TOTP seeds & team secrets synced exclusively inside the Musubi tunnel.",
  },
  {
    tag: "PRIVATE AI GATEWAY",
    title: "ツジ Tsuji Router",
    desc: "Multi-provider LLM routing shielded from the public internet behind Musubi ACLs.",
  },
  {
    tag: "KEYLESS AI WORKLOADS",
    title: "Agent Network (Beta)",
    desc: "Identity-aware tunnels for autonomous AI agents—zero hardcoded API keys on disk.",
  },
];

type CompareVal = "yes" | "no" | "partial";

const COMPARE_ROWS: {
  feature: string;
  musubi: CompareVal;
  tailscale: CompareVal;
  openvpn: CompareVal;
  wireguard: CompareVal;
}[] = [
  { feature: "100% Self-Hosted Control Plane + Relay", musubi: "yes", tailscale: "partial", openvpn: "yes", wireguard: "yes" },
  { feature: "Direct P2P Kernel WireGuard® Mesh", musubi: "yes", tailscale: "yes", openvpn: "no", wireguard: "yes" },
  { feature: "Post-Quantum Encryption (Rosenpass)", musubi: "yes", tailscale: "no", openvpn: "no", wireguard: "partial" },
  { feature: "Google & GitHub Primary SSO Out-of-Box", musubi: "yes", tailscale: "yes", openvpn: "no", wireguard: "no" },
  { feature: "Browser SSH + RDP + VNC (Zero Bastion)", musubi: "yes", tailscale: "partial", openvpn: "no", wireguard: "no" },
  { feature: "Keyless AI Agent Network Built-In", musubi: "yes", tailscale: "no", openvpn: "no", wireguard: "no" },
  { feature: "Built-In Auto-TLS Reverse Proxy", musubi: "yes", tailscale: "partial", openvpn: "no", wireguard: "no" },
];

function CompareMark({ val, highlight }: { val: CompareVal; highlight?: boolean }) {
  if (val === "yes") {
    return (
      <span
        className={`ft-mark-yes${highlight ? " ft-mark-yes-futa" : ""}`}
        aria-label="Yes"
      >
        ✓
      </span>
    );
  }
  if (val === "no") {
    return (
      <span className="ft-mark-no" aria-label="No">
        ×
      </span>
    );
  }
  return <span className="ft-mark-partial">Partial</span>;
}

export default function MeshInfographicSections({
  onOpenAuth,
}: MeshInfographicSectionsProps) {
  const [installOs, setInstallOs] = useState<InstallOS>("linux");
  const [copied, setCopied] = useState(false);

  const activeInstall = INSTALL_COMMANDS[installOs];

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(activeInstall.cmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <>
      {/* ---------------- SECTION 1: Legacy VPN vs Musubi P2P Infographic ---------------- */}
      <section className="sh-ed-section sh-ed-alt" id="mesh">
        <div className="sh-wrap sh-ed-grid">
          <div className="sh-ed-label">
            <h2>01 // TOPOLOGY</h2>
            <span className="sh-ed-subtag">P2P OVERLAY VS LEGACY HUB</span>
          </div>

          <div>
            <h3 className="sh-ed-headline">
              Ditch the boomer VPN choke point.
            </h3>
            <p className="sh-ed-lead">
              Old VPNs cram every packet through one crusty gateway.{" "}
              <strong>ムスビ Musubi</strong> braids direct node-to-node WireGuard®
              tunnels automatically—zero open firewall ports.
            </p>

            <div className="ms-vs-grid">
              {/* Legacy Hub-and-Spoke Card */}
              <div className="ms-vs-card">
                <div className="ms-vs-top">
                  <span className="ms-vs-badge ms-vs-badge-old">
                    LEGACY CONCENTRATOR
                  </span>
                  <span className="ms-vs-metric" style={{ color: "#5b6377" }}>
                    ~68ms · 1 SPOF
                  </span>
                </div>

                <div className="ms-vs-svg-box">
                  <svg
                    viewBox="0 0 360 132"
                    width="100%"
                    height="124"
                    role="img"
                    aria-label="Legacy hub and spoke VPN bottleneck diagram"
                  >
                    <g stroke="#9ca5b8" strokeWidth="2" strokeDasharray="4 4">
                      <line x1="56" y1="30" x2="180" y2="66" />
                      <line x1="56" y1="102" x2="180" y2="66" />
                      <line x1="304" y1="30" x2="180" y2="66" />
                      <line x1="304" y1="102" x2="180" y2="66" />
                    </g>
                    <rect
                      x="136"
                      y="44"
                      width="88"
                      height="44"
                      rx="8"
                      fill="#e5e7eb"
                      stroke="#5b6377"
                      strokeWidth="1.8"
                    />
                    <text x="180" y="64" textAnchor="middle" fill="#0b0c12" fontSize="10" fontWeight="700">
                      VPN GATEWAY
                    </text>
                    <text x="180" y="78" textAnchor="middle" fill="#e60036" fontSize="9" fontWeight="700">
                      BOTTLENECK
                    </text>
                    {[
                      [56, 30, "LAPTOP"],
                      [56, 102, "PHONE"],
                      [304, 30, "PROD DB"],
                      [304, 102, "CLOUD"],
                    ].map(([x, y, label]) => (
                      <g key={String(label)} transform={`translate(${x} ${y})`}>
                        <circle r="14" fill="#ffffff" stroke="#5b6377" strokeWidth="1.6" />
                        <text y="26" textAnchor="middle" fill="#5b6377" fontSize="8.5" fontWeight="700">
                          {label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="ms-vs-stats">
                  <span className="ms-stat-chip">Hairpin Lag</span>
                  <span className="ms-stat-chip">Open Ports</span>
                  <span className="ms-stat-chip">Static Configs</span>
                </div>
              </div>

              {/* Musubi P2P Mesh Card */}
              <div className="ms-vs-card ms-vs-card-musubi">
                <div className="sh-panel-prism" aria-hidden="true" />
                <div className="ms-vs-top">
                  <span className="ms-vs-badge ms-vs-badge-new">
                    ムスビ P2P MESH
                  </span>
                  <span className="ms-vs-metric" style={{ color: "#00e5ff" }}>
                    ~0.9ms · DIRECT E2EE
                  </span>
                </div>

                <div className="ms-vs-svg-box">
                  <svg
                    viewBox="0 0 360 132"
                    width="100%"
                    height="124"
                    role="img"
                    aria-label="Musubi direct peer-to-peer WireGuard mesh diagram"
                  >
                    <g stroke="#00E5FF" strokeWidth="1.8" strokeOpacity="0.85">
                      <line x1="56" y1="30" x2="304" y2="30" className="ms-edge-flow" />
                      <line x1="56" y1="102" x2="304" y2="102" className="ms-edge-flow" />
                      <line x1="56" y1="30" x2="56" y2="102" className="ms-edge-flow-slow" />
                      <line x1="304" y1="30" x2="304" y2="102" className="ms-edge-flow-slow" />
                      <line x1="56" y1="30" x2="304" y2="102" stroke="#FF003C" className="ms-edge-flow" />
                      <line x1="56" y1="102" x2="304" y2="30" stroke="#FF003C" className="ms-edge-flow" />
                    </g>
                    <polygon
                      points="180,48 198,66 180,84 162,66"
                      fill="#0B0C12"
                      stroke="#FF003C"
                      strokeWidth="2"
                    />
                    <circle cx="180" cy="66" r="4" fill="#00E5FF" />
                    {[
                      [56, 30, "LAPTOP"],
                      [56, 102, "PHONE"],
                      [304, 30, "PROD DB"],
                      [304, 102, "AI AGENT"],
                    ].map(([x, y, label]) => (
                      <g key={String(label)} transform={`translate(${x} ${y})`}>
                        <polygon points="0,-13 13,0 0,13 -13,0" fill="#0B0C12" stroke="#00E5FF" strokeWidth="1.8" />
                        <circle r="3.2" fill="#FF003C" />
                        <text y="25" textAnchor="middle" fill="#F5F7FC" fontSize="8.5" fontWeight="700">
                          {label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="ms-vs-stats">
                  <span className="ms-stat-chip">Direct P2P</span>
                  <span className="ms-stat-chip">0 Open Ports</span>
                  <span className="ms-stat-chip">Rosenpass PQ</span>
                </div>
              </div>
            </div>

            <div className="ms-kpi-strip">
              <div className="ms-kpi-card">
                <span className="ms-kpi-val">
                  0<span> ports</span>
                </span>
                <span className="ms-kpi-label">Public Attack Surface</span>
              </div>
              <div className="ms-kpi-card">
                <span className="ms-kpi-val">
                  20<span>+</span>
                </span>
                <span className="ms-kpi-label">OS, Router &amp; NAS Targets</span>
              </div>
              <div className="ms-kpi-card">
                <span className="ms-kpi-val">
                  PQ<span>-256</span>
                </span>
                <span className="ms-kpi-label">WireGuard® + Rosenpass</span>
              </div>
              <div className="ms-kpi-card">
                <span className="ms-kpi-val">
                  60<span>s</span>
                </span>
                <span className="ms-kpi-label">SSO to Live Mesh</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- SECTION 2: 20+ Surfaces + 1-Liner Install Dock ---------------- */}
      <section className="sh-ed-section sh-ed-white" id="surfaces">
        <div className="sh-wrap sh-ed-grid">
          <div className="sh-ed-label">
            <h2>02 // SURFACES</h2>
            <span className="sh-ed-subtag">RUNS ON EVERY RIG</span>
          </div>

          <div>
            <h3 className="sh-ed-headline">
              Drop it on laptops, phones, routers, or bare-metal.
            </h3>
            <p className="sh-ed-lead">
              One encrypted overlay spanning Linux, macOS, Windows, iOS, Android,
              Docker, Proxmox, MikroTik, pfSense, Synology, and TrueNAS.
            </p>

            <div className="sh-products-grid">
              <div className="sh-product-card sh-product-card-highlight">
                <div className="sh-product-visual">
                  <span className="sh-terminal-badge" style={{ alignSelf: "flex-start" }}>
                    DESKTOP + CLI
                  </span>
                  <div style={{ fontFamily: "var(--sh-font-mono)", fontSize: "0.74rem", color: "#00e5ff" }}>
                    $ musubi up
                    <br />
                    <span style={{ color: "#cfd6e4" }}>Linux · macOS · Win · BSD</span>
                  </div>
                </div>
                <div className="sh-product-body">
                  <h3>Workstations</h3>
                  <p>Native tray UI + headless CLI with multi-account profile switching.</p>
                </div>
              </div>

              <div className="sh-product-card">
                <div className="sh-product-visual">
                  <span className="sh-terminal-badge" style={{ alignSelf: "flex-start" }}>
                    MOBILE + TV
                  </span>
                  <div style={{ fontFamily: "var(--sh-font-mono)", fontSize: "0.74rem", color: "#ff6b8f" }}>
                    iOS · Android
                    <br />
                    <span style={{ color: "#cfd6e4" }}>Apple TV · Android TV</span>
                  </div>
                </div>
                <div className="sh-product-body">
                  <h3>Pocket Nodes</h3>
                  <p>1-tap WireGuard® tunnel from 5G straight into your private homelab.</p>
                </div>
              </div>

              <div className="sh-product-card">
                <div className="sh-product-visual">
                  <span className="sh-terminal-badge" style={{ alignSelf: "flex-start" }}>
                    EDGE ROUTERS
                  </span>
                  <div style={{ fontFamily: "var(--sh-font-mono)", fontSize: "0.74rem", color: "#ffb703" }}>
                    pfSense · OPNsense
                    <br />
                    <span style={{ color: "#cfd6e4" }}>MikroTik · OpenWrt</span>
                  </div>
                </div>
                <div className="sh-product-body">
                  <h3>Routers &amp; NAS</h3>
                  <p>Subnet routers for Synology, TrueNAS, Unraid, Proxmox, and RPi.</p>
                </div>
              </div>

              <div className="sh-product-card">
                <div className="sh-product-visual">
                  <span className="sh-terminal-badge" style={{ alignSelf: "flex-start" }}>
                    CLOUD + FAAS
                  </span>
                  <div style={{ fontFamily: "var(--sh-font-mono)", fontSize: "0.74rem", color: "#10b981" }}>
                    Docker · K8s · CI
                    <br />
                    <span style={{ color: "#cfd6e4" }}>Setup Keys · Ephemeral</span>
                  </div>
                </div>
                <div className="sh-product-body">
                  <h3>Containers</h3>
                  <p>Auto-enroll ephemeral pods &amp; serverless jobs with bounded setup keys.</p>
                </div>
              </div>
            </div>

            <div className="sh-cli-dock">
              <div className="sh-cli-dock-top">
                <div className="sh-cli-tabs" role="tablist" aria-label="Install platform">
                  {(Object.keys(INSTALL_COMMANDS) as InstallOS[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={installOs === key}
                      className={`sh-cli-tab${installOs === key ? " is-active" : ""}`}
                      onClick={() => {
                        setInstallOs(key);
                        setCopied(false);
                      }}
                    >
                      {INSTALL_COMMANDS[key].label}
                    </button>
                  ))}
                </div>
                <span className="sh-cli-dock-note">{activeInstall.note}</span>
              </div>

              <div className="sh-cli-cmd-bar">
                <code className="sh-cli-cmd-code">{activeInstall.cmd}</code>
                <button
                  type="button"
                  className="sh-btn sh-btn-primary sh-btn-sm"
                  onClick={handleCopy}
                >
                  {copied ? "Copied ✓" : "Copy Cmd"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- SECTION 3: Zero-Trust Pipeline + 6-Card Visual Arsenal ---------------- */}
      <section className="sh-ed-section sh-ed-alt" id="zero-trust">
        <div className="sh-wrap sh-ed-grid">
          <div className="sh-ed-label">
            <h2>03 // ZERO TRUST</h2>
            <span className="sh-ed-subtag">PACKET LIFECYCLE</span>
          </div>

          <div>
            <h3 className="sh-ed-headline">
              Identity-first. Post-quantum sealed.
            </h3>
            <p className="sh-ed-lead">
              Every packet clears 4 hardened gates before touching your private
              infrastructure—no blind trust, no flat LAN exposure.
            </p>

            <div className="ft-pipeline-grid">
              {ZERO_TRUST_PIPELINE.map((stage, idx) => (
                <div
                  key={stage.step}
                  className={`ft-pipe-node${stage.dark ? " ft-pipe-node-dark" : ""}`}
                >
                  <div className="ft-pipe-head">
                    <span className="ft-pipe-step">{stage.step}</span>
                    {idx < ZERO_TRUST_PIPELINE.length - 1 && (
                      <span className="ft-pipe-arrow" aria-hidden="true">
                        &rarr;
                      </span>
                    )}
                  </div>
                  <h3>{stage.title}</h3>
                  <p>{stage.desc}</p>
                  <div className="ft-pipe-tags">
                    {stage.tags.map((t) => (
                      <span key={t} className="ft-chip-mini">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <ul className="ft-module-grid">
              {CORE_ARSENAL.map((item) => (
                <li key={item.code} className="ft-module-card">
                  <div className="ft-module-top">
                    <span className="ft-module-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="ft-module-code">{item.code}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- SECTION 4: Futago Ecosystem + AI Agent Mesh Board ---------------- */}
      <section className="sh-ed-section sh-ed-white" id="agents">
        <div className="sh-wrap sh-ed-grid">
          <div className="sh-ed-label">
            <h2>04 // AI &amp; FLEET</h2>
            <span className="sh-ed-subtag">FUTAGO MESH BACKBONE</span>
          </div>

          <div>
            <h3 className="sh-ed-headline">
              Built for Futago fleets &amp; autonomous AI agents.
            </h3>
            <p className="sh-ed-lead">
              One private mesh spine binding human operators, sovereign tools,
              and keyless AI agent workloads—invisible to public scanners.
            </p>

            <div className="ft-topology-board">
              <div className="sh-panel-prism" aria-hidden="true" />
              <div className="ft-topo-core">
                <div className="ft-topo-core-title">
                  <span lang="ja" style={{ color: "#ff003c", fontWeight: 900 }}>
                    ムスビ
                  </span>
                  <span>Musubi Sovereign Mesh Core</span>
                </div>
                <div className="ft-topo-core-pills">
                  <span className="ft-topo-pill">musubi.futago.dev</span>
                  <span className="ft-topo-pill">*.musubi.selfhosted</span>
                  <span className="ft-topo-pill">0 PUBLIC PORTS</span>
                </div>
              </div>

              <div className="ft-topo-grid">
                {ECOSYSTEM_NODES.map((node) => (
                  <div key={node.title} className="ft-topo-card">
                    <span className="ft-topo-tag">{node.tag}</span>
                    <h3>{node.title}</h3>
                    <p>{node.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- SECTION 5: Comparison Matrix + Console CTA Banner ---------------- */}
      <section className="sh-ed-section sh-ed-alt" id="compare">
        <div className="sh-wrap sh-ed-grid">
          <div className="sh-ed-label">
            <h2>05 // COMPARE</h2>
            <span className="sh-ed-subtag">NO VENDOR LOCK-IN</span>
          </div>

          <div>
            <h3 className="sh-ed-headline">
              Sovereign control. Zero SaaS leash.
            </h3>
            <p className="sh-ed-lead">
              Own the management plane, relays, DNS, and identity broker on your
              own iron—while keeping Tailscale-grade zero-config ergonomics.
            </p>

            <div className="ft-compare-wrap" style={{ marginBottom: 32 }}>
              <table className="ft-compare-table">
                <thead>
                  <tr>
                    <th>Capability</th>
                    <th className="ft-col-futa">ムスビ Musubi</th>
                    <th>Tailscale</th>
                    <th>OpenVPN</th>
                    <th>Raw WireGuard</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td>{row.feature}</td>
                      <td className="ft-col-futa">
                        <CompareMark val={row.musubi} highlight />
                      </td>
                      <td>
                        <CompareMark val={row.tailscale} />
                      </td>
                      <td>
                        <CompareMark val={row.openvpn} />
                      </td>
                      <td>
                        <CompareMark val={row.wireguard} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sh-console-banner">
              <div className="sh-panel-prism" aria-hidden="true" />
              <div className="sh-console-banner-inner">
                <div className="sh-console-banner-copy">
                  <span className="sh-console-kicker">
                    ムスビ · READY TO JACK IN
                  </span>
                  <h2>Wire your entire fleet in 60 seconds.</h2>
                  <p>
                    Sign in with Google or GitHub SSO, spin up bounded setup
                    keys, and manage every peer, ACL, and AI agent from one
                    sovereign console.
                  </p>
                  <div className="sh-console-banner-actions">
                    <button
                      type="button"
                      className="sh-btn sh-btn-primary sh-btn-pill"
                      onClick={onOpenAuth}
                    >
                      Jack In with Google / GitHub{" "}
                      <span aria-hidden="true">&rarr;</span>
                    </button>
                    <a
                      href="/install"
                      className="sh-btn sh-btn-dark-ghost sh-btn-pill"
                    >
                      Quick Install Guide
                    </a>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <span className="sh-console-stat-pill">
                    <span className="sh-status-dot" aria-hidden="true" />
                    SELF-HOSTED · ZERO TELEMETRY
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
