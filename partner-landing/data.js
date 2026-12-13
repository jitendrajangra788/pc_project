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

/** On-page + meta SEO for admin.skypc.in partner landing */
export const seo = {
  title: "Laptop Solution Jaipur | Doorstep Computer, CCTV, Printer & AMC | SKYPC",
  description:
    "Doorstep laptop solution Jaipur, computer solution, MacBook service, CCTV installation, printer solution, Wi-Fi setup and computer AMC. Call +91 90246 83436 or book on skypc.in.",
  heroTitle: "Doorstep laptop & computer solution in Jaipur",
  heroSupport: "CCTV installation, printer solution, Wi-Fi setup & computer AMC",
  heroLead:
    "Same-day doorstep laptop solution, desktop service, CCTV installation, printer solution and computer AMC across Jaipur. Book online or talk to us now.",
  servicesTitle: "Laptop, computer, CCTV & printer services in Jaipur",
  servicesLead:
    "Doorstep and workshop support for homes, shops and offices — laptop solution, CCTV installation, printer service and computer AMC.",
  aboutTitle: "Why Jaipur chooses SKYPC for laptop solution & CCTV",
  aboutLead:
    "SKYPC helps homes and businesses keep devices working — trained technicians, clear pricing, and fast response for laptop solution, computer service, printer solution, CCTV installation and computer AMC in Jaipur.",
  providerTitle: "Register as a SKYPC service provider in Jaipur",
  reviewsTitle: "Laptop solution & AMC reviews from Jaipur customers"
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
    "laptop solution Jaipur",
    "doorstep laptop solution Jaipur",
    "computer solution Jaipur",
    "CCTV installation Jaipur",
    "printer solution Jaipur",
    "computer AMC Jaipur",
    "MacBook solution Jaipur",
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
        alt: "Doorstep laptop solution and CCTV service in Jaipur — SKYPC"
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
