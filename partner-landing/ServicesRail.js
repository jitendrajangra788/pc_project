"use client";

import { useEffect, useRef, useState } from "react";
import { WEBSITE } from "./data";

function ServiceCard({ item, clone = false }) {
  return (
    <a
      className="pl-service"
      href={`${WEBSITE}/book`}
      {...(clone
        ? { "data-clone": "1", "aria-hidden": "true", tabIndex: -1 }
        : {})}
    >
      <span className="pl-service-media">
        <img src={item.image} alt="" />
      </span>
      <strong>{item.title}</strong>
      <span className="pl-service-text">{item.text}</span>
      <span className="pl-service-link">
        View details <span aria-hidden="true">→</span>
      </span>
    </a>
  );
}

export default function ServicesRail({ services }) {
  const railRef = useRef(null);
  const holdRef = useRef(false);
  const holdTimerRef = useRef(0);
  const [loopReady, setLoopReady] = useState(false);

  useEffect(() => {
    setLoopReady(true);
  }, []);

  useEffect(() => {
    if (!loopReady) return;
    const rail = railRef.current;
    if (!rail) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const loopWidth = () => {
      const cards = [...rail.querySelectorAll('.pl-service:not([data-clone="1"])')];
      if (!cards.length) return 0;
      const first = cards[0];
      const last = cards[cards.length - 1];
      const styles = getComputedStyle(rail);
      const gap = Number.parseFloat(styles.columnGap || styles.gap || "14") || 14;
      return last.offsetLeft + last.offsetWidth - first.offsetLeft + gap;
    };

    let frame = 0;
    const tick = () => {
      if (!rail.isConnected) return;
      const loop = loopWidth();
      if (loop > 12 && !holdRef.current) {
        rail.scrollLeft += 0.75;
        if (rail.scrollLeft >= loop) rail.scrollLeft -= loop;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const pause = () => {
      holdRef.current = true;
    };
    const resume = () => {
      holdRef.current = false;
    };
    const softHold = () => {
      holdRef.current = true;
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      holdTimerRef.current = window.setTimeout(() => {
        holdRef.current = false;
        holdTimerRef.current = 0;
      }, 1400);
    };

    rail.addEventListener("pointerenter", pause);
    rail.addEventListener("pointerleave", resume);
    rail.addEventListener("pointerdown", softHold);
    rail.addEventListener("wheel", softHold, { passive: true });
    rail.addEventListener("touchstart", softHold, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      rail.removeEventListener("pointerenter", pause);
      rail.removeEventListener("pointerleave", resume);
      rail.removeEventListener("pointerdown", softHold);
      rail.removeEventListener("wheel", softHold);
      rail.removeEventListener("touchstart", softHold);
    };
  }, [loopReady, services]);

  return (
    <div className="pl-services" ref={railRef}>
      {services.map((item) => (
        <ServiceCard key={item.title} item={item} />
      ))}
      {loopReady
        ? services.map((item) => (
            <ServiceCard key={`${item.title}-clone`} item={item} clone />
          ))
        : null}
    </div>
  );
}
