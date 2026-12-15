export const PLAY_STORE =
  "https://play.google.com/store/apps/details?id=com.skypc.skypcUser&hl=en_IN";
export const WEBSITE = "https://www.skypc.in";
export const SHOP_URL = "https://www.skypc.in/products";
export const PHONE = "+919024683436";
export const MAIL = "info.skypc@gmail.com";
export const WA = `https://wa.me/${PHONE.replace("+", "")}`;
export const BUY_WA =
  WA +
  "?text=" +
  encodeURIComponent("Hi SKYPC, I want to buy a laptop / parts / accessories.");
export const PROVIDER_WA =
  WA +
  "?text=" +
  encodeURIComponent("Hi SKYPC, I want to partner as a product reseller.");

/** Product catalogue — retail sales only (Google Ads TPC-safe). */
export const services = [
  {
    title: "Laptops & Desktops",
    text: "New and refurbished laptops and desktops for home, office and study in Jaipur.",
    image: "/partner/cards/cat-laptop.jpg"
  },
  {
    title: "RAM, SSD & Parts",
    text: "Genuine RAM, SSD, batteries and components with clear local pricing in Jaipur.",
    image: "/partner/cards/cat-pc.jpg"
  },
  {
    title: "Printers & Ink",
    text: "Printers, cartridges and office print supplies for home and shop use.",
    image: "/partner/cards/cat-printer.jpg"
  },
  {
    title: "CCTV Cameras",
    text: "CCTV camera kits and recorders for homes, shops and offices in Jaipur.",
    image: "/partner/cards/cat-cctv.jpg"
  },
  {
    title: "Routers & Networking",
    text: "Wi‑Fi routers, range extenders and networking gear for home and office.",
    image: "/partner/cards/hero.jpg"
  },
  {
    title: "Custom PC Builds",
    text: "Custom-built PCs for gaming, office and creative work — built to your budget.",
    image: "/partner/cards/genuine-parts.jpg"
  },
  {
    title: "Accessories",
    text: "Laptop bags, chargers, keyboards, mice and everyday tech accessories.",
    image: "/partner/cards/cat-data.jpg"
  },
  {
    title: "Office IT Hardware",
    text: "Bulk laptops, desktops and accessories for offices, shops and institutions.",
    image: "/partner/cards/cat-macbook.jpg"
  }
];

export const reviews = [
  {
    quote:
      "Bought a laptop from SKYPC — fair price, clear options, and quick delivery in Jaipur. Highly recommended!",
    name: "Shreya Garg",
    role: "Lecturer",
    image: "/partner/reviews/shreya.jpg"
  },
  {
    quote:
      "Ordered a printer and supplies from SKYPC. Smooth purchase and helpful product guidance.",
    name: "Sushmita Singh",
    role: "Content Writer",
    image: "/partner/reviews/sushmita.jpg"
  },
  {
    quote:
      "Our office bought networking gear and accessories from SKYPC. Transparent pricing and reliable stock.",
    name: "Kamlesh Kumar Sharma",
    role: "IT Department",
    image: "/partner/reviews/kamlesh.jpg"
  },
  {
    quote:
      "SKYPC supplied a custom PC for our college lab — good components and on-time delivery.",
    name: "Brijesh Bhatt",
    role: "Businessman",
    image: "/partner/reviews/brijesh.jpg"
  },
  {
    quote:
      "Great place to buy CCTV kits and computer parts in Jaipur. Clear catalogue and honest rates.",
    name: "Manoj Gurjar",
    role: "Businessman",
    image: "/partner/reviews/manoj.jpg"
  }
];

/** On-page copy — product retail only. No consumer repair / tech-support claims. */
export const seo = {
  heroEyebrow: "Jaipur computer & electronics store",
  heroLead:
    "Buy laptops, computer parts, CCTV kits, printers and accessories — clear local pricing.",
  heroChips: ["Laptops", "Parts", "CCTV", "Printers", "PCs"],
  servicesLead:
    "Browse our catalogue: computers, components, CCTV kits, printers and accessories for home, shop and office.",
  aboutLead:
    "SKYPC is a retail store in Jaipur selling laptops, desktops, genuine parts, CCTV kits, printers and accessories. We sell products with clear prices — this page is for shopping only.",
  providerLead: "Sell SKYPC products in your area — partner as a reseller.",
  reviewsLead: "What customers say about buying from SKYPC."
};

export const metadata = {
  metadataBase: new URL("https://admin.skypc.in"),
  title: {
    absolute: "SKYPC Store — Buy Laptops, Parts & Accessories in Jaipur"
  },
  description:
    "Shop laptops, computer parts, CCTV kits, printers and accessories at SKYPC Jaipur. Retail store with clear local pricing.",
  keywords: null,
  alternates: {
    canonical: "https://admin.skypc.in/"
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true }
  },
  openGraph: {
    title: "SKYPC Store — Buy Tech in Jaipur",
    description:
      "Laptops, parts, CCTV kits, printers and accessories. Clear local pricing.",
    url: "https://admin.skypc.in/",
    siteName: "SKYPC Store",
    type: "website",
    images: []
  },
  twitter: {
    card: "summary",
    title: "SKYPC Store — Buy Tech in Jaipur",
    description:
      "Laptops, parts, CCTV kits, printers and accessories. Clear local pricing.",
    images: []
  },
  icons: { icon: "/images/logo.png?v=4" }
};
