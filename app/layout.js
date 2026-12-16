import { headers } from "next/headers";
import TrackingScripts, { TrackingHeadMeta, TrackingNoscript } from "@/components/TrackingScripts";
import { isAdminLandingHost } from "@/lib/site";

const THEME_BOOT_SCRIPT =
  "(function(){try{var k='skypc-theme-v2';localStorage.setItem(k,'light');var r=document.documentElement;r.setAttribute('data-theme','light');r.setAttribute('data-theme-pref','light');r.style.colorScheme='light';}catch(e){}})();";

const FONT_UNLOCK_SCRIPT =
  "(function(){function go(){document.querySelectorAll('link[data-font-css]').forEach(function(l){l.media='all';});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();";

/* Hero LCP uses Manrope/Outfit — skip Fraunces on first paint (load later if needed). */
const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Outfit:wght@600;700&display=swap";

const PARTNER_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Outfit:wght@600;700&display=swap";

const DISPLAY_FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap";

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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="style"
          href={partnerHost ? PARTNER_FONTS_HREF : GOOGLE_FONTS_HREF}
        />
        <link
          data-font-css=""
          href={partnerHost ? PARTNER_FONTS_HREF : GOOGLE_FONTS_HREF}
          rel="stylesheet"
          media="print"
        />
        {!partnerHost ? (
          <link data-font-css="" href={DISPLAY_FONT_HREF} rel="stylesheet" media="print" />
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
        {children}
        {partnerHost ? null : <TrackingScripts />}
      </body>
    </html>
  );
}
