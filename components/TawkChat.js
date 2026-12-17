"use client";

import { useEffect, useRef, useState } from "react";

const TAWK_EMBED_SRC = "https://embed.tawk.to/6b22a7e58899fc43c475d9da/1k9vlvmp6";
const STYLE_ID = "skypc-tawk-guard";

function isMobileViewport() {
  return Boolean(window.matchMedia?.("(max-width: 900px)")?.matches);
}

function chatClearancePx() {
  if (typeof window === "undefined") return 18;
  const book = document.querySelector("a.book-bar");
  const bookVisible =
    book &&
    !book.hidden &&
    getComputedStyle(book).display !== "none" &&
    book.getBoundingClientRect().height > 0;
  if (!bookVisible) return 18;
  const safe =
    Number.parseInt(
      getComputedStyle(document.documentElement).getPropertyValue("--skypc-safe-bottom") || "0",
      10
    ) || 0;
  return Math.max(78, 64 + Math.max(0, safe) + 16);
}

function isTawkFrame(frame) {
  const title = String(frame.getAttribute("title") || "");
  if (/chat widget/i.test(title)) return true;
  const src = String(frame.getAttribute("src") || "");
  return /tawk\.to/i.test(src);
}

/** Keep Tawk panel above Book now; hide native bubble while our launcher is showing. */
function syncTawkFrames() {
  const bottom = `${chatClearancePx()}px`;
  const mobile = isMobileViewport();
  const chatOpen = document.body.classList.contains("has-tawk-open");

  document.querySelectorAll("iframe").forEach((frame) => {
    if (!isTawkFrame(frame)) return;
    if (frame.offsetWidth < 4 && frame.offsetHeight < 4) return;

    frame.style.setProperty("bottom", bottom, "important");
    frame.style.setProperty("right", mobile ? "12px" : "18px", "important");
    frame.style.setProperty("z-index", chatOpen ? "60" : "54", "important");

    // Closed: hide every Tawk iframe so only SKYPC Chat button shows (no double bot).
    if (!chatOpen) {
      frame.style.setProperty("opacity", "0", "important");
      frame.style.setProperty("pointer-events", "none", "important");
      frame.style.setProperty("visibility", "hidden", "important");
      frame.setAttribute("data-skypc-tawk-hidden", "1");
    } else {
      frame.style.removeProperty("opacity");
      frame.style.removeProperty("pointer-events");
      frame.style.removeProperty("visibility");
      frame.removeAttribute("data-skypc-tawk-hidden");
    }
  });

}

function ensureGuardStyle() {
  let style = document.getElementById(STYLE_ID);
  if (style) return style;
  style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
a.wa-float{display:none!important;visibility:hidden!important;pointer-events:none!important}
/* One launcher only: hide native Tawk bubble until chat is open */
body.has-tawk:not(.has-tawk-open) iframe[title="Chat widget"],
body.has-tawk:not(.has-tawk-open) iframe[title="chat widget"],
body.has-tawk:not(.has-tawk-open) iframe[src*="tawk.to"]{
  opacity:0!important;visibility:hidden!important;pointer-events:none!important;
}
body.has-tawk:not(.has-tawk-open) .skypc-chat-dock ~ iframe[title*="chat" i]{
  opacity:0!important;visibility:hidden!important;pointer-events:none!important;
}
@media (max-width:900px){
  body.has-book-bar iframe[title="Chat widget"],
  body.has-book-bar iframe[title="chat widget"]{
    bottom:var(--skypc-chat-clearance,78px)!important;
    right:12px!important;
  }
}`;
  document.head.appendChild(style);
  return style;
}

function loadTawkScript() {
  if (document.getElementById("tawk-to-embed")) return;
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  window.Tawk_API.customStyle = {
    visibility: {
      desktop: { position: "br", xOffset: 18, yOffset: 18 },
      mobile: { position: "br", xOffset: 12, yOffset: 90 }
    }
  };
  const s1 = document.createElement("script");
  s1.id = "tawk-to-embed";
  s1.async = true;
  s1.src = TAWK_EMBED_SRC;
  s1.charset = "UTF-8";
  s1.setAttribute("crossorigin", "*");
  document.body.appendChild(s1);
}

function hideNativeWidget() {
  try {
    window.Tawk_API?.minimize?.();
    window.Tawk_API?.hideWidget?.();
  } catch {
    /* ignore */
  }
  syncTawkFrames();
}

/**
 * Single SKYPC chat button → opens Tawk. Native Tawk icon stays hidden (no double bot).
 */
export default function TawkChat() {
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const openIntentRef = useRef(false);

  useEffect(() => {
    // Strict Mode / remount safe: only one dock owns the widget.
    if (window.__skypcChatOwner && window.__skypcChatOwner !== "pending") {
      return undefined;
    }
    window.__skypcChatOwner = "pending";
    setActive(true);
    window.__skypcChatOwner = "live";

    document.body.classList.add("has-tawk");
    ensureGuardStyle();
    document.querySelectorAll("a.wa-float").forEach((el) => el.remove());
    syncTawkFrames();

    const api = (window.Tawk_API = window.Tawk_API || {});

    api.onLoad = function onTawkLoad() {
      try {
        document.body.classList.add("has-tawk");
        setReady(true);
        setLoading(false);
        if (openIntentRef.current) {
          api.showWidget?.();
          api.maximize?.();
          openIntentRef.current = false;
        } else {
          hideNativeWidget();
        }
        syncTawkFrames();
      } catch {
        /* ignore */
      }
    };

    api.onChatMaximized = function onMax() {
      try {
        document.body.classList.add("has-tawk-open");
        setOpen(true);
        setLoading(false);
        syncTawkFrames();
      } catch {
        /* ignore */
      }
    };

    api.onChatMinimized = function onMin() {
      try {
        document.body.classList.remove("has-tawk-open");
        setOpen(false);
        hideNativeWidget();
      } catch {
        /* ignore */
      }
    };

    api.onChatHidden = function onHidden() {
      try {
        document.body.classList.remove("has-tawk-open");
        setOpen(false);
        hideNativeWidget();
      } catch {
        /* ignore */
      }
    };

    let idleId = 0;
    let timer = window.setTimeout(loadTawkScript, 700);
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(
        () => {
          window.clearTimeout(timer);
          loadTawkScript();
        },
        { timeout: 1400 }
      );
    }

    let syncQueued = false;
    const queueSync = () => {
      if (syncQueued) return;
      syncQueued = true;
      window.requestAnimationFrame(() => {
        syncQueued = false;
        document.querySelectorAll("a.wa-float").forEach((el) => el.remove());
        const docks = document.querySelectorAll(".skypc-chat-dock");
        docks.forEach((dock, i) => {
          if (i > 0) dock.remove();
        });
        if (!document.body.classList.contains("has-tawk-open")) hideNativeWidget();
        else syncTawkFrames();
      });
    };

    const observer = new MutationObserver(queueSync);
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    const onResize = () => syncTawkFrames();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    // Light keep-alive only — avoid heavy polling that slows phones.
    const tick = window.setInterval(() => {
      if (!document.body.classList.contains("has-tawk-open")) hideNativeWidget();
    }, 8000);

    return () => {
      observer.disconnect();
      window.clearInterval(tick);
      window.clearTimeout(timer);
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      document.getElementById(STYLE_ID)?.remove();
      document.body.classList.remove("has-tawk", "has-tawk-open");
      if (window.__skypcChatOwner === "live") window.__skypcChatOwner = null;
    };
  }, []);

  function openChat() {
    openIntentRef.current = true;
    setLoading(true);
    loadTawkScript();
    const tryOpen = () => {
      try {
        const api = window.Tawk_API;
        api?.showWidget?.();
        if (typeof api?.maximize === "function") {
          api.maximize();
          document.body.classList.add("has-tawk-open");
          setOpen(true);
          setLoading(false);
          syncTawkFrames();
          return true;
        }
      } catch {
        return false;
      }
      return false;
    };
    if (tryOpen()) return;
    window.setTimeout(() => {
      if (!tryOpen()) setLoading(false);
    }, 1400);
  }

  function closeChat() {
    openIntentRef.current = false;
    document.body.classList.remove("has-tawk-open");
    setOpen(false);
    hideNativeWidget();
  }

  if (!active) return null;

  return (
    <div className="skypc-chat-dock" id="skypc-chat-dock" aria-live="polite">
      {!open ? (
        <button
          type="button"
          className={`skypc-chat-launcher${loading ? " is-loading" : ""}${ready ? " is-ready" : ""}`}
          aria-label="Chat with SKYPC"
          onClick={openChat}
        >
          <span className="skypc-chat-launcher-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
              <path
                d="M4 12a8 8 0 0 1 8-8h0a8 8 0 0 1 8 8v5.2A1.8 1.8 0 0 1 18.2 19H12a8 8 0 0 1-8-7Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle cx="9" cy="12" r="1.1" fill="currentColor" />
              <circle cx="12" cy="12" r="1.1" fill="currentColor" />
              <circle cx="15" cy="12" r="1.1" fill="currentColor" />
            </svg>
          </span>
          <span className="skypc-chat-launcher-text">
            <strong>Chat</strong>
            <em>{loading ? "Opening…" : ready ? "We're online" : "Ask SKYPC"}</em>
          </span>
        </button>
      ) : (
        <button type="button" className="skypc-chat-close" aria-label="Minimize chat" onClick={closeChat}>
          ✕
        </button>
      )}
    </div>
  );
}
