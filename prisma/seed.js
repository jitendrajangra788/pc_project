import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const services = [
  {
    name: "Computer Services",
    slug: "computer-services",
    shortDescription: "Diagnosis, OS setup, virus cleanup, and RAM or SSD upgrades.",
    fullDescription:
      "Diagnosis, optimisation, OS setup, virus cleanup, backup and RAM or SSD upgrades for desktops and laptops in Jaipur.",
    imageUrl: "/images/cat-pc.jpg",
    features: [
      "System diagnosis for slow startup, freezing and crashes",
      "Windows or Linux setup, with updates and drivers",
      "Virus and malware scans, data backup and transfer",
      "RAM and SSD upgrades, explained before the work starts"
    ],
    categorySlug: "computer"
  },
  {
    name: "Laptop Services",
    slug: "laptop-services",
    shortDescription: "Laptop repair and doorstep service for homes and offices in Jaipur.",
    fullDescription:
      "Laptop repair and doorstep service in Jaipur, including screen, battery and everyday performance problems.",
    imageUrl: "/images/cat-laptop.jpg",
    features: [
      "Screen and battery replacement",
      "Slow performance, heating and software issues",
      "On-site visits in Jaipur, or bring the laptop in"
    ],
    categorySlug: "laptop"
  },
  {
    name: "Apple Services",
    slug: "apple-services",
    shortDescription: "MacBook and iMac service in Jaipur. Not an Apple-authorised centre.",
    fullDescription:
      "MacBook and iMac service in Jaipur. SKYPC is not an Apple-authorised service centre.",
    imageUrl: "/images/cat-macbook.jpg",
    features: [
      "MacBook and iMac diagnosis and service",
      "Setup, software and everyday performance help",
      "No claim of affiliation with Apple or any other brand"
    ],
    categorySlug: "apple"
  },
  {
    name: "Printer Services",
    slug: "printer-services",
    shortDescription: "Printer setup and servicing for home and office.",
    fullDescription: "Printer setup and servicing for homes, professionals and small businesses.",
    imageUrl: "/images/cat-printer.jpg",
    features: [
      "Printer setup and sharing on a home or office network",
      "Paper jams, print quality and driver help",
      "Connection over Wi-Fi or cable"
    ],
    categorySlug: "printer"
  },
  {
    name: "CCTV Services",
    slug: "cctv-services",
    shortDescription: "CCTV installation and support for homes, shops and offices.",
    fullDescription: "CCTV installation and support for homes, shops and offices in Jaipur.",
    imageUrl: "/images/cat-cctv.jpg",
    features: [
      "Camera installation for home, shop or office",
      "Basic CCTV health check on an AMC visit",
      "Support after the system is installed"
    ],
    categorySlug: "cctv"
  },
  {
    name: "Wifi Services",
    slug: "wifi-services",
    shortDescription: "Router setup, weak signal, and home or office network connection.",
    fullDescription:
      "Router setup, weak-signal fixes and network connection for homes and offices in Jaipur.",
    imageUrl: "/images/slow-wifi.jpg",
    features: [
      "Router configuration and connectivity issues",
      "Printer sharing on the same network",
      "Home and office connections that keep dropping"
    ],
    categorySlug: "wifi"
  },
  {
    name: "AMC Services",
    slug: "amc-services",
    shortDescription: "Regular maintenance, repair and support through the year.",
    fullDescription:
      "Yearly maintenance, repair and support for computers, laptops, printers and IT setup in Jaipur.",
    imageUrl: "/images/computer-amc.jpg",
    features: [
      "Regular maintenance so systems keep running",
      "Repair and support for computers, laptops and printers",
      "The package is confirmed on a call before you subscribe"
    ],
    categorySlug: "amc"
  },
  {
    name: "Custom PC Build",
    slug: "custom-pc-build",
    shortDescription: "Custom PC builds for gaming, office and creative work.",
    fullDescription:
      "Custom PC builds for gaming, office and creative work in Jaipur — parts chosen for your budget and use.",
    imageUrl: "/images/cat-pc.jpg",
    features: [
      "Build advice for gaming, office or editing PCs",
      "Compatible parts, assembly and first setup",
      "Doorstep delivery and install in Jaipur"
    ],
    categorySlug: "custom-pc"
  }
];

const categories = [
  { name: "MacBook Repair", slug: "apple", imageUrl: "/images/cat-macbook.jpg", sortOrder: 1 },
  { name: "Laptop Repair", slug: "laptop", imageUrl: "/images/cat-laptop.jpg", sortOrder: 2 },
  { name: "CCTV Installation", slug: "cctv", imageUrl: "/images/cat-cctv.jpg", sortOrder: 3 },
  { name: "Custom PC Build", slug: "custom-pc", imageUrl: "/images/cat-pc.jpg", sortOrder: 4 },
  { name: "Computer", slug: "computer", imageUrl: "/images/cat-pc.jpg", sortOrder: 5 },
  { name: "Printer", slug: "printer", imageUrl: "/images/cat-printer.jpg", sortOrder: 6 },
  { name: "Wi-Fi", slug: "wifi", imageUrl: "/images/slow-wifi.jpg", sortOrder: 7 },
  { name: "AMC", slug: "amc", imageUrl: "/images/computer-amc.jpg", sortOrder: 8 }
];

const faqs = [
  {
    question: "Do you come to my home or office in Jaipur?",
    answer: "Yes. SKYPC offers doorstep and in-office visits across Jaipur for computer, laptop, printer and CCTV work.",
    category: "general",
    sortOrder: 1
  },
  {
    question: "Can you help with virus or malware issues?",
    answer: "Yes. We offer full system scans and threat removal so the computer is clean, secure, and running smoothly.",
    category: "computer",
    sortOrder: 2
  },
  {
    question: "Do you provide laptop screen or battery replacements?",
    answer: "If your screen is cracked or your battery does not hold a charge, we offer component replacement using quality parts.",
    category: "laptop",
    sortOrder: 3
  },
  {
    question: "What should I do if my PC does not turn on?",
    answer: "First, check the power source and cables. If the issue persists, book a diagnostic so we can identify the cause.",
    category: "computer",
    sortOrder: 4
  },
  {
    question: "What is IT AMC service in Jaipur?",
    answer: "IT AMC is regular maintenance, repair, and support for computers, laptops, printers, and IT setup in Jaipur.",
    category: "amc",
    sortOrder: 5
  },
  {
    question: "Are you an Apple-authorised service centre?",
    answer: "No. SKYPC is not an Apple-authorised centre. We still help with MacBook and iMac issues where local service is possible.",
    category: "apple",
    sortOrder: 6
  }
];

const locations = [
  { city: "Jaipur", locality: "Durgapura", pincode: "302018", sortOrder: 1 },
  { city: "Jaipur", locality: "Malviya Nagar", pincode: "302017", sortOrder: 2 },
  { city: "Jaipur", locality: "Mansarovar", pincode: "302020", sortOrder: 3 },
  { city: "Jaipur", locality: "Vaishali Nagar", pincode: "302021", sortOrder: 4 },
  { city: "Jaipur", locality: "C-Scheme", pincode: "302001", sortOrder: 5 },
  { city: "Jaipur", locality: "Jagatpura", pincode: "302017", sortOrder: 6 }
];

async function main() {
  const email = (process.env.ADMIN_EMAIL || "admin@skypc.in").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Skypc@Admin123";
  const name = process.env.ADMIN_NAME || "SKYPC Owner";
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.adminUser.upsert({
    where: { email },
    update: { name, passwordHash, role: "OWNER" },
    create: { email, name, passwordHash, role: "OWNER" }
  });

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      phone: "919024683436",
      whatsapp: "919024683436",
      email: "support@skypc.in",
      address: "Durgapura, Jaipur",
      socialJson: JSON.stringify({
        facebook: "https://www.facebook.com/skypc365/",
        instagram: "https://www.instagram.com/skypc365",
        youtube: "https://www.youtube.com/@skypc365"
      }),
      seoTitle: "On-Site Laptop, Computer & Printer Repair in Jaipur | SKYPC",
      seoDescription:
        "SKYPC in Durgapura, Jaipur: computer, laptop, Apple, printer, CCTV, Wi-Fi and AMC. Call +91 90246 83436."
    }
  });

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        imageUrl: category.imageUrl,
        sortOrder: category.sortOrder,
        status: "PUBLISHED"
      },
      create: { ...category, status: "PUBLISHED" }
    });
  }

  for (let i = 0; i < services.length; i += 1) {
    const item = services[i];
    const category = await prisma.category.findUnique({ where: { slug: item.categorySlug } });
    await prisma.service.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription,
        imageUrl: item.imageUrl,
        featuresJson: JSON.stringify(item.features),
        categoryId: category?.id || null,
        sortOrder: i + 1,
        status: "PUBLISHED",
        available: true
      },
      create: {
        name: item.name,
        slug: item.slug,
        shortDescription: item.shortDescription,
        fullDescription: item.fullDescription,
        imageUrl: item.imageUrl,
        featuresJson: JSON.stringify(item.features),
        categoryId: category?.id || null,
        sortOrder: i + 1,
        status: "PUBLISHED",
        available: true
      }
    });
  }

  const faqCount = await prisma.faq.count();
  if (faqCount === 0) {
    await prisma.faq.createMany({ data: faqs.map((row) => ({ ...row, status: "PUBLISHED" })) });
  }

  const locationCount = await prisma.location.count();
  if (locationCount === 0) {
    await prisma.location.createMany({ data: locations });
  }

  const home = await prisma.page.upsert({
    where: { slug: "home" },
    update: {
      title: "Homepage",
      status: "PUBLISHED",
      publishedAt: new Date(),
      seoTitle: "On-Site Laptop, Computer & Printer Repair in Jaipur | SKYPC",
      seoDescription:
        "SKYPC in Durgapura, Jaipur: computer, laptop, Apple, printer, CCTV, Wi-Fi and AMC. Call +91 90246 83436."
    },
    create: {
      title: "Homepage",
      slug: "home",
      status: "PUBLISHED",
      publishedAt: new Date(),
      seoTitle: "On-Site Laptop, Computer & Printer Repair in Jaipur | SKYPC",
      seoDescription:
        "SKYPC in Durgapura, Jaipur: computer, laptop, Apple, printer, CCTV, Wi-Fi and AMC. Call +91 90246 83436."
    }
  });

  const sectionCount = await prisma.pageSection.count({ where: { pageId: home.id } });
  if (sectionCount === 0) {
    await prisma.pageSection.createMany({
      data: [
        {
          pageId: home.id,
          type: "hero",
          title: "Hero",
          sortOrder: 1,
          visible: true,
          contentJson: JSON.stringify({
            title: "What do you need help with?",
            slides: [
              {
                kicker: "Doorstep laptop repair",
                heading: "Same-day visit for screen, battery and slow PCs",
                cta: "Book now",
                href: "/book"
              },
              {
                kicker: "CCTV for home & shop",
                heading: "Clear camera install with phone viewing setup",
                cta: "Book now",
                href: "/book"
              }
            ]
          })
        },
        {
          pageId: home.id,
          type: "categories",
          title: "Service categories",
          sortOrder: 2,
          visible: true,
          contentJson: JSON.stringify({ source: "categories" })
        },
        {
          pageId: home.id,
          type: "services",
          title: "Our services",
          sortOrder: 3,
          visible: true,
          contentJson: JSON.stringify({
            kicker: "Services",
            title: "Our services at a glance",
            lede: "From system diagnostics to repair, SKYPC looks after computers, laptops, printers and CCTV for homes, professionals and small businesses in Jaipur."
          })
        },
        {
          pageId: home.id,
          type: "why",
          title: "Why SKYPC",
          sortOrder: 4,
          visible: true,
          contentJson: JSON.stringify({
            title: "Why Jaipur chooses SKYPC",
            lede: "From first-time users to repeat clients, clear diagnosis and careful work earn trust and referrals."
          })
        },
        {
          pageId: home.id,
          type: "steps",
          title: "How it works",
          sortOrder: 5,
          visible: true,
          contentJson: JSON.stringify({
            title: "How doorstep computer repair works",
            lede: "Simple steps. Quick solution."
          })
        }
      ]
    });
  }

  const bookingCount = await prisma.booking.count();
  if (bookingCount === 0) {
    await prisma.booking.create({
      data: {
        name: "Sample Customer",
        mobile: "9024683436",
        service: "Laptop Services",
        device: "Laptop",
        area: "Durgapura",
        issue: "Screen flickering sample booking",
        status: "NEW"
      }
    });
  }

  console.log("Seed complete.");
  console.log("Admin login:", email);
  console.log("Admin password:", password);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
