/**
 * Seed-only booking catalogue.
 * Used to fill CMS (Service → Category tile → Sub-service packages).
 * Public site must NOT import this for runtime — only DB/CMS data.
 */

function pkg(id, name, price, extras = {}) {
  return {
    id,
    name,
    price: price || "",
    duration: extras.duration || "45–90 mins",
    badge: extras.badge || "",
    rating: extras.rating || "",
    reviews: extras.reviews || "",
    imageUrl: extras.imageUrl || "",
    description: extras.description || "",
    features: Array.isArray(extras.features) ? extras.features : []
  };
}

function tile(name, imageUrl, price, packages) {
  const stamped = (Array.isArray(packages) ? packages : []).map((item) => ({
    ...item,
    imageUrl: item.imageUrl || imageUrl || ""
  }));
  return { name, imageUrl, price, packages: stamped };
}

/** Full 3-tier catalogue for seeding Sub Categories + nested Sub Services. */
export const FLOW_SEED_CATALOG = {
  "Laptop Services": {
    flowTitle: "Laptop Repair",
    flowLead: "Choose a package — starting prices for doorstep visits in Jaipur",
    brandLabel: "Choose your laptop brand",
    brandGroups: ["laptop"],
    choiceOptions: [],
    tiles: [
      tile("Screen", "/images/tiles/flow-screen.jpg", "₹1,999", [
        pkg("lines", "Screen lines & banding repair", "₹1,999", {
          badge: "Most booked",
          rating: "4.9",
          reviews: "167",
          imageUrl: "/images/tiles/flow-screen.jpg",
          description: "Vertical or horizontal lines on the display",
          features: ["Includes on-site check before any panel work", "Doorstep visit in Jaipur"]
        }),
        pkg("crack", "Cracked screen replacement", "₹2,999", {
          rating: "4.7",
          reviews: "214",
          imageUrl: "/images/tiles/flow-screen.jpg",
          description: "Broken glass or LCD replaced with a model-matched panel",
          features: ["Genuine-fit panel options", "Data stays safe during swap"]
        }),
        pkg("dim", "Dim or flickering display repair", "₹1,499", {
          rating: "4.7",
          reviews: "72",
          imageUrl: "/images/tiles/flow-screen.jpg",
          description: "Backlight, flicker or low brightness fixed after diagnosis",
          features: ["On-site diagnosis first", "Parts only if you approve"]
        }),
        pkg("blank", "No display / black screen check", "₹999", {
          rating: "4.7",
          reviews: "48",
          imageUrl: "/images/tiles/flow-screen.jpg",
          description: "Blank screen isolated to panel or board first",
          features: ["Clear quote after check", "No advance payment"]
        })
      ]),
      tile("Battery", "/images/tiles/flow-battery.jpg", "₹1,499", [
        pkg("not-charge", "Laptop not charging", "₹799", {
          badge: "Most booked",
          rating: "4.8",
          reviews: "190",
          imageUrl: "/images/tiles/flow-battery.jpg",
          description: "Won’t charge or charge drops mid-use",
          features: ["Port, board and adapter tested before parts"]
        }),
        pkg("drain", "Battery draining fast", "₹1,499", {
          rating: "4.7",
          reviews: "142",
          imageUrl: "/images/tiles/flow-battery.jpg",
          description: "Health test first, then service or replacement"
        }),
        pkg("swollen", "Swollen battery replacement", "₹1,999", {
          rating: "4.8",
          reviews: "88",
          imageUrl: "/images/tiles/flow-battery.jpg",
          description: "Unsafe puffy battery removed carefully"
        }),
        pkg("replace", "Battery replacement service", "₹1,799", {
          rating: "4.7",
          reviews: "120",
          imageUrl: "/images/tiles/flow-battery.jpg",
          description: "Fresh battery fitted with capacity check"
        })
      ]),
      tile("Heating", "/images/tiles/flow-heating.jpg", "₹699", [
        pkg("overheat", "Overheating & thermal service", "₹699"),
        pkg("fan-noise", "Loud fan noise repair", "₹699"),
        pkg("shutdown", "Shuts down when hot", "₹899"),
        pkg("cleaning", "Dust cleaning + thermal paste", "₹599")
      ]),
      tile("Keyboard", "/images/tiles/flow-keyboard.jpg", "₹1,299", [
        pkg("keys", "Keyboard keys not working", "₹899"),
        pkg("spill", "Liquid spill cleanup", "₹999"),
        pkg("replace-kb", "Full keyboard replacement", "₹1,799")
      ]),
      tile("Charging", "/images/tiles/flow-charging.jpg", "₹799", [
        pkg("port", "Charging port repair", "₹999"),
        pkg("adapter", "Charger / adapter check", "₹399"),
        pkg("intermittent", "Charges only at an angle", "₹899")
      ]),
      tile("Slow PC", "/images/tiles/flow-performance.jpg", "₹599", [
        pkg("slow", "Slow laptop speed-up", "₹599"),
        pkg("virus", "Virus & malware cleanup", "₹699"),
        pkg("upgrade", "SSD / RAM upgrade", "₹999"),
        pkg("os", "OS reinstall & setup", "₹799")
      ])
    ]
  },
  "Apple Services": {
    flowTitle: "MacBook Repair",
    flowLead: "Choose a package — starting prices for doorstep visits in Jaipur",
    brandLabel: "Choose your Apple device",
    brandGroups: ["laptop"],
    choiceOptions: ["MacBook Air", "MacBook Pro", "iMac", "Mac mini", "Other"],
    tiles: [
      tile("Screen", "/images/tiles/flow-screen.jpg", "₹1,999", [
        pkg("lines", "Screen lines & banding repair", "₹1,999", { badge: "Most booked" }),
        pkg("crack", "Cracked screen replacement", "₹2,999"),
        pkg("flexgate", "MacBook flexgate / stage-light repair", "₹4,999"),
        pkg("blank", "No display / black screen check", "₹999")
      ]),
      tile("Battery", "/images/tiles/flow-battery.jpg", "₹1,499", [
        pkg("drain", "Battery draining fast", "₹1,499"),
        pkg("not-charge", "Laptop not charging", "₹799"),
        pkg("service", "Mac battery health service", "₹1,999")
      ]),
      tile("Heating", "/images/tiles/flow-heating.jpg", "₹699", [
        pkg("overheat", "Overheating & thermal service", "₹699"),
        pkg("fan", "Constant fan noise repair", "₹699"),
        pkg("throttle", "Slows down when warm", "₹799")
      ]),
      tile("Keyboard", "/images/tiles/flow-keyboard.jpg", "₹1,299", [
        pkg("keys", "Keyboard keys not working", "₹899"),
        pkg("butterfly", "MacBook keyboard replacement", "₹3,999")
      ]),
      tile("Ports", "/images/tiles/flow-ports.jpg", "₹699", [
        pkg("usb-c", "USB-C / MagSafe port repair", "₹1,299"),
        pkg("audio", "Audio / headphone port repair", "₹999")
      ]),
      tile("Software", "/images/tiles/flow-software.jpg", "₹499", [
        pkg("slow", "Slow laptop speed-up", "₹599"),
        pkg("update", "macOS update & setup", "₹499"),
        pkg("data", "Data backup & transfer", "₹799")
      ])
    ]
  },
  "Computer Services": {
    flowTitle: "Computer Repair",
    flowLead: "Choose a package — starting prices for doorstep visits in Jaipur",
    brandLabel: "Choose your PC brand",
    brandGroups: ["desktop", "laptop"],
    choiceOptions: [],
    tiles: [
      tile("Slow PC", "/images/tiles/flow-performance.jpg", "₹599", [
        pkg("slow", "Very slow / hanging", "₹599"),
        pkg("boot", "Slow startup", "₹499"),
        pkg("upgrade", "SSD / RAM upgrade", "₹999")
      ]),
      tile("Software", "/images/tiles/flow-software.jpg", "₹499", [
        pkg("os", "Windows install", "₹799"),
        pkg("virus", "Virus cleanup", "₹699"),
        pkg("drivers", "Drivers / updates", "₹499")
      ]),
      tile("Heating", "/images/tiles/flow-heating.jpg", "₹699", [
        pkg("overheat", "Overheating", "₹699"),
        pkg("fan", "Fan noise", "₹699"),
        pkg("cleaning", "Dust cleaning", "₹599")
      ]),
      tile("Ports", "/images/tiles/flow-ports.jpg", "₹699", [
        pkg("usb", "USB not working", "₹699"),
        pkg("display", "Display port / HDMI", "₹799")
      ]),
      tile("Audio", "/images/tiles/flow-audio.jpg", "₹599", [
        pkg("speaker", "No sound", "₹599"),
        pkg("mic", "Mic issue", "₹499")
      ]),
      tile("Other", "/images/tiles/flow-other.jpg", "₹499", [
        pkg("power", "No power", "₹699"),
        pkg("data", "Data recovery", "₹1,499"),
        pkg("diagnosis", "PC diagnosis", "₹499")
      ])
    ]
  },
  "CCTV Services": {
    flowTitle: "CCTV Installation",
    flowLead: "Install, repair or AMC — starting prices shown up front",
    brandLabel: "Where do you need it?",
    brandGroups: [],
    choiceOptions: ["Home", "Shop", "Office", "Other"],
    tiles: [
      tile("New install", "/images/tiles/flow-install.jpg", "₹1,999", [
        pkg("home", "Home cameras", "₹1,999"),
        pkg("shop", "Shop / office", "₹2,499"),
        pkg("multi", "Multi-camera setup", "₹3,999")
      ]),
      tile("Phone viewing", "/images/tiles/flow-viewing.jpg", "₹699", [
        pkg("setup", "App / remote viewing", "₹699"),
        pkg("not-work", "Not connecting", "₹499")
      ]),
      tile("Repair", "/images/tiles/flow-cctv-repair.jpg", "₹799", [
        pkg("no-video", "No video / blank", "₹799"),
        pkg("night", "Night vision issue", "₹699"),
        pkg("dvr", "DVR / NVR problem", "₹999")
      ]),
      tile("Wiring", "/images/tiles/flow-wiring.jpg", "₹699", [
        pkg("cable", "Cable / power issue", "₹699"),
        pkg("shift", "Camera shift / re-aim", "₹499")
      ]),
      tile("Add camera", "/images/tiles/flow-add-camera.jpg", "₹1,499", [
        pkg("extra", "Add extra camera", "₹1,499"),
        pkg("upgrade", "Upgrade system", "₹1,999")
      ]),
      tile("AMC check", "/images/tiles/flow-cctv-amc.jpg", "₹1,999", [
        pkg("health", "Health check visit", "₹1,999"),
        pkg("clean", "Cleaning + tune-up", "₹1,499")
      ])
    ]
  },
  "Custom PC Build": {
    flowTitle: "Custom PC Build",
    flowLead: "Tell us the use — budget and build help with clear starting fees",
    brandLabel: "What's your budget?",
    brandGroups: [],
    choiceOptions: ["Under ₹40k", "₹40k–70k", "₹70k–1L", "Above ₹1L"],
    tiles: [
      tile("Gaming PC", "/images/tiles/flow-gaming.jpg", "₹4,999", [
        pkg("esports", "Esports / 1080p", "₹4,999"),
        pkg("aaa", "High settings / 1440p", "₹7,999"),
        pkg("stream", "Gaming + streaming", "₹8,999")
      ]),
      tile("Office PC", "/images/tiles/flow-software.jpg", "₹2,999", [
        pkg("basic", "Office / browsing", "₹2,999"),
        pkg("accounts", "Accounts / billing", "₹3,499")
      ]),
      tile("Editing PC", "/images/tiles/flow-performance.jpg", "₹5,999", [
        pkg("video", "Video editing", "₹5,999"),
        pkg("design", "Design / CAD", "₹6,999")
      ]),
      tile("Upgrade", "/images/tiles/flow-ports.jpg", "₹1,499", [
        pkg("gpu", "GPU upgrade", "₹1,999"),
        pkg("storage", "SSD / RAM", "₹1,499")
      ]),
      tile("Assemble", "/images/tiles/flow-assemble.jpg", "₹999", [
        pkg("parts", "I have parts", "₹999"),
        pkg("full", "Full build for me", "₹1,999")
      ]),
      tile("Advice", "/images/tiles/flow-amc.jpg", "₹499", [
        pkg("list", "Parts list help", "₹499"),
        pkg("budget", "Best for budget", "₹499")
      ])
    ]
  },
  "Printer Services": {
    flowTitle: "Printer Repair",
    flowLead: "Setup, jams, ink and quality — starting prices for Jaipur",
    brandLabel: "Choose printer brand",
    brandGroups: ["printer"],
    choiceOptions: [],
    tiles: [
      tile("Setup", "/images/tiles/flow-print.jpg", "₹499", [
        pkg("wifi", "Wi-Fi setup", "₹499"),
        pkg("cable", "USB / network setup", "₹399"),
        pkg("share", "Share on network", "₹599")
      ]),
      tile("Print quality", "/images/tiles/flow-print.jpg", "₹599", [
        pkg("lines", "Lines / faded print", "₹599"),
        pkg("color", "Colour issue", "₹699"),
        pkg("blank", "Blank pages", "₹499")
      ]),
      tile("Paper jam", "/images/tiles/flow-jam.jpg", "₹499", [
        pkg("jam", "Paper jam", "₹499"),
        pkg("feed", "Not picking paper", "₹499")
      ]),
      tile("Ink / toner", "/images/tiles/flow-ink.jpg", "₹399", [
        pkg("refill", "Refill / replace", "₹399"),
        pkg("chip", "Cartridge not detected", "₹499")
      ]),
      tile("Error", "/images/tiles/flow-printer-error.jpg", "₹499", [
        pkg("offline", "Shows offline", "₹499"),
        pkg("driver", "Driver problem", "₹599")
      ]),
      tile("Service", "/images/tiles/flow-amc.jpg", "₹699", [
        pkg("clean", "Deep clean", "₹699"),
        pkg("repair", "Repair visit", "₹799")
      ])
    ]
  },
  "Wifi Services": {
    flowTitle: "Wi-Fi & Network",
    flowLead: "Slow Wi-Fi, router setup and coverage — priced for doorstep visits",
    brandLabel: "Where is the network?",
    brandGroups: [],
    choiceOptions: ["Home", "Shop", "Office", "Other"],
    tiles: [
      tile("Slow Wi-Fi", "/images/tiles/flow-wifi.jpg", "₹499", [
        pkg("speed", "Slow speed", "₹499"),
        pkg("drop", "Keeps dropping", "₹499"),
        pkg("range", "Weak in rooms", "₹699")
      ]),
      tile("Router setup", "/images/tiles/flow-router-setup.jpg", "₹499", [
        pkg("new", "New router setup", "₹499"),
        pkg("isp", "ISP / fibre setup", "₹699")
      ]),
      tile("Extend", "/images/tiles/flow-extend.jpg", "₹799", [
        pkg("mesh", "Mesh / extender", "₹999"),
        pkg("ap", "Access point", "₹799")
      ]),
      tile("Devices", "/images/tiles/flow-ports.jpg", "₹499", [
        pkg("printer", "Printer on Wi-Fi", "₹499"),
        pkg("tv", "TV / CCTV connect", "₹499")
      ]),
      tile("Security", "/images/tiles/flow-secure.jpg", "₹399", [
        pkg("password", "Password / guests", "₹399"),
        pkg("unknown", "Unknown devices", "₹499")
      ]),
      tile("Repair", "/images/tiles/flow-wifi-repair.jpg", "₹599", [
        pkg("reboot", "Router keeps restarting", "₹599"),
        pkg("dead", "No internet light", "₹699")
      ])
    ]
  },
  "AMC Services": {
    flowTitle: "AMC Plans",
    flowLead: "Year-round care with clear starting plan prices",
    brandLabel: "How many devices?",
    brandGroups: [],
    choiceOptions: ["1–3 devices", "4–8 devices", "9+ devices", "Not sure"],
    tiles: [
      tile("Home AMC", "/images/tiles/flow-amc.jpg", "₹2,499", [
        pkg("basic", "Basic yearly care", "₹2,499"),
        pkg("priority", "Priority visits", "₹3,999")
      ]),
      tile("Office AMC", "/images/tiles/flow-office-amc.jpg", "₹4,999", [
        pkg("small", "Small office", "₹4,999"),
        pkg("multi", "Multi-desk setup", "₹7,999")
      ]),
      tile("Laptop AMC", "/images/tiles/flow-laptop-amc.jpg", "₹1,999", [
        pkg("single", "One laptop", "₹1,999"),
        pkg("family", "Family laptops", "₹3,499")
      ]),
      tile("Printer AMC", "/images/tiles/flow-print.jpg", "₹1,499", [
        pkg("one", "Single printer", "₹1,499"),
        pkg("fleet", "Office printers", "₹3,999")
      ]),
      tile("CCTV AMC", "/images/tiles/flow-cctv-amc.jpg", "₹2,999", [
        pkg("check", "Quarterly check", "₹2,999"),
        pkg("full", "Full maintenance", "₹4,999")
      ]),
      tile("Custom", "/images/tiles/flow-amc.jpg", "₹999", [
        pkg("mix", "Mixed devices", "₹999"),
        pkg("call", "Talk to us first", "₹0")
      ])
    ]
  }
};

const FALLBACK_SERVICE_META = {
  "Laptop Services": { slug: "laptop-repair", imageUrl: "/images/cat-laptop.jpg", startingPrice: "₹499" },
  "Apple Services": { slug: "macbook-repair", imageUrl: "/images/cat-macbook.jpg", startingPrice: "₹699" },
  "Computer Services": { slug: "computer-repair", imageUrl: "/images/cat-computer.jpg", startingPrice: "₹499" },
  "CCTV Services": { slug: "cctv-installation", imageUrl: "/images/cat-cctv.jpg", startingPrice: "₹999" },
  "Custom PC Build": { slug: "custom-pc-build", imageUrl: "/images/cat-pc.jpg", startingPrice: "₹1,499" },
  "Printer Services": { slug: "printer-repair", imageUrl: "/images/cat-printer.jpg", startingPrice: "₹399" },
  "Wifi Services": { slug: "wifi-repair", imageUrl: "/images/cat-wifi.jpg", startingPrice: "₹399" },
  "AMC Services": { slug: "amc-plans", imageUrl: "/images/cat-amc.jpg", startingPrice: "₹2,999" }
};

function slugifySeed(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

/**
 * Offline/seed-shaped CMS services for when Neon/DB is empty or over quota.
 * Keeps booking tiles (Screen, Battery, …) working without live CMS.
 */
export function buildFallbackPublishedServices() {
  return Object.entries(FLOW_SEED_CATALOG).map(([name, catalog], index) => {
    const meta = FALLBACK_SERVICE_META[name] || {};
    const tiles = Array.isArray(catalog.tiles) ? catalog.tiles : [];
    const subServices = tiles.map((row) => ({
      id: `fb-${slugifySeed(name)}-${slugifySeed(row.name)}`,
      name: row.name,
      slug: slugifySeed(row.name),
      imageUrl: row.imageUrl || "",
      price: row.price || "",
      duration: "",
      description: "",
      packages: Array.isArray(row.packages) ? row.packages : []
    }));
    return {
      id: `fb-${slugifySeed(name)}`,
      name,
      slug: meta.slug || slugifySeed(name),
      shortDescription: catalog.flowLead || "",
      fullDescription: catalog.flowLead || "",
      imageUrl: meta.imageUrl || "",
      imageAlt: name,
      iconUrl: "",
      startingPrice: meta.startingPrice || (tiles[0] && tiles[0].price) || "",
      duration: "",
      features: [],
      flow: {
        title: catalog.flowTitle || name,
        lead: catalog.flowLead || "",
        brandLabel: catalog.brandLabel || "Select option",
        brands: [],
        sections: [
          {
            title: "Popular packages",
            items: tiles.map((row) => ({
              id: slugifySeed(row.name),
              name: row.name,
              icon: slugifySeed(row.name).split("-")[0] || "other",
              image: row.imageUrl || "",
              issues: Array.isArray(row.packages)
                ? row.packages.map((pack) => ({
                    id: pack.id,
                    name: pack.name,
                    price: pack.price || "",
                    discount: Number(pack.discount) || 0,
                    duration: pack.duration || "",
                    badge: pack.badge || "",
                    rating: pack.rating || "",
                    reviews: pack.reviews || "",
                    imageUrl: pack.imageUrl || row.imageUrl || "",
                    description: pack.description || "",
                    features: Array.isArray(pack.features) ? pack.features : []
                  }))
                : []
            }))
          }
        ]
      },
      flowTitle: catalog.flowTitle || "",
      flowLead: catalog.flowLead || "",
      brandLabel: catalog.brandLabel || "",
      brandGroups: Array.isArray(catalog.brandGroups) ? catalog.brandGroups : [],
      choiceOptions: Array.isArray(catalog.choiceOptions) ? catalog.choiceOptions : [],
      available: true,
      showOnHomepage: true,
      status: "PUBLISHED",
      sortOrder: index,
      seoTitle: "",
      seoDescription: "",
      h1: "",
      h2: "",
      h3: "",
      canonicalUrl: "",
      noIndex: false,
      schemaJson: "",
      categoryId: null,
      category: null,
      subServices
    };
  });
}
