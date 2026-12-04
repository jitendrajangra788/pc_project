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
    text: "Diagnosis, OS setup, virus cleanup, and RAM or SSD upgrades.",
    image: "/partner/cards/cat-pc.jpg"
  },
  {
    title: "Laptop Services",
    text: "Laptop repair and doorstep service for homes and offices in Jaipur.",
    image: "/partner/cards/cat-laptop.jpg"
  },
  {
    title: "Apple Services",
    text: "MacBook and iMac service in Jaipur. Not an Apple-authorised centre.",
    image: "/partner/cards/cat-macbook.jpg"
  },
  {
    title: "Printer Services",
    text: "Printer setup and servicing for home and office.",
    image: "/partner/cards/cat-printer.jpg"
  },
  {
    title: "CCTV Services",
    text: "CCTV installation and support for homes, shops and offices.",
    image: "/partner/cards/cat-cctv.jpg"
  },
  {
    title: "Wifi Services",
    text: "Router setup, weak signal, and home or office network connection.",
    image: "/partner/cards/hero.jpg"
  },
  {
    title: "AMC Services",
    text: "Regular maintenance, repair and support through the year.",
    image: "/partner/cards/genuine-parts.jpg"
  },
  {
    title: "Data Recovery",
    text: "Recover files from drives, SSDs and storage devices.",
    image: "/partner/cards/cat-data.jpg"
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

export const metadata = {
  metadataBase: new URL("https://admin.skypc.in"),
  title: "SKYPC | Tech repair & doorstep service in Jaipur",
  description:
    "SKYPC provides laptop, computer, printer, CCTV, Wi-Fi and AMC services in Jaipur. Book from the app or register as a provider.",
  icons: { icon: "/images/logo.png" }
};
