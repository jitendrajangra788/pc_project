import "../css/styles.css";
import TrackingScripts, { TrackingNoscript } from "@/components/TrackingScripts";

const THEME_BOOT_SCRIPT =
  "(function(){try{var k='skypc-theme-v2';var p=localStorage.getItem(k)||'light';if(p!=='light'&&p!=='dark'&&p!=='auto')p='light';var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=p==='dark'||(p==='auto'&&d)?'dark':'light';var r=document.documentElement;r.setAttribute('data-theme',t);r.setAttribute('data-theme-pref',p);r.style.colorScheme=t;}catch(e){}})();";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Manrope:wght@500;600;700;800&family=Outfit:wght@600;700&display=swap";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export const metadata = {
  metadataBase: new URL("https://skypc.in"),
  title: {
    default: "SKYPC | Laptop & Computer Repair Jaipur",
    template: "%s"
  },
  description:
    "Doorstep laptop repair, computer service, CCTV installation, printer repair and computer AMC in Durgapura, Jaipur.",
  icons: { icon: "/images/logo.png?v=4" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "SKYPC",
    images: [{ url: "/images/laptop-repair.jpg?v=4" }]
  },
  twitter: {
    card: "summary_large_image"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning data-theme-pref="light" data-theme="light">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={GOOGLE_FONTS_HREF} rel="stylesheet" />
        <TrackingScripts />
      </head>
      <body>
        <TrackingNoscript />
        {children}
      </body>
    </html>
  );
}
