import { PrismaClient } from "@prisma/client";
import { readFileSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const path = resolve(process.cwd(), ".env");
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    const key = line.slice(0, i).trim();
    const value = line.slice(i + 1).trim().replace(/^"|"$/g, "");
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnv();
// Always use local SQLite for this script (ignore shell DATABASE_URL overrides).
process.env.DATABASE_URL = "file:./prisma/dev.db";

const DEFAULT_SCREEN_PACKAGES = [
  {
    id: "lines",
    name: "Screen lines & banding repair",
    price: "₹1,999",
    duration: "45–90 mins",
    badge: "Most booked",
    rating: "4.9",
    reviews: "167",
    imageUrl: "/images/tiles/flow-screen.jpg",
    description: "Vertical or horizontal lines on the display",
    features: ["Includes on-site check before any panel work", "Doorstep visit in Jaipur"]
  },
  {
    id: "crack",
    name: "Cracked screen replacement",
    price: "₹2,999",
    duration: "60–120 mins",
    rating: "4.7",
    reviews: "214",
    imageUrl: "/images/tiles/flow-screen.jpg",
    description: "Broken glass or LCD replaced with a model-matched panel",
    features: ["Genuine-fit panel options", "Data stays safe during swap"]
  },
  {
    id: "dim",
    name: "Dim or flickering display repair",
    price: "₹1,499",
    duration: "45–90 mins",
    rating: "4.7",
    reviews: "72",
    imageUrl: "/images/tiles/flow-screen.jpg",
    description: "Backlight, flicker or low brightness fixed after diagnosis",
    features: ["On-site diagnosis first", "Parts only if you approve"]
  },
  {
    id: "blank",
    name: "No display / black screen check",
    price: "₹999",
    duration: "45–90 mins",
    rating: "4.7",
    reviews: "48",
    imageUrl: "/images/tiles/flow-screen.jpg",
    description: "Blank screen isolated to panel or board first",
    features: ["Clear quote after check", "No advance payment"]
  }
];

const DEFAULT_BATTERY_PACKAGES = [
  {
    id: "not-charge",
    name: "Laptop not charging",
    price: "₹799",
    duration: "45–90 mins",
    badge: "Most booked",
    rating: "4.8",
    reviews: "190",
    imageUrl: "/images/tiles/flow-battery.jpg",
    description: "Won’t charge or charge drops mid-use",
    features: ["Port, board and adapter tested before parts", "Doorstep visit in Jaipur"]
  },
  {
    id: "drain",
    name: "Battery draining fast",
    price: "₹1,499",
    duration: "45–90 mins",
    rating: "4.7",
    reviews: "142",
    imageUrl: "/images/tiles/flow-battery.jpg",
    description: "Health test first, then service or replacement",
    features: ["Backup time restored", "Quote before parts"]
  },
  {
    id: "swollen",
    name: "Swollen battery replacement",
    price: "₹1,999",
    duration: "45–90 mins",
    rating: "4.8",
    reviews: "88",
    imageUrl: "/images/tiles/flow-battery.jpg",
    description: "Unsafe puffy battery removed carefully",
    features: ["Safe removal", "Quality cell fitted"]
  },
  {
    id: "replace",
    name: "Battery replacement service",
    price: "₹1,799",
    duration: "45–90 mins",
    rating: "4.7",
    reviews: "120",
    imageUrl: "/images/tiles/flow-battery.jpg",
    description: "Fresh battery fitted with capacity check",
    features: ["Runtime restored", "Doorstep fitting"]
  }
];

function packagesForName(name) {
  const key = String(name || "").toLowerCase();
  if (key.includes("screen")) return DEFAULT_SCREEN_PACKAGES;
  if (key.includes("battery")) return DEFAULT_BATTERY_PACKAGES;
  return [];
}

const prisma = new PrismaClient();

try {
  const rows = await prisma.subService.findMany({
    select: { id: true, name: true, packagesJson: true }
  });
  let updated = 0;
  for (const row of rows) {
    let existing = [];
    try {
      existing = JSON.parse(row.packagesJson || "[]");
    } catch {
      existing = [];
    }
    if (Array.isArray(existing) && existing.length) continue;
    const packs = packagesForName(row.name);
    if (!packs.length) continue;
    await prisma.subService.update({
      where: { id: row.id },
      data: { packagesJson: JSON.stringify(packs) }
    });
    updated += 1;
    console.log("updated", row.name);
  }
  console.log("done", { total: rows.length, updated });
} finally {
  await prisma.$disconnect();
}
