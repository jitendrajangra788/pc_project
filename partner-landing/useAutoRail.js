"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Infinite horizontal rail: clones mount after first paint,
 * scroll only when visible, loop width cached (no per-frame layout).
 */
export default function useAutoRail(speed = 0.55) {
  const railRef = useRef(null);
  const [loopReady, setLoopReady] = useState(false);

  useEffect(() => {
    // Skip clone rails on phones — less DOM + no auto-scroll work.
    if (
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(max-width: 900px)").matches)
    ) {
      return undefined;
    }

    let idleId = 0;
    let timeoutId = 0;
    const start = () => setLoopReady(true);

    // Defer clone rail until after first paint so hero/LCP stays fast.
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 2200 });
    } else {
      timeoutId = window.setTimeout(start, 1200);
    }

    return () => {
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    if (!loopReady) return undefined;
    const rail = railRef.current;
    if (!rail) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    // Phones: manual swipe only — skip continuous rAF for battery + scroll smoothness.
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const narrow = window.matchMedia("(max-width: 900px)").matches;
    if (coarse || narrow) {
      return undefined;
    }

    const step = speed;

    let loop = 0;
    let frame = 0;
    let holding = false;
    let visible = false;
    let holdTimer = 0;

    const measure = () => {
      const cards = [...rail.children].filter(
        (node) => node.getAttribute("data-clone") !== "1"
      );
      if (!cards.length) {
        loop = 0;
        return;
      }
      const first = cards[0];
      const last = cards[cards.length - 1];
      const styles = getComputedStyle(rail);
      const gap = Number.parseFloat(styles.columnGap || styles.gap || "14") || 14;
      loop = last.offsetLeft + last.offsetWidth - first.offsetLeft + gap;
    };

    measure();

    const onImg = () => measure();
    rail.querySelectorAll("img").forEach((img) => {
      if (!img.complete) img.addEventListener("load", onImg);
    });

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            measure();
          })
        : null;
    ro?.observe(rail);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
      },
      { root: null, rootMargin: "80px 0px", threshold: 0.08 }
    );
    io.observe(rail);

    const tick = () => {
      if (!rail.isConnected) return;
      if (visible && !holding && !document.hidden && loop > 12) {
        rail.scrollLeft += step;
        if (rail.scrollLeft >= loop) rail.scrollLeft -= loop;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const softHold = () => {
      holding = true;
      if (holdTimer) window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(() => {
        holding = false;
        holdTimer = 0;
      }, 1600);
    };
    const pause = () => {
      holding = true;
    };
    const resume = () => {
      holding = false;
    };

    rail.addEventListener("pointerdown", softHold);
    rail.addEventListener("wheel", softHold, { passive: true });
    rail.addEventListener("touchstart", softHold, { passive: true });
    rail.addEventListener("pointerenter", pause);
    rail.addEventListener("pointerleave", resume);

    return () => {
      cancelAnimationFrame(frame);
      if (holdTimer) window.clearTimeout(holdTimer);
      ro?.disconnect();
      io.disconnect();
      rail.querySelectorAll("img").forEach((img) => {
        img.removeEventListener("load", onImg);
      });
      rail.removeEventListener("pointerdown", softHold);
      rail.removeEventListener("wheel", softHold);
      rail.removeEventListener("touchstart", softHold);
      rail.removeEventListener("pointerenter", pause);
      rail.removeEventListener("pointerleave", resume);
    };
  }, [loopReady, speed]);

  return { railRef, loopReady };
}
