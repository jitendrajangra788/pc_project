export const PLAY_STORE =
  "https://play.google.com/store/apps/details?id=com.skypc.skypcUser&hl=en_IN";
export const WEBSITE = "https://skypc.in";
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
    text: "Desktop repair, OS setup, virus cleanup, and RAM or SSD upgrades in Jaipur.",
    image: "/partner/cards/cat-pc.jpg",
    href: `${WEBSITE}/services`
  },
  {
    title: "Laptop Services",
    text: "Doorstep laptop repair in Jaipur for screen, battery, slow PC and more.",
    image: "/partner/cards/cat-laptop.jpg",
    href: `${WEBSITE}/services`
  },
  {
    title: "Apple Services",
    text: "MacBook and iMac service in Jaipur. Not an Apple-authorised centre.",
    image: "/partner/cards/cat-macbook.jpg",
    href: `${WEBSITE}/services`
  },
  {
    title: "Printer Services",
    text: "Printer setup, repair and servicing for home and office in Jaipur.",
    image: "/partner/cards/cat-printer.jpg",
    href: `${WEBSITE}/services`
  },
  {
    title: "CCTV Services",
    text: "CCTV installation and phone viewing setup for homes, shops and offices.",
    image: "/partner/cards/cat-cctv.jpg",
    href: `${WEBSITE}/services`
  },
  {
    title: "Wifi Services",
    text: "Router setup, weak Wi-Fi signal fix, and home or office network support.",
    image: "/partner/cards/hero.jpg",
    href: `${WEBSITE}/services`
  },
  {
    title: "AMC Services",
    text: "Computer AMC in Jaipur — yearly maintenance, repair and priority support.",
    image: "/partner/cards/genuine-parts.jpg",
    href: `${WEBSITE}/amc`
  },
  {
    title: "Data Recovery",
    text: "Recover files from hard drives, SSDs and storage devices in Jaipur.",
    image: "/partner/cards/cat-data.jpg",
    href: `${WEBSITE}/services`
  }
];

export const reviews = [
  {
    quote:
      "SKYPC provided excellent, fast, and affordable laptop repairs. Professional team, great service - highly recommended for anyone in Jaipur!",
    name: "Shreya Garg",
    role: "Lecturer",
    image: "/partner/reviews/shreya.jpg"
  },
  {
    quote:
      "SKYPC offers excellent printer repair and maintenance. Fast, efficient, and reliable - my printer works like new again. Highly recommend!",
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

/** On-page + meta SEO for admin.skypc.in partner landing */
export const seo = {
  title: "Laptop Repair Jaipur | Doorstep Computer, CCTV, Printer & AMC | SKYPC",
  description:
    "Doorstep laptop repair Jaipur, computer repair, MacBook service, CCTV installation, printer repair, Wi-Fi setup and computer AMC. Call +91 90246 83436 or book on skypc.in.",
  h1: "Doorstep laptop & computer repair in Jaipur",
  h1Support: "CCTV installation, printer repair, Wi-Fi setup & computer AMC",
  heroLead:
    "Same-day doorstep laptop repair, desktop service, CCTV installation, printer repair and computer AMC across Jaipur. Book online or talk to us now.",
  h2Services: "Laptop, computer, CCTV & printer services in Jaipur",
  h2ServicesLead:
    "Doorstep and workshop support for homes, shops and offices — laptop repair, CCTV installation, printer service and computer AMC.",
  h2About: "Why Jaipur chooses SKYPC for laptop repair & CCTV",
  h2AboutLead:
    "SKYPC helps homes and businesses keep devices working — trained technicians, clear pricing, and fast response for laptop repair, computer service, printer repair, CCTV installation and computer AMC in Jaipur.",
  h2Provider: "Register as a SKYPC service provider in Jaipur",
  h2Reviews: "Laptop repair & AMC reviews from Jaipur customers"
};

const TITLE = seo.title;
const DESCRIPTION = seo.description;

export const metadata = {
  metadataBase: new URL("https://admin.skypc.in"),
  title: {
    absolute: TITLE
  },
  description: DESCRIPTION,
  keywords: [
    "laptop repair Jaipur",
    "doorstep laptop repair Jaipur",
    "computer repair Jaipur",
    "CCTV installation Jaipur",
    "printer repair Jaipur",
    "computer AMC Jaipur",
    "MacBook repair Jaipur",
    "Wi-Fi setup Jaipur",
    "doorstep computer service",
    "SKYPC"
  ],
  alternates: {
    canonical: "https://admin.skypc.in/"
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" }
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://admin.skypc.in/",
    siteName: "SKYPC",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "https://admin.skypc.in/partner/cards/hero.jpg",
        width: 1280,
        height: 720,
        alt: "Doorstep laptop repair and CCTV service in Jaipur — SKYPC"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://admin.skypc.in/partner/cards/hero.jpg"]
  },
  icons: { icon: "/images/logo.png?v=4" }
};

export const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "SKYPC",
  url: "https://admin.skypc.in/",
  image: "https://admin.skypc.in/partner/cards/hero.jpg",
  telephone: PHONE,
  email: MAIL,
  description: DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Jaipur",
    addressRegion: "Rajasthan",
    addressCountry: "IN"
  },
  areaServed: {
    "@type": "City",
    name: "Jaipur"
  },
  sameAs: [WEBSITE, PLAY_STORE],
  makesOffer: services.map((item) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: item.title,
      description: item.text
    }
  }))
};
