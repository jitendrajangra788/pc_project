import { listPublishedServices } from "@/lib/services";

const FALLBACK = [
  {
    id: "fb-laptop",
    name: "Laptop Services",
    slug: "laptop-repair",
    shortDescription: "Screen, battery, heating and more at your doorstep.",
    imageUrl: "/images/cat-laptop.jpg",
    startingPrice: "₹499"
  },
  {
    id: "fb-computer",
    name: "Computer Services",
    slug: "computer-repair",
    shortDescription: "Desktop repair, OS, hardware and performance fixes.",
    imageUrl: "/images/cat-computer.jpg",
    startingPrice: "₹499"
  },
  {
    id: "fb-apple",
    name: "Apple Services",
    slug: "macbook-repair",
    shortDescription: "MacBook and iMac doorstep service in Jaipur.",
    imageUrl: "/images/cat-macbook.jpg",
    startingPrice: "₹699"
  },
  {
    id: "fb-cctv",
    name: "CCTV Services",
    slug: "cctv-installation",
    shortDescription: "Install, repair and AMC for CCTV cameras.",
    imageUrl: "/images/cat-cctv.jpg",
    startingPrice: "₹999"
  },
  {
    id: "fb-printer",
    name: "Printer Services",
    slug: "printer-repair",
    shortDescription: "Printer setup, jam, ink and network issues.",
    imageUrl: "/images/cat-printer.jpg",
    startingPrice: "₹399"
  },
  {
    id: "fb-wifi",
    name: "Wifi Services",
    slug: "wifi-repair",
    shortDescription: "Router, range and home Wi‑Fi fixes.",
    imageUrl: "/images/cat-wifi.jpg",
    startingPrice: "₹399"
  },
  {
    id: "fb-pc",
    name: "Custom PC Build",
    slug: "custom-pc-build",
    shortDescription: "Gaming and workstation PC assembly.",
    imageUrl: "/images/cat-pc.jpg",
    startingPrice: "₹1,499"
  },
  {
    id: "fb-amc",
    name: "AMC Services",
    slug: "amc-plans",
    shortDescription: "Yearly maintenance plans for home and office.",
    imageUrl: "/images/cat-amc.jpg",
    startingPrice: "₹2,999"
  }
];

export async function GET() {
  try {
    const items = await listPublishedServices();
    const mapped = (items.length ? items : FALLBACK).map((item) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      shortDescription: item.shortDescription || "",
      imageUrl: item.imageUrl || item.category?.imageUrl || "",
      startingPrice: item.startingPrice || "",
      category: item.category?.name || item.category?.pickerLabel || ""
    }));
    return Response.json({ ok: true, items: mapped });
  } catch (error) {
    console.error("catalog services failed", error);
    return Response.json({ ok: true, items: FALLBACK });
  }
}
