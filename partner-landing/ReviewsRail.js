"use client";

import { useEffect, useRef, useState } from "react";

function ReviewCard({ item, clone = false }) {
  return (
    <article
      className="pl-review"
      {...(clone ? { "data-clone": "1", "aria-hidden": "true" } : {})}
    >
      <p>&ldquo;{item.quote}&rdquo;</p>
      <div className="pl-review-person">
        <img src={item.image} alt={clone ? "" : item.name} />
        <div>
          <strong>{item.name}</strong>
          <span>{item.role}</span>
        </div>
      </div>
    </article>
  );
}

export default function ReviewsRail({ reviews }) {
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
      const cards = [...rail.querySelectorAll('.pl-review:not([data-clone="1"])')];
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
        rail.scrollLeft += 0.7;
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
  }, [loopReady, reviews]);

  return (
    <div className="pl-reviews" ref={railRef}>
      {reviews.map((item) => (
        <ReviewCard key={item.name} item={item} />
      ))}
      {loopReady
        ? reviews.map((item) => (
            <ReviewCard key={`${item.name}-clone`} item={item} clone />
          ))
        : null}
    </div>
  );
}
