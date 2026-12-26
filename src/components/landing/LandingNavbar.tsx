"use client";

import { useEffect, useState } from "react";

export interface LandingNavbarProps {
  onOpenAuth: () => void;
}

const NAV_ITEMS = [
  { id: "mesh", label: "Mesh", href: "#mesh" },
  { id: "surfaces", label: "Surfaces", href: "#surfaces" },
  { id: "zero-trust", label: "Zero Trust", href: "#zero-trust" },
  { id: "agents", label: "AI Agents", href: "#agents" },
  { id: "compare", label: "Compare", href: "#compare" },
];

export default function LandingNavbar({ onOpenAuth }: LandingNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 260) {
        setActiveId("");
      } else if (
        window.scrollY + window.innerHeight >=
        document.body.scrollHeight - 160
      ) {
        setActiveId("compare");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sectionEls = NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter(Boolean) as HTMLElement[];

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && sectionEls.length > 0) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveId(entry.target.id);
            }
          }
        },
        { rootMargin: "-30% 0px -55% 0px", threshold: 0.02 },
      );
      sectionEls.forEach((el) => io?.observe(el));
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, []);

  return (
    <header className="sh-nav-shell" aria-label="Primary navigation">
      <nav className={`sh-nav-pill${scrolled ? " is-scrolled" : ""}`}>
        <div className="sh-nav-brand-group">
          <a
            className="sh-brand-orb"
            href="#top"
            aria-label="Musubi — back to top"
          >
            <img src="/assets/favicon.svg" alt="" width={24} height={24} />
          </a>
          <span className="sh-nav-divider" aria-hidden="true" />
          <a className="sh-brand-lockup" href="#top">
            <span className="sh-brand-jp" lang="ja">
              ムスビ
            </span>
            <span className="sh-brand-name">Musubi</span>
          </a>
        </div>

        <div className="sh-nav-links" role="list">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeId === item.id ? "is-active" : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="sh-nav-right">
          <button
            type="button"
            className="sh-btn sh-btn-primary sh-btn-pill"
            onClick={onOpenAuth}
          >
            Jack In <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
