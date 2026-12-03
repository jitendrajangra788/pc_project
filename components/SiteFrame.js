"use client";

import { useEffect, useRef } from "react";

let homeShellTimer = null;
let homeShellStop = null;
let homeShellAlive = false;

export default function SiteFrame({ html, kind, shell }) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    let stop = function () {};
    let cancel = false;
    const load = kind === "desk"
      ? import("../admin/desk.js")
      : import("../js/main.js");
    const keepHomeShell = kind === "site" && shell === "home";

    // Home + flow catch-all share one shell. Soft remounts must not close the
    // booking dialog (that looked like an auto-refresh back to home).
    if (keepHomeShell && homeShellAlive && homeShellStop) {
      if (homeShellTimer) {
        clearTimeout(homeShellTimer);
        homeShellTimer = null;
      }
      try {
        homeShellStop({ soft: true });
      } catch (error) {
        /* ignore */
      }
      node.innerHTML = html || "";
      load.then((mod) => {
        if (cancel) return;
        stop = mod.bootSite() || function () {};
        homeShellStop = stop;
        homeShellAlive = true;
      });
      return () => {
        cancel = true;
        homeShellTimer = setTimeout(() => {
          homeShellAlive = false;
          if (typeof homeShellStop === "function") homeShellStop({ soft: false });
          homeShellStop = null;
          homeShellTimer = null;
        }, 40);
      };
    }

    node.innerHTML = html || "";

    load.then((mod) => {
      if (cancel) return;
      stop = (kind === "desk" ? mod.bootDesk() : mod.bootSite()) || function () {};
      if (keepHomeShell) {
        homeShellAlive = true;
        homeShellStop = stop;
      }
    });

    return () => {
      cancel = true;
      if (keepHomeShell) {
        homeShellTimer = setTimeout(() => {
          homeShellAlive = false;
          if (typeof homeShellStop === "function") homeShellStop({ soft: false });
          homeShellStop = null;
          homeShellTimer = null;
        }, 40);
        return;
      }
      stop();
      if (ref.current) ref.current.innerHTML = "";
    };
  }, [kind, html, shell]);

  return <div ref={ref} suppressHydrationWarning />;
}
