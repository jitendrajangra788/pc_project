export const PLAY_STORE =
  "https://play.google.com/store/apps/details?id=com.skypc.skypcUser&hl=en_IN";
export const WEBSITE = "https://www.skypc.in";
export const PHONE = "+919024683436";
export const MAIL = "info.skypc@gmail.com";
export const WA = `https://wa.me/${PHONE.replace("+", "")}`;
export const PROVIDER_WA =
  WA +
  "?text=" +
  encodeURIComponent("Hi SKYPC, I want to register as a service provider.");

export const services = [
  {
    title: "Computer Services",
    text: "Desktop solution, OS setup, virus cleanup, and RAM or SSD upgrades in Jaipur.",
    image: "/partner/cards/cat-pc.jpg"
  },
  {
    title: "Laptop Services",
    text: "Doorstep laptop solution in Jaipur for screen, battery, slow PC and more.",
    image: "/partner/cards/cat-laptop.jpg"
  },
  {
    title: "Apple Services",
    text: "MacBook and iMac solution in Jaipur. Not an Apple-authorised centre.",
    image: "/partner/cards/cat-macbook.jpg"
  },
  {
    title: "Printer Services",
    text: "Printer setup, solution and servicing for home and office in Jaipur.",
    image: "/partner/cards/cat-printer.jpg"
  },
  {
    title: "CCTV Services",
    text: "CCTV installation and phone viewing setup for homes, shops and offices.",
    image: "/partner/cards/cat-cctv.jpg"
  },
  {
    title: "Wifi Services",
    text: "Router setup, weak Wi-Fi signal fix, and home or office network support.",
    image: "/partner/cards/hero.jpg"
  },
  {
    title: "AMC Services",
    text: "Computer AMC in Jaipur — yearly maintenance, solution and priority support.",
    image: "/partner/cards/genuine-parts.jpg"
  },
  {
    title: "Data Recovery",
    text: "Recover files from hard drives, SSDs and storage devices in Jaipur.",
    image: "/partner/cards/cat-data.jpg"
  }
];

export const reviews = [
  {
    quote:
      "SKYPC provided excellent, fast, and affordable laptop solutions. Professional team, great service - highly recommended for anyone in Jaipur!",
    name: "Shreya Garg",
    role: "Lecturer",
    image: "/partner/reviews/shreya.jpg"
  },
  {
    quote:
      "SKYPC offers excellent printer solution and maintenance. Fast, efficient, and reliable - my printer works like new again. Highly recommend!",
    name: "Sushmita Singh",
    role: "Content Writer",
    image: "/partner/reviews/sushmita.jpg"
  },
  {
    quote:
      "SKYPC offers reliable, cost-effective AMC services with quick support and expert technicians. Highly recommended!",
    name: "Kamlesh Kumar Sharma",
    role: "IT Department",
    image: "/partner/reviews/kamlesh.jpg"
  },
  {
    quote:
      "SKYPC offered flawless desktop setup and reliable AMC services. Efficient, professional, and highly recommended for colleges!",
    name: "Brijesh Bhatt",
    role: "Businessman",
    image: "/partner/reviews/brijesh.jpg"
  },
  {
    quote:
      "SKYPC delivers exceptional AMC services, ensuring seamless maintenance, fast response times, and top-quality support. Truly reliable and efficient!",
    name: "Manoj Gurjar",
    role: "Businessman",
    image: "/partner/reviews/manoj.jpg"
  }
];

/** On-page copy for admin.skypc.in partner landing (no H1/H2, no SEO meta). */
export const seo = {
  heroEyebrow: "Trusted tech help in Jaipur",
  heroLead: "Same-day doorstep solution — laptop, desktop, CCTV, printer & AMC.",
  heroChips: ["Laptop", "CCTV", "Printer", "Wi‑Fi", "AMC"],
  servicesLead:
    "Doorstep and workshop support for homes, shops and offices — laptop solution, CCTV installation, printer service and computer AMC.",
  aboutLead:
    "SKYPC helps homes and businesses keep devices working — trained technicians, clear pricing, and fast response for laptop solution, computer service, printer solution, CCTV installation and computer AMC in Jaipur.",
  providerLead: "Join SKYPC and take doorstep laptop, CCTV and AMC jobs near you.",
  reviewsLead: "Feedback from people who booked SKYPC doorstep tech service."
};

/** Minimal head only — no description / keywords / OG / Twitter / JSON-LD. */
export const metadata = {
  metadataBase: new URL("https://admin.skypc.in"),
  title: {
    absolute: "SKYPC"
  },
  description: null,
  keywords: null,
  alternates: {
    canonical: null
  },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false }
  },
  openGraph: {
    title: "SKYPC",
    description: "",
    url: "https://admin.skypc.in/",
    siteName: "SKYPC",
    images: []
  },
  twitter: {
    card: "summary",
    title: "SKYPC",
    description: "",
    images: []
  },
  icons: { icon: "/images/logo.png?v=4" }
};
