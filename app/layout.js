import { Manrope, Outfit, Fraunces } from "next/font/google";
import "../css/styles.css";
import Providers from "../components/Providers";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-manrope"
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-outfit"
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-fraunces"
});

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
    <html lang="en" className={`${manrope.variable} ${outfit.variable} ${fraunces.variable}`}>
      <body className={manrope.className}>{children}</body>
    </html>
  );
}
