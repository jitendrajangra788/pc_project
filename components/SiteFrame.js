"use client";

import { useEffect, useRef } from "react";
/* Site CSS is loaded from /css/styles.css in app/layout.js so it survives next build. */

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
    load
      .then((mod) => {
        if (cancel) return;
        try {
          stop = (kind === "desk" ? mod.bootDesk() : mod.bootSite()) || function () {};
        } catch (bootError) {
          console.error("site boot failed", bootError);
          stop = function () {};
          return;
        }
        // After soft remount, restore open booking flow from the address-bar path.
        try {
          if (kind !== "desk" && typeof mod.syncSiteFromLocation === "function") {
            mod.syncSiteFromLocation();
          }
        } catch {
          /* ignore */
        }
      })
      .catch((loadError) => {
        console.error("site script failed to load", loadError);
      });

    return () => {
      cancel = true;
      try {
        stop({ soft: true });
      } catch {
        try {
          stop();
        } catch {
          /* ignore */
        }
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
