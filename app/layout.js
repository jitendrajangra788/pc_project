import { headers } from "next/headers";
import TrackingScripts, { TrackingNoscript } from "@/components/TrackingScripts";
import { isAdminLandingHost } from "@/lib/site";

const THEME_BOOT_SCRIPT =
  "(function(){try{var k='skypc-theme-v2';localStorage.setItem(k,'light');var r=document.documentElement;r.setAttribute('data-theme','light');r.setAttribute('data-theme-pref','light');r.style.colorScheme='light';}catch(e){}})();";

const FONT_UNLOCK_SCRIPT =
  "(function(){function go(){document.querySelectorAll('link[data-font-css]').forEach(function(l){l.media='all';});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Manrope:wght@500;600;700;800&family=Outfit:wght@600;700&display=swap";

const PARTNER_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Outfit:wght@600;700&display=swap";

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
        <script dangerouslySetInnerHTML={{ __html: FONT_UNLOCK_SCRIPT }} />
        <noscript>
          <link href={partnerHost ? PARTNER_FONTS_HREF : GOOGLE_FONTS_HREF} rel="stylesheet" />
        </noscript>
        {partnerHost ? (
          <>
            <link rel="preload" as="image" href="/partner/cards/hero.jpg" fetchPriority="high" />
            <link rel="dns-prefetch" href="https://wa.me" />
          </>
        ) : (
          <>
            <link
              rel="preload"
              as="image"
              href="/images/laptop-repair.jpg?v=4"
              fetchPriority="high"
            />
            <link
              rel="preload"
              as="image"
              href="/images/cat-macbook.jpg?v=4"
              fetchPriority="high"
            />
            <TrackingScripts />
          </>
        )}
      </head>
      <body>
        {partnerHost ? null : <TrackingNoscript />}
        {children}
      </body>
    </html>
  );
}
