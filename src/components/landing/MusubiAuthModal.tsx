"use client";

import { useEffect, useState } from "react";

export interface MusubiAuthModalProps {
  open: boolean;
  onClose: () => void;
}

type AuthTab = "sso" | "cli";

export default function MusubiAuthModal({
  open,
  onClose,
}: MusubiAuthModalProps) {
  const [tab, setTab] = useState<AuthTab>("sso");

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const startProviderLogin = (provider: "google" | "github" | "default") => {
    try {
      if (provider !== "default") {
        sessionStorage.setItem("musubi-preferred-idp", provider);
      } else {
        sessionStorage.removeItem("musubi-preferred-idp");
      }
    } catch {
      // ignore storage errors in restricted contexts
    }
    const authBase = (process.env.NEXT_PUBLIC_FUTAGO_AUTH_BASE || "").replace(
      /\/+$/,
      "",
    );
    if (authBase && provider !== "default") {
      window.location.assign(`${authBase}/auth/${provider}/start?next=musubi`);
      return;
    }
    window.location.assign("/peers");
  };

  return (
    <div
      className="sh-modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ms-auth-modal-title"
    >
      <button
        type="button"
        className="sh-modal-backdrop"
        aria-label="Close sign in dialog"
        onClick={onClose}
      />
      <div className="sh-modal-card">
        <div className="sh-panel-prism" aria-hidden="true" />
        <div className="sh-modal-top">
          <span className="sh-modal-kicker">ムスビ · MESH ACCESS GATE</span>
          <button
            type="button"
            className="sh-modal-close"
            aria-label="Close"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <h2 id="ms-auth-modal-title" className="sh-modal-title">
          Jack in to Musubi
        </h2>
        <p className="sh-modal-desc">
          Sign in with your allowlisted Google or GitHub operator account to
          enter the sovereign mesh console and bind peers.
        </p>

        <div
          className="ft-modal-tabs"
          role="tablist"
          aria-label="Authentication mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "sso"}
            className={`ft-modal-tab${tab === "sso" ? " is-active" : ""}`}
            onClick={() => setTab("sso")}
          >
            Google / GitHub SSO
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "cli"}
            className={`ft-modal-tab${tab === "cli" ? " is-active" : ""}`}
            onClick={() => setTab("cli")}
          >
            CLI &amp; Setup Key
          </button>
        </div>

        <ul className="sh-modal-trust">
          <li>Google + GitHub Primary</li>
          <li>WireGuard® + PQ</li>
          <li>0 Public Ports</li>
        </ul>

        {tab === "sso" ? (
          <div className="sh-modal-form">
            <button
              type="button"
              className="sh-btn sh-btn-primary sh-btn-block"
              onClick={() => startProviderLogin("google")}
            >
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="22" fill="#ffffff" />
                <path
                  fill="#FFC107"
                  d="M40.6 20.5H39.2V20.4H24v7.2h9.5c-1.4 3.9-5.1 6.8-9.5 6.8-5.6 0-10.1-4.5-10.1-10.1s4.5-10.1 10.1-10.1c2.6 0 4.9 1 6.7 2.6l4.8-4.8C32.5 9.1 28.5 7.4 24 7.4 14.8 7.4 7.4 14.8 7.4 24S14.8 40.6 24 40.6 40.6 33.2 40.6 24c0-1.2-.1-2.3-.3-3.5z"
                />
                <path
                  fill="#FF3D00"
                  d="M9.3 15.9l5.6 4.1c1.5-3.7 5-6.3 9.1-6.3 2.6 0 4.9 1 6.7 2.6l4.8-4.8C32.5 9.1 28.5 7.4 24 7.4c-6.5 0-12.1 3.7-14.7 8.5z"
                />
                <path
                  fill="#4CAF50"
                  d="M24 40.6c4.4 0 8.3-1.7 11.3-4.4l-5.2-4.4c-1.5 1.1-3.6 1.9-6.1 1.9-4.4 0-8.1-2.8-9.5-6.7l-5.5 4.2c2.6 5.2 8.2 9.4 15 9.4z"
                />
                <path
                  fill="#1976D2"
                  d="M40.6 20.5H39.2V20.4H24v7.2h9.5c-.7 2-2 3.7-3.4 4.7l5.2 4.4C38.5 34.4 40.6 29.7 40.6 24c0-1.2-.1-2.3-.3-3.5z"
                />
              </svg>
              <span>Continue with Google</span>
              <span aria-hidden="true">&rarr;</span>
            </button>

            <button
              type="button"
              className="sh-btn sh-btn-obsidian sh-btn-block"
              onClick={() => startProviderLogin("github")}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"
                />
              </svg>
              <span>Continue with GitHub</span>
              <span aria-hidden="true">&rarr;</span>
            </button>

            <button
              type="button"
              className="sh-btn sh-btn-ghost sh-btn-block"
              onClick={() => startProviderLogin("default")}
            >
              Enterprise OIDC / Local Email
            </button>
          </div>
        ) : (
          <div className="sh-modal-form">
            <div
              style={{
                background: "#0b0c12",
                color: "#00e5ff",
                padding: "14px 16px",
                borderRadius: 8,
                fontFamily: "var(--sh-font-mono)",
                fontSize: "0.78rem",
                lineHeight: 1.65,
              }}
            >
              <div>
                <span style={{ color: "#ff2e63" }}>$</span> musubi up \
              </div>
              <div style={{ paddingLeft: 12 }}>
                --management-url https://musubi.futago.dev
              </div>
            </div>
            <a href="/install" className="sh-btn sh-btn-primary sh-btn-block">
              Open Full Install Matrix <span aria-hidden="true">&rarr;</span>
            </a>
            <a href="/peers" className="sh-btn sh-btn-ghost sh-btn-block">
              Go to Mesh Console
            </a>
          </div>
        )}

        <div className="sh-modal-links">
          <a href="https://shinobi.futago.dev/">シノビ Shinobi</a>
          <span aria-hidden="true">&middot;</span>
          <a href="https://futa.futago.dev/">フタ Futa 2FA</a>
          <span aria-hidden="true">&middot;</span>
          <a href="/install">Install Agent</a>
        </div>

        <p className="sh-modal-footnote">
          <strong>Zero exposed ports:</strong> Every node rides the encrypted
          Musubi WireGuard® mesh with identity-based ACLs and optional Futa 2FA.
        </p>
      </div>
    </div>
  );
}
