import { headers } from "next/headers";
import TrackingScripts, { TrackingHeadMeta, TrackingNoscript } from "@/components/TrackingScripts";
import ClientRecovery from "@/components/ClientRecovery";
import { isAdminLandingHost } from "@/lib/site";
import { versionedAsset } from "@/lib/asset-version";

const THEME_BOOT_SCRIPT =
  "(function(){try{var k='skypc-theme-v2';localStorage.setItem(k,'light');var r=document.documentElement;r.setAttribute('data-theme','light');r.setAttribute('data-theme-pref','light');r.style.colorScheme='light';}catch(e){}})();";

const FONT_UNLOCK_SCRIPT =
  "(function(){function go(){document.querySelectorAll('link[data-font-css]').forEach(function(l){l.media='all';});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();";

const META_PIXEL_ID = "1487518156823181";
const META_PIXEL_SCRIPT = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`;

/* Hero LCP uses Manrope/Outfit — skip Fraunces on first paint (load later if needed). */
const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Outfit:wght@600;700&display=swap";

const PARTNER_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Outfit:wght@600;700&display=swap";

const DISPLAY_FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap";

/** Tiny FOUC guard if the stylesheet is still loading (or briefly missing mid-deploy). */
const CRITICAL_CSS =
  "html{scroll-behavior:smooth}body{margin:0;font-family:Manrope,system-ui,sans-serif;background:#f4f7fb;color:#0b2144}" +
  ".skip{position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden}" +
  ".skip:focus{position:fixed;left:12px;top:8px;width:auto;height:auto;z-index:80;padding:8px 12px;background:#fff;border-radius:8px}" +
  "img,svg{display:block;max-width:100%}svg.icon{width:22px;height:22px;flex:none}" +
  ".logo-mark{width:40px;height:40px;border-radius:50%;object-fit:cover}" +
  ".site-frame{min-height:100dvh}.wrap{width:min(1120px,calc(100% - 32px));margin-inline:auto}" +
  ".hero-slider,.hero-slides{position:relative;min-height:220px;border-radius:18px;overflow:hidden}" +
  ".hero-slide{position:absolute;inset:0;opacity:0;visibility:hidden}.hero-slide.is-active{opacity:1;visibility:visible;z-index:1}" +
  ".hero-slide-media{position:absolute;inset:0}" +
  ".hero-slide-media picture,.hero-slide-media>img{position:absolute;top:0;right:0;bottom:0;left:36%;height:100%;max-width:none}" +
  ".hero-slide-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;max-width:none}" +
  ".hero-cats,.hero-cat-grid{width:100%;min-width:0}.hero-cat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}" +
  ".hero-cat{overflow:hidden;border-radius:18px;background:#fff;padding:0}.hero-cat-ico{width:100%;aspect-ratio:1/1;overflow:hidden}.hero-cat-ico img{width:100%;height:100%;object-fit:cover}";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export const metadata = {
  metadataBase: new URL("https://www.skypc.in"),
  title: {
    default: "SKYPC | Laptop & Computer Repair Jaipur",
    template: "%s"
  },
  description:
    "Doorstep laptop repair, computer service, CCTV installation, printer repair and computer AMC in Durgapura, Jaipur.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/logo.png", type: "image/png" }
    ],
    shortcut: "/favicon.ico",
    apple: "/images/logo.png"
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "SKYPC",
    images: [{ url: "/images/laptop-repair.jpg?v=4", width: 1200, height: 630 }]
  },
  twitter: {
    card: "summary_large_image"
  }
};

export default async function RootLayout({ children }) {
  const headerList = await headers();
  const host = String(headerList.get("x-forwarded-host") || headerList.get("host") || "")
    .split(",")[0]
    .trim()
    .split(":")[0]
    .toLowerCase();
  const partnerHost = isAdminLandingHost(host);

  return (
    <html lang="en" suppressHydrationWarning data-theme-pref="light" data-theme="light">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: CRITICAL_CSS }} />
        {/* Stable public CSS — not wiped when `next build` replaces `_next/static`. */}
        {!partnerHost ? <link rel="stylesheet" href={versionedAsset("/css/styles.css")} /> : null}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="style"
          href={partnerHost ? PARTNER_FONTS_HREF : GOOGLE_FONTS_HREF}
        />
        {/* FONT_UNLOCK_SCRIPT flips media to "all" before hydration. */}
        <link
          data-font-css=""
          href={partnerHost ? PARTNER_FONTS_HREF : GOOGLE_FONTS_HREF}
          rel="stylesheet"
          media="print"
          suppressHydrationWarning
        />
        {!partnerHost ? (
          <link
            data-font-css=""
            href={DISPLAY_FONT_HREF}
            rel="stylesheet"
            media="print"
            suppressHydrationWarning
          />
        ) : null}
        <script dangerouslySetInnerHTML={{ __html: FONT_UNLOCK_SCRIPT }} />
        <noscript>
          <link href={partnerHost ? PARTNER_FONTS_HREF : GOOGLE_FONTS_HREF} rel="stylesheet" />
          {!partnerHost ? <link href={DISPLAY_FONT_HREF} rel="stylesheet" /> : null}
        </noscript>
        {partnerHost ? (
          <>
            <link rel="preload" as="image" href="/partner/cards/hero.jpg" fetchPriority="high" />
            <link rel="dns-prefetch" href="https://wa.me" />
          </>
        ) : (
          <>
            <TrackingHeadMeta />
            <script dangerouslySetInnerHTML={{ __html: META_PIXEL_SCRIPT }} />
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
                alt=""
              />
            </noscript>
            <link
              rel="preload"
              as="image"
              type="image/webp"
              href="/images/laptop-repair-480.webp?v=5"
              fetchPriority="high"
              imageSrcSet="/images/laptop-repair-480.webp?v=5 480w, /images/laptop-repair.webp?v=5 960w"
              imageSizes="(max-width: 720px) 70vw, 360px"
            />
          </>
        )}
      </head>
      <body>
        {partnerHost ? null : <TrackingNoscript />}
        {partnerHost ? null : <ClientRecovery />}
        {children}
        {partnerHost ? null : <TrackingScripts />}
      </body>
    </html>
  );
}
