"use client";

import { useEffect, useState } from "react";
import MusubiSplash from "@/components/MusubiSplash";
import LandingNavbar from "@/components/landing/LandingNavbar";
import HeroPixelCanvas from "@/components/landing/HeroPixelCanvas";
import HeroPixelDissolve from "@/components/landing/HeroPixelDissolve";
import MusubiMeshStage from "@/components/landing/MusubiMeshStage";
import MeshInfographicSections from "@/components/landing/MeshInfographicSections";
import FooterMonument from "@/components/landing/FooterMonument";
import MusubiNiceScroll from "@/components/landing/MusubiNiceScroll";
import MusubiDroneFloat from "@/components/landing/MusubiDroneFloat";
import MusubiAuthModal from "@/components/landing/MusubiAuthModal";

export default function MusubiLanding() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);
  const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("login")
    ) {
      setAuthModalOpen(true);
    }
    const fadeTimer = window.setTimeout(() => setSplashFading(true), 420);
    const hideTimer = window.setTimeout(() => setSplashVisible(false), 920);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div id="top" className="sh-landing">
      {splashVisible && (
        <div
          style={{
            opacity: splashFading ? 0 : 1,
            transition: "opacity 460ms cubic-bezier(0.22, 1, 0.36, 1)",
            pointerEvents: splashFading ? "none" : "auto",
            position: "fixed",
            inset: 0,
            zIndex: 999,
          }}
        >
          <MusubiSplash />
        </div>
      )}

      <a className="sh-skip-link" href="#mesh">
        Skip to Musubi Mesh Overview
      </a>

      <LandingNavbar onOpenAuth={() => setAuthModalOpen(true)} />

      <main>
        {/* ---------------- Hero Section: Shinobi/Futa Light DNA + Cyber-Shrine Weaver + Live Mesh Stage ---------------- */}
        <section className="sh-hero" aria-label="Introduction">
          <HeroPixelCanvas />

          <div className="sh-hero-character" aria-hidden="true">
            <span className="sh-hero-kanji-bg" lang="ja">
              ムスビ
            </span>
            <img
              src="/assets/musubi/musubi-hero.svg"
              alt=""
              width={880}
              height={1040}
              className="sh-hero-character-img"
              loading="eager"
              decoding="async"
            />
          </div>

          <HeroPixelDissolve />

          <div className="sh-wrap sh-hero-centered">
            <div
              className="sh-status-pill sh-hero-enter"
              style={{ ["--d" as string]: "60ms" }}
            >
              <span className="sh-status-dot" aria-hidden="true" />
              <span>
                WIREGUARD® P2P MESH · POST-QUANTUM ROSENPASS · 0 PUBLIC PORTS
              </span>
            </div>

            <h1
              className="sh-hero-title sh-hero-enter"
              style={{ ["--d" as string]: "140ms" }}
            >
              Wire the mesh.
              <br />
              <span className="sh-hero-title-dim">Ghost the firewall.</span>
            </h1>

            <p
              className="sh-hero-lead sh-hero-enter"
              style={{ ["--d" as string]: "220ms" }}
            >
              <strong>ムスビ Musubi</strong> binds every rig, cloud box, and AI
              agent into one encrypted WireGuard® mesh—zero port-forwarding,
              post-quantum ready, self-hosted on Futago.
            </p>

            <div
              className="sh-hero-actions sh-hero-enter"
              style={{ ["--d" as string]: "300ms" }}
            >
              <button
                type="button"
                className="sh-btn sh-btn-primary sh-btn-pill"
                onClick={() => setAuthModalOpen(true)}
              >
                Jack In with Google / GitHub{" "}
                <span aria-hidden="true">&rarr;</span>
              </button>
              <a className="sh-btn sh-btn-ghost sh-btn-pill" href="#surfaces">
                Install on 20+ Surfaces
              </a>
            </div>

            <MusubiMeshStage />
          </div>
        </section>

        <MeshInfographicSections onOpenAuth={() => setAuthModalOpen(true)} />
      </main>

      <FooterMonument />

      <MusubiDroneFloat onOpenAuth={() => setAuthModalOpen(true)} />

      <MusubiNiceScroll />

      <MusubiAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
