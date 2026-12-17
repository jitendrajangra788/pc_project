"use client";

import { useEffect } from "react";

/**
 * After deploys, phones often keep old `_next` chunks → ChunkLoadError /
 * "Application error: a client-side exception…". Reload once to pick up the
 * new build instead of leaving a blank error screen.
 */
export default function ClientRecovery() {
  useEffect(() => {
    const key = "skypc-chunk-reload-v1";

    const shouldReload = (value) => {
      const text = String(value || "");
      return /ChunkLoadError|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module|Server Reference ID did not match/i.test(
        text
      );
    };

    const reloadOnce = () => {
      try {
        if (sessionStorage.getItem(key) === "1") return;
        sessionStorage.setItem(key, "1");
      } catch {
        /* private mode */
      }
      window.location.reload();
    };

    const onError = (event) => {
      const msg = event?.message || event?.error?.message || event?.filename || "";
      if (shouldReload(msg)) reloadOnce();
    };

    const onRejection = (event) => {
      const reason = event?.reason;
      const msg = reason?.message || reason?.toString?.() || reason || "";
      if (shouldReload(msg)) reloadOnce();
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);

    // Clear the one-shot flag after a healthy load so a later deploy can recover again.
    const clear = window.setTimeout(() => {
      try {
        sessionStorage.removeItem(key);
      } catch {
        /* ignore */
      }
    }, 15000);

    return () => {
      window.clearTimeout(clear);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
