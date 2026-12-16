"use client";

import { useEffect, useRef } from "react";
import "../css/styles.css";

/**
 * Server-render the legacy HTML immediately (fast first paint),
 * then hydrate booking/site JS after paint.
 * Keep a single module promise so page clicks do not wait on re-download.
 */
const siteMainPromise =
  typeof window !== "undefined" ? import("../js/main.js") : null;

export default function SiteFrame({ html, kind }) {
  const ref = useRef(null);
  const markup = html || "";

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    // Keep SSR markup; only rewrite if the prop changed after mount.
    if (node.getAttribute("data-html-hash") !== String(markup.length)) {
      node.innerHTML = markup;
      node.setAttribute("data-html-hash", String(markup.length));
    }

    let stop = function () {};
    let cancel = false;
    const load =
      kind === "desk"
        ? import("../admin/desk.js")
        : siteMainPromise || import("../js/main.js");
    load.then((mod) => {
      if (cancel) return;
      stop = (kind === "desk" ? mod.bootDesk() : mod.bootSite()) || function () {};
      // After soft remount, restore open booking flow from the address-bar path.
      try {
        if (kind !== "desk" && typeof mod.syncSiteFromLocation === "function") {
          mod.syncSiteFromLocation();
        }
      } catch (error) {
        /* ignore */
      }
    });

    return () => {
      cancel = true;
      try {
        stop({ soft: true });
      } catch (error) {
        stop();
      }
    };
  }, [kind, markup]);

  return (
    <div
      ref={ref}
      className="site-frame"
      suppressHydrationWarning
      data-html-hash={String(markup.length)}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
