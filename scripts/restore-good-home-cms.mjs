/**
 * Restore admin CMS to the good Dec-5 homepage booking UX:
 * - hero category labels/photos
 * - photo-tile subcategories (Screen, Battery, Heating, …)
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const CATEGORY_LABELS = {
  apple: "MacBook Repair",
  laptop: "Laptop Repair",
  cctv: "CCTV Install",
  "custom-pc": "Custom PC Build",
  computer: "Computer",
  printer: "Printer",
  wifi: "Wi-Fi",
  amc: "AMC"
};

const DEFAULT_SERVICE_PACKAGES = {
  "Laptop Services": [
    { name: "Screen", imageUrl: "/images/tiles/flow-screen.jpg", price: "₹1,999" },
    { name: "Battery", imageUrl: "/images/tiles/flow-battery.jpg", price: "₹1,499" },
    { name: "Heating", imageUrl: "/images/tiles/flow-heating.jpg", price: "₹699" },
    { name: "Keyboard", imageUrl: "/images/tiles/flow-keyboard.jpg", price: "₹1,299" },
    { name: "Charging", imageUrl: "/images/tiles/flow-charging.jpg", price: "₹799" },
    { name: "Slow PC", imageUrl: "/images/tiles/flow-performance.jpg", price: "₹599" }
  ],
  "Apple Services": [
    { name: "Screen", imageUrl: "/images/tiles/flow-screen.jpg", price: "₹1,999" },
    { name: "Battery", imageUrl: "/images/tiles/flow-battery.jpg", price: "₹1,499" },
    { name: "Heating", imageUrl: "/images/tiles/flow-heating.jpg", price: "₹699" },
    { name: "Keyboard", imageUrl: "/images/tiles/flow-keyboard.jpg", price: "₹1,299" },
    { name: "Ports", imageUrl: "/images/tiles/flow-ports.jpg", price: "₹699" },
    { name: "Software", imageUrl: "/images/tiles/flow-software.jpg", price: "₹499" }
  ],
  "Computer Services": [
    { name: "Slow PC", imageUrl: "/images/tiles/flow-performance.jpg", price: "₹599" },
    { name: "Software", imageUrl: "/images/tiles/flow-software.jpg", price: "₹499" },
    { name: "Heating", imageUrl: "/images/tiles/flow-heating.jpg", price: "₹699" },
    { name: "Ports", imageUrl: "/images/tiles/flow-ports.jpg", price: "₹699" },
    { name: "Audio", imageUrl: "/images/tiles/flow-audio.jpg", price: "₹599" },
    { name: "Other", imageUrl: "/images/tiles/flow-other.jpg", price: "₹499" }
  ],
  "CCTV Services": [
    { name: "New install", imageUrl: "/images/tiles/flow-install.jpg", price: "₹1,999" },
    { name: "Phone viewing", imageUrl: "/images/tiles/flow-viewing.jpg", price: "₹699" },
    { name: "Repair", imageUrl: "/images/tiles/flow-cctv-repair.jpg", price: "₹799" },
    { name: "Wiring", imageUrl: "/images/tiles/flow-wiring.jpg", price: "₹699" },
    { name: "Add camera", imageUrl: "/images/tiles/flow-add-camera.jpg", price: "₹1,499" },
    { name: "AMC check", imageUrl: "/images/tiles/flow-cctv-amc.jpg", price: "₹1,999" }
  ],
  "Custom PC Build": [
    { name: "Gaming PC", imageUrl: "/images/tiles/flow-gaming.jpg", price: "₹4,999" },
    { name: "Office PC", imageUrl: "/images/tiles/flow-software.jpg", price: "₹2,999" },
    { name: "Editing PC", imageUrl: "/images/tiles/flow-performance.jpg", price: "₹5,999" },
    { name: "Upgrade", imageUrl: "/images/tiles/flow-ports.jpg", price: "₹1,499" },
    { name: "Assemble", imageUrl: "/images/tiles/flow-build.jpg", price: "₹999" },
    { name: "Advice", imageUrl: "/images/tiles/flow-other.jpg", price: "₹299" }
  ],
  "Printer Services": [
    { name: "Setup", imageUrl: "/images/tiles/flow-print.jpg", price: "₹399" },
    { name: "Print quality", imageUrl: "/images/tiles/flow-print.jpg", price: "₹499" },
    { name: "Paper jam", imageUrl: "/images/tiles/flow-jam.jpg", price: "₹399" },
    { name: "Ink / toner", imageUrl: "/images/tiles/flow-ink.jpg", price: "₹349" },
    { name: "Error", imageUrl: "/images/tiles/flow-printer-error.jpg", price: "₹399" },
    { name: "Service", imageUrl: "/images/tiles/flow-amc.jpg", price: "₹599" }
  ],
  "Wifi Services": [
    { name: "Slow Wi-Fi", imageUrl: "/images/tiles/flow-wifi.jpg", price: "₹499" },
    { name: "Router setup", imageUrl: "/images/tiles/flow-router-setup.jpg", price: "₹399" },
    { name: "Extend", imageUrl: "/images/tiles/flow-extend.jpg", price: "₹799" },
    { name: "Devices", imageUrl: "/images/tiles/flow-ports.jpg", price: "₹399" },
    { name: "Security", imageUrl: "/images/tiles/flow-secure.jpg", price: "₹299" },
    { name: "Repair", imageUrl: "/images/tiles/flow-wifi-repair.jpg", price: "₹499" }
  ],
  "AMC Services": [
    { name: "Home AMC", imageUrl: "/images/tiles/flow-amc.jpg", price: "₹2,499" },
    { name: "Office AMC", imageUrl: "/images/tiles/flow-office-amc.jpg", price: "₹3,999" },
    { name: "Laptop AMC", imageUrl: "/images/tiles/flow-laptop-amc.jpg", price: "₹1,999" },
    { name: "Printer AMC", imageUrl: "/images/tiles/flow-print.jpg", price: "₹1,499" },
    { name: "CCTV AMC", imageUrl: "/images/tiles/flow-cctv-amc.jpg", price: "₹2,999" },
    { name: "Custom plan", imageUrl: "/images/tiles/flow-amc.jpg", price: "₹999" }
  ]
};

async function main() {
  const cats = await prisma.category.findMany();
  for (const cat of cats) {
    const pickerLabel = CATEGORY_LABELS[cat.slug] || cat.name;
    await prisma.category.update({
      where: { id: cat.id },
      data: {
        pickerLabel,
        showInAll: true,
        status: "PUBLISHED"
      }
    });
    console.log("category", cat.slug, "→", pickerLabel);
  }

  const services = await prisma.service.findMany();
  await prisma.subService.deleteMany({});

  for (const service of services) {
    const packages = DEFAULT_SERVICE_PACKAGES[service.name] || [
      {
        name: service.name,
        imageUrl: service.imageUrl || "/images/laptop-repair.jpg",
        price: ""
      }
    ];

    for (let index = 0; index < packages.length; index += 1) {
      const pack = packages[index];
      const slug =
        slugify(`${service.slug}-${pack.name}`) || `${service.slug}-item-${index + 1}`;
      const nested = Array.isArray(pack.packages) ? pack.packages : [];
      await prisma.subService.create({
        data: {
          serviceId: service.id,
          name: pack.name,
          slug,
          imageUrl: pack.imageUrl,
          description: `${pack.name} package for ${service.name}`,
          price: pack.price || null,
          featuresJson: JSON.stringify([pack.name]),
          packagesJson: JSON.stringify(nested),
          sortOrder: index + 1,
          status: "PUBLISHED",
          seoTitle: `${pack.name} | ${service.name}`,
          seoDescription: `${pack.name} doorstep service with ${service.name}`
        }
      });
    }
    console.log("service packages", service.name, packages.length);
  }

  console.log("done. subServices=", await prisma.subService.count());
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
