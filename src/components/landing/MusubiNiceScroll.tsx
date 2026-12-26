"use client";

import { useEffect, useRef, useState } from "react";

export default function MusubiNiceScroll() {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isFinePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;

    if (!isFinePointer) return;

    document.documentElement.classList.add("sh-nicescroll-active");

    let idleTimer: number | null = null;
    let rafId = 0;

    const syncThumb = () => {
      rafId = 0;
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb) return;

      const docEl = document.documentElement;
      const scrollHeight = docEl.scrollHeight;
      const clientHeight = window.innerHeight;
      const maxScroll = Math.max(0, scrollHeight - clientHeight);

      if (maxScroll <= 4) {
        setHasOverflow(false);
        return;
      }
      setHasOverflow(true);

      const trackH = track.clientHeight;
      const thumbH = Math.max(
        46,
        Math.round((clientHeight / scrollHeight) * trackH),
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const thumbY = Math.round(ratio * (trackH - thumbH));

      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translate3d(0, ${thumbY}px, 0)`;
    };

    const scheduleSync = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncThumb);
    };

    const bumpActivity = () => {
      setActive(true);
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setActive(false), 1150);
      scheduleSync();
    };

    window.addEventListener("scroll", bumpActivity, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(scheduleSync);
      ro.observe(document.body);
    }

    scheduleSync();

    return () => {
      document.documentElement.classList.remove("sh-nicescroll-active");
      window.removeEventListener("scroll", bumpActivity);
      window.removeEventListener("resize", scheduleSync);
      ro?.disconnect();
      if (idleTimer) window.clearTimeout(idleTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;

    const startY = e.clientY;
    const startScrollY = window.scrollY;
    const docEl = document.documentElement;
    const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    const maxThumbTravel = Math.max(1, track.clientHeight - thumb.clientHeight);

    setDragging(true);
    setActive(true);

    const onMove = (moveEvent: PointerEvent) => {
      const deltaY = moveEvent.clientY - startY;
      const nextScroll = startScrollY + (deltaY / maxThumbTravel) * maxScroll;
      window.scrollTo({
        top: Math.max(0, Math.min(maxScroll, nextScroll)),
        behavior: "instant",
      });
    };

    const onUp = () => {
      setDragging(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track || e.target === thumbRef.current) return;
    const rect = track.getBoundingClientRect();
    const clickRatio = Math.min(
      1,
      Math.max(0, (e.clientY - rect.top) / rect.height),
    );
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    window.scrollTo({
      top: Math.round(clickRatio * maxScroll),
      behavior: "smooth",
    });
  };

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      onClick={handleTrackClick}
      className={`sh-nicescroll-rail${active || dragging ? " is-active" : ""}${
        dragging ? " is-dragging" : ""
      }${hasOverflow ? "" : " is-hidden"}`}
    >
      <div
        ref={thumbRef}
        className="sh-nicescroll-thumb"
        onPointerDown={handleThumbPointerDown}
      />
    </div>
  );
}
