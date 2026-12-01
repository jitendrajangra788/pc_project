"use client";

import { useEffect, useRef } from "react";
import { WEBSITE } from "./data";

export default function ServicesRail({ services }) {
  const railRef = useRef(null);
  const holdRef = useRef(false);
  const holdTimerRef = useRef(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const originals = [...rail.querySelectorAll(".pl-service:not([data-clone='1'])")];
    if (originals.length < 2) return;

    originals.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.dataset.clone = "1";
      clone.setAttribute("aria-hidden", "true");
      clone.tabIndex = -1;
      rail.appendChild(clone);
    });

    const loopWidth = () => {
      const cards = [...rail.querySelectorAll(".pl-service:not([data-clone='1'])")];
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
      rail.querySelectorAll(".pl-service[data-clone='1']").forEach((node) => node.remove());
    };
  }, [services]);

  return (
    <div className="pl-services" ref={railRef}>
      {services.map((item) => (
        <a className="pl-service" key={item.title} href={`${WEBSITE}/book`}>
          <span className="pl-service-media">
            <img src={item.image} alt="" />
          </span>
          <strong>{item.title}</strong>
          <span className="pl-service-text">{item.text}</span>
          <span className="pl-service-link">
            View details <span aria-hidden="true">→</span>
          </span>
        </a>
      ))}
    </div>
  );
}
