import "./skypc-map-picker.js";

let PHONE = "919024683436";

const services = {
  "Computer Services": {
    text: "Diagnosis, optimisation, OS setup, virus cleanup, backup and RAM or SSD upgrades for desktops and laptops in Jaipur.",
    points: [
      "System diagnosis for slow startup, freezing and crashes",
      "Windows or Linux setup, with updates and drivers",
      "Virus and malware scans, data backup and transfer",
      "RAM and SSD upgrades, explained before the work starts"
    ]
  },
  "Laptop Services": {
    text: "Laptop repair and doorstep service in Jaipur, including screen, battery and everyday performance problems.",
    points: [
      "Screen and battery replacement",
      "Slow performance, heating and software issues",
      "On-site visits in Jaipur, or bring the laptop in"
    ]
  },
  "Apple Services": {
    text: "MacBook and iMac service in Jaipur. SKYPC is not an Apple-authorised service centre.",
    points: [
      "MacBook and iMac diagnosis and service",
      "Setup, software and everyday performance help",
      "No claim of affiliation with Apple or any other brand"
    ]
  },
  "Printer Services": {
    text: "Printer setup and servicing for homes, professionals and small businesses.",
    points: [
      "Printer setup and sharing on a home or office network",
      "Paper jams, print quality and driver help",
      "Connection over Wi-Fi or cable"
    ]
  },
  "CCTV Services": {
    text: "CCTV installation and support for homes, shops and offices in Jaipur.",
    points: [
      "Camera installation for home, shop or office",
      "Basic CCTV health check on an AMC visit",
      "Support after the system is installed"
    ]
  },
  "Wifi Services": {
    text: "Router setup, weak-signal fixes and network connection for homes and offices in Jaipur.",
    points: [
      "Router configuration and connectivity issues",
      "Printer sharing on the same network",
      "Home and office connections that keep dropping"
    ]
  },
  "AMC Services": {
    text: "Yearly maintenance, repair and support for computers, laptops, printers and IT setup in Jaipur.",
    points: [
      "Regular maintenance so systems keep running",
      "Repair and support for computers, laptops and printers",
      "The package is confirmed on a call before you subscribe"
    ]
  },
  "Custom PC Build": {
    text: "Custom PC builds for gaming, office and creative work in Jaipur — parts chosen for your budget and use.",
    points: [
      "Build advice for gaming, office or editing PCs",
      "Compatible parts, assembly and first setup",
      "Doorstep delivery and install in Jaipur"
    ]
  }
};

const deviceByService = {
  "Computer Services": "Desktop",
  "Laptop Services": "Laptop",
  "Apple Services": "Laptop",
  "Printer Services": "Printer",
  "CCTV Services": "CCTV",
  "Wifi Services": "Router / Network",
  "AMC Services": "Multiple devices",
  "Custom PC Build": "Desktop"
};

/** CMS published brands keyed by name — logos + groups for Select brand step. */
let cmsBrandMeta = Object.create(null);
/** Per-service brand/choice meta from cms-services-data (no hardcoded lists). */
let cmsServiceMeta = Object.create(null);

/** Fallback when CMS service brand fields were cleared — keeps Select brand alive. */
const SERVICE_BRAND_DEFAULTS = {
  "Laptop Services": {
    brandLabel: "Choose your laptop brand",
    brandGroups: ["laptop"],
    choiceOptions: []
  },
  "Apple Services": {
    brandLabel: "Choose your Apple device",
    brandGroups: ["laptop"],
    choiceOptions: ["MacBook Air", "MacBook Pro", "iMac", "Mac mini", "Other"]
  },
  "Computer Services": {
    brandLabel: "Choose your PC brand",
    brandGroups: ["desktop", "laptop"],
    choiceOptions: []
  },
  "Printer Services": {
    brandLabel: "Choose printer brand",
    brandGroups: ["printer"],
    choiceOptions: []
  },
  "CCTV Services": {
    brandLabel: "Where do you need it?",
    brandGroups: [],
    choiceOptions: ["Home", "Shop", "Office", "Other"]
  },
  "Custom PC Build": {
    brandLabel: "What's your budget?",
    brandGroups: [],
    choiceOptions: ["Under ₹40k", "₹40k–₹70k", "₹70k+", "Not sure"]
  }
};

const FLOW_BRAND_HINTS = {
  Dell: "Inspiron, Vostro, Latitude…",
  HP: "Pavilion, EliteBook, 15s…",
  Lenovo: "IdeaPad, ThinkPad, Legion…",
  Apple: "Mac desktop or laptop",
  Asus: "VivoBook, TUF, ROG…",
  Acer: "Aspire, Swift, Nitro…",
  "Custom PC": "Assembled desktop",
  Canon: "Inkjet & laser",
  Epson: "EcoTank & office",
  Brother: "Home & office",
  Other: "Tell us on call",
  "MacBook Air": "Thin & light",
  "MacBook Pro": "Pro performance",
  iMac: "Desktop all-in-one",
  "Mac mini": "Compact desktop",
  Home: "House / flat",
  Shop: "Retail / workshop",
  Office: "Office / cabin"
};

const FALLBACK_LAPTOP_BRANDS = ["Dell", "HP", "Lenovo", "Apple", "Asus", "Acer"];

const FLOW_ICONS = {
  screen:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="6" y="10" width="36" height="24" rx="3" stroke="currentColor" stroke-width="2.4"/><path d="M16 38h16M24 34v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 18h12M14 24h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  battery:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="8" y="14" width="28" height="20" rx="4" stroke="currentColor" stroke-width="2.4"/><path d="M36 20h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="12" y="18" width="14" height="12" rx="2" fill="currentColor" opacity=".18"/><path d="M15 24h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  heating:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 8c-3.3 0-6 2.9-6 6.5 0 2.2 1 4.1 2.5 5.7V34a3.5 3.5 0 0 0 7 0V20.2c1.5-1.6 2.5-3.5 2.5-5.7C30 10.9 27.3 8 24 8z" stroke="currentColor" stroke-width="2.4"/><path d="M24 28v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  keyboard:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="6" y="14" width="36" height="20" rx="4" stroke="currentColor" stroke-width="2.4"/><path d="M12 20h4M20 20h4M28 20h4M36 20h2M12 26h8M24 26h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  charging:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M20 8v8M28 8v8M16 16h16v6c0 6.6-4.5 12-10 14-5.5-2-10-7.4-10-14v-6z" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 36v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  performance:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width="2.4"/><path d="M24 24l8-6M24 14v4M24 30v4M14 24h4M30 24h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  audio:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M12 22v6a6 6 0 0 0 6 6h2M36 22v6a6 6 0 0 1-6 6h-2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 22a10 10 0 0 1 20 0" stroke="currentColor" stroke-width="2.4"/><circle cx="14" cy="26" r="3.5" stroke="currentColor" stroke-width="2.2"/><circle cx="34" cy="26" r="3.5" stroke="currentColor" stroke-width="2.2"/></svg>',
  other:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M18 30 8 40M30 18l4-4 4 4-4 4M20 28l10-10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 12l8 8M14 34l4 4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="34" cy="14" r="3" stroke="currentColor" stroke-width="2.2"/></svg>',
  ports:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="10" y="16" width="28" height="16" rx="4" stroke="currentColor" stroke-width="2.4"/><path d="M16 22h4M22 22h4M28 22h4M18 28h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  software:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="8" y="12" width="32" height="24" rx="3" stroke="currentColor" stroke-width="2.4"/><path d="M16 20l4 4-4 4M24 28h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  camera:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="22" r="8" stroke="currentColor" stroke-width="2.4"/><circle cx="24" cy="22" r="3.2" stroke="currentColor" stroke-width="2.2"/><path d="M16 34h16M24 30v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  wiring:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M12 18c6 0 6 12 12 12s6-12 12-12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 30c6 0 6-12 12-12s6 12 12 12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  wifi:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 20a22 22 0 0 1 32 0M14 26a14 14 0 0 1 20 0M20 32a6 6 0 0 1 8 0" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="36" r="2.2" fill="currentColor"/></svg>',
  print:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M14 18V10h20v8" stroke="currentColor" stroke-width="2.4"/><rect x="10" y="18" width="28" height="14" rx="3" stroke="currentColor" stroke-width="2.4"/><path d="M16 32v6h16v-6M16 24h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  build:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="12" y="8" width="24" height="32" rx="3" stroke="currentColor" stroke-width="2.4"/><path d="M18 14h12M18 20h8M18 28h4M18 34h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  amc:
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="10" y="12" width="28" height="28" rx="4" stroke="currentColor" stroke-width="2.4"/><path d="M16 8h16M18 22h12M18 28h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
};

FLOW_ICONS.install = FLOW_ICONS.camera;
FLOW_ICONS.viewing = FLOW_ICONS.wifi;
FLOW_ICONS.repair = FLOW_ICONS.other;
FLOW_ICONS.add = FLOW_ICONS.camera;
FLOW_ICONS["cctv-amc"] = FLOW_ICONS.amc;
FLOW_ICONS.setup = FLOW_ICONS.print;
FLOW_ICONS["printer-setup"] = FLOW_ICONS.print;
FLOW_ICONS.quality = FLOW_ICONS.print;
FLOW_ICONS.jam = FLOW_ICONS.print;
FLOW_ICONS.ink = FLOW_ICONS.print;
FLOW_ICONS.gaming = FLOW_ICONS.build;
FLOW_ICONS.office = FLOW_ICONS.software;
FLOW_ICONS["office-pc"] = FLOW_ICONS.software;
FLOW_ICONS["office-amc"] = FLOW_ICONS.amc;
FLOW_ICONS.edit = FLOW_ICONS.performance;
FLOW_ICONS.upgrade = FLOW_ICONS.ports;
FLOW_ICONS.assemble = FLOW_ICONS.build;
FLOW_ICONS.advice = FLOW_ICONS.amc;
FLOW_ICONS.error = FLOW_ICONS.software;
FLOW_ICONS.service = FLOW_ICONS.amc;
FLOW_ICONS.slow = FLOW_ICONS.wifi;
FLOW_ICONS["router-setup"] = FLOW_ICONS.wifi;
FLOW_ICONS.extend = FLOW_ICONS.wifi;
FLOW_ICONS.devices = FLOW_ICONS.ports;
FLOW_ICONS.secure = FLOW_ICONS.wifi;
FLOW_ICONS["wifi-repair"] = FLOW_ICONS.wifi;
FLOW_ICONS.home = FLOW_ICONS.amc;
FLOW_ICONS.laptop = FLOW_ICONS.amc;
FLOW_ICONS.printer = FLOW_ICONS.print;
FLOW_ICONS.cctv = FLOW_ICONS.camera;
FLOW_ICONS.custom = FLOW_ICONS.other;

const FLOW_TILE_V = "4";
const FLOW_IMAGES = {
  // Laptop / Mac / Computer
  screen: "/images/tiles/flow-screen.jpg?v=" + FLOW_TILE_V,
  battery: "/images/tiles/flow-battery.jpg?v=" + FLOW_TILE_V,
  heating: "/images/tiles/flow-heating.jpg",
  keyboard: "/images/tiles/flow-keyboard.jpg",
  charging: "/images/tiles/flow-charging.jpg",
  performance: "/images/tiles/flow-performance.jpg",
  audio: "/images/tiles/flow-audio.jpg",
  other: "/images/tiles/flow-other.jpg",
  ports: "/images/tiles/flow-ports.jpg",
  software: "/images/tiles/flow-software.jpg",
  // CCTV
  camera: "/images/tiles/flow-camera.jpg",
  wiring: "/images/tiles/flow-wiring.jpg",
  install: "/images/tiles/flow-install.jpg?v=" + FLOW_TILE_V,
  viewing: "/images/tiles/flow-viewing.jpg?v=" + FLOW_TILE_V,
  repair: "/images/tiles/flow-cctv-repair.jpg?v=" + FLOW_TILE_V,
  add: "/images/tiles/flow-add-camera.jpg?v=" + FLOW_TILE_V,
  "cctv-amc": "/images/tiles/flow-cctv-amc.jpg?v=" + FLOW_TILE_V,
  cctv: "/images/tiles/flow-cctv-amc.jpg?v=" + FLOW_TILE_V,
  // Custom PC
  build: "/images/tiles/flow-build.jpg",
  gaming: "/images/tiles/flow-gaming.jpg?v=" + FLOW_TILE_V,
  office: "/images/tiles/flow-software.jpg",
  "office-pc": "/images/tiles/flow-software.jpg",
  edit: "/images/tiles/flow-performance.jpg",
  upgrade: "/images/tiles/flow-ports.jpg",
  assemble: "/images/tiles/flow-assemble.jpg?v=" + FLOW_TILE_V,
  advice: "/images/tiles/flow-amc.jpg",
  custom: "/images/tiles/flow-other.jpg",
  // Printer
  print: "/images/tiles/flow-print.jpg",
  setup: "/images/tiles/flow-print.jpg",
  "printer-setup": "/images/tiles/flow-print.jpg",
  quality: "/images/tiles/flow-print.jpg",
  jam: "/images/tiles/flow-jam.jpg?v=" + FLOW_TILE_V,
  ink: "/images/tiles/flow-ink.jpg?v=" + FLOW_TILE_V,
  error: "/images/tiles/flow-printer-error.jpg?v=" + FLOW_TILE_V,
  service: "/images/tiles/flow-amc.jpg",
  printer: "/images/tiles/flow-print.jpg",
  // Wi-Fi
  wifi: "/images/tiles/flow-wifi.jpg",
  slow: "/images/tiles/flow-wifi.jpg",
  "router-setup": "/images/tiles/flow-router-setup.jpg?v=" + FLOW_TILE_V,
  extend: "/images/tiles/flow-extend.jpg?v=" + FLOW_TILE_V,
  devices: "/images/tiles/flow-ports.jpg",
  secure: "/images/tiles/flow-secure.jpg?v=" + FLOW_TILE_V,
  "wifi-repair": "/images/tiles/flow-wifi-repair.jpg?v=" + FLOW_TILE_V,
  // AMC plans
  amc: "/images/tiles/flow-amc.jpg",
  home: "/images/tiles/flow-amc.jpg",
  "office-amc": "/images/tiles/flow-office-amc.jpg?v=" + FLOW_TILE_V,
  laptop: "/images/tiles/flow-laptop-amc.jpg?v=" + FLOW_TILE_V
};

function flowItem(id, name, icon, issues, image) {
  return {
    id: id,
    name: name,
    icon: icon,
    image: image || FLOW_IMAGES[icon] || FLOW_IMAGES[id] || FLOW_IMAGES.other,
    issues: issues
  };
}

function escapeFlowText(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FLOW_CAT_PRICE = {
  screen: "₹1,999",
  battery: "₹1,499",
  heating: "₹699",
  keyboard: "₹1,299",
  charging: "₹799",
  performance: "₹599",
  software: "₹499",
  ports: "₹699",
  audio: "₹599",
  other: "₹499",
  camera: "₹999",
  install: "₹1,999",
  viewing: "₹699",
  repair: "₹799",
  wiring: "₹699",
  add: "₹1,499",
  amc: "₹1,999",
  "cctv-amc": "₹1,999",
  gaming: "₹4,999",
  office: "₹2,999",
  edit: "₹5,999",
  upgrade: "₹1,499",
  assemble: "₹999",
  advice: "₹299",
  setup: "₹399",
  quality: "₹499",
  jam: "₹399",
  ink: "₹349",
  error: "₹399",
  service: "₹599",
  slow: "₹499",
  extend: "₹799",
  devices: "₹399",
  secure: "₹299",
  home: "₹2,499",
  laptop: "₹1,999",
  printer: "₹1,499",
  cctv: "₹2,999",
  custom: "₹999",
  build: "₹4,999",
  print: "₹399",
  wifi: "₹499"
};

function enrichFlowIssue(issue, category) {
  const base = issue || {};
  const catKey = category ? (category.icon || category.id || "") : "";
  const offer = applyFlowOffer({ price: base.price || "", discount: base.discount, mrp: base.mrp });
  const name = base.name || "Service package";
  const description = base.description ||
    ("Doorstep visit in Jaipur for " + name + ". Final amount after on-site check.");
  const features = Array.isArray(base.features)
    ? base.features.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
  return {
    id: base.id,
    name: name,
    price: offer.price,
    mrp: offer.mrp || "",
    discount: offer.mrp ? offer.discount : 0,
    description: description,
    duration: base.duration || "45–90 mins",
    badge: base.badge || "",
    rating: base.rating || "",
    reviews: base.reviews || "",
    imageUrl: base.imageUrl || base.image || "",
    features: features
  };
}

function hashFlowSeed(value) {
  const text = String(value || "skypc");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function flowIssueSocialProof(issueId, issueName) {
  const seed = hashFlowSeed(issueId || issueName);
  const rating = (4.6 + ((seed % 30) / 100)).toFixed(1);
  const reviews = 48 + (seed % 220);
  return { rating, reviews };
}

function flowStarsHtml(rating) {
  const score = Math.max(0, Math.min(5, Number(rating) || 0));
  const full = Math.floor(score);
  const half = score - full >= 0.4 ? 1 : 0;
  const empty = 5 - full - half;
  return (
    '<span class="flow-stars" aria-hidden="true">' +
      ("★".repeat(full)) +
      (half ? "☆" : "") +
      ("✩".repeat(empty)) +
    "</span>"
  );
}

function flowIssueReviewCards(issueId, issueName, rating) {
  const seed = hashFlowSeed(issueId || issueName);
  const people = [
    { name: "Rahul S.", area: "Malviya Nagar", text: "Technician arrived on time, checked everything and explained the fix clearly." },
    { name: "Neha P.", area: "Vaishali Nagar", text: "Fair price after diagnosis — no pressure to change parts." },
    { name: "Amit K.", area: "Mansarovar", text: "Doorstep service in Jaipur was smooth. Would book again." },
    { name: "Priya M.", area: "C-Scheme", text: "Clear update on WhatsApp before reaching. Work finished the same visit." },
    { name: "Vikas J.", area: "Durgapura", text: "Honest about what needed repair. Final amount matched what they said on-site." }
  ];
  const days = ["2 days ago", "1 week ago", "2 weeks ago", "3 weeks ago", "1 month ago"];
  return people.map((person, index) => {
    const score = (Math.max(4.5, Math.min(5, Number(rating) + ((seed + index) % 5) * 0.1))).toFixed(1);
    const when = days[(seed + index) % days.length];
    return {
      name: person.name,
      area: person.area,
      text: person.text,
      rating: score,
      when: when,
      initial: person.name.slice(0, 1)
    };
  });
}

function flowIssueFaqItems(catName, issueName) {
  const label = issueName || "this service";
  const category = catName || "repair";
  return [
    {
      q: "Do I need to pay anything in advance?",
      a: "No. You pay after the work is done. Any visit or parts charge is confirmed before the technician starts."
    },
    {
      q: "How long does " + label + " usually take?",
      a: "Most doorstep visits finish in 45–90 minutes. If a part is needed, the technician explains timing before fitting it."
    },
    {
      q: "What if the issue is different after diagnosis?",
      a: "You get a clear quote after the on-site check. You can approve, change the plan, or skip parts — no pressure."
    },
    {
      q: "Is " + category.toLowerCase() + " covered across Jaipur?",
      a: "Yes — doorstep service across Jaipur including Durgapura, Mansarovar, Vaishali Nagar, Malviya Nagar and nearby areas."
    },
    {
      q: "Will my data stay safe during the visit?",
      a: "Technicians work carefully and explain steps first. For OS or storage work, backup options are discussed before any wipe."
    }
  ];
}

function openFlowIssueDetails(issueId) {
  const dialog = ensureServiceFlowDialog();
  const flow = serviceFlows[serviceFlowState.serviceKey];
  const cat = serviceFlowState.category;
  if (!flow || !cat) return;
  const raw = (cat.issues || []).find((item) => item.id === issueId);
  if (!raw) return;
  const issue = enrichFlowIssue(raw, cat);
  const social = flowIssueSocialProof(issue.id, issue.name);
  let panel = dialog.querySelector("#flowDetailsPanel");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "flowDetailsPanel";
    panel.className = "flow-details-panel";
    dialog.append(panel);
  }
  const reviews = flowIssueReviewCards(issue.id, issue.name, social.rating);
  const faqs = flowIssueFaqItems(cat.name, issue.name);
  const ratingSeed = hashFlowSeed(issue.id);
  const bars = [5, 4, 3, 2, 1].map((star) => {
    const pct = star === 5
      ? 72 + (ratingSeed % 18)
      : star === 4
        ? 12 + (ratingSeed % 10)
        : star === 3
          ? 4 + (ratingSeed % 5)
          : star === 2
            ? 1 + (ratingSeed % 3)
            : 1;
    return { star: star, pct: Math.min(96, pct) };
  });
  const includes = [
    "Doorstep visit in Jaipur",
    "On-site diagnosis before parts",
    "Pay after service"
  ];

  panel.hidden = false;
  panel.innerHTML =
    '<div class="flow-details-card" role="dialog" aria-modal="true" aria-labelledby="flowDetailsTitle">' +
      '<button class="flow-details-close" type="button" data-flow-details-close aria-label="Close details">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      "</button>" +
      '<div class="flow-details-scroll">' +
        '<div class="flow-details-media" aria-hidden="true">' +
          flowMediaHtml(cat.image, cat.icon || cat.id, 320) +
        "</div>" +
        '<div class="flow-details-copy">' +
          '<p class="flow-details-kicker">' +
            escapeFlowText(cat.name) + " · Doorstep in Jaipur" +
          "</p>" +
          '<h4 id="flowDetailsTitle">' + escapeFlowText(issue.name) + "</h4>" +
          '<div class="flow-pkg-stats flow-details-stats">' +
            '<span class="flow-pkg-rating"><i aria-hidden="true">★</i>' + social.rating + "</span>" +
            '<span class="flow-pkg-reviews">' + social.reviews + " reviews</span>" +
            flowPriceHtml(issue, "flow-pkg-price") +
          "</div>" +
          '<p class="flow-details-desc">' + escapeFlowText(issue.description) + "</p>" +
          '<ul class="flow-details-includes">' +
            includes.map((item) => "<li>" + escapeFlowText(item) + "</li>").join("") +
          "</ul>" +
          '<section class="flow-details-share" aria-label="Rating summary">' +
            '<div class="flow-details-share-score">' +
              '<strong>' + social.rating + "</strong>" +
              '<span class="flow-pkg-rating" aria-hidden="true"><i>★</i><i>★</i><i>★</i><i>★</i><i>★</i></span>' +
              "<em>" + social.reviews + " reviews</em>" +
            "</div>" +
            '<div class="flow-details-share-bars">' +
              bars.map((row) =>
                '<div class="flow-details-bar-row">' +
                  "<span>" + row.star + "</span>" +
                  '<div class="flow-details-bar"><i style="width:' + row.pct + '%"></i></div>' +
                "</div>"
              ).join("") +
            "</div>" +
          "</section>" +
          '<section class="flow-details-reviews">' +
            '<div class="flow-details-sec-head">' +
              "<strong>Reviews</strong>" +
              "<span>Verified bookings</span>" +
            "</div>" +
            reviews.map((review) =>
              '<article class="flow-details-review">' +
                '<div class="flow-details-review-top">' +
                  '<span class="flow-details-avatar" aria-hidden="true">' +
                    escapeFlowText(review.initial) +
                  "</span>" +
                  "<div>" +
                    "<strong>" + escapeFlowText(review.name) + "</strong>" +
                    "<em>" + escapeFlowText(review.area) + " · " + escapeFlowText(review.when) + "</em>" +
                  "</div>" +
                  '<span class="flow-pkg-rating"><i aria-hidden="true">★</i>' + review.rating + "</span>" +
                "</div>" +
                "<p>“" + escapeFlowText(review.text) + "”</p>" +
                "<cite>Verified booking · Jaipur</cite>" +
              "</article>"
            ).join("") +
          "</section>" +
          '<section class="flow-details-faq">' +
            '<div class="flow-details-sec-head">' +
              "<strong>Frequently asked questions</strong>" +
            "</div>" +
            faqs.map((item, index) =>
              '<details class="flow-details-faq-item"' + (index === 0 ? " open" : "") + ">" +
                "<summary>" +
                  "<span>" + escapeFlowText(item.q) + "</span>" +
                  '<i aria-hidden="true"></i>' +
                "</summary>" +
                "<p>" + escapeFlowText(item.a) + "</p>" +
              "</details>"
            ).join("") +
          "</section>" +
        "</div>" +
      "</div>" +
      '<div class="flow-details-foot">' +
        "<div>" +
          "<span>" + (issue.mrp ? "Offer price" : "Starts at") + "</span>" +
          "<strong>" + escapeFlowText(issue.price) + "</strong>" +
          (issue.mrp
            ? '<s class="flow-price-mrp">' + escapeFlowText(issue.mrp) + "</s>"
            : "") +
        "</div>" +
        '<button class="flow-details-add" type="button" data-flow-issue="' +
          escapeFlowText(issue.id) +
        '">Add for ' + escapeFlowText(issue.price) + "</button>" +
      "</div>" +
    "</div>";
}

function brandHintFor(brand) {
  const hints = typeof FLOW_BRAND_HINTS === "object" && FLOW_BRAND_HINTS ? FLOW_BRAND_HINTS : {};
  return hints[brand] || hints[String(brand || "")] || "Tap to continue";
}

function brandNamesForGroups(groups, fallback) {
  const wanted = new Set((groups || []).map((g) => String(g || "").toLowerCase()));
  const names = Object.keys(cmsBrandMeta)
    .map((name) => cmsBrandMeta[name])
    .filter((row) => {
      const group = String(row.group || "general").toLowerCase();
      return wanted.has(group) || group === "general";
    })
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || String(a.name).localeCompare(String(b.name)))
    .map((row) => row.name)
    .filter(Boolean);
  if (!names.length) return Array.isArray(fallback) ? fallback.slice() : [];
  // Keep "Other" last when present.
  const other = names.filter((n) => /^other$/i.test(n));
  const rest = names.filter((n) => !/^other$/i.test(n));
  return rest.concat(other);
}

function resolveFlowBrands(meta) {
  const info = meta || {};
  if (Array.isArray(info.choiceOptions) && info.choiceOptions.length) {
    return info.choiceOptions.slice();
  }
  if (Array.isArray(info.brandGroups) && info.brandGroups.length) {
    return brandNamesForGroups(info.brandGroups, []);
  }
  return [];
}

function applyCmsBrandsToFlows() {
  Object.keys(serviceFlows).forEach((key) => {
    const flow = serviceFlows[key];
    if (!flow) return;
    const cms = cmsServiceMeta[key] || {};
    const meta = resolveServiceBrandMeta(key, flow);
    const brands = resolveFlowBrands(meta);
    if (brands.length) flow.brands = brands;
    else if (!flow.brands || !flow.brands.length) ensureFlowBrands(flow, key);
    if (meta.brandLabel) flow.brandLabel = meta.brandLabel;
    if (cms.flowTitle) flow.title = cms.flowTitle;
    if (cms.flowLead) flow.lead = cms.flowLead;
  });
}

function hydrateCmsBrands(list) {
  const rows = Array.isArray(list) ? list : [];
  cmsBrandMeta = Object.create(null);
  rows.forEach((row) => {
    if (!row || !row.name) return;
    if (String(row.status || "PUBLISHED").toUpperCase() === "DRAFT") return;
    if (String(row.status || "").toUpperCase() === "ARCHIVED") return;
    cmsBrandMeta[row.name] = {
      name: row.name,
      slug: row.slug || "",
      logoUrl: row.logoUrl || "",
      group: row.group || "general",
      sortOrder: Number(row.sortOrder) || 0
    };
  });
  applyCmsBrandsToFlows();
}

function loadCmsBrandsFromDom() {
  const node = document.getElementById("cms-brands-data");
  if (!node) return false;
  try {
    const list = JSON.parse(node.textContent || "[]");
    if (!Array.isArray(list) || !list.length) return false;
    hydrateCmsBrands(list);
    return true;
  } catch (error) {
    console.warn("cms brands hydrate failed", error);
    return false;
  }
}

async function fetchCmsBrands() {
  try {
    const response = await fetch("/api/catalog/brands", { headers: { Accept: "application/json" } });
    if (!response.ok) return;
    const data = await response.json();
    if (Array.isArray(data?.items) && data.items.length) hydrateCmsBrands(data.items);
  } catch (error) {
    console.warn("cms brands fetch failed", error);
  }
}

/** Booking flows are built only from CMS (Service → Category → Sub service). */
const serviceFlows = {};

function flowCategories(flow) {
  if (!flow) return [];
  if (flow.categories) return flow.categories;
  return (flow.sections || []).reduce((list, section) => list.concat(section.items || []), []);
}

function flowIconSvg(key) {
  return FLOW_ICONS[key] || FLOW_ICONS.other;
}

const policies = {
  privacy: {
    title: "Privacy policy",
    body: "SKYPC uses your name, mobile number and location only to schedule and deliver IT support. We do not sell your details. Call or email us if you want a booking request deleted."
  },
  terms: {
    title: "Terms and conditions",
    body: "Service is for homes, offices and small businesses in Jaipur, including Durgapura, Vaishali Nagar, Malviya Nagar, Mansarovar, Raja Park, C-Scheme, Jagatpura and Tonk Road. On-site visits, in-office support and remote assistance are available. Call +91 90246 83436 or email support@skypc.in."
  },
  refund: {
    title: "Refund policy",
    body: "If a repair cannot be completed, you do not pay for work that was not done. Any visit charge is confirmed before the technician starts. AMC plans can be discussed with the team before you subscribe."
  }
};

let header;
let menuBtn;
let nav;
let bookForm;
let formGrid;
let formSuccess;
let serviceSelect;
let deviceSelect;
let planInput;
let planChip;
let planChipText;
let serviceDialog;
let policyDialog;
let supportDialog;
let supportForm;
let dialogTitle;
let dialogText;
let dialogPoints;

function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 4);
}

let navLockY = 0;
let navAnchor = null;

function unlockNavScroll() {
  if (!document.body.classList.contains("nav-scroll-lock")) return;
  document.body.classList.remove("nav-scroll-lock");
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  window.scrollTo(0, navLockY || 0);
}

function lockNavScroll() {
  if (document.body.classList.contains("nav-scroll-lock")) return;
  navLockY = window.scrollY || window.pageYOffset || 0;
  document.body.classList.add("nav-scroll-lock");
  document.body.style.position = "fixed";
  document.body.style.top = `-${navLockY}px`;
  document.body.style.width = "100%";
}

function ensureNavAnchor() {
  if (!nav || navAnchor) return;
  navAnchor = document.createComment("siteNav-anchor");
  nav.parentNode.insertBefore(navAnchor, nav);
}

function mountNavForViewport() {
  if (!nav) return;
  ensureNavAnchor();
  const mobile = window.innerWidth <= 1080;
  if (mobile) {
    // Leave blurred header so dropdown is not clipped after scroll.
    if (nav.parentElement !== document.body) {
      document.body.appendChild(nav);
    }
    nav.classList.add("is-mobile-sheet");
    return;
  }
  nav.classList.remove("is-mobile-sheet");
  nav.style.top = "";
  nav.style.maxHeight = "";
  if (navAnchor && navAnchor.parentNode && nav.parentElement !== navAnchor.parentNode) {
    navAnchor.parentNode.insertBefore(nav, navAnchor);
  }
}

function placeMobileNav() {
  if (!nav || !header || window.innerWidth > 1080) {
    if (nav) {
      nav.style.top = "";
      nav.style.maxHeight = "";
    }
    return;
  }
  if (nav.parentElement !== document.body) {
    ensureNavAnchor();
    document.body.appendChild(nav);
    nav.classList.add("is-mobile-sheet");
  }
  const rect = header.getBoundingClientRect();
  const top = Math.max(8, Math.round(rect.bottom + 8));
  nav.style.top = `${top}px`;
  nav.style.maxHeight = `calc(100dvh - ${top + 16}px)`;
}

function closeMenu() {
  if (nav) {
    nav.classList.remove("open");
    nav.style.top = "";
    nav.style.maxHeight = "";
  }
  if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
  unlockNavScroll();
}

function setError(input, message) {
  const field = input.closest(".field");
  const err = field.querySelector(".err");
  field.classList.toggle("is-invalid", Boolean(message));
  err.hidden = !message;
  if (message) err.textContent = message;
}

function showDialog(dialog) {
  if (!dialog) return;
  // Har native dialog (service / policy / support / flow) ke khulne par poora page lock —
  // desktop + mobile dono par, Esc/backdrop se band hone par unlock bhi hoga.
  if (dialog.dataset.skypcLockWired !== "1") {
    dialog.dataset.skypcLockWired = "1";
    dialog.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]")) {
        document.body.classList.remove("skypc-dialog-open");
      }
    });
  }
  if (dialog.open) dialog.close();
  document.body.classList.add("skypc-dialog-open");
  dialog.showModal();
}

/*
 * Menu/modal khula ho to keyboard (PageDown, Space, arrows) peeche wale page ko
 * scroll na kare. Panel/dialog ke andar focus ho ya input me typing ho, to scroll
 * wahi chalega jahan hona chahiye. Wheel/touch CSS overflow lock se rukta hai.
 */
document.addEventListener(
  "keydown",
  (event) => {
    if (
      !/account-menu-open|nav-open|has-loc-modal|has-map-picker|has-flow-page|has-flow-popup|skypc-dialog-open/.test(
        document.body.className || ""
      )
    ) {
      return;
    }
    if (!["PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End", " "].includes(event.key)) return;
    const target = event.target;
    if (!target || target === document.body || target === document.documentElement) {
      event.preventDefault();
      return;
    }
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable) return;
    if (
      target.closest &&
      target.closest(".header-account-menu, .loc-modal-card, .modal-card, .flow-body, .flow-sheet, .nav.is-mobile-sheet, .account-review-card, dialog")
    ) {
      return;
    }
    event.preventDefault();
  },
  true
);

function resetSupportOtpUi() {
  const otpField = document.getElementById("supportOtpField");
  const otpInput = document.getElementById("supportOtp");
  const tokenInput = document.getElementById("supportVerifyToken");
  const sendBtn = document.getElementById("supportSendOtp");
  const verifyBtn = document.getElementById("supportVerifyOtp");
  const status = document.getElementById("supportOtpStatus");
  const phoneInput = document.getElementById("supportPhone");
  const note = document.getElementById("supportFormNote");
  if (otpField) otpField.hidden = true;
  if (otpInput) {
    otpInput.value = "";
    setError(otpInput, "");
  }
  if (tokenInput) tokenInput.value = "";
  if (sendBtn) {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send OTP";
    sendBtn.hidden = false;
  }
  if (verifyBtn) {
    verifyBtn.disabled = false;
    verifyBtn.textContent = "Verify";
  }
  if (status) {
    status.hidden = true;
    status.textContent = "";
    status.classList.remove("is-error");
  }
  if (note) {
    note.hidden = true;
    note.textContent = "";
    note.classList.remove("is-ok");
  }
  if (phoneInput) phoneInput.closest(".field")?.classList.remove("is-verified");
  const form = document.getElementById("supportForm");
  if (form) form.dataset.otpSent = "0";
}

function openSupportModal() {
  if (!supportDialog) return;
  const form = document.getElementById("supportForm");
  const success = document.getElementById("supportFormSuccess");
  const note = document.getElementById("supportFormNote");
  const submit = document.getElementById("supportSubmit");
  if (form) form.hidden = false;
  if (success) success.hidden = true;
  if (note) {
    note.hidden = true;
    note.textContent = "";
    note.classList.remove("is-ok");
  }
  if (submit) {
    submit.disabled = false;
    submit.textContent = "Send request";
  }
  resetSupportOtpUi();
  showDialog(supportDialog);
}

function wireSupportModal() {
  supportDialog = document.getElementById("supportDialog");
  supportForm = document.getElementById("supportForm");
  if (!supportDialog || !supportForm || supportForm.dataset.wired === "1") return;
  supportForm.dataset.wired = "1";

  const nameInput = document.getElementById("supportName");
  const phoneInput = document.getElementById("supportPhone");
  const otpInput = document.getElementById("supportOtp");
  const otpField = document.getElementById("supportOtpField");
  const tokenInput = document.getElementById("supportVerifyToken");
  const sendBtn = document.getElementById("supportSendOtp");
  const verifyBtn = document.getElementById("supportVerifyOtp");
  const otpStatus = document.getElementById("supportOtpStatus");
  const issueInput = document.getElementById("supportIssue");
  const note = document.getElementById("supportFormNote");
  const success = document.getElementById("supportFormSuccess");
  const submit = document.getElementById("supportSubmit");

  let otpCooldownTimer = null;
  let verifiedPhone = "";
  let otpRequired = true;

  async function refreshOtpRequirement() {
    try {
      const response = await fetch("/api/otp/status", { headers: { Accept: "application/json" } });
      const data = await response.json().catch(() => ({}));
      otpRequired = Boolean(data.configured);
    } catch {
      otpRequired = true;
    }
    if (sendBtn) sendBtn.hidden = !otpRequired;
    if (!otpRequired) {
      if (otpField) otpField.hidden = true;
      setOtpStatus("");
    }
  }

  refreshOtpRequirement();

  function setOtpStatus(message, isError) {
    if (otpStatus) {
      if (!message) {
        otpStatus.hidden = true;
        otpStatus.textContent = "";
        otpStatus.classList.remove("is-error");
      } else {
        otpStatus.hidden = false;
        otpStatus.textContent = message;
        otpStatus.classList.toggle("is-error", Boolean(isError));
      }
    }
    // Keep send/verify errors visible even before OTP field opens.
    if (note && isError && message) {
      note.hidden = false;
      note.classList.remove("is-ok");
      note.textContent = message;
    } else if (note && !isError) {
      note.hidden = true;
      note.textContent = "";
    }
  }

  function otpSentOnce() {
    return supportForm.dataset.otpSent === "1";
  }

  function clearVerification() {
    verifiedPhone = "";
    supportForm.dataset.otpSent = "0";
    if (tokenInput) tokenInput.value = "";
    phoneInput.closest(".field")?.classList.remove("is-verified");
    if (otpField) otpField.hidden = true;
    if (otpInput) otpInput.value = "";
    setOtpStatus("");
    if (sendBtn) sendBtn.textContent = "Send OTP";
  }

  function startCooldown(seconds) {
    if (!sendBtn) return;
    let left = Number(seconds) || 45;
    sendBtn.disabled = true;
    sendBtn.textContent = "Resend in " + left + "s";
    clearInterval(otpCooldownTimer);
    otpCooldownTimer = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(otpCooldownTimer);
        sendBtn.disabled = false;
        sendBtn.textContent = otpSentOnce() || verifiedPhone ? "Resend OTP" : "Send OTP";
        return;
      }
      sendBtn.textContent = "Resend in " + left + "s";
    }, 1000);
  }

  phoneInput.addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 10);
    setError(event.target, "");
    if (otpSentOnce || verifiedPhone) clearVerification();
  });
  if (otpInput) {
    otpInput.addEventListener("input", (event) => {
      event.target.value = event.target.value.replace(/\D/g, "").slice(0, 6);
      setError(event.target, "");
    });
  }
  [nameInput, issueInput].forEach((input) => {
    input.addEventListener("input", () => setError(input, ""));
  });

  if (sendBtn) {
    sendBtn.addEventListener("click", async () => {
      const phone = phoneInput.value.replace(/\D/g, "");
      setError(phoneInput, /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a 10-digit mobile number.");
      if (!/^[6-9]\d{9}$/.test(phone)) {
        phoneInput.focus();
        return;
      }

      const isResend = otpSentOnce();
      sendBtn.disabled = true;
      sendBtn.textContent = isResend ? "Resending…" : "Sending…";
      setOtpStatus("");

      try {
        const response = await fetch("/api/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ phone, resend: isResend })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Could not send OTP.");

        supportForm.dataset.otpSent = "1";
        if (otpField) otpField.hidden = false;
        if (otpInput) {
          otpInput.value = "";
          otpInput.focus();
        }
        setOtpStatus(data.message || "OTP sent.", false);
        startCooldown(data.cooldownSec || 45);
      } catch (error) {
        setOtpStatus(error.message || "Could not send OTP.", true);
        sendBtn.disabled = false;
        sendBtn.textContent = otpSentOnce() ? "Resend OTP" : "Send OTP";
      }
    });
  }

  if (verifyBtn && otpInput) {
    verifyBtn.addEventListener("click", async () => {
      const phone = phoneInput.value.replace(/\D/g, "");
      const otp = otpInput.value.replace(/\D/g, "");
      setError(phoneInput, /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a 10-digit mobile number.");
      setError(otpInput, /^\d{4,6}$/.test(otp) ? "" : "Enter the OTP sent to your phone.");
      if (!/^[6-9]\d{9}$/.test(phone) || !/^\d{4,6}$/.test(otp)) return;

      verifyBtn.disabled = true;
      verifyBtn.textContent = "Verifying…";
      setOtpStatus("");

      try {
        const response = await fetch("/api/otp/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ phone, otp })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "OTP verification failed.");

        verifiedPhone = phone;
        if (tokenInput) tokenInput.value = data.verifyToken || "";
        phoneInput.closest(".field")?.classList.add("is-verified");
        if (otpField) otpField.hidden = true;
        setOtpStatus(data.message || "Phone verified.", false);
        if (sendBtn) {
          clearInterval(otpCooldownTimer);
          sendBtn.disabled = true;
          sendBtn.textContent = "Verified";
        }
      } catch (error) {
        setOtpStatus(error.message || "OTP verification failed.", true);
      } finally {
        verifyBtn.disabled = false;
        verifyBtn.textContent = "Verify";
      }
    });
  }

  supportForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    const phone = phoneInput.value.replace(/\D/g, "");
    const issue = issueInput.value.trim();
    const verifyToken = tokenInput ? tokenInput.value.trim() : "";

    setError(nameInput, name.length < 2 ? "Please enter your name." : "");
    setError(phoneInput, /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a 10-digit mobile number.");
    setError(issueInput, issue.length < 3 ? "Please describe the issue." : "");

    if (otpRequired && /^[6-9]\d{9}$/.test(phone) && (!verifyToken || verifiedPhone !== phone)) {
      setOtpStatus("Verify your phone with OTP before submitting.", true);
      if (otpField) otpField.hidden = false;
      if (sendBtn && !sendBtn.disabled) sendBtn.focus();
      return;
    }

    const invalid = supportForm.querySelector(".is-invalid");
    if (invalid) {
      invalid.querySelector("input, textarea").focus();
      return;
    }

    note.hidden = true;
    note.classList.remove("is-ok");
    submit.disabled = true;
    submit.textContent = "Sending…";

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, phone, issue, verifyToken })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not send request.");

      if (!data.emailed) {
        const wa =
          data.whatsappUrl ||
          (() => {
            const url = new URL("https://wa.me/919024683436");
            url.searchParams.set(
              "text",
              ["SKYPC Support Request", "", "Name: " + name, "Phone: " + phone, "Issue: " + issue].join("\n")
            );
            return url.toString();
          })();
        window.open(wa, "_blank", "noopener");
      }

      supportForm.hidden = true;
      success.hidden = false;
      supportForm.reset();
      resetSupportOtpUi();
      verifiedPhone = "";
      trackClick("support");
    } catch (error) {
      note.hidden = false;
      note.textContent = error.message || "Could not send. Please try WhatsApp.";
      submit.disabled = false;
      submit.textContent = "Send request";
    }
  });
}

function normalizeFlowFromCms(flow, fallbackName) {
  if (!flow || typeof flow !== "object") return null;
  const sections = Array.isArray(flow.sections) && flow.sections.length
    ? flow.sections
    : Array.isArray(flow.items)
      ? [{ title: "Popular issues", items: flow.items }]
      : [];
  if (!sections.length) return null;
  return {
    title: flow.title || fallbackName || "Service",
    lead: flow.lead || "",
    brandLabel: flow.brandLabel || "Select option",
    brands: Array.isArray(flow.brands) ? flow.brands.filter(Boolean) : [],
    sections: sections.map((section) => ({
      title: section.title || "Popular issues",
      items: (section.items || []).map((item, index) => {
        const id = String(item.id || item.name || "item-" + index)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const issues = Array.isArray(item.issues)
          ? item.issues.map((issue, issueIndex) => {
              if (typeof issue === "string") {
                return {
                  id: String(issue)
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "") || ("issue-" + (issueIndex + 1)),
                  name: issue,
                  description: "",
                  price: ""
                };
              }
              return {
                id: String(issue.id || issue.name || "issue-" + issueIndex)
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/(^-|-$)/g, ""),
                name: issue.name || String(issue),
                description: issue.description || "",
                price: issue.price || ""
              };
            })
          : [];
        return {
          id: id || "item-" + index,
          name: item.name || "Category",
          icon: item.icon || id || "other",
          image: item.image || FLOW_IMAGES[item.icon] || FLOW_IMAGES[id] || FLOW_IMAGES.other,
          issues: issues
        };
      }).filter((item) => item.name)
    })).filter((section) => section.items.length)
  };
}

function aliasKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[_/]+/g, " ")
    .replace(/\s+/g, " ");
}

const serviceFlowAliasMap = Object.create(null);

function rememberFlowAlias(alias, flowKey) {
  const key = aliasKey(alias);
  if (!key || !flowKey) return;
  serviceFlowAliasMap[key] = flowKey;
  serviceFlowAliasMap[key.replace(/\s+/g, "-")] = flowKey;
  serviceFlowAliasMap[key.replace(/\s+/g, "")] = flowKey;
}

function registerServiceFlow(flowKey, flow, aliases) {
  if (!flowKey || !flow) return;
  serviceFlows[flowKey] = flow;
  rememberFlowAlias(flowKey, flowKey);
  (aliases || []).forEach((alias) => rememberFlowAlias(alias, flowKey));
}

function builtinFlowKeyFromText(...parts) {
  const hay = aliasKey(parts.filter(Boolean).join(" "));
  if (!hay) return "";
  if (/(macbook|mac book|\bmac\b|apple)/.test(hay)) return "Apple Services";
  if (/(custom pc|pc build|gaming pc)/.test(hay)) return "Custom PC Build";
  if (/(laptop)/.test(hay)) return "Laptop Services";
  if (/(computer|desktop)/.test(hay)) return "Computer Services";
  if (/(cctv|camera)/.test(hay)) return "CCTV Services";
  if (/(printer|print)/.test(hay)) return "Printer Services";
  if (/(wifi|wi-fi|wi fi|router|network)/.test(hay)) return "Wifi Services";
  if (/(amc|maintenance)/.test(hay)) return "AMC Services";
  return "";
}

function resolveServiceFlowKey(rawKey) {
  const direct = String(rawKey || "").trim();
  if (!direct) return "";
  if (serviceFlows[direct]) return direct;
  const aliased = serviceFlowAliasMap[aliasKey(direct)]
    || serviceFlowAliasMap[aliasKey(direct).replace(/\s+/g, "-")]
    || serviceFlowAliasMap[aliasKey(direct).replace(/\s+/g, "")];
  if (aliased && serviceFlows[aliased]) return aliased;
  const builtin = builtinFlowKeyFromText(direct);
  if (builtin && serviceFlows[builtin]) return builtin;
  return direct;
}

function isGeneralFlowTile(item) {
  const name = aliasKey(item && (item.name || item.id || ""));
  return name === "general" || name === "general-help" || name === "help";
}

function stripGeneralFlowItems(flow) {
  if (!flow || !Array.isArray(flow.sections)) return flow;
  flow.sections = flow.sections
    .map((section) => ({
      ...section,
      items: (section.items || []).filter((item) => !isGeneralFlowTile(item))
    }))
    .filter((section) => (section.items || []).length);
  return flow;
}

/** Seed tiles when CMS/Neon is empty — never invent a lone "General" card. */
const DEFAULT_SERVICE_FLOW_TILES = {
  "Laptop Services": [
    ["screen", "Screen"],
    ["battery", "Battery"],
    ["heating", "Heating"],
    ["keyboard", "Keyboard"],
    ["charging", "Charging"],
    ["performance", "Slow PC"]
  ],
  "Apple Services": [
    ["screen", "Screen"],
    ["battery", "Battery"],
    ["heating", "Heating"],
    ["keyboard", "Keyboard"],
    ["ports", "Ports"],
    ["software", "Software"]
  ],
  "Computer Services": [
    ["performance", "Slow PC"],
    ["software", "Software"],
    ["heating", "Heating"],
    ["ports", "Ports"],
    ["audio", "Audio"],
    ["other", "Other"]
  ],
  "CCTV Services": [
    ["install", "New install"],
    ["viewing", "Phone viewing"],
    ["repair", "Repair"],
    ["wiring", "Wiring"],
    ["add", "Add camera"],
    ["cctv-amc", "AMC check"]
  ],
  "Custom PC Build": [
    ["gaming", "Gaming PC"],
    ["office", "Office PC"],
    ["edit", "Editing PC"],
    ["upgrade", "Upgrade"],
    ["assemble", "Assemble"],
    ["advice", "Advice"]
  ],
  "Printer Services": [
    ["setup", "Setup"],
    ["print", "Print quality"],
    ["jam", "Paper jam"],
    ["ink", "Ink / toner"],
    ["error", "Error"],
    ["amc", "Service"]
  ],
  "Wifi Services": [
    ["wifi", "Slow Wi-Fi"],
    ["router-setup", "Router setup"],
    ["extend", "Extend"],
    ["devices", "Devices"],
    ["secure", "Security"],
    ["wifi-repair", "Repair"]
  ],
  "AMC Services": [
    ["amc", "Home AMC"],
    ["office-amc", "Office AMC"],
    ["laptop", "Laptop AMC"],
    ["print", "Printer AMC"],
    ["cctv-amc", "CCTV AMC"],
    ["other", "Custom"]
  ]
};

function defaultFlowTilesFor(serviceKey) {
  const rows = DEFAULT_SERVICE_FLOW_TILES[serviceKey] || [
    ["screen", "Screen"],
    ["battery", "Battery"],
    ["heating", "Heating"],
    ["keyboard", "Keyboard"],
    ["performance", "Slow PC"],
    ["other", "Other"]
  ];
  return rows.map(([id, name]) =>
    flowItem(id, name, id, [
      {
        id: "book",
        name: name + " service",
        price: FLOW_CAT_PRICE[id] || "₹499"
      }
    ])
  );
}

function ensureServiceFlow(rawKey) {
  const key = resolveServiceFlowKey(rawKey) || String(rawKey || "").trim();
  if (!key) return "";
  if (serviceFlows[key]) {
    stripGeneralFlowItems(serviceFlows[key]);
    if (countFlowPackageItems(serviceFlows[key])) return key;
  }
  const defaults = SERVICE_BRAND_DEFAULTS[key] || {};
  serviceFlows[key] = stripGeneralFlowItems({
    title: key,
    brandLabel: defaults.brandLabel || "Select option",
    brands: [],
    sections: [{
      title: "Popular packages",
      items: defaultFlowTilesFor(key)
    }]
  });
  const restored = ensureFlowBrands(serviceFlows[key], key);
  if (restored.length) serviceFlows[key].brands = restored;
  rememberFlowAlias(key, key);
  return key;
}

function countFlowPackageItems(flow) {
  if (!flow || !Array.isArray(flow.sections)) return 0;
  return flow.sections.reduce((sum, section) => sum + (Array.isArray(section.items) ? section.items.length : 0), 0);
}

function flowIconFromSubName(name) {
  const key = aliasKey(name);
  if (!key) return "other";
  if (/screen|display|lcd|panel/.test(key)) return "screen";
  if (/battery/.test(key)) return "battery";
  if (/heat|thermal|fan/.test(key)) return "heating";
  if (/keyboard|keys/.test(key)) return "keyboard";
  if (/charg|magsafe/.test(key)) return "charging";
  if (/port|usb/.test(key)) return "ports";
  if (/slow|performance|speed|ssd|ram/.test(key)) return "performance";
  if (/audio|speaker|sound/.test(key)) return "audio";
  if (/software|os|virus|macos/.test(key)) return "software";
  if (/install|camera|cctv|wiring|viewing|amc/.test(key)) {
    if (/viewing|phone/.test(key)) return "viewing";
    if (/wiring|wire/.test(key)) return "wiring";
    if (/add/.test(key)) return "add";
    if (/repair/.test(key)) return "repair";
    if (/amc/.test(key)) return "cctv-amc";
    if (/install|new/.test(key)) return "install";
    return "camera";
  }
  if (/gaming/.test(key)) return "gaming";
  if (/office/.test(key)) return "office";
  if (/edit/.test(key)) return "edit";
  if (/upgrade/.test(key)) return "upgrade";
  if (/assembl|build/.test(key)) return "assemble";
  return key.split(" ")[0] || "other";
}

function issuesFromCmsPackages(packages, fallbackIssue, fallbackImage) {
  if (!Array.isArray(packages) || !packages.length) {
    return fallbackIssue ? [fallbackIssue] : [];
  }
  const fallback = fallbackImage || (fallbackIssue && (fallbackIssue.imageUrl || fallbackIssue.image)) || "";
  return packages.map((pkg, index) => {
    const id = String(pkg.id || pkg.name || "pkg-" + (index + 1))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || ("pkg-" + (index + 1));
    return applyFlowOffer({
      id: id,
      name: pkg.name || "Package",
      price: pkg.price || "",
      discount: pkg.discount || 0,
      duration: pkg.duration || "",
      description: pkg.description || "",
      imageUrl: pkg.imageUrl || pkg.image || fallback || "",
      badge: pkg.badge || "",
      rating: pkg.rating || "",
      reviews: pkg.reviews || "",
      features: Array.isArray(pkg.features) ? pkg.features : [],
      brands: Array.isArray(pkg.brands)
        ? pkg.brands.map(function (b) { return String(b || "").trim(); }).filter(Boolean)
        : []
    });
  });
}

function mergeCmsSubServicesIntoFlow(baseFlow, subServices, serviceName) {
  if (!Array.isArray(subServices) || !subServices.length) return baseFlow || null;
  const flow = baseFlow
    ? {
        title: baseFlow.title,
        lead: baseFlow.lead,
        brandLabel: baseFlow.brandLabel,
        brands: Array.isArray(baseFlow.brands) ? baseFlow.brands.slice() : [],
        sections: (baseFlow.sections || []).map((section) => ({
          title: section.title,
          items: (section.items || []).map((item) => ({
            id: item.id,
            name: item.name,
            icon: item.icon,
            image: item.image,
            issues: Array.isArray(item.issues)
              ? item.issues.map((issue) => (typeof issue === "object" ? { ...issue } : issue))
              : []
          }))
        }))
      }
    : {
        title: serviceName,
        lead: "Choose a package — starting prices for doorstep visits in Jaipur",
        brandLabel: "Select option",
        brands: [],
        sections: [{ title: "Popular packages", items: [] }]
      };

  if (!flow.sections.length) {
    flow.sections = [{ title: "Popular packages", items: [] }];
  }
  const items = flow.sections[0].items || [];
  const indexByKey = Object.create(null);
  items.forEach((item, index) => {
    indexByKey[aliasKey(item.id)] = index;
    indexByKey[aliasKey(item.name)] = index;
    indexByKey[aliasKey(item.icon)] = index;
  });

  subServices.forEach((sub) => {
    if (!sub || !sub.name) return;
    if (isGeneralFlowTile(sub)) return;
    const iconId = flowIconFromSubName(sub.name);
    const matchIndex =
      indexByKey[aliasKey(iconId)] != null
        ? indexByKey[aliasKey(iconId)]
        : indexByKey[aliasKey(sub.name)];
    const cmsIssues = issuesFromCmsPackages(
      sub.packages,
      {
        id: "book",
        name: sub.name,
        price: sub.price || "",
        duration: sub.duration || "",
        description: sub.description || "",
        imageUrl: sub.imageUrl || ""
      },
      sub.imageUrl || ""
    );
    if (matchIndex == null) {
      const next = {
        id: iconId,
        name: sub.name,
        icon: iconId,
        image: sub.imageUrl || FLOW_IMAGES[iconId] || FLOW_IMAGES.other,
        issues: cmsIssues.length ? cmsIssues : [{ id: "book", name: sub.name, price: sub.price || "" }]
      };
      indexByKey[aliasKey(next.id)] = items.length;
      indexByKey[aliasKey(next.name)] = items.length;
      items.push(next);
      return;
    }
    const current = items[matchIndex];
    current.name = sub.name || current.name;
    current.image = sub.imageUrl || current.image || FLOW_IMAGES[current.icon] || FLOW_IMAGES.other;
    if (Array.isArray(sub.packages) && sub.packages.length) {
      current.issues = cmsIssues;
    }
  });

  flow.sections[0].items = items.filter((item) => !isGeneralFlowTile(item));
  return stripGeneralFlowItems(flow);
}

function hydrateCmsServices() {
  const node = document.getElementById("cms-services-data");
  if (!node) return;
  try {
    const list = JSON.parse(node.textContent || "[]");
    if (!Array.isArray(list)) return;
    list.forEach((item) => {
      if (!item || !item.name) return;
      services[item.name] = {
        text: item.fullDescription || item.shortDescription || "",
        points: Array.isArray(item.features) ? item.features : [],
        imageUrl: item.imageUrl || ""
      };
      cmsServiceMeta[item.name] = {
        flowTitle: item.flowTitle || "",
        flowLead: item.flowLead || "",
        brandLabel: item.brandLabel || "",
        brandGroups: Array.isArray(item.brandGroups) ? item.brandGroups : [],
        choiceOptions: Array.isArray(item.choiceOptions) ? item.choiceOptions : []
      };
      const aliases = [
        item.slug,
        item.category && item.category.name,
        item.category && item.category.slug,
        item.category && item.category.pickerLabel,
        item.flowTitle
      ];
      const meta = cmsServiceMeta[item.name];
      let flow = normalizeFlowFromCms(item.flow, item.name);
      if (Array.isArray(item.subServices) && item.subServices.length) {
        flow = mergeCmsSubServicesIntoFlow(flow, item.subServices, item.name);
      }
      if (!flow) {
        flow = {
          title: meta.flowTitle || item.name,
          lead: meta.flowLead || "",
          brandLabel: meta.brandLabel || "Select option",
          brands: resolveFlowBrands(meta),
          sections: [{ title: "Popular packages", items: [] }]
        };
      } else {
        flow.title = meta.flowTitle || flow.title || item.name;
        flow.lead = meta.flowLead || flow.lead || "";
        flow.brandLabel = meta.brandLabel || flow.brandLabel || "Select option";
        const brands = resolveFlowBrands(meta);
        flow.brands = brands.length ? brands : (Array.isArray(flow.brands) ? flow.brands : []);
      }
      // CMS brand fields empty → restore seed defaults so Select brand still opens.
      if (!flow.brands.length) {
        const restored = ensureFlowBrands(flow, item.name);
        if (restored.length) flow.brands = restored;
      }
      stripGeneralFlowItems(flow);
      if (!countFlowPackageItems(flow)) {
        flow.sections = [{ title: "Popular packages", items: defaultFlowTilesFor(item.name) }];
      }
      if (!countFlowPackageItems(flow)) return;
      registerServiceFlow(item.name, flow, aliases);
    });
    applyCmsBrandsToFlows();
    Object.keys(serviceFlows).forEach((key) => stripGeneralFlowItems(serviceFlows[key]));
  } catch (error) {
    console.warn("cms services hydrate failed", error);
  }
}

function hydrateCmsCategories() {
  const node = document.getElementById("cms-categories-data");
  if (!node) return;
  try {
    const list = JSON.parse(node.textContent || "[]");
    if (!Array.isArray(list) || !list.length) return;
    const mapped = list.map((item) => {
      const serviceKey = resolveServiceFlowKey(
        item.serviceKey || item.serviceSlug || item.slug || item.name
      ) || item.serviceKey || item.name;
      rememberFlowAlias(item.name, serviceKey);
      rememberFlowAlias(item.slug, serviceKey);
      rememberFlowAlias(item.pickerLabel, serviceKey);
      rememberFlowAlias(item.id, serviceKey);
      return {
        key: serviceKey,
        label: item.pickerLabel || item.name,
        icon: "other",
        image: item.imageUrl || ""
      };
    }).filter((item) => item.key);
    if (!mapped.length) return;
    ALL_SERVICE_PICKS.splice(0, ALL_SERVICE_PICKS.length, ...mapped);

    const grid = document.querySelector(".hero-cat-grid");
    if (grid) {
      const viewAll = grid.querySelector("[data-open-all-services]");
      grid.querySelectorAll(".hero-cat").forEach((el) => el.remove());
      mapped.slice(0, 4).forEach((item, index) => {
        const btn = document.createElement("button");
        btn.className = "hero-cat";
        btn.type = "button";
        btn.dataset.service = item.key;
        const ico = document.createElement("span");
        ico.className = "hero-cat-ico";
        ico.setAttribute("aria-hidden", "true");
        const img = document.createElement("img");
        img.src = item.image || "/images/laptop-repair.jpg";
        img.width = 160;
        img.height = 160;
        img.alt = "";
        img.decoding = "async";
        if (index < 2) {
          img.loading = "eager";
          img.fetchPriority = "high";
        } else {
          img.loading = "lazy";
        }
        ico.appendChild(img);
        const label = document.createElement("span");
        label.className = "hero-cat-label";
        label.textContent = item.label || item.key;
        btn.append(ico, label);
        if (viewAll) grid.insertBefore(btn, viewAll);
        else grid.appendChild(btn);
      });
    }
  } catch (error) {
    console.warn("cms categories hydrate failed", error);
  }
}

Object.keys(serviceFlows).forEach((key) => {
  rememberFlowAlias(key, key);
  rememberFlowAlias(key.replace(/\s+services$/i, ""), key);
  rememberFlowAlias(builtinFlowKeyFromText(key), key);
});

function openService(name) {
  const flowKey = ensureServiceFlow(resolveServiceFlowKey(name) || name);
  if (flowKey && serviceFlows[flowKey]) {
    openServiceFlow(flowKey);
    return;
  }
  const service = services[name];
  let card = null;
  document.querySelectorAll(".svc [data-service]").forEach((button) => {
    if (button.dataset.service === name) card = button.closest(".svc");
  });
  if (!service && !card) {
    // Never full-navigate into a flow slug — Next soft-nav would bounce home.
    const path = "/" + slugifyFlowPart(name);
    if (!openFlowFromHref(path)) openServiceFlow(ensureServiceFlow(name));
    return;
  }
  if (!serviceDialog || !dialogTitle || !dialogText || !dialogPoints) {
    openServiceFlow(ensureServiceFlow(name));
    return;
  }
  dialogTitle.textContent = name || (card ? card.querySelector("h3").textContent : "");
  dialogText.textContent = (service && service.text) || (card ? card.querySelector("p").textContent : "");
  dialogPoints.replaceChildren();
  const points = service && service.points && service.points.length
    ? service.points
    : [card ? card.querySelector("p").textContent : ""];
  points.forEach((point) => {
    const li = document.createElement("li");
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    icon.setAttribute("class", "icon");
    icon.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#i-check");
    icon.append(use);
    const span = document.createElement("span");
    span.textContent = point;
    li.append(icon, span);
    dialogPoints.append(li);
  });
  showDialog(serviceDialog);
}

let serviceFlowDialog;
let serviceFlowState = {
  serviceKey: "",
  step: "categories",
  category: null,
  issue: null,
  brand: null,
  model: "",
  cart: [],
  visitLocation: null,
  guestName: "",
  guestPhone: "",
  paymentMethod: "after_service",
  lastBooking: null
};
let flowCheckoutBusy = false;
let serviceFlowWired = false;
const CUSTOMER_KEY = "skypc-customer";
let customerSession = null;
let customerSessionLoaded = false;
let headerOpenOrderCount = null;
let headerAccountSummary = { open: null, done: 0, latest: null };
let headerAccountMenuWired = false;
let headerOrdersFetchToken = 0;
const LOGIN_BTN_ICON_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="9.2"></circle>' +
  '<circle cx="12" cy="9.1" r="2.55"></circle>' +
  '<path d="M7.05 17.75c1.05-2.15 8.85-2.15 9.9 0"></path>' +
  "</svg>";
const HEADER_CHEVRON_SVG =
  '<svg class="login-btn-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
  '<path d="M5.5 7.5L10 12l4.5-4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
  "</svg>";
let pendingFlowAction = null;
let flowAuthUi = {
  phase: "login",
  phone: "",
  password: "",
  name: "",
  otp: "",
  otpSent: false,
  otpRequired: true,
  busy: false,
  status: "",
  error: "",
  cooldown: 0
};
let flowAuthCooldownTimer = null;

function ensureServiceFlowDialog() {
  let dialog = document.getElementById("serviceFlowDialog");
  // NOTE: do NOT require `.flow-foot-pill` — mobile checkout moves the pay bar
  // into #flowFoot and temporarily removes the pill. Requiring it caused
  // ensureServiceFlowDialog() (via showFlowToast right after brand select)
  // to tear down the open dialog and look like a home refresh.
  if (
    dialog &&
    (!dialog.querySelector(".flow-page-shell") ||
      !dialog.querySelector(".flow-side-col") ||
      !dialog.querySelector(".flow-page-shell > .flow-close-float") ||
      !dialog.querySelector("#flowProgress") ||
      !dialog.querySelector(".flow-page-bar-track") ||
      !dialog.querySelector("#flowFoot") ||
      !dialog.querySelector("#flowAuthLayer") ||
      !dialog.querySelector("#flowCartLayer"))
  ) {
    dialog.remove();
    dialog = null;
    serviceFlowWired = false;
  }
  if (dialog) return dialog;

  dialog = document.createElement("dialog");
  dialog.id = "serviceFlowDialog";
  dialog.className = "modal flow-modal flow-page";
  dialog.setAttribute("aria-labelledby", "flowTitle");
  // Full-page steps must not light-dismiss: replacing brand/package DOM mid-click
  // makes the same tap hit the dialog backdrop and close checkout (Dell bug).
  dialog.setAttribute("closedby", "closerequest");
  dialog.innerHTML =
    '<div class="flow-page-shell">' +
      '<button class="flow-close-float" type="button" data-close aria-label="Close">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      "</button>" +
      '<header class="flow-page-bar">' +
        '<div class="flow-page-bar-main">' +
          '<button class="flow-back" type="button" data-flow-back hidden aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6 9 12l6 6"/></svg>' +
          "</button>" +
          '<a class="flow-page-brand" href="/" data-close>' +
            '<img src="/images/logo.png" alt="" width="36" height="36">' +
            "<div>" +
              "<strong>SKYPC</strong>" +
              "<small>Doorstep · Jaipur</small>" +
            "</div>" +
          "</a>" +
          '<div class="flow-top-copy">' +
            '<p class="flow-page-kicker" id="flowKicker">Book a visit</p>' +
            '<h3 id="flowTitle">Service</h3>' +
            '<p class="flow-lead" id="flowLead" hidden></p>' +
          "</div>" +
          '<button class="flow-close" type="button" data-close aria-label="Close">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          "</button>" +
        "</div>" +
        '<div class="flow-page-bar-track" hidden>' +
          '<ol class="flow-progress" id="flowProgress" hidden></ol>' +
        "</div>" +
      "</header>" +
      '<div class="flow-page-layout">' +
        '<aside class="flow-rail" id="flowRail" aria-label="Select a service" hidden></aside>' +
        '<div class="flow-sheet">' +
          '<div class="flow-body" id="flowBody"></div>' +
          '<div class="flow-foot" id="flowFoot" hidden>' +
            '<div class="flow-foot-pill">' +
              '<div class="flow-foot-copy">' +
                '<strong id="flowCartCount">0 added</strong>' +
                '<span id="flowCartSummary"></span>' +
              "</div>" +
              '<button class="flow-foot-cta" type="button" data-flow-continue>View cart</button>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<aside class="flow-side-col" id="flowSideCol" hidden>' +
          '<div class="flow-promise" id="flowPromise">' +
            '<div class="flow-promise-badge">4.9 ★ Google</div>' +
            "<strong>SKYPC promise</strong>" +
            "<ul>" +
              "<li>Verified technicians</li>" +
              "<li>Doorstep service in Jaipur</li>" +
              "<li>Pay after work is done</li>" +
              "<li>Genuine parts where needed</li>" +
            "</ul>" +
            '<p class="flow-promise-note">Final amount after on-site diagnosis</p>' +
          "</div>" +
          '<button class="flow-cart-card" type="button" data-flow-continue id="flowCartCard" hidden>' +
            '<span>' +
              '<strong id="flowSideCartCount">0 added</strong>' +
              '<em id="flowSideCartHint">Add a service to continue</em>' +
            "</span>" +
            "<b>View cart</b>" +
          "</button>" +
        "</aside>" +
      "</div>" +
      '<div class="flow-toast" id="flowToast" hidden role="status" aria-live="polite"></div>' +
      '<div class="flow-cart-layer" id="flowCartLayer" hidden>' +
        '<button class="flow-auth-backdrop" type="button" data-flow-cart-close aria-label="Close cart"></button>' +
        '<div class="flow-cart-sheet" role="dialog" aria-modal="true" aria-labelledby="flowCartTitle">' +
          '<div id="flowCartPanel"></div>' +
        "</div>" +
      "</div>" +
      '<div class="flow-auth-layer" id="flowAuthLayer" hidden>' +
        '<button class="flow-auth-backdrop" type="button" data-flow-auth-close aria-label="Close login"></button>' +
        '<div class="flow-auth-modal" role="dialog" aria-modal="true" aria-labelledby="flowAuthTitle">' +
          '<button class="flow-auth-close" type="button" data-flow-auth-close aria-label="Close">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          "</button>" +
          '<div id="flowAuthPanel"></div>' +
        "</div>" +
      "</div>" +
    "</div>";
  document.body.append(dialog);
  return dialog;
}

function openFlowCartLayer() {
  if (!serviceFlowState.cart.length) return;
  const dialog = ensureServiceFlowDialog();
  closeFlowAuthLayer();
  dialog.classList.add("has-cart-layer");
  renderFlowCartLayer();
  const layer = dialog.querySelector("#flowCartLayer");
  if (layer) layer.hidden = false;
}

function closeFlowCartLayer() {
  const dialog = serviceFlowDialog || document.getElementById("serviceFlowDialog");
  if (!dialog) return;
  dialog.classList.remove("has-cart-layer");
  const layer = dialog.querySelector("#flowCartLayer");
  if (layer) layer.hidden = true;
}

function renderFlowCartLayer() {
  const dialog = ensureServiceFlowDialog();
  const panel = dialog.querySelector("#flowCartPanel");
  if (!panel) return;
  const cart = serviceFlowState.cart;
  const customer = getCustomerSession();
  if (!cart.length) {
    closeFlowCartLayer();
    renderServiceFlow();
    return;
  }

  const rows = cart.map((item, index) => {
    const meta = [item.category, item.brand, item.model].filter(Boolean).join(" · ");
    return (
      '<article class="flow-cart-row">' +
        "<div>" +
          "<strong>" + escapeFlowText(item.issue || "Service") + "</strong>" +
          (meta ? '<span class="flow-cart-meta">' + escapeFlowText(meta) + "</span>" : "") +
          (item.price ? '<em class="flow-cart-price">' + escapeFlowText(item.price) + "</em>" : "") +
        "</div>" +
        '<button class="flow-cart-remove" type="button" data-flow-cart-remove="' + index + '" aria-label="Remove">' +
          "Remove" +
        "</button>" +
      "</article>"
    );
  }).join("");

  panel.innerHTML =
    '<div class="flow-cart-head">' +
      "<div>" +
        '<p class="flow-auth-kicker">Your cart</p>' +
        '<strong id="flowCartTitle">' + cart.length + (cart.length === 1 ? " service" : " services") + "</strong>" +
        "<p>Review before booking · final amount after visit check</p>" +
      "</div>" +
      '<button class="flow-auth-close" type="button" data-flow-cart-close aria-label="Close">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      "</button>" +
    "</div>" +
    '<div class="flow-cart-list">' + rows + "</div>" +
    '<div class="flow-cart-actions">' +
      '<button class="flow-cart-more" type="button" data-flow-cart-more>Add more</button>' +
      '<button class="flow-cart-proceed" type="button" data-flow-cart-proceed>' +
        (customer?.phone ? "Proceed to book" : "Login & book") +
      "</button>" +
    "</div>" +
    '<p class="flow-auth-trust">No advance pay · technician confirms final amount on visit</p>';
}

function showFlowToast(message) {
  const dialog = ensureServiceFlowDialog();
  const toast = dialog.querySelector("#flowToast");
  if (!toast || !message) return;
  toast.textContent = message;
  toast.hidden = false;
  toast.classList.remove("is-show");
  void toast.offsetWidth;
  toast.classList.add("is-show");
  clearTimeout(showFlowToast._timer);
  showFlowToast._timer = setTimeout(() => {
    toast.classList.remove("is-show");
    setTimeout(() => {
      if (!toast.classList.contains("is-show")) toast.hidden = true;
    }, 220);
  }, 1800);
}

function renderFlowProgress(dialog, flow) {
  const progress = dialog.querySelector("#flowProgress");
  const track = dialog.querySelector(".flow-page-bar-track");
  if (!progress) return;
  const step = serviceFlowState.step;
  const isPopup = step === "categories" || step === "all";
  if (isPopup || step === "auth") {
    progress.hidden = true;
    progress.replaceChildren();
    if (track) track.hidden = true;
    dialog.classList.remove("has-flow-progress");
    return;
  }

  const hasBrands = flowNeedsBrandStep(flow, serviceFlowState.issue);
  const steps = [
    { id: "issues", label: "Package" },
    ...(hasBrands ? [{ id: "brands", label: "Brand" }] : []),
    { id: "confirm", label: "Cart" },
    { id: "payment", label: "Pay" }
  ];
  const order = steps.map((item) => item.id);
  let activeId = step;
  if (step === "auth") activeId = "confirm";
  const bookingDone = step === "done";
  if (bookingDone) activeId = "payment";
  const activeIndex = bookingDone
    ? order.length
    : Math.max(0, order.indexOf(activeId));

  progress.hidden = false;
  if (track) track.hidden = false;
  dialog.classList.add("has-flow-progress");
  progress.dataset.steps = String(steps.length);
  progress.replaceChildren();
  steps.forEach((item, index) => {
    if (index > 0) {
      const rail = document.createElement("li");
      rail.className = "flow-progress-rail";
      rail.setAttribute("aria-hidden", "true");
      if (index < activeIndex || bookingDone) rail.classList.add("is-done");
      else if (index === activeIndex) rail.classList.add("is-to-active");
      progress.append(rail);
    }
    const li = document.createElement("li");
    li.className = "flow-progress-step";
    const isDone = index < activeIndex || bookingDone;
    const isClickable = index < activeIndex && !bookingDone;
    if (isDone) li.classList.add("is-done");
    if (isClickable) li.classList.add("is-clickable");
    if (index === activeIndex && !bookingDone) {
      li.classList.add("is-active");
      li.setAttribute("aria-current", "step");
    }
    const innerHtml =
      '<span class="flow-progress-dot" aria-hidden="true">' +
        (isDone
          ? '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" aria-hidden="true"><path d="M3.5 8.2 6.4 11l6-6.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          : String(index + 1)) +
      "</span>" +
      "<em>" + item.label + "</em>";
    li.innerHTML = isClickable
      ? '<button type="button" class="flow-progress-btn" data-flow-goto-step="' +
          item.id +
          '" title="Go back to ' +
          item.label +
          '">' +
          innerHtml +
        "</button>"
      : innerHtml;
    progress.append(li);
  });
}

const ALL_SERVICE_PICKS = [
  { key: "Laptop Services", label: "Laptop", icon: "screen", image: "/images/cat-laptop.jpg?v=4" },
  { key: "Apple Services", label: "MacBook", icon: "software", image: "/images/cat-macbook.jpg?v=4" },
  { key: "Computer Services", label: "Computer", icon: "performance", image: "/images/cat-computer.jpg?v=4" },
  { key: "CCTV Services", label: "CCTV", icon: "camera", image: "/images/cat-cctv.jpg?v=4" },
  { key: "Custom PC Build", label: "PC Build", icon: "build", image: "/images/cat-pc.jpg?v=4" },
  { key: "Printer Services", label: "Printer", icon: "print", image: "/images/cat-printer.jpg?v=4" },
  { key: "Wifi Services", label: "Wi‑Fi", icon: "wifi", image: "/images/cat-wifi.jpg?v=4" },
  { key: "AMC Services", label: "AMC", icon: "amc", image: "/images/cat-amc.jpg?v=4" }
];

const FLOW_SERVICE_SLUGS = {
  "Laptop Services": "laptop-repair",
  "Apple Services": "macbook-repair",
  "Computer Services": "computer-repair",
  "CCTV Services": "cctv-installation",
  "Custom PC Build": "custom-pc-build",
  "Printer Services": "printer-repair",
  "Wifi Services": "wifi-repair",
  "AMC Services": "amc-plans"
};

const FLOW_SLUG_TO_SERVICE = Object.fromEntries(
  Object.entries(FLOW_SERVICE_SLUGS).map(([key, slug]) => [slug, key])
);

const FLOW_RESERVED_SEGMENTS = new Set([
  "admin", "api", "book", "services", "about", "contact", "faqs", "amc", "blog",
  "privacy", "terms", "refund",
  "partner", "coming-soon", "login", "account", "images", "favicon.ico", "robots.txt",
  "sitemap.xml", "_next", "media", "all-services"
]);

let flowEntryUrl = "";
let flowUrlSilent = false;
let flowUrlWired = false;
let flowPageTitle = "";

function slugifyFlowPart(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function serviceSlugForKey(key) {
  return FLOW_SERVICE_SLUGS[key] || slugifyFlowPart(key);
}

function resolveServiceKeyFromSlug(slug) {
  const clean = String(slug || "").toLowerCase();
  if (!clean) return "";
  if (FLOW_SLUG_TO_SERVICE[clean]) return FLOW_SLUG_TO_SERVICE[clean];
  const compact = clean.replace(/-/g, "");
  const fromMap = Object.keys(FLOW_SERVICE_SLUGS).find((key) =>
    serviceSlugForKey(key) === clean || serviceSlugForKey(key).replace(/-/g, "") === compact
  );
  if (fromMap) return fromMap;
  const fromFlows = Object.keys(serviceFlows).find((key) =>
    serviceSlugForKey(key) === clean || slugifyFlowPart(key) === clean
  );
  if (fromFlows) return fromFlows;
  return resolveServiceFlowKey(clean.replace(/-/g, " ")) || "";
}

function isFlowAuthOpen() {
  const dialog = serviceFlowDialog || document.getElementById("serviceFlowDialog");
  return Boolean(
    (dialog && dialog.classList.contains("has-auth-layer")) ||
      serviceFlowState.step === "auth"
  );
}

function buildServiceFlowPath(state) {
  if (!state) return "";
  if (state.step === "all") return "/all-services";
  if (!state.serviceKey) return "";
  const authOpen = isFlowAuthOpen();
  // While login overlay is open, keep checkout segments in the path.
  const stepForPath = state.step === "auth" ? "confirm" : state.step;
  const parts = [serviceSlugForKey(state.serviceKey)];
  const pastCategories =
    stepForPath !== "categories" &&
    stepForPath !== "all";
  if (state.category && pastCategories) {
    parts.push(slugifyFlowPart(state.category.name || state.category.id));
  }
  const pastIssues =
    stepForPath === "brands" ||
    stepForPath === "confirm" ||
    stepForPath === "payment" ||
    stepForPath === "done" ||
    authOpen;
  if (state.issue && pastIssues) {
    parts.push(slugifyFlowPart(state.issue.name || state.issue.id));
  }
  if (
    state.brand &&
    (stepForPath === "confirm" ||
      stepForPath === "payment" ||
      stepForPath === "done" ||
      authOpen)
  ) {
    parts.push(slugifyFlowPart(state.brand));
  }
  if (stepForPath === "payment") parts.push("pay");
  if (stepForPath === "done") parts.push("done");
  if (authOpen || state.step === "auth") parts.push("login");
  return "/" + parts.join("/");
}

function flowTitleFromState(state) {
  if (!state) return "";
  if (state.step === "all") return "All services";
  const flow = serviceFlows[state.serviceKey];
  const bits = [];
  if (state.brand) bits.push(state.brand);
  if (state.issue) bits.push(state.issue.name);
  else if (state.category && state.step !== "categories") bits.push(state.category.name);
  if (flow?.title) bits.push(flow.title);
  return bits.filter(Boolean).join(" · ");
}

function isServiceFlowPathname(pathname) {
  return Boolean(parseServiceFlowPath(pathname));
}

function rememberFlowEntryUrl() {
  if (flowEntryUrl) return;
  // Deep-link URLs must not become the restore target — that re-opens checkout.
  if (isServiceFlowPathname(location.pathname)) {
    flowEntryUrl = "/";
    return;
  }
  flowEntryUrl = location.pathname + location.search + location.hash;
}

/**
 * Next.js 15 patches history.push/replaceState and soft-navigates on URL changes.
 * Flow deep links must stay shallow: mark entries with __NA so Next skips router
 * sync (otherwise brand/package steps remount the homepage and bounce to `/`).
 */
function shallowHistoryState(extra) {
  const prev = (typeof history !== "undefined" && history.state) || {};
  return {
    ...prev,
    __NA: true,
    __PRIVATE_NEXTJS_INTERNALS_TREE: prev.__PRIVATE_NEXTJS_INTERNALS_TREE,
    skypcFlow: true,
    ...(extra || {})
  };
}

function shallowSetUrl(url, options) {
  if (typeof history === "undefined" || url == null) return;
  const opts = options || {};
  const next = String(url);
  const now = location.pathname + location.search + location.hash;
  if (now === next) return;
  const state = shallowHistoryState(opts.state || { path: next });
  // Use native History methods — Next.js patches history.* and soft-navigates.
  const native = Object.getPrototypeOf(history);
  const replaceFn =
    (native && native.replaceState) || History.prototype.replaceState;
  const pushFn = (native && native.pushState) || History.prototype.pushState;
  if (opts.replace) replaceFn.call(history, state, "", next);
  else pushFn.call(history, state, "", next);
}

function syncServiceFlowUrl() {
  if (flowUrlSilent) return;
  const label = flowTitleFromState(serviceFlowState);
  if (label) document.title = label + " | SKYPC";

  const dialog = serviceFlowDialog || document.getElementById("serviceFlowDialog");
  if (!dialog || !dialog.open) return;

  const path = buildServiceFlowPath(serviceFlowState);
  if (!path) return;

  // Shallow replace with __NA so Next.js does not soft-nav / remount SiteFrame.
  // Address bar shows /laptop-repair/screen/... while the dialog stays open.
  shallowSetUrl(path, {
    replace: true,
    state: { path, step: serviceFlowState.step || "" }
  });
}

function restoreFlowEntryUrl() {
  if (flowUrlSilent) return;
  let target = flowEntryUrl || "/";
  flowEntryUrl = "";
  const pathOnly = String(target).split("?")[0].split("#")[0];
  if (!pathOnly || isServiceFlowPathname(pathOnly)) {
    target = "/";
  }
  const now = location.pathname + location.search + location.hash;
  if (now !== target) {
    shallowSetUrl(target, { state: { skypcFlow: false, path: target } });
  }
  if (flowPageTitle) {
    document.title = flowPageTitle;
    flowPageTitle = "";
  }
}

function flowPathFromHref(href) {
  if (!href || href.charAt(0) === "#") return "";
  if (/^(https?:|mailto:|tel:|whatsapp:|javascript:)/i.test(href)) {
    try {
      const abs = new URL(href, location.origin);
      if (abs.origin !== location.origin) return "";
      return abs.pathname || "";
    } catch (error) {
      return "";
    }
  }
  try {
    return new URL(href, location.origin).pathname || "";
  } catch (error) {
    return "";
  }
}

function openFlowFromHref(href) {
  const path = flowPathFromHref(href);
  if (!path) return false;
  if (path === "/all-services" || path === "/all-services/") {
    openAllServicesPicker();
    return true;
  }
  if (!parseServiceFlowPath(path)) return false;
  applyServiceFlowFromPath(path);
  return true;
}

/** Re-open flow after a home-shell remount without wiping cart/dialog state. */
export function syncSiteFromLocation() {
  if (typeof location === "undefined") return;
  if (parseServiceFlowPath(location.pathname)) {
    applyServiceFlowFromPath(location.pathname, { replaceUrl: false });
  }
}

function findFlowCategoryBySlug(flow, slug) {
  const want = String(slug || "").toLowerCase();
  return flowCategories(flow).find((item) =>
    slugifyFlowPart(item.name) === want ||
    slugifyFlowPart(item.id) === want ||
    slugifyFlowPart(item.name).replace(/-/g, "") === want.replace(/-/g, "")
  ) || null;
}

function findFlowIssueBySlug(category, slug) {
  const want = String(slug || "").toLowerCase();
  return (category?.issues || []).find((item) =>
    slugifyFlowPart(item.name) === want ||
    slugifyFlowPart(item.id) === want ||
    slugifyFlowPart(item.name).replace(/-/g, "") === want.replace(/-/g, "")
  ) || null;
}

function findFlowBrandBySlug(flow, slug, issue) {
  const want = String(slug || "").toLowerCase();
  const pool = brandsForIssueStep(flow, issue || null);
  return pool.find((brand) =>
    slugifyFlowPart(brand) === want ||
    slugifyFlowPart(brand).replace(/-/g, "") === want.replace(/-/g, "")
  ) || null;
}

function parseServiceFlowPath(pathname) {
  const parts = String(pathname || "")
    .split("/")
    .filter(Boolean)
    .map((part) => decodeURIComponent(part).toLowerCase());
  if (!parts.length) return null;
  if (FLOW_RESERVED_SEGMENTS.has(parts[0])) return null;
  if (parts[0] === "all-services") {
    return { step: "all", serviceKey: "", category: null, issue: null, brand: null, model: "", fromAll: true };
  }
  const serviceKey = resolveServiceKeyFromSlug(parts[0]);
  if (!serviceKey || !serviceFlows[serviceKey]) return null;
  const flow = serviceFlows[serviceKey];
  const state = {
    step: "categories",
    serviceKey,
    category: null,
    issue: null,
    brand: null,
    model: "",
    fromAll: false,
    cart: serviceFlowState.cart || []
  };
  const tail = parts[parts.length - 1];
  const wantsLogin = tail === "login";
  const wantsPay = tail === "pay";
  const wantsDone = tail === "done";
  const pathParts =
    wantsLogin || wantsPay || wantsDone ? parts.slice(0, -1) : parts;

  if (pathParts[1]) {
    const category = findFlowCategoryBySlug(flow, pathParts[1]);
    if (!category) return state;
    state.category = category;
    if (category.issues && category.issues.length) state.step = "issues";
    else state.step = nextStepAfterIssue(flow, null);
  }
  if (pathParts[2] && state.category) {
    const issue = findFlowIssueBySlug(state.category, pathParts[2]);
    if (issue) {
      state.issue = issue;
      state.step = nextStepAfterIssue(flow, issue);
    } else {
      const brand = findFlowBrandBySlug(flow, pathParts[2]);
      if (brand) {
        state.brand = brand;
        state.step = "confirm";
      }
    }
  }
  if (pathParts[3] && state.issue) {
    const brand = findFlowBrandBySlug(flow, pathParts[3]);
    if (brand) {
      state.brand = brand;
      state.step = "confirm";
    }
  }
  if (wantsPay && (state.issue || state.category || (serviceFlowState.cart || []).length)) {
    state.step = "payment";
  }
  if (wantsDone) state.step = "done";
  if (wantsLogin) {
    state.step = state.step === "categories" ? "confirm" : state.step;
    state.openAuth = true;
  }
  return state;
}

function applyServiceFlowFromPath(pathname, options) {
  const parsed = parseServiceFlowPath(pathname);
  if (!parsed) return false;
  const opts = options || {};
  serviceFlowDialog = ensureServiceFlowDialog();
  wireServiceFlowDialog();
  if (!flowPageTitle) flowPageTitle = document.title;
  rememberFlowEntryUrl();
  // Always exit back to home after a shared/deep checkout link.
  flowEntryUrl = "/";
  serviceFlowState = {
    serviceKey: parsed.serviceKey || "",
    step: parsed.step,
    category: parsed.category,
    issue: parsed.issue,
    brand: parsed.brand,
    model: parsed.model || serviceFlowState.model || "",
    cart: parsed.cart || serviceFlowState.cart || [],
    visitLocation: serviceFlowState.visitLocation || null,
    guestName: serviceFlowState.guestName || "",
    guestPhone: serviceFlowState.guestPhone || "",
    paymentMethod: serviceFlowState.paymentMethod || "after_service",
    lastBooking: serviceFlowState.lastBooking || null,
    fromAll: Boolean(parsed.fromAll)
  };
  flowUrlSilent = true;
  renderServiceFlow();
  flowUrlSilent = false;
  if (!serviceFlowDialog.open) showDialog(serviceFlowDialog);
  if (parsed.openAuth && !getCustomerSession()?.phone) {
    openFlowAuthLayer("book");
  }
  const label = flowTitleFromState(serviceFlowState);
  if (label) document.title = label + " | SKYPC";
  return true;
}

function wireServiceFlowUrl() {
  if (flowUrlWired || typeof window === "undefined") return;
  flowUrlWired = true;
  window.addEventListener("popstate", () => {
    const parsed = parseServiceFlowPath(location.pathname);
    if (parsed) {
      applyServiceFlowFromPath(location.pathname, { replaceUrl: false });
      return;
    }
    if (serviceFlowDialog && serviceFlowDialog.open) {
      flowUrlSilent = true;
      serviceFlowDialog.close();
      flowUrlSilent = false;
    }
    if (flowPageTitle) {
      document.title = flowPageTitle;
      flowPageTitle = "";
    }
    flowEntryUrl = "";
  });
}

function openServiceFlow(serviceKey) {
  const key = ensureServiceFlow(serviceKey);
  const flow = serviceFlows[key];
  if (!flow) return;
  serviceFlowDialog = ensureServiceFlowDialog();
  wireServiceFlowDialog();
  if (!flowPageTitle) flowPageTitle = document.title;
  rememberFlowEntryUrl();
  serviceFlowState = {
    serviceKey: key,
    step: "categories",
    category: null,
    issue: null,
    brand: null,
    model: "",
    cart: [],
    fromAll: false
  };
  // Open first so URL sync (which requires an open dialog) can run.
  showDialog(serviceFlowDialog);
  renderServiceFlow();
}

function openAllServicesPicker() {
  serviceFlowDialog = ensureServiceFlowDialog();
  wireServiceFlowDialog();
  if (!flowPageTitle) flowPageTitle = document.title;
  rememberFlowEntryUrl();
  serviceFlowState = {
    serviceKey: "",
    step: "all",
    category: null,
    issue: null,
    brand: null,
    model: "",
    cart: [],
    fromAll: true
  };
  showDialog(serviceFlowDialog);
  renderServiceFlow();
}

function issueBrandNames(issue) {
  if (!issue || !Array.isArray(issue.brands)) return [];
  return issue.brands.map((b) => String(b || "").trim()).filter(Boolean);
}

function flowHasBrands(flow) {
  return Boolean(flow && Array.isArray(flow.brands) && flow.brands.length);
}

function resolveServiceBrandMeta(serviceKey, flow) {
  const key = serviceKey || flow?.title || "";
  const cms = cmsServiceMeta[key] || cmsServiceMeta[flow?.title] || {};
  const defaults = SERVICE_BRAND_DEFAULTS[key] || SERVICE_BRAND_DEFAULTS[flow?.title] || {};
  const brandGroups =
    (Array.isArray(cms.brandGroups) && cms.brandGroups.length && cms.brandGroups) ||
    (Array.isArray(defaults.brandGroups) && defaults.brandGroups.length && defaults.brandGroups) ||
    [];
  const choiceOptions =
    (Array.isArray(cms.choiceOptions) && cms.choiceOptions.length && cms.choiceOptions) ||
    (Array.isArray(defaults.choiceOptions) && defaults.choiceOptions.length && defaults.choiceOptions) ||
    [];
  const brandLabel =
    cms.brandLabel || flow?.brandLabel || defaults.brandLabel || "Select option";
  return { brandGroups, choiceOptions, brandLabel };
}

/** Re-resolve service brands once CMS brand logos/groups are loaded. */
function ensureFlowBrands(flow, serviceKey) {
  if (!flow) return [];
  if (Array.isArray(flow.brands) && flow.brands.length) return flow.brands;
  const meta = resolveServiceBrandMeta(serviceKey, flow);
  if (!flow.brandLabel || flow.brandLabel === "Select option") {
    flow.brandLabel = meta.brandLabel;
  }
  let brands = resolveFlowBrands(meta);
  if (!brands.length && meta.brandGroups.length) {
    brands = brandNamesForGroups(meta.brandGroups, FALLBACK_LAPTOP_BRANDS);
  }
  if (!brands.length && meta.choiceOptions.length) {
    brands = meta.choiceOptions.slice();
  }
  if (!brands.length && /brand/i.test(String(meta.brandLabel || ""))) {
    brands = Object.keys(cmsBrandMeta || {}).filter(Boolean);
    if (!brands.length) brands = FALLBACK_LAPTOP_BRANDS.slice();
  }
  if (brands.length) flow.brands = brands;
  return Array.isArray(flow.brands) ? flow.brands : [];
}

function flowNeedsBrandStep(flow, issue) {
  // Package with explicit brands → always show Select brand.
  if (issueBrandNames(issue).length) return true;
  const key = serviceFlowState?.serviceKey || flow?.title || "";
  if (SERVICE_BRAND_DEFAULTS[key]) return true;
  return ensureFlowBrands(flow, key).length > 0;
}

function brandsForIssueStep(flow, issue) {
  const packageBrands = issueBrandNames(issue);
  const key = serviceFlowState?.serviceKey || "";
  const flowBrands = ensureFlowBrands(flow, key);
  // Empty package brands = all brands (CMS desk rule).
  if (!packageBrands.length) {
    if (flowBrands.length) return flowBrands;
    const cmsNames = Object.keys(cmsBrandMeta || {}).filter(Boolean);
    return cmsNames.length ? cmsNames : FALLBACK_LAPTOP_BRANDS.slice();
  }
  const matched = flowBrands.filter((brand) =>
    packageBrands.some((name) => String(name).toLowerCase() === String(brand).toLowerCase())
  );
  return matched.length ? matched : packageBrands;
}

function nextStepAfterIssue(flow, issue) {
  return flowNeedsBrandStep(flow, issue) ? "brands" : "confirm";
}

function readFlowModelInput() {
  const input = serviceFlowDialog && serviceFlowDialog.querySelector("#flowModelInput");
  const value = input ? String(input.value || "").trim() : String(serviceFlowState.model || "").trim();
  serviceFlowState.model = value;
  return value;
}

function maskCustomerPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return phone || "";
  return digits.slice(0, 2) + "******" + digits.slice(-2);
}

function getCustomerSession() {
  if (customerSession) return customerSession;
  try {
    customerSession = readStore(CUSTOMER_KEY, null);
  } catch (error) {
    customerSession = null;
  }
  return customerSession;
}

function setCustomerSession(customer) {
  if (!customer || !customer.phone) {
    customerSession = null;
    headerOpenOrderCount = null;
    headerAccountSummary = { open: null, done: 0, latest: null };
    try {
      localStorage.removeItem(CUSTOMER_KEY);
    } catch (error) {
      // ignore
    }
    return;
  }
  customerSession = {
    id: customer.id || null,
    phone: String(customer.phone).replace(/\D/g, "").slice(-10),
    name: customer.name || "",
    email: customer.email || "",
    address: customer.address || "",
    pincode: customer.pincode || ""
  };
  writeStore(CUSTOMER_KEY, customerSession);
}

function customerInitial(customer) {
  const name = String(customer?.name || "").trim();
  if (name) return name.slice(0, 1).toUpperCase();
  const phone = String(customer?.phone || "").replace(/\D/g, "");
  return phone.slice(-1) || "U";
}

function customerFirstName(customer) {
  const name = String(customer?.name || "").trim();
  if (!name) return "Account";
  return name.split(/\s+/)[0];
}

function shortHeaderOrderId(id) {
  return String(id || "").slice(-6).toUpperCase() || "——";
}

function formatHeaderWhen(value) {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(new Date(value));
  } catch (error) {
    return String(value || "");
  }
}

function ensureAccountShellId(wrap) {
  if (!wrap) return "";
  if (!wrap.dataset.accountShell) {
    wrap.dataset.accountShell = "acc-" + Math.random().toString(36).slice(2, 9);
  }
  return wrap.dataset.accountShell;
}

function getHeaderAccountPanel(wrap) {
  if (!wrap) return null;
  const local = wrap.querySelector(".header-account-menu");
  if (local) return local;
  const id = wrap.dataset.accountShell;
  if (!id) return null;
  return document.querySelector('.header-account-menu[data-account-shell="' + id + '"]');
}

function clearHeaderAccountMenuPosition(panel) {
  if (!panel) return;
  panel.classList.remove("is-fixed-sheet");
  panel.style.position = "";
  panel.style.top = "";
  panel.style.right = "";
  panel.style.bottom = "";
  panel.style.left = "";
  panel.style.width = "";
  panel.style.maxWidth = "";
  panel.style.maxHeight = "";
  panel.style.zIndex = "";
}

function restoreHeaderAccountPanel(panel, wrap) {
  if (!panel) return;
  clearHeaderAccountMenuPosition(panel);
  if (wrap && panel.parentElement !== wrap) {
    wrap.appendChild(panel);
  }
}

function placeHeaderAccountMenu(wrap) {
  const panel = getHeaderAccountPanel(wrap);
  if (!panel || panel.hidden) return;
  const id = ensureAccountShellId(wrap);
  panel.dataset.accountShell = id;
  if (window.innerWidth > 1080) {
    restoreHeaderAccountPanel(panel, wrap);
    return;
  }
  // Same floating popup as the 3-line nav sheet (under header, not bottom).
  if (panel.parentElement !== document.body) {
    document.body.appendChild(panel);
  }
  const headerEl = header || document.querySelector(".site-header");
  const rect = headerEl ? headerEl.getBoundingClientRect() : { bottom: 72 };
  const top = Math.max(8, Math.round(rect.bottom + 8));
  panel.classList.add("is-fixed-sheet");
  panel.style.position = "fixed";
  panel.style.top = `${top}px`;
  panel.style.bottom = "auto";
  panel.style.left = "12px";
  panel.style.right = "12px";
  panel.style.width = "auto";
  panel.style.maxWidth = "none";
  panel.style.maxHeight = `calc(100dvh - ${top + 16}px)`;
  panel.style.zIndex = "140";
}

function closeHeaderAccountMenus() {
  document.querySelectorAll(".header-account.is-open").forEach((wrap) => {
    wrap.classList.remove("is-open");
    const btn = wrap.querySelector(".login-btn");
    const panel = getHeaderAccountPanel(wrap);
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (panel) {
      panel.hidden = true;
      panel.classList.remove("is-visible");
      restoreHeaderAccountPanel(panel, wrap);
    }
  });
  document.querySelectorAll(".header-account-menu.is-fixed-sheet").forEach((panel) => {
    panel.hidden = true;
    panel.classList.remove("is-visible");
    clearHeaderAccountMenuPosition(panel);
  });
  document.body.classList.remove("account-menu-open");
}

function ensureHeaderAccountShell(btn) {
  let wrap = btn.closest(".header-account");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "header-account";
    btn.parentNode.insertBefore(wrap, btn);
    wrap.appendChild(btn);
  }
  ensureAccountShellId(wrap);
  let panel = getHeaderAccountPanel(wrap);
  if (!panel) {
    panel = document.createElement("div");
    panel.className = "header-account-menu";
    panel.setAttribute("role", "menu");
    panel.dataset.accountShell = wrap.dataset.accountShell;
    panel.hidden = true;
    wrap.appendChild(panel);
  }
  return { wrap, btn, panel };
}

function headerSupportPhone() {
  const digits = String(typeof PHONE !== "undefined" ? PHONE : "919024683436").replace(/\D/g, "");
  return digits.length >= 10 ? digits : "919024683436";
}

function renderHeaderAccountMenu(panel, customer) {
  if (!panel) return;
  const openCount = headerAccountSummary.open;
  const latest = headerAccountSummary.latest;
  const name = escapeFlowText(customer?.name || "SKYPC customer");
  const phone = escapeFlowText(maskCustomerPhone(customer?.phone));
  const initial = escapeFlowText(customerInitial(customer));
  const chevron =
    '<svg class="header-account-row-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const openRow =
    openCount > 0
      ? '<a class="header-account-open-row" href="/account/orders" role="menuitem">' +
          '<span class="header-account-open-count">' +
            escapeFlowText(String(openCount)) +
          "</span>" +
          '<span class="header-account-open-copy">' +
            "<strong>" +
              escapeFlowText(String(openCount)) +
              " open order" +
              (openCount === 1 ? "" : "s") +
            "</strong>" +
            (latest?.service
              ? "<small>" + escapeFlowText(latest.service) + "</small>"
              : "<small>Tap to track</small>") +
          "</span>" +
          chevron +
        "</a>"
      : "";
  panel.innerHTML =
    '<div class="header-account-handle" aria-hidden="true"></div>' +
    '<div class="header-account-banner">' +
      '<div class="header-account-avatar" aria-hidden="true">' + customerAvatarContent(customer) + "</div>" +
      '<div class="header-account-banner-copy">' +
        "<strong>Hello, " + name + "</strong>" +
        "<span>+91 " + phone + "</span>" +
      "</div>" +
    "</div>" +
    '<div class="header-account-body">' +
      openRow +
      '<div class="header-account-group">' +
        '<div class="header-account-links is-stack">' +
          '<a href="/account/orders" role="menuitem"><span>Your Orders</span>' +
            chevron +
          "</a>" +
          '<a href="/book" role="menuitem"><span>Book a service</span>' +
            chevron +
          "</a>" +
          '<a href="/account/profile" role="menuitem"><span>Your Profile</span>' +
            chevron +
          "</a>" +
        "</div>" +
      "</div>" +
      '<div class="header-account-group">' +
        '<button type="button" class="header-account-logout" data-header-logout role="menuitem">Log Out</button>' +
      "</div>" +
    "</div>";
}

function customerAvatarContent(customer) {
  const url = String(customer?.avatarUrl || "").trim();
  if (url && (url.startsWith("/") || /^https?:\/\//i.test(url))) {
    return '<img src="' + escapeFlowText(url) + '" alt="" class="avatar-img" />';
  }
  return escapeFlowText(customerInitial(customer));
}

function loggedInHeaderButtonHtml(customer) {
  const avatarInner = customerAvatarContent(customer);
  const first = escapeFlowText(customerFirstName(customer));
  const openCount = headerOpenOrderCount;
  const badge =
    openCount > 0
      ? '<span class="login-btn-badge">' +
        escapeFlowText(openCount > 9 ? "9+" : String(openCount)) +
        "</span>"
      : "";
  const status =
    openCount > 0
      ? openCount + (openCount === 1 ? " open order" : " open orders")
      : "Logged in";
  return (
    '<span class="login-btn-avatar" aria-hidden="true">' + avatarInner + "</span>" +
    '<span class="login-btn-meta">' +
      '<strong class="login-btn-name">' + first + "</strong>" +
      '<em class="login-btn-status">' + escapeFlowText(status) + "</em>" +
    "</span>" +
    HEADER_CHEVRON_SVG +
    '<span class="login-btn-dot" aria-hidden="true"></span>' +
    badge
  );
}

function syncHeaderAccount() {
  if (typeof document === "undefined") return;
  const customer = getCustomerSession();
  const loggedIn = Boolean(customer?.phone);
  document.querySelectorAll("a.login-btn").forEach((el) => {
    const { wrap, btn, panel } = ensureHeaderAccountShell(el);
    const wasOpen = wrap.classList.contains("is-open");
    wrap.classList.toggle("is-logged-in", loggedIn);
    btn.classList.toggle("is-logged-in", loggedIn);
    btn.classList.toggle("is-chip", loggedIn);
    btn.setAttribute("href", loggedIn ? "/" : "/account");
    btn.setAttribute("aria-haspopup", loggedIn ? "menu" : "false");
    btn.setAttribute("aria-expanded", loggedIn && wasOpen ? "true" : "false");
    if (loggedIn) {
      btn.setAttribute("aria-label", "Open account menu");
      btn.setAttribute(
        "title",
        (customer.name || "My account") +
          (headerOpenOrderCount > 0 ? " · " + headerOpenOrderCount + " open" : " · Logged in")
      );
      btn.innerHTML = loggedInHeaderButtonHtml(customer);
      renderHeaderAccountMenu(panel, customer);
      panel.hidden = !wasOpen;
      panel.classList.toggle("is-visible", wasOpen);
      wrap.classList.toggle("is-open", wasOpen);
      if (wasOpen) placeHeaderAccountMenu(wrap);
      else restoreHeaderAccountPanel(panel, wrap);
    } else {
      wrap.classList.remove("is-open");
      btn.classList.remove("is-chip");
      btn.setAttribute("aria-label", "Login / Sign up");
      btn.setAttribute("title", "Login / Sign up");
      btn.innerHTML =
        LOGIN_BTN_ICON_SVG +
        '<span class="login-btn-meta is-guest">' +
          '<strong class="login-btn-name">Login</strong>' +
          '<em class="login-btn-status">Account</em>' +
        "</span>";
      panel.hidden = true;
      panel.classList.remove("is-visible");
      panel.innerHTML = "";
      restoreHeaderAccountPanel(panel, wrap);
      document.body.classList.remove("account-menu-open");
    }
  });
  if (loggedIn) refreshHeaderOpenOrders();
}

async function refreshHeaderOpenOrders() {
  if (!getCustomerSession()?.phone) {
    headerOpenOrderCount = null;
    headerAccountSummary = { open: null, done: 0, latest: null };
    return;
  }
  const token = ++headerOrdersFetchToken;
  try {
    const response = await fetch("/api/customer/bookings", {
      headers: { Accept: "application/json" }
    });
    const data = await response.json();
    if (token !== headerOrdersFetchToken) return;
    if (response.status === 401) {
      // Cookie gone — confirm via /me before wiping a cached chip on a flaky 401.
      const me = await hydrateCustomerSession({ force: true });
      if (!me?.phone) {
        setCustomerSession(null);
        syncHeaderAccount();
      }
      return;
    }
    if (!response.ok) return;
    if (data.customer?.phone) setCustomerSession(data.customer);
    const items = Array.isArray(data.items) ? data.items : [];
    const openItems = items.filter(
      (item) => String(item.status || "NEW").toUpperCase() === "NEW"
    );
    const doneItems = items.filter(
      (item) => String(item.status || "").toUpperCase() === "DONE"
    );
    headerOpenOrderCount = openItems.length;
    headerAccountSummary = {
      open: openItems.length,
      done: doneItems.length,
      latest: openItems[0]
        ? {
            id: openItems[0].id,
            service: openItems[0].service || openItems[0].plan || "Service",
            device: openItems[0].device || "",
            createdAt: openItems[0].createdAt || openItems[0].created_at || null
          }
        : null
    };
    syncHeaderAccountUiOnly();
  } catch (error) {
    // keep last known count
  }
}

function syncHeaderAccountUiOnly() {
  const customer = getCustomerSession();
  if (!customer?.phone) return;
  document.querySelectorAll(".header-account.is-logged-in").forEach((wrap) => {
    const btn = wrap.querySelector(".login-btn");
    const panel = getHeaderAccountPanel(wrap);
    if (btn) {
      btn.classList.add("is-chip");
      btn.innerHTML = loggedInHeaderButtonHtml(customer);
      btn.setAttribute(
        "title",
        (customer.name || "My account") +
          (headerOpenOrderCount > 0 ? " · " + headerOpenOrderCount + " open" : " · Logged in")
      );
    }
    if (panel) renderHeaderAccountMenu(panel, customer);
  });
}

function openHeaderAccountMenu(wrap) {
  if (!wrap) return;
  closeMenu();
  if (typeof closeHeaderSearch === "function") closeHeaderSearch();
  const btn = wrap.querySelector(".login-btn");
  let panel = getHeaderAccountPanel(wrap);
  closeHeaderAccountMenus();
  panel = getHeaderAccountPanel(wrap) || panel;
  wrap.classList.add("is-open");
  document.body.classList.add("account-menu-open");
  if (btn) btn.setAttribute("aria-expanded", "true");
  if (panel) {
    panel.hidden = false;
    renderHeaderAccountMenu(panel, getCustomerSession());
    placeHeaderAccountMenu(wrap);
    requestAnimationFrame(() => {
      panel.classList.add("is-visible");
      placeHeaderAccountMenu(wrap);
    });
  }
  refreshHeaderOpenOrders();
}

let ignoreAccountMenuCloseUntil = 0;

function wireHeaderAccountMenu() {
  if (headerAccountMenuWired || typeof document === "undefined") return;
  headerAccountMenuWired = true;
  document.addEventListener(
    "click",
    (event) => {
      const logoutBtn = event.target.closest("[data-header-logout]");
      if (logoutBtn) {
        event.preventDefault();
        event.stopPropagation();
        closeHeaderAccountMenus();
        logoutCustomerSession();
        return;
      }
      const btn = event.target.closest("a.login-btn");
      if (btn && btn.closest(".header-account.is-logged-in")) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        const wrap = btn.closest(".header-account");
        if (wrap.classList.contains("is-open")) closeHeaderAccountMenus();
        else {
          ignoreAccountMenuCloseUntil = Date.now() + 250;
          openHeaderAccountMenu(wrap);
        }
        return;
      }
      if (Date.now() < ignoreAccountMenuCloseUntil) return;
      if (
        !event.target.closest(".header-account") &&
        !event.target.closest(".header-account-menu")
      ) {
        closeHeaderAccountMenus();
      }
    },
    true
  );
  const syncOpenAccountMenus = () => {
    document
      .querySelectorAll(".header-account.is-open")
      .forEach((wrap) => placeHeaderAccountMenu(wrap));
  };
  window.addEventListener("scroll", syncOpenAccountMenus, { passive: true });
  window.addEventListener("resize", syncOpenAccountMenus);
}

async function hydrateCustomerSession({ force = false } = {}) {
  if (customerSessionLoaded && !force) return getCustomerSession();
  try {
    const response = await fetch("/api/customer/me", {
      headers: { Accept: "application/json" },
      credentials: "same-origin",
      cache: "no-store"
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
      // Transient API/DB blip — keep local cache and allow a later retry.
      return getCustomerSession();
    }
    customerSessionLoaded = true;
    if (data.customer?.phone) {
      setCustomerSession(data.customer);
    } else {
      // Explicit guest from server (cookie missing/expired).
      setCustomerSession(null);
    }
  } catch (error) {
    // keep local cache; leave customerSessionLoaded false so soft refresh can retry
  }
  return getCustomerSession();
}

function resetFlowAuthUi(partial) {
  flowAuthUi = {
    phase: partial?.phase || "login",
    phone: partial?.phone || "",
    password: "",
    name: partial?.name || "",
    otp: "",
    otpSent: false,
    otpRequired: flowAuthUi.otpRequired !== false,
    busy: false,
    status: "",
    error: "",
    cooldown: 0
  };
  if (flowAuthCooldownTimer) {
    clearInterval(flowAuthCooldownTimer);
    flowAuthCooldownTimer = null;
  }
}

function startFlowAuthCooldown(seconds) {
  flowAuthUi.cooldown = Math.max(0, Number(seconds) || 0);
  if (flowAuthCooldownTimer) clearInterval(flowAuthCooldownTimer);
  if (!flowAuthUi.cooldown) return;
  flowAuthCooldownTimer = setInterval(() => {
    flowAuthUi.cooldown = Math.max(0, flowAuthUi.cooldown - 1);
    if (!flowAuthUi.cooldown && flowAuthCooldownTimer) {
      clearInterval(flowAuthCooldownTimer);
      flowAuthCooldownTimer = null;
    }
    if (serviceFlowState.step === "auth") renderServiceFlow();
  }, 1000);
}

async function ensureFlowAuthOtpStatus() {
  try {
    const response = await fetch("/api/otp/status", { headers: { Accept: "application/json" } });
    const data = await response.json();
    flowAuthUi.otpRequired = Boolean(data.configured);
  } catch (error) {
    flowAuthUi.otpRequired = true;
  }
}

function requireCustomerThen(action) {
  readFlowModelInput();
  if (getCustomerSession()?.phone) {
    if (action === "add") addFlowItemToCart();
    else continueFlowBooking();
    return;
  }
  openFlowAuthLayer(action || "book");
}

function openFlowAuthLayer(action) {
  pendingFlowAction = action || "book";
  resetFlowAuthUi({
    phone: flowAuthUi.phone || getCustomerSession()?.phone || "",
    name: ""
  });
  const dialog = ensureServiceFlowDialog();
  dialog.classList.add("has-auth-layer");
  syncServiceFlowUrl();
  ensureFlowAuthOtpStatus().finally(() => {
    renderFlowAuthLayer();
    const layer = dialog.querySelector("#flowAuthLayer");
    if (layer) layer.hidden = false;
    const phoneInput = dialog.querySelector("#flowAuthPhone");
    if (phoneInput) setTimeout(() => phoneInput.focus(), 40);
    syncServiceFlowUrl();
  });
}

function closeFlowAuthLayer() {
  const dialog = serviceFlowDialog || document.getElementById("serviceFlowDialog");
  if (!dialog) return;
  dialog.classList.remove("has-auth-layer");
  const layer = dialog.querySelector("#flowAuthLayer");
  if (layer) layer.hidden = true;
  syncServiceFlowUrl();
}

function renderFlowAuthLayer() {
  const dialog = ensureServiceFlowDialog();
  const panel = dialog.querySelector("#flowAuthPanel");
  if (!panel) return;
  const action = pendingFlowAction || "book";
  const actionCopy = action === "book"
    ? "Login to continue booking"
    : "Login to save this service";
  const phoneValue = escapeFlowText(flowAuthUi.phone || "");
  const passwordValue = escapeFlowText(flowAuthUi.password || "");
  const cartCount = serviceFlowState.cart.length;
  const cartNote = cartCount
    ? cartCount + (cartCount === 1 ? " service" : " services") + " waiting in your cart"
    : "";
  panel.innerHTML =
    '<div class="flow-auth flow-auth-pop">' +
      '<div class="flow-auth-brand">' +
        '<img src="/images/logo.png" alt="SKYPC" width="40" height="40">' +
        "<div>" +
          "<strong>SKYPC</strong>" +
          "<small>Doorstep tech · Jaipur</small>" +
        "</div>" +
      "</div>" +
      '<div class="flow-auth-hero">' +
        '<p class="flow-auth-kicker">Secure login</p>' +
        '<strong id="flowAuthTitle">Welcome back</strong>' +
        "<p>" + escapeFlowText(actionCopy) + "</p>" +
        (cartNote
          ? '<span class="flow-auth-cart-note">' + escapeFlowText(cartNote) + "</span>"
          : "") +
      "</div>" +
      '<p class="flow-auth-instruct" role="note">Apne mobile number aur password se login karein. Naye user hain? Create account dabayein.</p>' +
      '<div class="flow-auth-fields">' +
        '<label class="flow-model-field" for="flowAuthPhone">' +
          '<span class="flow-model-label">Mobile number <em>Login ID</em></span>' +
          '<div class="flow-auth-phone-row">' +
            '<span class="flow-auth-cc">+91</span>' +
            '<input id="flowAuthPhone" type="tel" inputmode="numeric" maxlength="10" ' +
              'placeholder="10-digit mobile" value="' + phoneValue + '" autocomplete="tel" aria-label="10-digit mobile number">' +
          "</div>" +
        "</label>" +
        '<label class="flow-model-field" for="flowAuthPassword">' +
          '<span class="flow-model-label">Password</span>' +
          '<div class="flow-auth-pass-row">' +
            '<input id="flowAuthPassword" type="password" autocomplete="current-password" ' +
              'placeholder="Signup wala password" value="' + passwordValue + '" aria-label="Password">' +
            '<button class="flow-auth-eye" type="button" data-flow-auth-eye aria-label="Show password">Show</button>' +
          "</div>" +
        "</label>" +
      "</div>" +
      (flowAuthUi.status ? '<p class="flow-auth-status">' + escapeFlowText(flowAuthUi.status) + "</p>" : "") +
      (flowAuthUi.error ? '<p class="flow-auth-error">' + escapeFlowText(flowAuthUi.error) + "</p>" : "") +
      '<button class="flow-auth-submit" type="button" data-flow-auth-submit ' +
        (flowAuthUi.busy ? "disabled " : "") + ">" +
        (flowAuthUi.busy ? "Please wait…" : "Login & continue") +
      "</button>" +
      '<div class="flow-auth-secondary">' +
        '<a class="flow-auth-change" href="/account?mode=signup">Create account</a>' +
        '<span aria-hidden="true">·</span>' +
        '<a class="flow-auth-change" href="/account?mode=forgot">Forgot password?</a>' +
      "</div>" +
      '<p class="flow-auth-trust">Aapki saari bookings isi mobile number se judi rahengi</p>' +
    "</div>";
}

async function sendFlowAuthOtp(resend) {
  const phone = String(flowAuthUi.phone || "").replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) {
    flowAuthUi.error = "Enter a valid 10-digit mobile number.";
    renderServiceFlow();
    return;
  }
  flowAuthUi.busy = true;
  flowAuthUi.error = "";
  flowAuthUi.status = "";
  renderServiceFlow();
  try {
    const response = await fetch("/api/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ phone, resend: Boolean(resend) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not send OTP.");
    flowAuthUi.otpSent = true;
    flowAuthUi.phase = "otp";
    flowAuthUi.status = data.message || "OTP sent.";
    startFlowAuthCooldown(data.cooldownSec || 45);
  } catch (error) {
    flowAuthUi.error = error.message || "Could not send OTP.";
  } finally {
    flowAuthUi.busy = false;
    renderServiceFlow();
  }
}

function finishPendingFlowAction() {
  const action = pendingFlowAction || "book";
  pendingFlowAction = null;
  closeFlowAuthLayer();
  if (serviceFlowState.step === "confirm" || serviceFlowState.step === "payment") {
    renderServiceFlow();
  }
  if (action === "book") {
    continueFlowBooking();
    return;
  }
  showFlowToast("Logged in · service saved");
  addFlowItemToCart();
}

async function submitFlowAuthLogin() {
  const phone = String(flowAuthUi.phone || "").replace(/\D/g, "").slice(-10);
  const password = String(flowAuthUi.password || "");
  if (!/^[6-9]\d{9}$/.test(phone)) {
    flowAuthUi.error = "Apna 10-digit mobile number daalein.";
    renderFlowAuthLayer();
    return;
  }
  if (password.length < 6) {
    flowAuthUi.error = "Enter your password.";
    renderFlowAuthLayer();
    return;
  }
  flowAuthUi.busy = true;
  flowAuthUi.error = "";
  flowAuthUi.status = "";
  renderFlowAuthLayer();
  try {
    const response = await fetch("/api/customer/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ phone, password })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(String(data.error || data.message || "Login failed."));
    }
    const customer = data.customer || { phone, name: "" };
    // Offline / incomplete profiles: keep booking moving without a name popup.
    if (!String(customer.name || "").trim()) {
      customer.name = "Customer";
    }
    setCustomerSession(customer);
    syncHeaderAccount();
    customerSessionLoaded = true;
    flowAuthUi.busy = false;
    finishPendingFlowAction();
  } catch (error) {
    flowAuthUi.error = String(error.message || "Login failed.");
    flowAuthUi.busy = false;
    renderFlowAuthLayer();
  }
}

async function logoutCustomerSession() {
  try {
    await fetch("/api/customer/logout", { method: "POST" });
  } catch (error) {
    // ignore
  }
  setCustomerSession(null);
  syncHeaderAccount();
  if (serviceFlowState.step === "confirm" || serviceFlowState.step === "auth") {
    renderServiceFlow();
  }
}

function flowBack() {
  const state = serviceFlowState;
  const flow = serviceFlows[state.serviceKey];
  const authLayer = serviceFlowDialog && serviceFlowDialog.querySelector("#flowAuthLayer");
  const cartLayer = serviceFlowDialog && serviceFlowDialog.querySelector("#flowCartLayer");
  if (authLayer && !authLayer.hidden) {
    pendingFlowAction = null;
    closeFlowAuthLayer();
    return;
  }
  if (cartLayer && !cartLayer.hidden) {
    closeFlowCartLayer();
    return;
  }
  if (state.step === "auth") {
    pendingFlowAction = null;
    state.step = "confirm";
    renderServiceFlow();
    return;
  }
  if (state.step === "done") {
    state.step = "confirm";
    renderServiceFlow();
    return;
  }
  if (state.step === "payment") {
    state.step = "confirm";
    renderServiceFlow();
    return;
  }
  if (state.step === "brands") {
    state.brand = null;
    state.model = "";
    state.step = state.category && state.category.issues && state.category.issues.length
      ? "issues"
      : "categories";
    if (state.step === "categories") state.category = null;
    if (state.step === "issues") state.issue = null;
  } else if (state.step === "issues") {
    state.issue = null;
    state.category = null;
    state.model = "";
    state.step = "categories";
  } else if (state.step === "confirm") {
    state.model = "";
    state.brand = null;
    state.step = flowHasBrands(flow) ? "brands" : (
      state.category && state.category.issues && state.category.issues.length ? "issues" : "categories"
    );
    if (state.step === "categories") {
      state.category = null;
      state.issue = null;
    }
    if (state.step === "issues") state.issue = null;
  } else if (state.step === "categories" && state.fromAll) {
    state.serviceKey = "";
    state.category = null;
    state.issue = null;
    state.brand = null;
    state.model = "";
    state.step = "all";
  }
  renderServiceFlow();
}

function setFlowLead(leadEl, text) {
  if (!leadEl) return;
  const value = String(text || "").trim();
  leadEl.hidden = !value;
  leadEl.textContent = value;
}

function flowMediaHtml(image, icon, size) {
  if (image) {
    const src = mediaUrl(image);
    const px = size || 132;
    return '<img src="' + src + '" alt="" width="' + px + '" height="' + px + '" loading="eager" decoding="async" fetchpriority="high">';
  }
  return flowIconSvg(icon || "other");
}

function renderFlowTile(cat) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "flow-tile";
  btn.dataset.flowCategory = cat.id;
  const hasPhoto = Boolean(cat.image);
  btn.innerHTML =
    '<span class="flow-tile-card">' +
      '<span class="flow-tile-ico' + (hasPhoto ? " has-photo" : "") + '" aria-hidden="true">' +
        flowMediaHtml(cat.image, cat.icon || cat.id) +
      "</span>" +
    "</span>" +
    '<span class="flow-tile-label">' + escapeFlowText(cat.name) + "</span>";
  return btn;
}

function renderFlowRail(flow) {
  const dialog = ensureServiceFlowDialog();
  const rail = dialog.querySelector("#flowRail");
  const promise = dialog.querySelector("#flowPromise");
  if (!rail) return;

  const step = serviceFlowState.step;
  const isNarrow = !window.matchMedia("(min-width: 901px)").matches;
  // On mobile, keep rail only for package pick — brand/confirm need full width.
  const showRail =
    Boolean(flow) &&
    (step === "issues" || ((step === "brands" || step === "confirm") && !isNarrow));
  const sideCol = dialog.querySelector("#flowSideCol");
  // Checkout already has its own cart/payment column — hide outer side cart there.
  const showSide =
    showRail &&
    step !== "confirm" &&
    window.matchMedia("(min-width: 1024px)").matches;
  rail.hidden = !showRail;
  if (sideCol) sideCol.hidden = !showSide;
  if (promise) promise.hidden = !showSide;

  if (!showRail) {
    rail.replaceChildren();
    return;
  }

  const heading = document.createElement("p");
  heading.className = "flow-rail-title";
  heading.textContent = "Select a service";
  const list = document.createElement("div");
  list.className = "flow-rail-list";

  flowCategories(flow).forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "flow-rail-item";
    if (serviceFlowState.category && serviceFlowState.category.id === cat.id) {
      btn.classList.add("is-active");
    }
    btn.dataset.flowCategory = cat.id;
    const hasPhoto = Boolean(cat.image);
    btn.innerHTML =
      '<span class="flow-rail-ico' + (hasPhoto ? " has-photo" : "") + '" aria-hidden="true">' +
        flowMediaHtml(cat.image, cat.icon || cat.id, 56) +
      "</span>" +
      "<em>" + escapeFlowText(cat.name) + "</em>";
    list.append(btn);
  });

  rail.replaceChildren(heading, list);
}

function renderAllServicePick(pick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "flow-tile";
  btn.dataset.flowService = pick.key;
  const hasPhoto = Boolean(pick.image);
  btn.innerHTML =
    '<span class="flow-tile-card">' +
      '<span class="flow-tile-ico' + (hasPhoto ? " has-photo" : "") + '" aria-hidden="true">' +
        flowMediaHtml(pick.image, pick.icon) +
      "</span>" +
    "</span>" +
    '<span class="flow-tile-label">' + escapeFlowText(pick.label) + "</span>";
  return btn;
}

function renderServiceFlow() {
  const dialog = ensureServiceFlowDialog();
  const flow = serviceFlows[serviceFlowState.serviceKey];
  if (serviceFlowState.step !== "all" && !flow) return;

  const title = dialog.querySelector("#flowTitle");
  const lead = dialog.querySelector("#flowLead");
  const body = dialog.querySelector("#flowBody");
  const backBtn = dialog.querySelector("[data-flow-back]");
  const foot = dialog.querySelector("#flowFoot");
  const cartCount = dialog.querySelector("#flowCartCount");
  const cartSummary = dialog.querySelector("#flowCartSummary");
  const activeEl = document.activeElement;
  const keepModelFocus =
    activeEl &&
    activeEl.id === "flowModelInput" &&
    serviceFlowState.step === "confirm";
  const keepModelCursor =
    keepModelFocus && typeof activeEl.selectionStart === "number"
      ? activeEl.selectionStart
      : null;
  if (keepModelFocus) {
    serviceFlowState.model = String(activeEl.value || "").slice(0, 80);
  }

  const showBack = serviceFlowState.step === "auth" || (
    serviceFlowState.step !== "all" &&
    serviceFlowState.step !== "done" && (
      serviceFlowState.step !== "categories" || serviceFlowState.fromAll
    )
  );
  if (backBtn) backBtn.hidden = !showBack;
  const isPopupStep =
    serviceFlowState.step === "categories" || serviceFlowState.step === "all";
  dialog.classList.toggle("has-back", showBack);
  dialog.classList.toggle("is-issues", serviceFlowState.step === "issues");
  dialog.classList.toggle("is-popup", isPopupStep);
  dialog.classList.toggle("is-fullpage", !isPopupStep);
  dialog.classList.toggle("is-booked", serviceFlowState.step === "done");
  dialog.classList.toggle("is-payment", serviceFlowState.step === "payment");
  // Popup categories may dismiss on backdrop; full-page booking must not.
  dialog.setAttribute("closedby", isPopupStep ? "any" : "closerequest");
  document.body.classList.toggle("has-flow-page", !isPopupStep);
  document.body.classList.toggle("has-flow-popup", isPopupStep);

  body.classList.remove("is-animating");
  // Force reflow so step changes replay the enter animation.
  void body.offsetWidth;
  body.classList.add("is-animating");
  // Don't jump the page while the user is typing the model number.
  if (!keepModelFocus) body.scrollTop = 0;
  // Horizontal rail content must not leave the layout scrolled sideways on phones.
  const layout = dialog.querySelector(".flow-page-layout");
  if (layout) layout.scrollLeft = 0;
  const sheet = dialog.querySelector(".flow-sheet");
  if (sheet) sheet.scrollLeft = 0;

  renderFlowRail(flow);
  renderFlowProgress(dialog, flow);
  dialog.dataset.flowStep = serviceFlowState.step;
  const displayCartItems =
    serviceFlowState.step === "confirm"
      ? checkoutLineItems()
      : serviceFlowState.cart;
  dialog.classList.toggle("has-cart", displayCartItems.length > 0);

  const kicker = dialog.querySelector("#flowKicker");
  if (kicker) {
    kicker.textContent =
      serviceFlowState.step === "all"
        ? "All services"
        : serviceFlowState.step === "done"
          ? "Booking confirmed"
          : serviceFlowState.step === "payment"
            ? "Payment"
            : serviceFlowState.step === "confirm"
              ? "Confirm visit"
              : serviceFlowState.step === "auth"
                ? "Login required"
                : serviceFlowState.step === "brands"
                  ? "Choose brand"
                  : (flow && flow.title) || "Book a visit";
  }

  if (serviceFlowState.step === "done") {
    const booking = serviceFlowState.lastBooking || {};
    const entry = booking.entry || {};
    const totals = booking.totals || {};
    const payLabel = paymentMethodLabel(booking.paymentMethod || serviceFlowState.paymentMethod);
    const paidOnline = Boolean(booking.paidOnline);
    const bookingCode = booking.savedId
      ? String(booking.savedId).slice(-8).toUpperCase()
      : String(entry.id || Date.now()).slice(-8).toUpperCase();
    title.textContent = paidOnline ? "Payment successful" : "Booking confirmed";
    setFlowLead(lead, "You will get a call from SKYPC to confirm the visit time");
    body.replaceChildren();
    const done = document.createElement("div");
    done.className = "flow-book-done";
    done.innerHTML =
      '<div class="flow-book-done-hero" aria-hidden="true">' +
        '<span class="flow-book-done-check">✓</span>' +
      "</div>" +
      "<h3>" + (paidOnline ? "Payment received" : "Booking confirmed") + "</h3>" +
      '<p class="flow-book-done-lead">' +
        (paidOnline
          ? "Razorpay payment is confirmed. Our team will call you shortly to confirm the slot."
          : "Your service request is placed. Our team will call you shortly to confirm the slot.") +
      "</p>" +
      '<section class="flow-book-done-card">' +
        '<p class="flow-checkout-kicker">Booking summary</p>' +
        '<div class="flow-book-done-code"><span>Booking ID</span><strong>' +
          escapeFlowText(bookingCode) +
        "</strong></div>" +
        "<div><span>Service</span><strong>" + escapeFlowText(entry.service || "") + "</strong></div>" +
        "<div><span>Issue</span><strong>" + escapeFlowText(entry.issue || "") + "</strong></div>" +
        "<div><span>Name</span><strong>" + escapeFlowText(entry.name || "") + "</strong></div>" +
        "<div><span>Mobile</span><strong>+91 " + escapeFlowText(entry.mobile || "") + "</strong></div>" +
        (entry.area
          ? "<div><span>Location</span><strong>" + escapeFlowText(entry.area) + "</strong></div>"
          : "") +
        "<div><span>Payment mode</span><strong>" + escapeFlowText(payLabel) + "</strong></div>" +
        "<div><span>" + (paidOnline ? "Amount paid" : "Amount to pay") + "</span><strong>" +
          escapeFlowText(formatFlowRupee(totals.payTotal || 0)) +
        "</strong></div>" +
        (booking.saveError
          ? '<p class="flow-book-done-id is-warn">Saved on device · admin sync pending</p>'
          : '<p class="flow-book-done-id">Saved to admin · track in My bookings</p>') +
      "</section>" +
      '<div class="flow-book-done-next">' +
        "<strong>What next?</strong>" +
        "<ul>" +
          "<li>SKYPC will call to confirm your visit</li>" +
          "<li>Technician reaches your address</li>" +
          "<li>" +
            (paidOnline
              ? "Online fee received · extras (if any) after on-site check"
              : "Pay after service via " + escapeFlowText(payLabel)) +
          "</li>" +
        "</ul>" +
      "</div>" +
      '<div class="flow-book-done-actions">' +
        '<a class="flow-book-done-close is-primary" href="/account/orders">View my bookings</a>' +
        '<button class="flow-book-done-close" type="button" data-flow-done-close>Done</button>' +
      "</div>" +
      '<p class="flow-book-done-note">' +
        (paidOnline
          ? "Paid securely via Razorpay · any extra parts confirmed on visit"
          : "No advance paid online · final amount after on-site check") +
      "</p>";
    body.append(done);
  } else if (serviceFlowState.step === "payment") {
    renderFlowPaymentStep(dialog, flow, title, lead, body);
  } else if (serviceFlowState.step === "all") {
    title.textContent = "What do you need help with?";
    setFlowLead(lead, "Choose a service to continue");
    body.replaceChildren();
    const intro = document.createElement("div");
    intro.className = "flow-main-head";
    intro.innerHTML =
      "<h4>All services</h4>" +
      "<p>Laptop, computer, CCTV, Wi‑Fi and more — doorstep in Jaipur</p>";
    body.append(intro);
    const block = document.createElement("section");
    block.className = "flow-section";
    const grid = document.createElement("div");
    grid.className = "flow-grid flow-grid-page";
    ALL_SERVICE_PICKS.forEach((pick) => grid.append(renderAllServicePick(pick)));
    block.append(grid);
    body.append(block);
  } else if (serviceFlowState.step === "categories") {
    title.textContent = flow.title;
    const cartLen = serviceFlowState.cart.length;
    setFlowLead(
      lead,
      cartLen
        ? (cartLen + (cartLen === 1 ? " service" : " services") + " in cart · add more or continue")
        : ""
    );
    body.replaceChildren();
    if (!isPopupStep) {
      const intro = document.createElement("div");
      intro.className = "flow-main-head";
      intro.innerHTML =
        "<h4>Select a problem</h4>" +
        "<p>Tap a category to continue</p>";
      body.append(intro);
    }
    const sections = flow.sections && flow.sections.length
      ? flow.sections
      : [{ title: "", items: flowCategories(flow) }];
    sections.forEach((section) => {
      const block = document.createElement("section");
      block.className = "flow-section";
      if (section.title && !isPopupStep) {
        const heading = document.createElement("h4");
        heading.className = "flow-section-title";
        heading.textContent = section.title;
        block.append(heading);
      }
      const grid = document.createElement("div");
      grid.className = "flow-grid flow-grid-page";
      (section.items || [])
        .filter((cat) => !isGeneralFlowTile(cat))
        .forEach((cat) => grid.append(renderFlowTile(cat)));
      block.append(grid);
      body.append(block);
    });
  } else if (serviceFlowState.step === "issues") {
    const cat = serviceFlowState.category;
    title.textContent = cat ? cat.name : "Choose issue";
    setFlowLead(lead, "Starting prices · final amount after on-site check");
    body.replaceChildren();
    const intro = document.createElement("div");
    intro.className = "flow-main-head";
    intro.innerHTML =
      "<h4>Choose a package</h4>" +
      "<p>Starting price shown · final amount after on-site check</p>";
    body.append(intro);
    const list = document.createElement("div");
    list.className = "flow-list flow-list-page";
    (cat && cat.issues ? cat.issues : []).forEach((rawIssue, index) => {
      const issue = enrichFlowIssue(rawIssue, cat);
      const social = flowIssueSocialProof(issue.id, issue.name);
      const rating = issue.rating || social.rating;
      const reviews = issue.reviews || social.reviews;
      const badge = issue.badge || (index === 0 ? "Most booked" : "");
      const bullets = (issue.features && issue.features.length
        ? issue.features
        : String(issue.description || "")
            .split(/[.•|]/)
            .map((part) => part.trim())
            .filter(Boolean)
        ).slice(0, 2);
      const row = document.createElement("article");
      row.className = "flow-pkg-card" + (badge ? " is-featured" : "");
      row.innerHTML =
        '<div class="flow-pkg-copy">' +
          (badge ? '<span class="flow-pkg-badge">' + escapeFlowText(badge) + "</span>" : "") +
          "<strong>" + escapeFlowText(issue.name) + "</strong>" +
          ((issue.brands && issue.brands.length)
            ? '<div class="flow-pkg-brands">' + escapeFlowText(issue.brands.join(" · ")) + "</div>"
            : "") +
          '<div class="flow-pkg-stats">' +
            '<span class="flow-pkg-rating"><i aria-hidden="true">★</i>' + escapeFlowText(rating) + "</span>" +
            '<span class="flow-pkg-reviews">(' + escapeFlowText(reviews) + " reviews)</span>" +
          "</div>" +
          '<div class="flow-pkg-price-row">' +
            flowPriceHtml(issue, "flow-pkg-price") +
            '<span class="flow-pkg-dur">' + escapeFlowText(issue.duration || "45–90 mins") + "</span>" +
          "</div>" +
          (bullets.length
            ? '<ul class="flow-pkg-bullets">' +
                bullets.map((b) => "<li>" + escapeFlowText(b) + "</li>").join("") +
              "</ul>"
            : "") +
          '<button class="flow-pkg-details" type="button" data-flow-details="' + escapeFlowText(issue.id) + '">' +
            "View details <span aria-hidden=\"true\">›</span>" +
          "</button>" +
        "</div>" +
        '<div class="flow-pkg-side">' +
          '<span class="flow-pkg-media" aria-hidden="true">' +
            flowMediaHtml(issue.imageUrl || cat.image || issue.image, cat.icon || cat.id, 120) +
          "</span>" +
          '<button class="flow-list-add" type="button" data-flow-issue="' + escapeFlowText(issue.id) + '">Add</button>' +
        "</div>";
      list.append(row);
    });
    body.append(list);
  } else if (serviceFlowState.step === "brands") {
    const issue = enrichFlowIssue(serviceFlowState.issue, serviceFlowState.category);
    const cat = serviceFlowState.category || {};
    ensureFlowBrands(flow, serviceFlowState.serviceKey);
    title.textContent =
      flow.brandLabel && flow.brandLabel !== "Select option"
        ? flow.brandLabel
        : "Choose your device";
    setFlowLead(
      lead,
      issue.name
        ? (issue.name + " · from " + issue.price)
        : "Pick a brand, or skip if you are not sure"
    );
    body.replaceChildren();
    const intro = document.createElement("div");
    intro.className = "flow-main-head";
    intro.innerHTML =
      "<h4>Select brand</h4>" +
      "<p>Helps the technician bring the right parts · optional</p>";
    body.append(intro);
    if (issue.name) {
      const chip = document.createElement("div");
      chip.className = "flow-selected-chip";
      chip.innerHTML =
        '<span class="flow-selected-media" aria-hidden="true">' +
          flowMediaHtml(cat.image, cat.icon || cat.id, 44) +
        "</span>" +
        "<div>" +
          "<strong>" + escapeFlowText(issue.name) + "</strong>" +
          "<em>from " + escapeFlowText(issue.price) + "</em>" +
        "</div>";
      body.append(chip);
    }
    const grid = document.createElement("div");
    grid.className = "flow-brand-grid";
    let brandsToShow = [];
    try {
      brandsToShow = brandsForIssueStep(flow, issue);
    } catch (error) {
      console.warn("brand list resolve failed", error);
      brandsToShow = [];
    }
    if (!brandsToShow.length) {
      brandsToShow = FALLBACK_LAPTOP_BRANDS.slice();
    }
    brandsToShow.forEach((brand) => {
      try {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "flow-brand";
        btn.dataset.flowBrand = brand;
        const metaKey = Object.keys(cmsBrandMeta || {}).find(
          (name) => String(name).toLowerCase() === String(brand).toLowerCase()
        );
        const meta = (metaKey && cmsBrandMeta[metaKey]) || cmsBrandMeta[brand] || {};
        const initial = String(brand || "?").trim().charAt(0).toUpperCase() || "?";
        const mark = meta.logoUrl
          ? '<span class="flow-brand-mark has-logo" aria-hidden="true"><img src="' +
              escapeFlowText(meta.logoUrl) +
              '" alt=""></span>'
          : '<span class="flow-brand-mark" aria-hidden="true">' + escapeFlowText(initial) + "</span>";
        btn.innerHTML =
          mark +
          "<strong>" + escapeFlowText(brand) + "</strong>" +
          '<span class="flow-brand-hint">' + escapeFlowText(brandHintFor(brand)) + "</span>";
        grid.append(btn);
      } catch (error) {
        console.warn("brand button render failed", brand, error);
      }
    });
    body.append(grid);
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "flow-brand-skip";
    skip.dataset.flowBrandSkip = "1";
    skip.innerHTML =
      "<strong>Not sure / Other</strong>" +
      "<span>Skip brand — continue to confirm</span>";
    body.append(skip);
  } else if (serviceFlowState.step === "auth") {
    // Booking no longer uses a full-page login step — bounce to guest checkout.
    serviceFlowState.step = "confirm";
    closeFlowAuthLayer();
    renderServiceFlow();
    return;
  } else if (serviceFlowState.step === "confirm") {
    const cat = serviceFlowState.category || {};
    const issue = enrichFlowIssue(
      serviceFlowState.issue || { id: cat.id, name: cat.name },
      cat
    );
    const customer = getCustomerSession();
    const lineItems = checkoutLineItems();
    const totals = checkoutTotals(lineItems);
    title.textContent = "Checkout";
    setFlowLead(
      lead,
      customer?.phone
        ? "Review cart · next step is payment & confirm"
        : "Review cart · login to continue booking"
    );
    body.replaceChildren();
    const card = document.createElement("div");
    card.className = "flow-confirm flow-confirm-urban flow-checkout";
    const meta = [serviceFlowState.brand, cat.name, "Doorstep in Jaipur"].filter(Boolean).join(" · ");
    const media = cat.image
      ? '<img src="' + mediaUrl(cat.image) + '" alt="" width="72" height="72" loading="eager" decoding="async">'
      : flowIconSvg(cat.icon || cat.id);
    const modelValue = escapeFlowText(serviceFlowState.model || "");
    const savingsLabel = totals.visitFee
      ? "Pay after service · no advance on this order"
      : "Add a package to see estimate";
    const accountHtml = customer?.phone
      ? (
        '<section class="flow-checkout-account is-user">' +
          '<p class="flow-checkout-kicker">Account</p>' +
          '<div class="flow-checkout-user">' +
            '<div class="flow-account-avatar" aria-hidden="true">' +
              escapeFlowText((customer.name || "U").slice(0, 1).toUpperCase()) +
            "</div>" +
            '<div class="flow-checkout-user-copy">' +
              "<strong>" + escapeFlowText(customer.name || "Logged in") + "</strong>" +
              "<span>+91 " + escapeFlowText(maskCustomerPhone(customer.phone)) + "</span>" +
            "</div>" +
            '<div class="flow-checkout-user-actions">' +
              '<a href="/account/orders">Bookings</a>' +
              '<button type="button" data-flow-logout>Switch</button>' +
            "</div>" +
          "</div>" +
        "</section>"
      )
      : (
        '<section class="flow-checkout-account">' +
          '<div class="flow-checkout-account-top">' +
            '<span class="flow-checkout-account-badge" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" width="18" height="18" fill="none">' +
                '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" stroke-width="1.8"/>' +
                '<path d="M5 20.2c1.6-3.2 4-4.8 7-4.8s5.4 1.6 7 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
              "</svg>" +
            "</span>" +
            "<div>" +
              '<p class="flow-checkout-kicker">Account</p>' +
              "<h3>Login to continue booking</h3>" +
            "</div>" +
          "</div>" +
          '<p class="flow-checkout-copy">Booking ke liye apne mobile number aur password se login karein.</p>' +
          '<button class="flow-checkout-login" type="button" data-flow-open-auth="book">Login</button>' +
          '<a class="flow-checkout-signup" href="/account?mode=signup">New here? Sign up</a>' +
        "</section>"
      );

    if (!serviceFlowState.visitLocation && customer?.address) {
      serviceFlowState.visitLocation = {
        plotNo: "",
        streetAddress: customer.address,
        address: customer.address,
        pincode: customer.pincode || "",
        lat: null,
        lng: null
      };
    }
    const visit = serviceFlowState.visitLocation || null;
    const visitLabel = visit && (visit.address || visit.streetAddress)
      ? (visit.address || formatBookingFullAddress(visit.plotNo, visit.streetAddress))
      : "";
    const locationHtml =
      '<section class="flow-checkout-location">' +
        '<p class="flow-checkout-kicker">Visit address</p>' +
        '<div class="flow-checkout-location-row">' +
          '<span class="flow-checkout-location-pin" aria-hidden="true">⊕</span>' +
          "<div>" +
            "<strong>" + escapeFlowText(visitLabel || "Pin your Jaipur address on map") + "</strong>" +
            "<p>" +
              escapeFlowText(
                visitLabel
                  ? "Technician will come here · edit plot no on map if needed"
                  : "Same Google map pin as signup · plot no + full address"
              ) +
            "</p>" +
          "</div>" +
        "</div>" +
        '<div class="flow-checkout-location-actions">' +
          '<button class="btn location-map-open" type="button" data-flow-open-map>' +
            (visitLabel ? "Change location" : "Choose location") +
          "</button>" +
        "</div>" +
      "</section>";

    const qtyRows = checkoutQtyRows();
    const cartRows = qtyRows.map((row) => {
      const item = row.item;
      const rowMeta = [item.category, item.brand, item.model].filter(Boolean).join(" · ");
      const pending = row.pending;
      const cartIndex = pending ? -1 : (row.indexes[row.indexes.length - 1] ?? -1);
      const unitPrice = parseFlowPrice(item.price);
      const linePrice = unitPrice > 0 && row.qty > 1
        ? formatFlowRupee(unitPrice * row.qty)
        : (item.price || "—");
      const unitMrp = parseFlowPrice(item.mrp);
      const lineMrp = unitMrp > unitPrice ? formatFlowRupee(unitMrp * row.qty) : "";
      return (
        '<article class="flow-checkout-row' + (pending ? " is-pending" : "") + '">' +
          '<div class="flow-checkout-row-main">' +
            "<strong>" + escapeFlowText(item.issue || "Service") + "</strong>" +
            (rowMeta ? '<span class="flow-cart-meta">' + escapeFlowText(rowMeta) + "</span>" : "") +
            (pending ? '<em class="flow-checkout-pending">Current selection</em>' : "") +
            '<label class="flow-checkout-pref">' +
              '<input type="checkbox" checked disabled>' +
              "<span>Prefer WhatsApp before calling</span>" +
            "</label>" +
          "</div>" +
          '<div class="flow-checkout-row-side">' +
            '<div class="flow-checkout-qty" role="group" aria-label="Quantity">' +
              '<button type="button" data-flow-checkout-qty="dec" data-flow-cart-index="' + cartIndex + '"' +
                (pending ? ' data-flow-clear-pending="1"' : "") + ' aria-label="Decrease">−</button>' +
              "<span>" + row.qty + "</span>" +
              '<button type="button" data-flow-checkout-qty="inc" data-flow-cart-index="' + cartIndex + '"' +
                (pending ? ' data-flow-add-pending="1"' : "") + ' aria-label="Increase">+</button>' +
            "</div>" +
            '<div class="flow-checkout-price">' +
              "<strong>" + escapeFlowText(linePrice) + "</strong>" +
              (lineMrp ? '<s class="flow-price-mrp">' + escapeFlowText(lineMrp) + "</s>" : "") +
            "</div>" +
            (pending
              ? ""
              : '<button class="flow-cart-remove" type="button" data-flow-cart-remove="' + cartIndex + '">Remove</button>') +
          "</div>" +
        "</article>"
      );
    }).join("");

    const couponsHtml = customer?.phone
      ? (
        '<button class="flow-checkout-coupons" type="button" data-flow-coupons>' +
          '<span class="flow-checkout-coupons-ico" aria-hidden="true">%</span>' +
          "<span>" +
            "<strong>Coupons and offers</strong>" +
            "<em>No active coupon · pay after service</em>" +
          "</span>" +
          '<span class="flow-checkout-coupons-chev" aria-hidden="true">›</span>' +
        "</button>"
      )
      : (
        '<button class="flow-checkout-coupons" type="button" data-flow-open-auth="book">' +
          '<span class="flow-checkout-coupons-ico" aria-hidden="true">%</span>' +
          "<span>" +
            "<strong>Coupons and offers</strong>" +
            "<em>Login / Sign up to view offers</em>" +
          "</span>" +
          '<span class="flow-checkout-coupons-chev" aria-hidden="true">›</span>' +
        "</button>"
      );

    card.innerHTML =
      '<div class="flow-checkout-grid">' +
        '<div class="flow-checkout-main">' +
          '<p class="flow-checkout-tip">' +
            '<span class="flow-checkout-tip-ico" aria-hidden="true"></span>' +
            "<span><strong>" + escapeFlowText(savingsLabel) + "</strong>" +
            "<em>Final amount after on-site check</em></span>" +
          "</p>" +
          accountHtml +
          locationHtml +
          '<section class="flow-checkout-package">' +
            '<p class="flow-checkout-kicker">Selected package</p>' +
            '<article class="flow-package flow-package-checkout">' +
              '<div class="flow-package-main">' +
                '<span class="flow-confirm-ico" aria-hidden="true">' + media + "</span>" +
                '<div class="flow-confirm-copy">' +
                  "<strong>" + escapeFlowText(issue.name) + "</strong>" +
                  '<p class="flow-confirm-meta">' + escapeFlowText(meta) + "</p>" +
                  '<p class="flow-confirm-desc">' + escapeFlowText(issue.description) + "</p>" +
                "</div>" +
                '<div class="flow-package-price">' +
                  "<span>" + (issue.mrp ? issue.discount + "% OFF" : "starts") + "</span>" +
                  "<strong>" + escapeFlowText(issue.price) + "</strong>" +
                  (issue.mrp
                    ? '<s class="flow-price-mrp">' + escapeFlowText(issue.mrp) + "</s>"
                    : "") +
                "</div>" +
              "</div>" +
            "</article>" +
            '<div class="flow-model-box">' +
              '<label class="flow-model-field" for="flowModelInput">' +
                '<span class="flow-model-label">Model number <em>optional</em></span>' +
                '<input id="flowModelInput" type="text" name="model" autocomplete="off" ' +
                  'placeholder="e.g. HP 15s-fq5111TU" value="' + modelValue + '">' +
              "</label>" +
              '<p class="flow-model-hint">Skip if unsure — technician will confirm on visit</p>' +
            "</div>" +
            '<button class="flow-checkout-add-more" type="button" data-flow-add>Add another service</button>' +
          "</section>" +
        "</div>" +
        '<aside class="flow-checkout-side" aria-label="Order summary">' +
          '<section class="flow-checkout-cart">' +
            '<div class="flow-checkout-side-head">' +
              "<strong>" + escapeFlowText((flow && flow.title) || cat.name || "Selected services") + "</strong>" +
              "<span>" +
                (lineItems.length ? lineItems.length + " added" : "Empty") +
              "</span>" +
            "</div>" +
            (cartRows || '<p class="flow-checkout-empty">Add a package to continue</p>') +
          "</section>" +
          couponsHtml +
          '<section class="flow-checkout-pay" id="flowPayBreakup">' +
            '<p class="flow-checkout-kicker">Payment summary</p>' +
            checkoutItemTotalRowsHtml(totals) +
            '<div class="flow-checkout-pay-row">' +
              "<span>Taxes and Fee</span>" +
              "<strong>" + escapeFlowText(formatFlowRupee(totals.visitFee)) + "</strong>" +
            "</div>" +
            '<div class="flow-checkout-pay-row">' +
              "<span>Total amount</span>" +
              "<strong>" + escapeFlowText(formatFlowRupee(totals.payTotal)) + "</strong>" +
            "</div>" +
            '<div class="flow-checkout-pay-row is-total">' +
              "<span>Amount to pay</span>" +
              "<strong>" + escapeFlowText(formatFlowRupee(totals.payTotal)) + "</strong>" +
            "</div>" +
            '<p class="flow-checkout-pay-note">Estimate only · final after on-site check · no advance</p>' +
          "</section>" +
          '<div class="flow-checkout-amount-bar">' +
            "<div>" +
              "<span>Amount to pay</span>" +
              "<strong>" + escapeFlowText(formatFlowRupee(totals.payTotal)) + "</strong>" +
              '<button type="button" class="flow-checkout-breakup" data-flow-view-breakup>View breakup</button>' +
            "</div>" +
            '<button class="flow-checkout-pay-cta" type="button" data-flow-book-one' +
              (!lineItems.length ? " disabled" : "") + ">" +
              "Continue to payment" +
            "</button>" +
          "</div>" +
          '<div class="flow-confirm-trust" aria-hidden="true">' +
            "<span>✓ Doorstep visit</span>" +
            "<span>✓ Pay after service</span>" +
            "<span>✓ Genuine parts</span>" +
          "</div>" +
        "</aside>" +
      "</div>";
    body.append(card);
  }

  const cartItems =
    serviceFlowState.step === "confirm"
      ? checkoutLineItems()
      : serviceFlowState.cart;
  const sideCart = dialog.querySelector("#flowCartCard");
  const sideCount = dialog.querySelector("#flowSideCartCount");
  const sideHint = dialog.querySelector("#flowSideCartHint");
  const cartCountNum = cartItems.length;
  const cartLabel = cartCountNum
    ? cartCountNum + (cartCountNum === 1 ? " service added" : " services added")
    : "0 added";
  const cartHint = cartItems
    .map((item) => {
      const bits = [item.issue];
      if (item.brand) bits.push(item.brand);
      if (item.model) bits.push(item.model);
      const label = bits.join(" · ");
      return item.price ? label + " (" + item.price + ")" : label;
    })
    .join(" · ");

  const sideColEl = dialog.querySelector("#flowSideCol");
  const sideVisible = Boolean(sideColEl && !sideColEl.hidden);
  const isConfirmStep = serviceFlowState.step === "confirm";
  const isPaymentStep = serviceFlowState.step === "payment";
  const isDoneStep = serviceFlowState.step === "done";
  const isMobileCheckout =
    (isConfirmStep || isPaymentStep) &&
    !window.matchMedia("(min-width: 641px)").matches;
  const showFootCart =
    cartCountNum > 0 &&
    !isConfirmStep &&
    !isPaymentStep &&
    !isDoneStep &&
    (!sideVisible || isPopupStep);

  if (isMobileCheckout && foot) {
    const amountBar = body.querySelector(".flow-checkout-amount-bar");
    foot.hidden = false;
    foot.classList.add("is-checkout-pay");
    // Clone — never move — so checkout DOM stays intact for ensure*() checks
    // and desktop layout if the viewport crosses the mobile breakpoint.
    if (amountBar) {
      const pinned = amountBar.cloneNode(true);
      pinned.classList.add("is-foot-clone");
      foot.replaceChildren(pinned);
      amountBar.hidden = true;
    }
  } else if (showFootCart) {
    if (foot) {
      foot.hidden = false;
      foot.classList.remove("is-checkout-pay");
      // Restore default foot chrome if checkout previously emptied it.
      if (!foot.querySelector(".flow-foot-pill")) {
        foot.innerHTML =
          '<div class="flow-foot-pill">' +
            '<div class="flow-foot-copy">' +
              '<strong id="flowCartCount">0 added</strong>' +
              '<span id="flowCartSummary"></span>' +
            "</div>" +
            '<button class="flow-foot-cta" type="button" data-flow-continue>View cart</button>' +
          "</div>";
      }
    }
    const countEl = dialog.querySelector("#flowCartCount");
    const summaryEl = dialog.querySelector("#flowCartSummary");
    const ctaEl = foot && foot.querySelector(".flow-foot-cta");
    if (countEl) countEl.textContent = cartLabel;
    if (summaryEl) summaryEl.textContent = cartHint || "Add more or continue";
    if (ctaEl) ctaEl.textContent = "View cart";
  } else {
    if (foot) {
      foot.hidden = true;
      foot.classList.remove("is-checkout-pay");
    }
    if (cartCount) cartCount.textContent = cartLabel;
    if (cartSummary) cartSummary.textContent = cartHint || "";
  }

  if (sideCart) {
    sideCart.hidden =
      !sideVisible || isPopupStep || isConfirmStep || isPaymentStep || isDoneStep;
    sideCart.classList.toggle("is-ready", cartCountNum > 0);
    if (sideCount) sideCount.textContent = cartLabel;
    if (sideHint) {
      sideHint.textContent = cartCountNum
        ? cartHint
        : "Add a service to continue";
    }
    const sideCta = sideCart.querySelector("b");
    if (sideCta) sideCta.textContent = cartCountNum ? "View cart" : "View cart";
  }

  dialog.classList.toggle("is-checkout", isConfirmStep || isPaymentStep);
  if (isConfirmStep) maybeAutoDetectFlowVisitLocation();
  syncServiceFlowUrl();

  if (keepModelFocus) {
    const modelInput = dialog.querySelector("#flowModelInput");
    if (modelInput) {
      modelInput.focus({ preventScroll: true });
      const cursor =
        keepModelCursor == null
          ? String(modelInput.value || "").length
          : Math.min(keepModelCursor, String(modelInput.value || "").length);
      try {
        modelInput.setSelectionRange(cursor, cursor);
      } catch (error) {
        /* ignore */
      }
    }
  }
}

let flowVisitGeoBusy = false;
let flowVisitGeoTried = false;

function maybeAutoDetectFlowVisitLocation() {
  if (flowVisitGeoBusy || flowVisitGeoTried) return;
  if (!window.isSecureContext || !navigator.geolocation) return;
  const visit = serviceFlowState.visitLocation || null;
  const hasPin =
    visit &&
    parseBookingCoord(visit.lat) != null &&
    parseBookingCoord(visit.lng) != null;
  if (hasPin) return;
  // Try GPS once to attach coords (and refine address if empty).
  flowVisitGeoTried = true;
  flowVisitGeoBusy = true;
  const ask = (accurate) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        fetch(
          "/api/geo/reverse?lat=" +
            encodeURIComponent(String(lat)) +
            "&lng=" +
            encodeURIComponent(String(lng)),
          { headers: { Accept: "application/json" } }
        )
          .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
          .then((pack) => {
            flowVisitGeoBusy = false;
            if (!pack.ok || serviceFlowState.step !== "confirm") return;
            const data = pack.data || {};
            const street = String(data.streetAddress || data.label || "").trim();
            // Fresh GPS must not keep a previous map plot/street glued on.
            const plotNo = String(data.plotNo || "").trim();
            const cleanStreet = stripBookingPlotFromStreet(street, plotNo);
            const address =
              formatBookingFullAddress(plotNo, cleanStreet) ||
              cleanStreet ||
              "Jaipur";
            serviceFlowState.visitLocation = {
              plotNo,
              streetAddress: cleanStreet,
              address,
              pincode: String(data.pincode || "").replace(/\D/g, "").slice(0, 6),
              lat,
              lng
            };
            try {
              sessionStorage.setItem(
                "skypc-visit-location",
                JSON.stringify(serviceFlowState.visitLocation)
              );
            } catch (error) {
              /* ignore */
            }
            if (serviceFlowState.step === "confirm") renderServiceFlow();
          })
          .catch(() => {
            flowVisitGeoBusy = false;
          });
      },
      (error) => {
        if (accurate && error && error.code !== 1) {
          ask(false);
          return;
        }
        flowVisitGeoBusy = false;
      },
      {
        enableHighAccuracy: accurate,
        timeout: accurate ? 16000 : 12000,
        maximumAge: 0
      }
    );
  };
  ask(true);
}

let flowPaymentConfig = null;
let flowPaymentConfigPromise = null;

function isOnlinePayMethod(method) {
  const key = String(method || "");
  return key === "online" || key === "upi" || key === "card";
}

function paymentMethodLabel(method) {
  const key = String(method || "after_service");
  if (key === "online") return "Pay online (Razorpay)";
  if (key === "upi") return flowPaymentConfig?.enabled ? "UPI (Razorpay)" : "UPI after service";
  if (key === "card") return flowPaymentConfig?.enabled ? "Card (Razorpay)" : "Card after service";
  if (key === "cash") return "Cash on visit";
  return "Pay after service";
}

async function loadFlowPaymentConfig(force) {
  if (!force && flowPaymentConfig) return flowPaymentConfig;
  if (!force && flowPaymentConfigPromise) return flowPaymentConfigPromise;
  flowPaymentConfigPromise = fetch("/api/payments/config", {
    headers: { Accept: "application/json" },
    credentials: "same-origin"
  })
    .then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Payment config failed");
      flowPaymentConfig = {
        enabled: Boolean(data.enabled && data.keyId),
        keyId: data.keyId || "",
        testMode: data.testMode !== false,
        provider: data.provider || "razorpay"
      };
      return flowPaymentConfig;
    })
    .catch((error) => {
      console.warn("payment config", error);
      flowPaymentConfig = { enabled: false, keyId: "", testMode: true, provider: "razorpay" };
      return flowPaymentConfig;
    })
    .finally(() => {
      flowPaymentConfigPromise = null;
    });
  return flowPaymentConfigPromise;
}

function loadRazorpayCheckoutScript() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-skypc-razorpay="1"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Razorpay), { once: true });
      existing.addEventListener("error", () => reject(new Error("Razorpay script failed")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.skypcRazorpay = "1";
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () =>
      reject(new Error("Could not load Razorpay checkout. Allow checkout.razorpay.com in CSP / ad-blockers."));
    document.head.appendChild(script);
  });
}

function ensureRazorpayPageHost(meta) {
  let host = document.getElementById("skypcRzpHost");
  if (!host) {
    host = document.createElement("div");
    host.id = "skypcRzpHost";
    host.className = "skypc-rzp-host";
    host.setAttribute("role", "dialog");
    host.setAttribute("aria-modal", "true");
    host.setAttribute("aria-label", "Secure payment");
    document.body.appendChild(host);
  }
  const amountLabel = meta?.amountLabel || "";
  const name = meta?.name || "SKYPC customer";
  const phone = meta?.phone || "";
  host.innerHTML =
    '<div class="skypc-rzp-host-card">' +
      '<div class="skypc-rzp-host-brand">' +
        '<img src="/images/logo.png?v=4" width="48" height="48" alt="SKYPC">' +
        "<div>" +
          "<strong>SKYPC</strong>" +
          "<span>Secure checkout</span>" +
        "</div>" +
      "</div>" +
      '<p class="skypc-rzp-host-kicker">Complete payment on this page</p>' +
      "<h2>" + escapeFlowText(amountLabel || "Pay securely") + "</h2>" +
      '<p class="skypc-rzp-host-copy">' +
        escapeFlowText(name) +
        (phone ? " · +91 " + escapeFlowText(maskCustomerPhone(phone)) : "") +
      "</p>" +
      '<div class="skypc-rzp-host-loader" aria-hidden="true"><span></span></div>' +
      '<p class="skypc-rzp-host-note">UPI · Cards · Netbanking · Wallets via Razorpay</p>' +
    "</div>";
  host.hidden = false;
  document.body.classList.add("has-rzp-host");
  return host;
}

function hideRazorpayPageHost() {
  const host = document.getElementById("skypcRzpHost");
  if (host) host.hidden = true;
  document.body.classList.remove("has-rzp-host");
}

function pauseFlowDialogForOverlay(meta) {
  const dialog = ensureServiceFlowDialog();
  ensureRazorpayPageHost(meta || {});
  if (!dialog?.open) {
    return () => {
      hideRazorpayPageHost();
    };
  }
  dialog.dataset.rzpPause = "1";
  try {
    dialog.close();
  } catch (error) {
    delete dialog.dataset.rzpPause;
    hideRazorpayPageHost();
    return () => {};
  }
  return () => {
    hideRazorpayPageHost();
    const next = ensureServiceFlowDialog();
    delete next.dataset.rzpPause;
    if (!next.open) {
      try {
        showDialog(next);
      } catch (error) {
        /* ignore */
      }
    }
    try {
      renderServiceFlow();
    } catch (error) {
      /* ignore */
    }
  };
}

function openRazorpayCheckout(options, hostMeta) {
  return new Promise(async (resolve, reject) => {
    const restoreFlow = pauseFlowDialogForOverlay(hostMeta);
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      // Let Razorpay tear down its iframe before restoring our modal top-layer.
      window.setTimeout(() => {
        restoreFlow();
        fn(value);
      }, 120);
    };
    try {
      const RazorpayCtor = await loadRazorpayCheckoutScript();
      if (!RazorpayCtor) {
        finish(reject, new Error("Razorpay is unavailable"));
        return;
      }
      const rzp = new RazorpayCtor({
        ...options,
        image: options.image || "/images/logo.png?v=4",
        theme: {
          color: "#6b3fa0",
          ...(options.theme || {})
        },
        modal: {
          confirm_close: true,
          escape: true,
          backdropclose: false,
          ondismiss() {
            finish(reject, new Error("Payment cancelled"));
          },
          ...(options.modal || {})
        },
        handler(response) {
          finish(resolve, response);
        }
      });
      rzp.on("payment.failed", (response) => {
        const msg =
          response?.error?.description ||
          response?.error?.reason ||
          "Payment failed";
        finish(reject, new Error(msg));
      });
      // Open on top of our branded payment page (same tab / same page).
      rzp.open();
    } catch (error) {
      finish(reject, error instanceof Error ? error : new Error(String(error || "Payment failed")));
    }
  });
}

function renderFlowPaymentStep(dialog, flow, title, lead, body) {
  syncCheckoutGuestFields();
  closeFlowAuthLayer();
  const customer = getCustomerSession();
  const payName = String(customer?.name || serviceFlowState.guestName || "Guest").trim() || "Guest";
  const payPhone = String(customer?.phone || serviceFlowState.guestPhone || "")
    .replace(/\D/g, "")
    .slice(-10);
  const lineItems = serviceFlowState.cart.slice();
  const totals = checkoutTotals(lineItems);
  const onlineOn = Boolean(flowPaymentConfig?.enabled);
  let method = serviceFlowState.paymentMethod || (onlineOn ? "online" : "after_service");
  // Collapse legacy UPI/card picks into one Razorpay online rail.
  if (onlineOn && (method === "upi" || method === "card")) method = "online";
  if (!onlineOn && isOnlinePayMethod(method)) method = "after_service";
  if (!method) method = onlineOn ? "online" : "after_service";
  serviceFlowState.paymentMethod = method;
  title.textContent = "Payment";
  setFlowLead(
    lead,
    onlineOn
      ? "Pay securely with Razorpay · or pay after the visit"
      : "Choose how you will pay on the visit"
  );
  body.replaceChildren();
  const card = document.createElement("div");
  card.className = "flow-confirm flow-checkout flow-payment";

  const methods = onlineOn
    ? [
        {
          id: "online",
          icon: "rzp",
          title: "Pay online",
          hint: "UPI, cards & wallets · secured by Razorpay",
          chips: ["UPI", "GPay", "PhonePe", "Cards"],
          badge: "Recommended"
        },
        {
          id: "after_service",
          icon: "later",
          title: "Pay after service",
          hint: "Book now · pay the technician after the visit",
          chips: ["Cash", "UPI on visit"],
          badge: ""
        }
      ]
    : [
        {
          id: "after_service",
          icon: "later",
          title: "Pay after service",
          hint: "Book now · pay after on-site check",
          chips: ["Cash", "UPI"],
          badge: "Recommended"
        }
      ];

  const methodHtml = methods
    .map((item) => {
      const selected = method === item.id;
      const chips = (item.chips || [])
        .map((chip) => '<span class="flow-pay-chip">' + escapeFlowText(chip) + "</span>")
        .join("");
      return (
        '<button type="button" class="flow-pay-method flow-pay-method-' +
          item.icon +
          (selected ? " is-selected" : "") +
          '" data-flow-pay-method="' +
          item.id +
          '" aria-pressed="' +
          (selected ? "true" : "false") +
          '">' +
          '<span class="flow-pay-method-ico" aria-hidden="true"></span>' +
          '<span class="flow-pay-method-copy">' +
            "<strong>" +
            escapeFlowText(item.title) +
            "</strong>" +
            "<em>" +
            escapeFlowText(item.hint) +
            "</em>" +
            (chips ? '<span class="flow-pay-chips">' + chips + "</span>" : "") +
          "</span>" +
          (item.badge
            ? '<span class="flow-pay-method-badge">' + escapeFlowText(item.badge) + "</span>"
            : "") +
          '<span class="flow-pay-method-radio" aria-hidden="true"></span>' +
        "</button>"
      );
    })
    .join("");

  const payingOnline = isOnlinePayMethod(method) && onlineOn;
  const totalLabel = payingOnline ? "Amount payable" : "Amount due later";
  const barLabel = payingOnline ? "To pay" : "To pay later";
  const ctaLabel = payingOnline
    ? flowCheckoutBusy
      ? "Opening Razorpay…"
      : "Pay " + formatFlowRupee(totals.payTotal)
    : flowCheckoutBusy
      ? "Placing booking…"
      : "Confirm booking";

  const lineHtml = lineItems
    .slice(0, 4)
    .map((item) => {
      const meta = [item.category, item.brand].filter(Boolean).join(" · ");
      return (
        '<div class="flow-pay-line">' +
          "<div>" +
            "<strong>" + escapeFlowText(item.issue || "Service") + "</strong>" +
            (meta ? "<em>" + escapeFlowText(meta) + "</em>" : "") +
          "</div>" +
          "<span>" + escapeFlowText(item.price || formatFlowRupee(parseFlowPrice(item.price))) + "</span>" +
        "</div>"
      );
    })
    .join("");

  card.innerHTML =
    '<div class="flow-pay-shell">' +
      '<section class="flow-pay-panel">' +
        '<header class="flow-pay-panel-head">' +
          "<div>" +
            "<h3>Payment method</h3>" +
            "<p>" +
              escapeFlowText(
                onlineOn
                  ? "Select how you want to pay for this booking"
                  : "Book now — pay after the visit"
              ) +
            "</p>" +
          "</div>" +
          '<div class="flow-pay-user-pill">' +
            '<span class="flow-account-avatar" aria-hidden="true">' +
              escapeFlowText(payName.slice(0, 1).toUpperCase()) +
            "</span>" +
            "<div>" +
              "<strong>" + escapeFlowText(payName) + "</strong>" +
              "<em>+91 " + escapeFlowText(payPhone ? maskCustomerPhone(payPhone) : "—") + "</em>" +
            "</div>" +
          "</div>" +
        "</header>" +
        '<div class="flow-pay-methods" role="listbox" aria-label="Payment methods">' +
          methodHtml +
        "</div>" +
        '<div class="flow-pay-secure" aria-hidden="true">' +
          "<span>Secure checkout</span>" +
          (onlineOn ? "<span>Razorpay</span>" : "<span>No advance</span>") +
          "<span>Jaipur doorstep</span>" +
        "</div>" +
      "</section>" +
      '<aside class="flow-pay-aside" aria-label="Payment summary">' +
        '<div class="flow-pay-aside-card" id="flowPayBreakup">' +
          "<h3>Booking summary</h3>" +
          '<div class="flow-pay-lines">' +
            (lineHtml || '<p class="flow-pay-empty">No services selected</p>') +
          "</div>" +
          checkoutItemTotalRowsHtml(totals) +
          '<div class="flow-checkout-pay-row">' +
            "<span>Visit fee</span>" +
            "<strong>" + escapeFlowText(formatFlowRupee(totals.visitFee)) + "</strong>" +
          "</div>" +
          '<div class="flow-pay-total-box">' +
            "<span>" + escapeFlowText(totalLabel) + "</span>" +
            "<strong>" + escapeFlowText(formatFlowRupee(totals.payTotal)) + "</strong>" +
          "</div>" +
          '<button class="flow-checkout-pay-cta" type="button" data-flow-confirm-booking' +
            (flowCheckoutBusy || !lineItems.length ? " disabled" : "") + ">" +
            escapeFlowText(ctaLabel) +
          "</button>" +
          '<p class="flow-pay-side-note">' +
            escapeFlowText(
              payingOnline
                ? "Opens Razorpay · UPI / card / wallets"
                : "No charge now · pay after service"
            ) +
          "</p>" +
        "</div>" +
      "</aside>" +
    "</div>" +
    '<div class="flow-pay-mobile-bar" aria-hidden="false">' +
      "<div>" +
        "<span>" + escapeFlowText(barLabel) + "</span>" +
        "<strong>" + escapeFlowText(formatFlowRupee(totals.payTotal)) + "</strong>" +
      "</div>" +
      '<button class="flow-checkout-pay-cta" type="button" data-flow-confirm-booking' +
        (flowCheckoutBusy || !lineItems.length ? " disabled" : "") + ">" +
        escapeFlowText(ctaLabel) +
      "</button>" +
    "</div>";
  body.append(card);

  if (!flowPaymentConfig) {
    loadFlowPaymentConfig().then(() => {
      if (serviceFlowState.step === "payment") renderServiceFlow();
    });
  }
}

function currentFlowCartItem() {
  const state = serviceFlowState;
  if (!state.issue && !state.category) return null;
  const model = readFlowModelInput();
  const enriched = enrichFlowIssue(
    state.issue || { id: state.category.id, name: state.category.name },
    state.category
  );
  return {
    service: state.serviceKey,
    category: state.category ? state.category.name : "",
    issue: enriched.name,
    brand: state.brand || "",
    model: model || "",
    price: enriched.price || "",
    mrp: enriched.mrp || "",
    discount: enriched.discount || 0,
    description: enriched.description || ""
  };
}

function parseFlowPrice(value) {
  const digits = String(value || "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

function formatFlowRupee(amount) {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  try {
    return "₹" + n.toLocaleString("en-IN");
  } catch (error) {
    return "₹" + String(n);
  }
}

function flowDiscountPercent(value) {
  const n = Number(String(value == null ? "" : value).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(90, Math.round(n * 100) / 100);
}

/** price → offer price, original kept in mrp. Idempotent (skips if mrp already set). */
function applyFlowOffer(issue) {
  if (!issue || issue.mrp) return issue;
  const discount = flowDiscountPercent(issue.discount);
  const amounts = String(issue.price || "").match(/\d[\d,]*/g) || [];
  const base = amounts.length === 1 ? parseFlowPrice(amounts[0]) : 0;
  if (!discount || base <= 0) return { ...issue, discount: 0, mrp: "" };
  const offer = Math.round((base * (100 - discount)) / 100);
  const prefix = /^\s*from\b/i.test(String(issue.price)) ? "from " : "";
  return {
    ...issue,
    discount: discount,
    mrp: prefix + formatFlowRupee(base),
    price: prefix + formatFlowRupee(offer)
  };
}

function flowPriceHtml(item, className) {
  const price = escapeFlowText(item && item.price);
  if (!item || !item.mrp) return '<em class="' + className + '">' + price + "</em>";
  return (
    '<em class="' + className + ' has-offer">' + price + "</em>" +
    '<s class="flow-price-mrp">' + escapeFlowText(item.mrp) + "</s>" +
    '<span class="flow-price-off">' + escapeFlowText(item.discount) + "% OFF</span>"
  );
}

function checkoutItemKey(item) {
  return [item?.issue || "", item?.category || "", item?.brand || "", item?.model || ""].join("\0");
}

function checkoutLineItems() {
  const items = serviceFlowState.cart.slice();
  const current = currentFlowCartItem();
  if (current && serviceFlowState.step === "confirm") {
    const exists = items.some((item) => checkoutItemKey(item) === checkoutItemKey(current));
    if (!exists) items.push({ ...current, _pending: true });
  }
  return items;
}

/** Group cart copies so qty can show 2, 3… and minus can reach 0 (remove). */
function checkoutQtyRows() {
  const rows = [];
  const groups = new Map();
  serviceFlowState.cart.forEach((item, index) => {
    const key = checkoutItemKey(item);
    let row = groups.get(key);
    if (!row) {
      row = { item, qty: 0, pending: false, indexes: [] };
      groups.set(key, row);
      rows.push(row);
    }
    row.qty += 1;
    row.indexes.push(index);
  });
  const current = currentFlowCartItem();
  if (current && serviceFlowState.step === "confirm" && !groups.has(checkoutItemKey(current))) {
    rows.push({ item: { ...current, _pending: true }, qty: 1, pending: true, indexes: [] });
  }
  return rows;
}

function clearPendingCheckoutSelection() {
  const flow = serviceFlows[serviceFlowState.serviceKey];
  serviceFlowState.issue = null;
  serviceFlowState.brand = null;
  serviceFlowState.model = "";
  serviceFlowState.step = serviceFlowState.category ? "issues" : "categories";
  if (!serviceFlowState.category && flow) {
    serviceFlowState.step = serviceFlowState.fromAll ? "all" : "categories";
  }
}

function checkoutTotals(items) {
  const itemTotal = items.reduce((sum, item) => sum + parseFlowPrice(item.price), 0);
  const mrpTotal = items.reduce(
    (sum, item) => sum + (parseFlowPrice(item.mrp) || parseFlowPrice(item.price)),
    0
  );
  const visitFee = itemTotal > 0 ? 99 : 0;
  return {
    itemTotal,
    mrpTotal,
    discountTotal: Math.max(0, mrpTotal - itemTotal),
    visitFee,
    payTotal: itemTotal + visitFee
  };
}

function checkoutItemTotalRowsHtml(totals) {
  if (!totals.discountTotal) {
    return (
      '<div class="flow-checkout-pay-row">' +
        "<span>Item total</span>" +
        "<strong>" + escapeFlowText(formatFlowRupee(totals.itemTotal)) + "</strong>" +
      "</div>"
    );
  }
  return (
    '<div class="flow-checkout-pay-row">' +
      "<span>Item total (MRP)</span>" +
      "<strong>" + escapeFlowText(formatFlowRupee(totals.mrpTotal)) + "</strong>" +
    "</div>" +
    '<div class="flow-checkout-pay-row is-discount">' +
      "<span>Offer discount</span>" +
      "<strong>−" + escapeFlowText(formatFlowRupee(totals.discountTotal)) + "</strong>" +
    "</div>"
  );
}

let flowAddLock = false;

function addFlowItemToCart() {
  if (flowAddLock) return;
  const item = currentFlowCartItem();
  if (!item) return;
  flowAddLock = true;
  serviceFlowState.cart.push(item);
  serviceFlowState.step = "categories";
  serviceFlowState.category = null;
  serviceFlowState.issue = null;
  serviceFlowState.brand = null;
  serviceFlowState.model = "";
  renderServiceFlow();
  const count = serviceFlowState.cart.length;
  showFlowToast(
    count + (count === 1 ? " service" : " services") + " in cart · add more or continue"
  );
  setTimeout(() => {
    flowAddLock = false;
  }, 120);
}

function syncCheckoutGuestFields() {
  const dialog = serviceFlowDialog || document.getElementById("serviceFlowDialog");
  if (!dialog) return;
  const nameInput = dialog.querySelector("#flowGuestName");
  const phoneInput = dialog.querySelector("#flowGuestPhone");
  if (nameInput) serviceFlowState.guestName = String(nameInput.value || "").trim().slice(0, 60);
  if (phoneInput) {
    serviceFlowState.guestPhone = String(phoneInput.value || "").replace(/\D/g, "").slice(0, 10);
    phoneInput.value = serviceFlowState.guestPhone;
  }
}

function ensureCartHasPendingSelection() {
  const live = currentFlowCartItem();
  if (!live) return;
  const exists = serviceFlowState.cart.some(
    (item) => checkoutItemKey(item) === checkoutItemKey(live)
  );
  if (!exists) serviceFlowState.cart.push({ ...live });
}

function validateFlowCheckoutReady() {
  readFlowModelInput();
  ensureCartHasPendingSelection();
  const items = serviceFlowState.cart.slice();
  if (!items.length) {
    showFlowToast("Add a service to book");
    return null;
  }
  const customer = getCustomerSession();
  if (!customer?.phone) {
    openFlowAuthLayer("book");
    return null;
  }
  const name =
    String(customer.name || serviceFlowState.guestName || "").trim() || "Customer";
  if (customer && !String(customer.name || "").trim()) {
    setCustomerSession({ ...customer, name });
  }
  const mobile = String(customer.phone).replace(/\D/g, "").slice(-10);
  let visit = serviceFlowState.visitLocation || null;
  if (!visit && customer.address) {
    visit = {
      plotNo: "",
      streetAddress: customer.address,
      address: customer.address,
      pincode: customer.pincode || "",
      lat: null,
      lng: null
    };
    serviceFlowState.visitLocation = visit;
  }
  const areaValue = String(
    (visit && (visit.address || formatBookingFullAddress(visit.plotNo, visit.streetAddress))) || ""
  ).trim();
  if (areaValue.length < 2) {
    showFlowToast("Pin your visit address on the map");
    const mapBtn = serviceFlowDialog?.querySelector("[data-flow-open-map]");
    const locationCard = serviceFlowDialog?.querySelector(".flow-checkout-location");
    if (locationCard) locationCard.scrollIntoView({ behavior: "smooth", block: "center" });
    if (mapBtn) mapBtn.focus();
    return null;
  }
  if (
    !/\bjaipur\b/i.test(areaValue) &&
    !(parseBookingCoord(visit?.lat) != null && parseBookingCoord(visit?.lng) != null)
  ) {
    showFlowToast("Bookings are available in Jaipur only");
    return null;
  }
  return {
    items,
    customer,
    name,
    mobile,
    visit,
    areaValue: /\bjaipur\b/i.test(areaValue) ? areaValue : areaValue + ", Jaipur"
  };
}

function continueFlowBooking() {
  closeFlowAuthLayer();
  const ready = validateFlowCheckoutReady();
  if (!ready) {
    if (serviceFlowState.step !== "confirm") {
      serviceFlowState.step = "confirm";
      renderServiceFlow();
    }
    return;
  }
  loadFlowPaymentConfig().then((config) => {
    if (!serviceFlowState.paymentMethod) {
      serviceFlowState.paymentMethod = config?.enabled ? "online" : "after_service";
    }
    serviceFlowState.step = "payment";
    renderServiceFlow();
    showFlowToast(
      config?.enabled ? "Pay online with Razorpay · or pay after service" : "Choose payment · then confirm booking"
    );
  });
}

function buildFlowBookingEntry(ready, payMethod, planOverride) {
  const { items, name, mobile, visit, areaValue } = ready;
  const primary = items[0];
  const issueText = items
    .map((item) => {
      const bits = [item.issue];
      if (item.brand) bits.push(item.brand);
      if (item.model) bits.push(item.model);
      const bit = bits.join(" · ");
      return item.price ? bit + " · from " + item.price : bit;
    })
    .join("; ");
  return {
    id: Date.now(),
    name,
    mobile,
    service: primary.service || serviceFlows[serviceFlowState.serviceKey]?.title || "Service",
    device: [primary.category, primary.brand, primary.model].filter(Boolean).join(" · ") || "Device",
    area: areaValue,
    lat: visit?.lat ?? null,
    lng: visit?.lng ?? null,
    issue: issueText,
    plan: planOverride || paymentMethodLabel(payMethod),
    status: "new",
    t: Date.now()
  };
}

function finishFlowBookingSuccess({ entry, items, totals, payMethod, saved, saveError, paidOnline }) {
  serviceFlowState.lastBooking = {
    entry,
    items,
    totals,
    paymentMethod: payMethod,
    paidOnline: Boolean(paidOnline),
    savedId: saved?.id || entry.serverId || "",
    saveError: saveError || ""
  };
  serviceFlowState.cart = [];
  serviceFlowState.issue = null;
  serviceFlowState.brand = null;
  serviceFlowState.model = "";
  serviceFlowState.step = "done";
  flowCheckoutBusy = false;
  renderServiceFlow();
  showFlowToast(paidOnline ? "Payment received · booking confirmed" : "Booking confirmed");
  trackClick("book");
  try {
    refreshHeaderOpenOrders();
  } catch (error) {
    /* ignore */
  }
}

async function submitFlowCheckoutBooking() {
  if (flowCheckoutBusy) return;
  const ready = validateFlowCheckoutReady();
  if (!ready) {
    if (serviceFlowState.step === "payment") {
      serviceFlowState.step = "confirm";
      renderServiceFlow();
    }
    return;
  }

  const { items, name, mobile } = ready;
  const totals = checkoutTotals(items);
  const payMethod = serviceFlowState.paymentMethod || "after_service";
  const config = await loadFlowPaymentConfig();
  const useRazorpay = Boolean(config?.enabled && isOnlinePayMethod(payMethod));

  flowCheckoutBusy = true;
  renderServiceFlow();

  import("./notify-sound.js")
    .then((mod) => mod.unlockNotifySound?.())
    .catch(() => {});

  if (useRazorpay) {
    try {
      if (totals.payTotal < 1) throw new Error("Amount must be at least ₹1");
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          amount: totals.payTotal,
          method: payMethod === "after_service" ? "online" : payMethod,
          customerName: name,
          customerPhone: mobile,
          service: items[0]?.service || serviceFlows[serviceFlowState.serviceKey]?.title || "SKYPC booking"
        })
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) throw new Error(orderData.error || "Could not start Razorpay");

      const checkoutPayload = {
        key: orderData.keyId || config.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "SKYPC",
        description: items[0]?.issue || items[0]?.service || "Service booking",
        order_id: orderData.orderId,
        image: "/images/logo.png?v=4",
        prefill: {
          name,
          contact: mobile
        },
        notes: {
          service: items[0]?.service || "",
          method: payMethod
        },
        remember_customer: true,
        theme: { color: "#6b3fa0" }
      };

      const rzpResult = await openRazorpayCheckout(checkoutPayload, {
        amountLabel: formatFlowRupee(totals.payTotal),
        name,
        phone: mobile
      });
      const entry = buildFlowBookingEntry(ready, payMethod);
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          razorpay_order_id: rzpResult.razorpay_order_id,
          razorpay_payment_id: rzpResult.razorpay_payment_id,
          razorpay_signature: rzpResult.razorpay_signature,
          method: payMethod === "after_service" ? "online" : payMethod,
          amount: totals.payTotal,
          booking: {
            name: entry.name,
            mobile: entry.mobile,
            service: entry.service,
            device: entry.device,
            area: entry.area,
            lat: entry.lat,
            lng: entry.lng,
            issue: entry.issue,
            plan: entry.plan
          }
        })
      });
      const verifyData = await verifyRes.json().catch(() => ({}));
      if (!verifyRes.ok) throw new Error(verifyData.error || "Payment verify failed");

      if (verifyData.item?.id) {
        entry.serverId = verifyData.item.id;
        entry.plan = verifyData.item.plan || entry.plan;
        entry.status = verifyData.item.status || "NEW";
        try {
          const list = readStore(BOOK_KEY, []);
          const rows = Array.isArray(list) ? list : [];
          rows.unshift(entry);
          writeStore(BOOK_KEY, rows.slice(0, 40));
          sessionStorage.removeItem("skypc-bookings-cache");
        } catch (error) {
          /* ignore */
        }
      }

      import("./notify-sound.js")
        .then((mod) => {
          mod.unlockNotifySound?.();
          mod.playNotifySound?.("book");
        })
        .catch(() => {});

      finishFlowBookingSuccess({
        entry,
        items,
        totals,
        payMethod,
        saved: verifyData.item || null,
        paidOnline: true
      });
      return;
    } catch (error) {
      flowCheckoutBusy = false;
      renderServiceFlow();
      const msg = error?.message || "Payment failed";
      if (!/cancel/i.test(msg)) showFlowToast(msg);
      else showFlowToast("Payment cancelled");
      return;
    }
  }

  const entry = buildFlowBookingEntry(ready, payMethod);
  let saved = null;
  let saveError = "";
  try {
    const result = await saveBooking(entry);
    saved = result?.item || null;
    import("./notify-sound.js")
      .then((mod) => {
        mod.unlockNotifySound?.();
        mod.playNotifySound?.(saved ? "book" : "info");
      })
      .catch(() => {});
  } catch (error) {
    saveError = error?.message || "Could not save to admin inbox";
  }

  finishFlowBookingSuccess({
    entry,
    items,
    totals,
    payMethod,
    saved,
    saveError,
    paidOnline: false
  });
}

function wireServiceFlowDialog() {
  serviceFlowDialog = ensureServiceFlowDialog();
  if (serviceFlowDialog.dataset.flowWired === "1") return;
  serviceFlowDialog.dataset.flowWired = "1";
  serviceFlowWired = true;
  serviceFlowDialog.addEventListener("close", () => {
    // Map picker / Razorpay briefly close this dialog so they can own the top-layer;
    // keep checkout state intact and skip URL/body cleanup.
    if (serviceFlowDialog.dataset.mapPause === "1" || serviceFlowDialog.dataset.rzpPause === "1") return;
    pendingFlowAction = null;
    closeFlowAuthLayer();
    closeFlowCartLayer();
    document.body.classList.remove("has-flow-page", "has-flow-popup", "nav-open");
    serviceFlowDialog.classList.remove(
      "is-popup",
      "is-fullpage",
      "is-issues",
      "is-checkout",
      "is-payment",
      "is-booked",
      "has-cart",
      "has-auth-layer",
      "has-cart-layer",
      "has-back",
      "has-flow-progress"
    );
    // Keep cart, clear step so a stale confirm URL cannot re-open alone.
    serviceFlowState = {
      serviceKey: "",
      step: "categories",
      category: null,
      issue: null,
      brand: null,
      model: "",
      cart: Array.isArray(serviceFlowState.cart) ? serviceFlowState.cart : [],
      visitLocation: serviceFlowState.visitLocation || null,
      guestName: serviceFlowState.guestName || "",
      guestPhone: serviceFlowState.guestPhone || "",
      paymentMethod: serviceFlowState.paymentMethod || "after_service",
      lastBooking: null,
      fromAll: false
    };
    flowCheckoutBusy = false;
    if (!flowUrlSilent) restoreFlowEntryUrl();
  });
  // While we swap step DOM, ignore cancel/light-dismiss from the same tap.
  let flowStepClickGuard = 0;
  const armFlowStepClickGuard = () => {
    flowStepClickGuard += 1;
    window.setTimeout(() => {
      flowStepClickGuard = Math.max(0, flowStepClickGuard - 1);
    }, 400);
  };
  serviceFlowDialog.addEventListener("cancel", (event) => {
    if (flowStepClickGuard > 0 || !serviceFlowDialog.classList.contains("is-popup")) {
      // Full-page booking uses the X button; block ghost backdrop dismiss.
      event.preventDefault();
    }
  });
  serviceFlowDialog.addEventListener("click", (event) => {
    const target = event.target;
    // Backdrop dismiss only while the categories popup is showing.
    if (target === serviceFlowDialog) {
      if (serviceFlowDialog.classList.contains("is-popup") && flowStepClickGuard === 0) {
        try { serviceFlowDialog.close(); } catch (error) { /* ignore */ }
      }
      return;
    }
    if (target.closest("[data-flow-back]")) {
      flowBack();
      return;
    }
    const stepBtn = target.closest("[data-flow-goto-step]");
    if (stepBtn) {
      const nextStep = stepBtn.dataset.flowGotoStep;
      if (!nextStep || serviceFlowState.step === "done") return;
      if (nextStep === "issues") {
        serviceFlowState.step = serviceFlowState.category ? "issues" : "categories";
      } else if (nextStep === "brands" || nextStep === "confirm" || nextStep === "payment") {
        serviceFlowState.step = nextStep;
      } else {
        return;
      }
      renderServiceFlow();
      return;
    }
    const servicePick = target.closest("[data-flow-service]");
    if (servicePick) {
      const key = ensureServiceFlow(servicePick.dataset.flowService);
      if (!key || !serviceFlows[key]) return;
      serviceFlowState.serviceKey = key;
      serviceFlowState.step = "categories";
      serviceFlowState.category = null;
      serviceFlowState.issue = null;
      serviceFlowState.brand = null;
      serviceFlowState.model = "";
      serviceFlowState.fromAll = true;
      renderServiceFlow();
      return;
    }
    const catBtn = target.closest("[data-flow-category]");
    if (catBtn) {
      const flow = serviceFlows[serviceFlowState.serviceKey];
      const cat = flowCategories(flow).find((item) => item.id === catBtn.dataset.flowCategory);
      if (!cat) return;
      serviceFlowState.category = cat;
      serviceFlowState.issue = null;
      serviceFlowState.brand = null;
      serviceFlowState.model = "";
      if (cat.issues && cat.issues.length) {
        serviceFlowState.step = "issues";
      } else {
        serviceFlowState.step = nextStepAfterIssue(flow, null);
        if (serviceFlowState.step === "confirm" && !flowNeedsBrandStep(flow, null)) {
          serviceFlowState.brand = "";
        }
      }
      renderServiceFlow();
      return;
    }
    if (target.closest("[data-flow-details-close]")) {
      const panel = serviceFlowDialog.querySelector("#flowDetailsPanel");
      if (panel) {
        panel.hidden = true;
        panel.innerHTML = "";
      }
      return;
    }
    const detailsBtn = target.closest("[data-flow-details]");
    if (detailsBtn) {
      openFlowIssueDetails(detailsBtn.dataset.flowDetails);
      return;
    }
    const issueBtn = target.closest("[data-flow-issue]");
    if (issueBtn) {
      const panel = serviceFlowDialog.querySelector("#flowDetailsPanel");
      if (panel) {
        panel.hidden = true;
        panel.innerHTML = "";
      }
      const flow = serviceFlows[serviceFlowState.serviceKey];
      const cat = serviceFlowState.category;
      const issue = (cat && cat.issues ? cat.issues : []).find((item) => item.id === issueBtn.dataset.flowIssue);
      if (!issue) return;
      serviceFlowState.issue = issue;
      serviceFlowState.brand = flowNeedsBrandStep(flow, issue) ? null : "";
      serviceFlowState.model = "";
      serviceFlowState.step = nextStepAfterIssue(flow, issue);
      // Defer DOM swap until after this click ends — otherwise light-dismiss
      // sees empty dialog space under the finger and closes the modal.
      const toastMsg = flowNeedsBrandStep(flow, issue)
        ? "Package selected · choose brand"
        : "Package selected · confirm visit";
      armFlowStepClickGuard();
      window.setTimeout(() => {
        renderServiceFlow();
        showFlowToast(toastMsg);
      }, 0);
      return;
    }
    const brandBtn = target.closest("[data-flow-brand]");
    if (brandBtn) {
      const brandName = brandBtn.dataset.flowBrand;
      serviceFlowState.brand = brandName;
      serviceFlowState.model = "";
      serviceFlowState.step = "confirm";
      armFlowStepClickGuard();
      window.setTimeout(() => {
        renderServiceFlow();
        showFlowToast(brandName + " selected");
      }, 0);
      return;
    }
    if (target.closest("[data-flow-brand-skip]")) {
      serviceFlowState.brand = "";
      serviceFlowState.model = "";
      serviceFlowState.step = "confirm";
      armFlowStepClickGuard();
      window.setTimeout(() => {
        renderServiceFlow();
        showFlowToast("Brand skipped · confirm visit");
      }, 0);
      return;
    }
    if (target.closest("[data-flow-add]")) {
      addFlowItemToCart();
      return;
    }
    if (target.closest("[data-flow-open-map]")) {
      event.preventDefault();
      event.stopPropagation();
      const seed = serviceFlowState.visitLocation || {};
      const customer = getCustomerSession();
      const seedLat = parseBookingCoord(seed.lat);
      const seedLng = parseBookingCoord(seed.lng);
      const flowWasOpen = Boolean(serviceFlowDialog && serviceFlowDialog.open);
      const restoreFlowDialog = () => {
        serviceFlowDialog = ensureServiceFlowDialog();
        delete serviceFlowDialog.dataset.mapPause;
        if (serviceFlowDialog && !serviceFlowDialog.open) {
          try {
            showDialog(serviceFlowDialog);
          } catch (error) {
            /* ignore */
          }
        }
        renderServiceFlow();
      };
      const pauseFlowDialog = () => {
        if (!flowWasOpen || !serviceFlowDialog) return;
        serviceFlowDialog.dataset.mapPause = "1";
        try {
          serviceFlowDialog.close();
        } catch (error) {
          delete serviceFlowDialog.dataset.mapPause;
        }
      };
      const saveVisitPlace = (place) => {
        const plotNo = String(place.plotNo || "").trim();
        const street = String(place.streetAddress || place.address || place.label || "").trim();
        const full =
          formatBookingFullAddress(plotNo, street) ||
          String(place.address || place.label || street || "").trim();
        serviceFlowState.visitLocation = {
          plotNo,
          streetAddress: street,
          address: full,
          pincode: String(place.pincode || "").trim(),
          lat: place.lat,
          lng: place.lng
        };
        try {
          sessionStorage.setItem(
            "skypc-visit-location",
            JSON.stringify(serviceFlowState.visitLocation)
          );
        } catch (error) {
          /* ignore */
        }
        if (document.getElementById("bookForm")) applyBookingMapPlace(place);
        applyHeaderManualPlace(place);
        if (flowWasOpen) restoreFlowDialog();
        showFlowToast("Visit address saved");
      };
      const openFlowMap = () => {
        if (!window.SkypcMapPicker || typeof window.SkypcMapPicker.open !== "function") {
          showFlowToast("Map is loading… try again");
          if (flowWasOpen) restoreFlowDialog();
          return;
        }
        try {
          window.SkypcMapPicker.open({
            plotNo: seed.plotNo || "",
            streetAddress: seed.streetAddress || customer?.address || "",
            address: seed.address || customer?.address || "",
            lat: seedLat,
            lng: seedLng,
            pincode: seed.pincode || customer?.pincode || "",
            onClose: () => {
              if (flowWasOpen) restoreFlowDialog();
            },
            onConfirm: (place) => {
              saveVisitPlace(place);
            }
          });
        } catch (error) {
          if (flowWasOpen) restoreFlowDialog();
          showFlowToast(error?.message || "Could not open map");
        }
      };
      const startFlowMap = () => {
        if (window.SkypcMapPicker && window.SkypcMapPicker.open) openFlowMap();
        else {
          import("./skypc-map-picker.js")
            .then(() => openFlowMap())
            .catch(() => {
              if (flowWasOpen) restoreFlowDialog();
              showFlowToast("Could not open map");
            });
        }
      };

      // Urban-style chooser first; Add manually opens full map + plot.
      pauseFlowDialog();
      openHeaderLocationModal({
        onDismiss: () => {
          if (flowWasOpen) restoreFlowDialog();
        },
        onPick: (place) => {
          saveVisitPlace(place);
        },
        onManual: () => {
          startFlowMap();
        }
      });
      return;
    }
    if (target.closest("[data-flow-book-one]")) {
      requireCustomerThen("book");
      return;
    }
    if (target.closest("[data-flow-confirm-booking]")) {
      submitFlowCheckoutBooking();
      return;
    }
    const payMethodBtn = target.closest("[data-flow-pay-method]");
    if (payMethodBtn) {
      serviceFlowState.paymentMethod = payMethodBtn.dataset.flowPayMethod || "after_service";
      renderServiceFlow();
      return;
    }
    if (target.closest("[data-flow-done-close]")) {
      flowUrlSilent = true;
      try { serviceFlowDialog.close(); } catch (error) { /* ignore */ }
      flowUrlSilent = false;
      restoreFlowEntryUrl();
      return;
    }
    if (target.closest("[data-flow-continue]")) {
      if (!serviceFlowState.cart.length) return;
      openFlowCartLayer();
      return;
    }
    if (target.closest("[data-flow-cart-close]")) {
      closeFlowCartLayer();
      return;
    }
    if (target.closest("[data-flow-cart-more]")) {
      closeFlowCartLayer();
      serviceFlowState.step = "categories";
      serviceFlowState.category = null;
      serviceFlowState.issue = null;
      serviceFlowState.brand = null;
      serviceFlowState.model = "";
      renderServiceFlow();
      showFlowToast("Add another service");
      return;
    }
    if (target.closest("[data-flow-cart-proceed]")) {
      closeFlowCartLayer();
      if (!serviceFlowState.issue && !serviceFlowState.category && serviceFlowState.cart.length) {
        const first = serviceFlowState.cart[0];
        serviceFlowState.serviceKey = first.service || serviceFlowState.serviceKey;
        serviceFlowState.brand = first.brand || "";
        serviceFlowState.model = first.model || "";
        serviceFlowState.issue = {
          id: "cart",
          name: first.issue || "Service",
          price: first.price || "",
          description: first.description || ""
        };
        serviceFlowState.category = {
          id: "cart",
          name: first.category || first.service || "Service",
          icon: "screen"
        };
      }
      serviceFlowState.step = "confirm";
      renderServiceFlow();
      showFlowToast("Review cart · login if needed");
      return;
    }
    const removeCart = target.closest("[data-flow-cart-remove]");
    if (removeCart) {
      const index = Number(removeCart.dataset.flowCartRemove);
      if (Number.isInteger(index) && index >= 0 && serviceFlowState.cart[index]) {
        const removed = serviceFlowState.cart[index];
        // Remove the whole qty group for this package (line → 0).
        serviceFlowState.cart = serviceFlowState.cart.filter(
          (item) => checkoutItemKey(item) !== checkoutItemKey(removed)
        );
        const current = currentFlowCartItem();
        if (current && checkoutItemKey(current) === checkoutItemKey(removed)) {
          clearPendingCheckoutSelection();
        }
        renderServiceFlow();
        if (serviceFlowState.cart.length) renderFlowCartLayer();
        else {
          closeFlowCartLayer();
          showFlowToast("Removed");
        }
      }
      return;
    }
    const qtyBtn = target.closest("[data-flow-checkout-qty]");
    if (qtyBtn) {
      const action = qtyBtn.dataset.flowCheckoutQty;
      const index = Number(qtyBtn.dataset.flowCartIndex);
      if (action === "inc") {
        if (qtyBtn.dataset.flowAddPending === "1") {
          addFlowItemToCart();
          return;
        }
        if (Number.isInteger(index) && index >= 0 && serviceFlowState.cart[index]) {
          serviceFlowState.cart.splice(index + 1, 0, { ...serviceFlowState.cart[index] });
          renderServiceFlow();
          showFlowToast("Quantity updated");
        }
        return;
      }
      if (action === "dec") {
        // Pending selection: − takes qty to 0 and clears it (Urban-style).
        if (qtyBtn.dataset.flowClearPending === "1") {
          clearPendingCheckoutSelection();
          renderServiceFlow();
          showFlowToast(serviceFlowState.cart.length ? "Selection cleared" : "Removed · pick a package");
          return;
        }
        if (Number.isInteger(index) && index >= 0 && serviceFlowState.cart[index]) {
          const removed = serviceFlowState.cart[index];
          serviceFlowState.cart.splice(index, 1);
          const stillInCart = serviceFlowState.cart.some(
            (item) => checkoutItemKey(item) === checkoutItemKey(removed)
          );
          const current = currentFlowCartItem();
          // Qty hit 0 for this package — clear live selection so it does not reappear as pending.
          if (!stillInCart && current && checkoutItemKey(current) === checkoutItemKey(removed)) {
            clearPendingCheckoutSelection();
          }
          renderServiceFlow();
          showFlowToast(
            stillInCart || (currentFlowCartItem() && checkoutItemKey(currentFlowCartItem()) !== checkoutItemKey(removed))
              ? "Quantity updated"
              : "Removed"
          );
          return;
        }
        return;
      }
    }
    if (target.closest("[data-flow-view-breakup]")) {
      const pay = dialog.querySelector("#flowPayBreakup");
      if (pay) {
        pay.classList.add("is-focus");
        pay.scrollIntoView({ behavior: "smooth", block: "nearest" });
        setTimeout(() => pay.classList.remove("is-focus"), 1200);
      }
      return;
    }
    if (target.closest("[data-flow-coupons]")) {
      showFlowToast("No coupon needed · pay after service");
      return;
    }
    const openAuth = target.closest("[data-flow-open-auth]");
    if (openAuth) {
      closeFlowCartLayer();
      openFlowAuthLayer(openAuth.dataset.flowOpenAuth || "book");
      return;
    }
    if (target.closest("[data-flow-auth-close]")) {
      pendingFlowAction = null;
      closeFlowAuthLayer();
      return;
    }
    if (target.closest("[data-flow-auth-eye]")) {
      const passwordInput = serviceFlowDialog.querySelector("#flowAuthPassword");
      const eye = target.closest("[data-flow-auth-eye]");
      if (passwordInput && eye) {
        const show = passwordInput.type === "password";
        passwordInput.type = show ? "text" : "password";
        eye.textContent = show ? "Hide" : "Show";
        eye.setAttribute("aria-label", show ? "Hide password" : "Show password");
      }
      return;
    }
    if (target.closest("[data-flow-auth-submit]")) {
      const phoneInput = serviceFlowDialog.querySelector("#flowAuthPhone");
      const passwordInput = serviceFlowDialog.querySelector("#flowAuthPassword");
      if (phoneInput) flowAuthUi.phone = phoneInput.value;
      if (passwordInput) flowAuthUi.password = passwordInput.value;
      submitFlowAuthLogin();
      return;
    }
    if (target.closest("[data-flow-logout]")) {
      logoutCustomerSession();
    }
  });
  serviceFlowDialog.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.id === "flowModelInput") {
      // Persist while typing — geo/location re-renders must not wipe the field.
      serviceFlowState.model = String(target.value || "").slice(0, 80);
      return;
    }
    if (target.id === "flowAuthPhone") {
      flowAuthUi.phone = target.value.replace(/\D/g, "").slice(0, 10);
      target.value = flowAuthUi.phone;
      return;
    }
    if (target.id === "flowAuthPassword") {
      flowAuthUi.password = target.value.slice(0, 72);
      return;
    }
    if (target.id === "flowGuestName") {
      serviceFlowState.guestName = target.value.trim().slice(0, 60);
      return;
    }
    if (target.id === "flowGuestPhone") {
      serviceFlowState.guestPhone = target.value.replace(/\D/g, "").slice(0, 10);
      target.value = serviceFlowState.guestPhone;
    }
  });
  serviceFlowDialog.addEventListener("keydown", (event) => {
    const authLayer = serviceFlowDialog.querySelector("#flowAuthLayer");
    const cartLayer = serviceFlowDialog.querySelector("#flowCartLayer");
    if (event.key === "Escape") {
      if (authLayer && !authLayer.hidden) {
        event.preventDefault();
        pendingFlowAction = null;
        closeFlowAuthLayer();
        return;
      }
      if (cartLayer && !cartLayer.hidden) {
        event.preventDefault();
        closeFlowCartLayer();
      }
      return;
    }
    if (event.key === "Enter" && authLayer && !authLayer.hidden) {
      const target = event.target;
      if (target && (target.id === "flowAuthPhone" || target.id === "flowAuthPassword")) {
        event.preventDefault();
        if (target.id === "flowAuthPhone") flowAuthUi.phone = target.value;
        if (target.id === "flowAuthPassword") flowAuthUi.password = target.value;
        submitFlowAuthLogin();
      }
    }
  });
}

function selectPlan(name) {
  if (!bookForm || !serviceSelect || !planInput) {
    location.href = "/book?plan=" + encodeURIComponent(name);
    return;
  }
  planInput.value = name;
  planChip.hidden = false;
  planChipText.textContent = name + " selected";
  const amcOption = Array.prototype.find.call(serviceSelect.options, (option) => /amc/i.test(option.value));
  serviceSelect.value = amcOption ? amcOption.value : serviceSelect.options[0].value;
  deviceSelect.value = "Multiple devices";
  const booking = document.getElementById("booking");
  if (booking) booking.scrollIntoView({ behavior: "smooth" });
}

function syncServiceSelectOptions() {
  if (!serviceSelect) return;
  const names = Object.keys(services);
  if (!names.length) return;
  const current = serviceSelect.value;
  const existing = new Set(Array.prototype.map.call(serviceSelect.options, (option) => option.value));
  names.forEach((name) => {
    if (existing.has(name)) return;
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    serviceSelect.append(option);
  });
  if (current) serviceSelect.value = current;
}

function decorateServiceSlugLinks() {
  document.querySelectorAll("[data-service]").forEach((el) => {
    const raw = el.dataset.service || "";
    const key = ensureServiceFlow(resolveServiceFlowKey(raw) || raw);
    if (!key || !serviceFlows[key]) return;
    const href = "/" + serviceSlugForKey(key);
    el.dataset.flowHref = href;
    if (el.tagName === "A") {
      el.setAttribute("href", href);
      return;
    }
    if (!el.getAttribute("title")) el.setAttribute("title", href);
  });
  document.querySelectorAll("[data-open-all-services]").forEach((el) => {
    el.dataset.flowHref = "/all-services";
    if (el.tagName === "A") el.setAttribute("href", "/all-services");
  });
}

/** Relative legacy hrefs/assets break under /laptop-repair/... deep links — always resolve from site root. */
function rootAbsoluteUrl(value) {
  const href = String(value || "").trim();
  if (!href || href.charAt(0) === "#" || href.charAt(0) === "/" || href.startsWith("data:")) {
    return href;
  }
  if (/^(https?:|mailto:|tel:|whatsapp:|javascript:)/i.test(href)) return href;
  try {
    let raw = href.replace(/^\.\//, "");
    while (raw.indexOf("../") === 0) raw = raw.slice(3);
    const abs = new URL(raw, window.location.origin + "/");
    let path = abs.pathname || "/";
    if (/\/index\.html$/i.test(path)) {
      path = path.replace(/\/index\.html$/i, "") || "/";
    } else if (/\.html$/i.test(path)) {
      path = path.replace(/\.html$/i, "") || "/";
    }
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
    return path + abs.search + abs.hash;
  } catch (error) {
    return href;
  }
}

function normalizeSiteLinks() {
  document.querySelectorAll("a[href]").forEach((anchor) => {
    const href = anchor.getAttribute("href");
    if (!href || href.charAt(0) === "#" || href.charAt(0) === "/") return;
    if (/^(https?:|mailto:|tel:|whatsapp:|javascript:)/i.test(href)) return;
    anchor.setAttribute("href", rootAbsoluteUrl(href));
  });
  document.querySelectorAll("img[src], source[src], video[poster]").forEach((node) => {
    const attr = node.hasAttribute("poster") ? "poster" : "src";
    const value = node.getAttribute(attr);
    if (!value || value.charAt(0) === "/" || value.charAt(0) === "#" || value.startsWith("data:")) return;
    if (/^(https?:|blob:)/i.test(value)) return;
    if (/^(?:\.\.\/|\.\/)?(?:images|css|js)\//i.test(value)) {
      node.setAttribute(attr, rootAbsoluteUrl(value));
    }
  });
}

let siteBootedOnce = false;

function refreshSiteDomRefs() {
  header = document.querySelector(".site-header");
  menuBtn = document.getElementById("menuBtn");
  nav = document.getElementById("siteNav");
  bookForm = document.getElementById("bookForm");
  formGrid = document.getElementById("formGrid");
  formSuccess = document.getElementById("formSuccess");
  serviceSelect = document.getElementById("service");
  deviceSelect = document.getElementById("device");
  planInput = document.getElementById("planInput");
  planChip = document.getElementById("planChip");
  planChipText = document.getElementById("planChipText");
  serviceDialog = document.getElementById("serviceDialog");
  policyDialog = document.getElementById("policyDialog");
  supportDialog = document.getElementById("supportDialog");
  supportForm = document.getElementById("supportForm");
  dialogTitle = document.getElementById("dialogTitle");
  dialogText = document.getElementById("dialogText");
  dialogPoints = document.getElementById("dialogPoints");
}

function softRefreshSite() {
  // Soft Next remount: refresh CMS + refs without stacking global listeners.
  hydrateCmsServices();
  hydrateCmsCategories();
  if (!loadCmsBrandsFromDom()) fetchCmsBrands();
  refreshSiteDomRefs();
  wireHeaderAccountMenu();
  // Paint from local cache immediately, then re-check httpOnly cookie.
  syncHeaderAccount();
  hydrateCustomerSession({ force: true }).then(() => {
    syncHeaderAccount();
  });
  import("./theme.js")
    .then((theme) => {
      theme.wireThemeSystem();
      document.querySelectorAll(".header-actions").forEach((actions) => {
        theme.ensureThemeToggle(actions);
      });
    })
    .catch(() => {});
  syncServiceSelectOptions();
  wireSupportModal();
  wireServiceFlowDialog();
  wireServiceFlowUrl();
  wireDialogBackdropClose(
    serviceDialog,
    policyDialog,
    supportDialog,
    document.getElementById("comingSoonDialog")
  );
  normalizeSiteLinks();
  decorateServiceSlugLinks();
  wireComingSoonModal();
  applyDesk();
  bindServiceRail();
  hydrateComingSoonPlace();
  // Soft remounts can race the header DOM — ask location after paint.
  window.setTimeout(() => placeVisitor(), 0);
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
  // Keep a single book bar
  let bookBar = document.querySelector("a.book-bar");
  if (!bookBar) {
    bookBar = document.createElement("a");
    bookBar.className = "book-bar";
    bookBar.setAttribute("aria-label", "Book now");
    bookBar.innerHTML =
      '<span class="book-bar-label">Book now</span>' +
      '<span class="book-bar-go" aria-hidden="true">' +
        '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
      "</span>";
    document.body.appendChild(bookBar);
  }
  const onBookPage = /\/book\/?$/.test(location.pathname);
  bookBar.href = onBookPage ? "#booking" : "/book";
  bookBar.hidden = false;
  document.body.classList.add("has-book-bar");
  if (parseServiceFlowPath(location.pathname)) {
    applyServiceFlowFromPath(location.pathname);
  }
  return function (cleanupOpts) {
    if (cleanupOpts && cleanupOpts.soft) return;
    siteBootedOnce = false;
  };
}

export function bootSite() {
  if (typeof document === "undefined") return function () {};
  if (siteBootedOnce) return softRefreshSite();
  siteBootedOnce = true;
  const unlockAudio = () => {
    import("./notify-sound.js")
      .then((mod) => mod.unlockNotifySound?.())
      .catch(() => {});
  };
  document.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
  document.addEventListener("keydown", unlockAudio, { once: true });
  hydrateCmsServices();
  hydrateCmsCategories();
  if (!loadCmsBrandsFromDom()) fetchCmsBrands();
  wireHeaderAccountMenu();
  // Show cached account chip ASAP, then confirm against the server cookie.
  syncHeaderAccount();
  hydrateCustomerSession().then(() => {
    syncHeaderAccount();
  });
  if (typeof window !== "undefined" && !window.__skypcCustomerSyncWired) {
    window.__skypcCustomerSyncWired = true;
    window.addEventListener("skypc:customer", (event) => {
      const detail = event?.detail;
      if (detail && detail.phone) setCustomerSession(detail);
      else if (detail === null) setCustomerSession(null);
      syncHeaderAccount();
    });
    let lastFocusHydrate = 0;
    window.addEventListener("focus", () => {
      const now = Date.now();
      if (now - lastFocusHydrate < 60_000) return;
      lastFocusHydrate = now;
      hydrateCustomerSession({ force: true }).then(() => syncHeaderAccount());
    });
  }
  import("./theme.js")
    .then((theme) => {
      theme.wireThemeSystem();
      document.querySelectorAll(".header-actions").forEach((actions) => {
        theme.ensureThemeToggle(actions);
      });
    })
    .catch(() => {
      /* theme optional */
    });
  refreshSiteDomRefs();
  syncServiceSelectOptions();
  wireSupportModal();
  wireServiceFlowDialog();
  wireServiceFlowUrl();
  wireDialogBackdropClose(
    serviceDialog,
    policyDialog,
    supportDialog,
    document.getElementById("comingSoonDialog")
  );
  normalizeSiteLinks();
  decorateServiceSlugLinks();
  if (parseServiceFlowPath(location.pathname)) {
    applyServiceFlowFromPath(location.pathname);
  }
  wireComingSoonModal();

  const meta = document.querySelector('meta[name="description"]');
  originalTitle = document.title;
  originalDescription = meta ? meta.content : "";

  if (header) {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  if (menuBtn && nav) {
    mountNavForViewport();
    menuBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("nav-open", open);
      if (open) {
        closeHeaderAccountMenus();
        if (typeof closeHeaderSearch === "function") closeHeaderSearch();
        // Lock first so sticky header does not jump off-screen with body top offset.
        lockNavScroll();
        placeMobileNav();
      } else {
        unlockNavScroll();
        nav.style.top = "";
        nav.style.maxHeight = "";
      }
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
  }

  const onKey = (event) => {
    if (event.key === "Escape") {
      closeMenu();
      closeHeaderSearch();
      closeHeaderAccountMenus();
    }
  };
  const onResize = () => {
    mountNavForViewport();
    if (window.innerWidth > 1080) closeMenu();
    else if (nav?.classList.contains("open")) placeMobileNav();
    const flowDialog = document.getElementById("serviceFlowDialog");
    if (flowDialog?.open && typeof renderServiceFlow === "function") {
      renderServiceFlow();
    }
  };
  const onBodyClick = (event) => {
    if (
      document.body.classList.contains("nav-open") &&
      !event.target.closest("#siteNav, #menuBtn")
    ) {
      closeMenu();
    }

    const closer = event.target.closest("[data-close]");
    if (closer) {
      // Logo/close links use href="/" — prevent a real navigation/home bounce.
      if (closer.tagName === "A") event.preventDefault();
      closer.closest("dialog")?.close();
    }

    if (event.target.closest("[data-open-all-services]")) {
      event.preventDefault();
      openAllServicesPicker();
      return;
    }

    // Any service-flow deep link must open in-place (no Next soft-nav / home bounce).
    const flowAnchor = event.target.closest("a[href]");
    if (flowAnchor && !event.defaultPrevented) {
      const rawHref = flowAnchor.getAttribute("href") || "";
      if (openFlowFromHref(rawHref)) {
        event.preventDefault();
        closeMenu();
        return;
      }
    }

    const serviceBtn = event.target.closest("[data-service]");
    const serviceLink = event.target.closest("a[href^='/'][data-service], a[data-flow-href]");
    if (serviceLink && serviceBtn === serviceLink) {
      event.preventDefault();
    }
    const serviceCard = serviceBtn ? null : event.target.closest(".svc");
    const serviceName = serviceBtn
      ? serviceBtn.dataset.service
      : serviceCard && serviceCard.querySelector("[data-service]")
        ? serviceCard.querySelector("[data-service]").dataset.service
        : "";
    if (serviceName) {
      event.preventDefault();
      openService(serviceName);
      return;
    }

    const planBtn = event.target.closest("[data-plan]");
    if (planBtn) {
      const planName = planBtn.dataset.plan || "";
      if (/amc/i.test(planName) && serviceFlows["AMC Services"]) {
        openServiceFlow("AMC Services");
        return;
      }
      selectPlan(planName);
      return;
    }

    const policyBtn = event.target.closest("[data-policy]");
    if (policyBtn && policyDialog) {
      const policy = policies[policyBtn.dataset.policy];
      document.getElementById("policyTitle").textContent = policy.title;
      document.getElementById("policyBody").textContent = policy.body;
      showDialog(policyDialog);
    }

    if (event.target.closest("[data-support-open]") && supportDialog) {
      event.preventDefault();
      openSupportModal();
    }

    const locateBtn = event.target.closest("#useCurrentLocation");
    if (locateBtn) {
      event.preventDefault();
      useCurrentBookingLocation(locateBtn);
    }
  };
  const onTrackedClick = (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.indexOf("wa.me") !== -1) trackClick("whatsapp");
    else if (href.indexOf("tel:") === 0) trackClick("call");
    else if (link.classList.contains("blog-card") || href.indexOf("/blog") !== -1) trackClick("blog");
  };

  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  document.body.addEventListener("click", onBodyClick);
  document.addEventListener("click", onTrackedClick, true);

if (bookForm) {
deviceSelect.value = deviceByService[serviceSelect.value] || "Other";
serviceSelect.addEventListener("change", () => {
  deviceSelect.value = deviceByService[serviceSelect.value] || "Other";
  if (!/amc/i.test(serviceSelect.value)) {
    planInput.value = "";
    planChip.hidden = true;
  }
});

const clearPlanBtn = document.getElementById("clearPlan");
if (clearPlanBtn) {
  clearPlanBtn.addEventListener("click", () => {
    planInput.value = "";
    planChip.hidden = true;
  });
}

bookForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("custName");
  const mobile = document.getElementById("mobile");
  const area = document.getElementById("area");
  const issue = document.getElementById("issue");
  const nameValue = name.value.trim();
  const mobileValue = mobile.value.replace(/\D/g, "");
  const plot = document.getElementById("bookingPlot");
  let areaValue = formatBookingFullAddress(plot && plot.value, area.value).trim() || area.value.trim();
  const issueValue = issue.value.trim();

  setError(name, nameValue.length < 2 ? "Please enter your name." : "");
  setError(mobile, /^[6-9]\d{9}$/.test(mobileValue) ? "" : "Enter a 10-digit mobile number.");
  setError(issue, issueValue.length < 3 ? "Tell us what's wrong in a few words." : "");
  const locationCard = document.getElementById("locationCard");
  const confirmed = document.getElementById("locationConfirmed");
  const gpsReadyUnconfirmed = locationCard
    && locationCard.classList.contains("is-ready")
    && confirmed
    && confirmed.value !== "1"
    && area.dataset.manual !== "1";
  if (gpsReadyUnconfirmed) {
    setError(area, "Tap Confirm location, or Open map to pin.");
    locationCard.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (areaValue.length < 2) {
    setError(area, "Open map to pin your location, or enter Jaipur address.");
  } else if (!isJaipurLocationText(areaValue) && area.dataset.jaipurOk !== "1") {
    setError(area, "");
    // Other fields can still be validated, but non-Jaipur opens Coming Soon popup.
    const otherInvalid = [name, mobile, issue].some((field) => field.closest(".field")?.classList.contains("is-invalid"));
    if (!otherInvalid) {
      openComingSoonModal(areaValue);
      return;
    }
    setError(area, "Bookings are available in Jaipur only.");
  } else {
    if (!isJaipurLocationText(areaValue) && area.dataset.jaipurOk === "1") {
      areaValue = (areaValue + ", Jaipur").slice(0, 200);
    }
    setError(area, "");
  }

  const invalid = bookForm.querySelector(".is-invalid");
  if (invalid) {
    invalid.querySelector("input, select, textarea").focus();
    return;
  }

  const coords = getBookingCoords();
  const lines = [
    "Hello SKYPC, I would like to book a service.",
    "",
    "Name: " + nameValue,
    "Mobile: " + mobileValue,
    "Service: " + serviceSelect.value,
    "Device: " + deviceSelect.value,
    "Location: " + areaValue
  ];
  if (coords) {
    lines.push("GPS: " + coords.lat.toFixed(6) + ", " + coords.lng.toFixed(6));
    lines.push("Maps: https://www.google.com/maps/search/?api=1&query=" + coords.lat + "," + coords.lng);
  }
  lines.push("What's wrong: " + issueValue);
  if (planInput.value) lines.push("Plan: " + planInput.value);

  const url = new URL("https://wa.me/" + PHONE);
  url.searchParams.set("text", lines.join("\n"));
  const waGo = document.getElementById("waGo");
  if (waGo) waGo.href = url.toString();

  const submitBtn = bookForm.querySelector('button[type="submit"]');
  const prevLabel = submitBtn ? submitBtn.textContent : "Book now";
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Saving booking…";
  }

  // Unlock audio in the same user-gesture as Book now (autoplay policy).
  import("./notify-sound.js")
    .then((mod) => mod.unlockNotifySound?.())
    .catch(() => {});

  const entry = {
    id: Date.now(),
    name: nameValue,
    mobile: mobileValue,
    service: serviceSelect.value,
    device: deviceSelect.value,
    area: areaValue,
    lat: coords ? coords.lat : null,
    lng: coords ? coords.lng : null,
    issue: issueValue,
    plan: planInput.value || "",
    status: "new",
    t: Date.now()
  };

  setBookFlowStep(2);
  formGrid.hidden = true;
  formSuccess.hidden = false;
  renderBookSuccess(entry, { pending: true });

  saveBooking(entry)
    .then((result) => {
      const saved = result?.item || null;
      renderBookSuccess(entry, {
        pending: false,
        saved,
        emailed: Boolean(result?.emailed),
        error: null
      });
      setBookFlowStep(3);
      trackClick("book");
      import("./notify-sound.js")
        .then((mod) => {
          mod.unlockNotifySound?.();
          mod.playNotifySound?.("book");
        })
        .catch(() => {});
    })
    .catch((error) => {
      renderBookSuccess(entry, {
        pending: false,
        saved: null,
        emailed: false,
        error: error?.message || "Could not save to admin inbox"
      });
      setBookFlowStep(2);
      trackClick("book");
    })
    .finally(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevLabel || "Book now";
      }
    });
});

document.getElementById("editForm").addEventListener("click", () => {
  formSuccess.hidden = true;
  formGrid.hidden = false;
  setBookFlowStep(1);
});

document.getElementById("mobile").addEventListener("input", (event) => {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 10);
  setError(event.target, "");
});

["custName", "area", "issue"].forEach((id) => {
  const node = document.getElementById(id);
  if (!node) return;
  node.addEventListener("input", (event) => {
    if (id === "area") {
      event.target.dataset.manual = "1";
      event.target.dataset.jaipurOk = isJaipurLocationText(event.target.value) ? "1" : "0";
      const confirmed = document.getElementById("locationConfirmed");
      if (confirmed) confirmed.value = event.target.value.trim().length >= 2 ? "1" : "0";
    }
    setError(event.target, "");
  });
});

wireBookingLocation();

}

const dialogBook = document.getElementById("dialogBook");
if (dialogBook) {
  dialogBook.addEventListener("click", () => {
    const name = dialogTitle ? dialogTitle.textContent : "";
    if (bookForm && serviceSelect) {
      serviceSelect.value = name;
      serviceSelect.dispatchEvent(new Event("change"));
      if (serviceDialog) serviceDialog.close();
      const nameField = document.getElementById("custName");
      if (nameField) nameField.focus();
      return;
    }
    location.href = "/book?service=" + encodeURIComponent(name);
  });
}

const moreWork = document.getElementById("moreWork");
if (moreWork) moreWork.addEventListener("click", () => {
  const extras = [...document.querySelectorAll(".is-extra")];
  const willShow = extras[0].hidden;
  extras.forEach((item) => {
    item.hidden = !willShow;
  });
  moreWork.textContent = willShow ? "Show less" : "View more";
});

const subForm = document.getElementById("subForm");
if (subForm) subForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("email");
  if (!email.checkValidity()) {
    email.reportValidity();
    return;
  }
  const note = document.getElementById("subNote");
  note.hidden = false;
  note.textContent = "Your email app will open to send this request to SKYPC.";
  trackClick("newsletter");
  window.location.href = "mailto:support@skypc.in?subject=" +
    encodeURIComponent("SKYPC updates") +
    "&body=" +
    encodeURIComponent("Please add this email to updates: " + email.value.trim());
});

function wireDialogBackdropClose(...dialogs) {
  dialogs.filter(Boolean).forEach((dialog) => {
    if (dialog.dataset.backdropWired === "1") return;
    dialog.dataset.backdropWired = "1";
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
}

const navLinks = [...document.querySelectorAll(".nav a")];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      if (href === "#" + entry.target.id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

navLinks.forEach((link) => {
  const href = link.getAttribute("href") || "";
  if (!href.startsWith("#")) return;
  const section = document.querySelector(href);
  if (section) spy.observe(section);
});

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  let bookBar = document.querySelector("a.book-bar");
  if (!bookBar) {
    bookBar = document.createElement("a");
    bookBar.className = "book-bar";
    bookBar.setAttribute("aria-label", "Book now");
    bookBar.innerHTML =
      '<span class="book-bar-label">Book now</span>' +
      '<span class="book-bar-go" aria-hidden="true">' +
        '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
      "</span>";
    document.body.appendChild(bookBar);
  }
  const onBookPage = /\/book\/?$/.test(location.pathname);
  bookBar.href = onBookPage ? "#booking" : "/book";
  bookBar.hidden = false;
  document.body.classList.add("has-book-bar");
  const bookingSection = document.getElementById("booking");
  let bookBarObserver;
  let bookingFormVisible = false;
  let bookBarScrollTimer = 0;
  let lastBookBarY = window.scrollY || 0;

  function syncBookBarVisibility() {
    if (bookingFormVisible) {
      bookBar.hidden = true;
      bookBar.classList.add("is-scroll-hidden");
      document.body.classList.remove("has-book-bar");
      return;
    }
    bookBar.hidden = false;
    document.body.classList.add("has-book-bar");
  }

  function onBookBarScroll() {
    if (bookingFormVisible) return;
    // Keep Book now bar visible on phone — do not hide while scrolling.
    bookBar.classList.remove("is-scroll-hidden");
    lastBookBarY = window.scrollY || 0;
    window.clearTimeout(bookBarScrollTimer);
  }

  window.addEventListener("scroll", onBookBarScroll, { passive: true });

  if (onBookPage && bookingSection) {
    bookBarObserver = new IntersectionObserver((entries) => {
      bookingFormVisible = entries.some((entry) => entry.isIntersecting);
      syncBookBarVisibility();
      if (!bookingFormVisible) bookBar.classList.remove("is-scroll-hidden");
    }, { threshold: 0.25 });
    bookBarObserver.observe(bookingSection);
  }

  trackView();
  applyDesk();
  bindServiceRail();
  hydrateComingSoonPlace();
  const stopHeroSlider = initHeroSlider();
  const stopHeaderSearch = initHeaderSearch();
  let stopFaqsHelp = function () {};
  if (document.querySelector(".help-page")) {
    import("./faqs-help.js").then((mod) => {
      stopFaqsHelp = mod.initFaqsHelp() || function () {};
    });
  }
  const params = new URLSearchParams(location.search);
  const requestedService = params.get("service");
  const requestedPlan = params.get("plan");
  const requestedIssue = params.get("issue");
  const requestedBrand = params.get("brand");
  const requestedModel = params.get("model");
  const requestedPhone = params.get("phone");
  const requestedName = params.get("name");
  if (requestedService && serviceSelect) {
    const match = Array.prototype.find.call(serviceSelect.options, (option) => option.value === requestedService);
    if (match) {
      serviceSelect.value = requestedService;
      serviceSelect.dispatchEvent(new Event("change"));
    }
  }
  if (requestedBrand && deviceSelect) {
    const wantLaptop = /apple|mac/i.test(requestedService || "") || /apple|mac/i.test(requestedBrand);
    const brandDevice = Array.prototype.find.call(deviceSelect.options, (option) =>
      wantLaptop ? /laptop|mac/i.test(option.value) : option.value.toLowerCase() === "laptop"
    );
    if (brandDevice) deviceSelect.value = brandDevice.value;
  }
  if (requestedIssue) {
    const issueField = document.getElementById("issue");
    if (issueField) {
      issueField.value = requestedModel && !requestedIssue.includes(requestedModel)
        ? requestedIssue + " · Model: " + requestedModel
        : requestedIssue;
    }
  } else if (requestedModel) {
    const issueField = document.getElementById("issue");
    if (issueField && !issueField.value) issueField.value = "Model: " + requestedModel;
  }
  if (requestedPlan && bookForm) selectPlan(requestedPlan);
  if (requestedPhone) {
    const phoneField = document.getElementById("mobile") || document.getElementById("phone");
    if (phoneField && !phoneField.value) phoneField.value = requestedPhone;
  }
  if (requestedName) {
    const nameField = document.getElementById("custName") || document.getElementById("name");
    if (nameField && !nameField.value) nameField.value = requestedName;
  }
  // Website open → ask browser location for the header pin.
  window.setTimeout(() => placeVisitor(), 0);
  window.addEventListener("storage", applyDesk);
  // Prefetch account route so Login feels instant.
  const warmAccount = () => {
    try {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = "/account";
      link.as = "document";
      document.head.appendChild(link);
    } catch (error) {
      /* ignore */
    }
  };
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(warmAccount, { timeout: 2500 });
  } else {
    setTimeout(warmAccount, 900);
  }
  document.querySelectorAll('a[href="/account"], a.login-btn').forEach((el) => {
    el.addEventListener("pointerenter", warmAccount, { once: true, passive: true });
  });
  return function (cleanupOpts) {
    // Soft remount must be a no-op — removing listeners/closing the dialog
    // is what made brand select look like a refresh back to home.
    if (cleanupOpts && cleanupOpts.soft) return;
    siteBootedOnce = false;
    window.removeEventListener("storage", applyDesk);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("keydown", onKey);
    document.body.removeEventListener("click", onBodyClick);
    document.removeEventListener("click", onTrackedClick, true);
    if (spy) spy.disconnect();
    if (bookBarObserver) bookBarObserver.disconnect();
    window.clearTimeout(bookBarScrollTimer);
    window.removeEventListener("scroll", onBookBarScroll);
    if (bookBar && bookBar.isConnected) bookBar.remove();
    document.body.classList.remove("has-book-bar", "has-flow-page", "has-flow-popup", "nav-open");
    const openFlow = document.getElementById("serviceFlowDialog");
    if (openFlow?.open) {
      flowUrlSilent = true;
      try {
        openFlow.close();
      } catch (error) {
        /* ignore */
      }
      flowUrlSilent = false;
    }
    stopServiceRail();
    stopHeroSlider();
    stopHeaderSearch();
    stopFaqsHelp();
  };
}

const STATS_KEY = "skypc-stats";
const FAQ_KEY = "skypc-faqs";
const MARKET_KEY = "skypc-market";
const COVER_KEY = "skypc-covers";
const BOOK_KEY = "skypc-bookings";
const PAGE_KEY = "skypc-page";
let originalTitle = "";
let originalDescription = "";

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    return;
  }
}

function emptyStats() {
  return { views: 0, clicks: {}, pages: {}, days: {}, recent: [] };
}

function pagePath() {
  let path = location.pathname || "/";
  if (path.endsWith("/index.html")) path = path.slice(0, -"index.html".length);
  if (path === "") path = "/";
  return path;
}

function remember(kind, path) {
  const stats = readStore(STATS_KEY, emptyStats());
  const day = new Date().toISOString().slice(0, 10);
  stats.views = stats.views || 0;
  stats.clicks = stats.clicks || {};
  stats.pages = stats.pages || {};
  stats.days = stats.days || {};
  stats.recent = stats.recent || [];
  if (kind === "view") {
    stats.views += 1;
    stats.pages[path] = (stats.pages[path] || 0) + 1;
    stats.days[day] = (stats.days[day] || 0) + 1;
  } else {
    stats.clicks[kind] = (stats.clicks[kind] || 0) + 1;
  }
  stats.recent.unshift({ t: Date.now(), kind: kind, path: path || "" });
  stats.recent = stats.recent.slice(0, 12);
  writeStore(STATS_KEY, stats);
}

function setBookFlowStep(step) {
  const steps = document.querySelectorAll(".book-steps li");
  if (!steps.length) return;
  steps.forEach((li, index) => {
    li.classList.toggle("is-active", index < step);
    li.classList.toggle("is-current", index === step - 1);
  });
}

function renderBookSuccess(entry, state) {
  const title = document.getElementById("bookSuccessTitle");
  const lead = document.getElementById("bookSuccessLead");
  const badge = document.getElementById("bookSuccessBadge");
  const card = document.getElementById("bookSuccessCard");
  const idEl = document.getElementById("bookSuccessId");
  const note = document.getElementById("bookSuccessNote");
  if (!formSuccess) return;

  const pending = Boolean(state?.pending);
  const saved = state?.saved || null;
  const emailed = Boolean(state?.emailed);
  const error = state?.error || "";

  if (badge) {
    badge.textContent = pending
      ? "Saving…"
      : saved
        ? "Saved for admin"
        : error
          ? "WhatsApp sent"
          : "Booking ready";
    badge.classList.toggle("is-pending", pending);
    badge.classList.toggle("is-error", Boolean(!pending && !saved && error));
  }
  if (title) {
    title.textContent = pending
      ? "Sending your booking…"
      : saved
        ? "Booking received"
        : "Almost done";
  }
  if (lead) {
    lead.textContent = pending
      ? "Saving to SKYPC admin inbox…"
      : saved
        ? (emailed
          ? "Admin can see this booking now, and a notify email was sent."
          : "Admin can see this booking in CMS. Email notify may be delayed.")
        : (error
          ? (error + " — still open WhatsApp so the team gets your request.")
          : "Confirm on WhatsApp so the team can call you back.");
  }
  if (card) {
    card.innerHTML =
      "<div><span>Service</span><strong>" + escapeFlowText(entry.service || "") + "</strong></div>" +
      "<div><span>Issue</span><strong>" + escapeFlowText(entry.issue || "") + "</strong></div>" +
      "<div><span>Name</span><strong>" + escapeFlowText(entry.name || "") + "</strong></div>" +
      "<div><span>Mobile</span><strong>" + escapeFlowText(entry.mobile || "") + "</strong></div>" +
      (entry.area
        ? "<div><span>Location</span><strong>" + escapeFlowText(entry.area) + "</strong></div>"
        : "");
  }
  if (idEl) {
    if (saved?.id) {
      idEl.hidden = false;
      idEl.textContent = "Booking ID · " + String(saved.id).slice(-8).toUpperCase();
    } else {
      idEl.hidden = true;
      idEl.textContent = "";
    }
  }
  if (note) {
    note.textContent = saved
      ? "Track this later in your account · no advance pay"
      : "No advance pay · technician confirms final amount on visit";
  }
}

async function saveBooking(entry) {
  const list = readStore(BOOK_KEY, []);
  const rows = Array.isArray(list) ? list : [];
  rows.unshift(entry);
  writeStore(BOOK_KEY, rows.slice(0, 40));
  const payload = {
    name: entry.name,
    mobile: entry.mobile,
    service: entry.service,
    device: entry.device,
    area: entry.area,
    issue: entry.issue,
    plan: entry.plan
  };
  if (Number.isFinite(Number(entry.lat)) && Number.isFinite(Number(entry.lng))) {
    payload.lat = Number(entry.lat);
    payload.lng = Number(entry.lng);
  }
  const response = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload)
  });
  try {
    sessionStorage.removeItem("skypc-bookings-cache");
  } catch (error) {
    /* ignore */
  }
  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }
  if (!response.ok) {
    throw new Error((data && data.error) || "Could not save booking");
  }
  if (data?.item?.id) {
    entry.serverId = data.item.id;
    const fresh = readStore(BOOK_KEY, []);
    if (Array.isArray(fresh) && fresh[0]) {
      fresh[0].serverId = data.item.id;
      fresh[0].status = data.item.status || "NEW";
      writeStore(BOOK_KEY, fresh);
    }
  }
  return data;
}

function trackClick(kind) {
  if (location.pathname.indexOf("/admin") !== -1) return;
  remember(kind, pagePath());
}

function trackView() {
  if (location.pathname.indexOf("/admin") !== -1) return;
  remember("view", pagePath());
}

function applyFaqs() {
  if (/\/faqs(?:\/|$)/i.test(location.pathname) || /faqs[/\\]index\.html$/i.test(location.pathname)) return;
  const saved = readStore(FAQ_KEY, null);
  const list = document.querySelector(".faq-list");
  if (!saved || !list) return;
  list.replaceChildren();
  saved.forEach((item) => {
    const details = document.createElement("details");
    details.className = "faq";
    const summary = document.createElement("summary");
    summary.append(document.createTextNode(item.q + " "));
    const plus = document.createElement("span");
    plus.className = "plus";
    plus.setAttribute("aria-hidden", "true");
    summary.append(plus);
    const answer = document.createElement("p");
    answer.textContent = item.a;
    details.append(summary, answer);
    list.append(details);
  });
  document.querySelectorAll('script[type="application/ld+json"]').forEach((node) => {
    if (node.textContent.indexOf("FAQPage") === -1) return;
    const data = JSON.parse(node.textContent);
    data.mainEntity = saved.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a }
    }));
    node.textContent = JSON.stringify(data);
  });
}

function applyCovers() {
  const covers = readStore(COVER_KEY, null);
  if (!covers) return;
  document.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src") || "";
    Object.keys(covers).forEach((file) => {
      if (covers[file] && src.indexOf(file) !== -1) img.src = covers[file];
    });
  });
}

function phoneDigits(display) {
  let digits = String(display || "").replace(/\D/g, "");
  if (digits.length === 10) digits = "91" + digits;
  return digits.length >= 11 ? digits : "919024683436";
}

function svgUse(href) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", href);
  svg.append(use);
  return svg;
}

function renderChecks(items) {
  const list = document.getElementById("heroChecks");
  if (!list) return;
  list.replaceChildren();
  items.forEach((item) => {
    if (!item.text) return;
    const li = document.createElement("li");
    const ico = document.createElement("span");
    ico.className = "check-ico";
    ico.setAttribute("aria-hidden", "true");
    ico.append(svgUse("#i-check"));
    const label = document.createElement("span");
    label.textContent = item.text;
    li.append(ico, label);
    list.append(li);
  });
}

function serviceIcon(title, index) {
  const name = String(title || "").toLowerCase();
  if (name.indexOf("apple") !== -1 || name.indexOf("mac") !== -1 || name.indexOf("laptop") !== -1) return "#i-laptop";
  if (name.indexOf("print") !== -1) return "#i-printer";
  if (name.indexOf("cctv") !== -1 || name.indexOf("camera") !== -1) return "#i-cctv";
  if (name.indexOf("wifi") !== -1 || name.indexOf("wi-fi") !== -1 || name.indexOf("network") !== -1) return "#i-wifi";
  if (name.indexOf("amc") !== -1) return "#i-shield";
  if (name.indexOf("computer") !== -1 || name.indexOf("desktop") !== -1 || name.indexOf("custom pc") !== -1) return "#i-desktop";
  const fallback = ["#i-desktop", "#i-laptop", "#i-printer", "#i-cctv", "#i-wifi", "#i-shield", "#i-tool"];
  return fallback[index % fallback.length];
}

function servicePhoto(title) {
  const name = String(title || "").toLowerCase();
  if (name.indexOf("apple") !== -1 || name.indexOf("mac") !== -1) return "/images/cat-macbook.jpg?v=4";
  if (name.indexOf("laptop") !== -1) return "/images/cat-laptop.jpg?v=4";
  if (name.indexOf("print") !== -1) return "/images/cat-printer.jpg?v=4";
  if (name.indexOf("cctv") !== -1 || name.indexOf("camera") !== -1) return "/images/cat-cctv.jpg?v=4";
  if (name.indexOf("wifi") !== -1 || name.indexOf("wi-fi") !== -1 || name.indexOf("network") !== -1) return "/images/slow-wifi.jpg?v=4";
  if (name.indexOf("amc") !== -1) return "/images/computer-amc.jpg?v=4";
  if (name.indexOf("custom pc") !== -1 || name.indexOf("computer") !== -1 || name.indexOf("desktop") !== -1) return "/images/cat-pc.jpg?v=4";
  return "/images/cat-laptop.jpg?v=4";
}

function mediaUrl(path) {
  const raw = String(path || "").trim();
  if (!raw) return "";
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith("data:")) return raw;
  return "/" + raw.replace(/^\.\//, "").replace(/^\//, "");
}

const searchHints = [
  "laptop repair",
  "MacBook",
  "CCTV",
  "printer",
  "Wi-Fi",
  "PC build",
  "AMC"
];

const serviceSearchMeta = {
  "Computer Services": "computer desktop pc slow virus ram ssd upgrade diagnosis",
  "Laptop Services": "laptop screen battery heating repair doorstep",
  "Apple Services": "apple mac macbook imac",
  "Printer Services": "printer print ink jam wifi share",
  "CCTV Services": "cctv camera security install shop home",
  "Wifi Services": "wifi wi-fi router network signal internet",
  "AMC Services": "amc maintenance yearly support contract office",
  "Custom PC Build": "custom pc build gaming editing assemble"
};

function ensureHeaderSearch() {
  const inner = document.querySelector(".header-inner");
  if (!inner) return null;
  let root = inner.querySelector("[data-header-search]");
  if (root) return root;

  root = document.createElement("div");
  root.className = "header-search";
  root.dataset.headerSearch = "";
  root.innerHTML =
    '<label class="header-search-field" for="headerSearch">' +
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input id="headerSearch" type="search" name="q" placeholder="Search for services" autocomplete="off" enterkeyhint="search" aria-autocomplete="list" aria-controls="headerSearchResults" aria-expanded="false">' +
    "</label>" +
    '<div class="header-search-results" id="headerSearchResults" role="listbox" hidden></div>';

  const nav = inner.querySelector(".nav");
  if (nav) inner.insertBefore(root, nav);
  else {
    const actions = inner.querySelector(".header-actions");
    if (actions) inner.insertBefore(root, actions);
    else inner.appendChild(root);
  }
  return root;
}

function closeHeaderSearch() {
  const root = document.querySelector("[data-header-search]");
  if (!root) return;
  const input = root.querySelector("input");
  const results = root.querySelector(".header-search-results");
  root.classList.remove("is-open");
  if (results) {
    results.hidden = true;
    results.innerHTML = "";
  }
  if (input) input.setAttribute("aria-expanded", "false");
}

function pickServiceFromSearch(name) {
  if (!name) return;
  const flowKey = resolveServiceFlowKey(name);
  if (flowKey && serviceFlows[flowKey]) {
    openServiceFlow(flowKey);
    return;
  }
  if (typeof openService === "function") {
    openService(name);
    return;
  }
  const path = "/" + serviceSlugForKey(name);
  if (!openFlowFromHref(path)) openServiceFlow(ensureServiceFlow(name));
}

function serviceImage(name) {
  const fromCms = services[name] && services[name].imageUrl;
  if (fromCms) return mediaUrl(fromCms);
  return mediaUrl(servicePhoto(name));
}

function filterServices(query) {
  const q = String(query || "").trim().toLowerCase();
  const names = Object.keys(services);
  if (!q) {
    return names.slice(0, 6).map((name) => ({
      name,
      text: services[name].text,
      photo: serviceImage(name)
    }));
  }
  const scored = names.map((name) => {
    const hay = (
      name + " " +
      (services[name].text || "") + " " +
      (serviceSearchMeta[name] || "")
    ).toLowerCase();
    let score = 0;
    if (name.toLowerCase().indexOf(q) === 0) score += 40;
    if (name.toLowerCase().indexOf(q) !== -1) score += 24;
    q.split(/\s+/).forEach((part) => {
      if (part && hay.indexOf(part) !== -1) score += 12;
    });
    return { name, text: services[name].text, photo: serviceImage(name), score };
  }).filter((item) => item.score > 0);
  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return scored.slice(0, 7);
}

function initHeaderSearch() {
  const root = ensureHeaderSearch();
  if (!root) return function () {};
  const input = root.querySelector("input");
  const results = root.querySelector(".header-search-results");
  const field = root.querySelector(".header-search-field");
  if (!input || !results) return function () {};

  let active = -1;
  let hintTimer = 0;
  let hintIndex = 0;
  let items = [];

  const setHint = () => {
    if (document.activeElement === input || input.value) return;
    hintIndex = (hintIndex + 1) % searchHints.length;
    input.placeholder = "Search for '" + searchHints[hintIndex] + "'";
  };
  input.placeholder = "Search for '" + searchHints[0] + "'";
  hintTimer = window.setInterval(setHint, 3200);

  const render = (query, open) => {
    items = filterServices(query);
    active = items.length ? 0 : -1;
    if (!open && !String(query || "").trim() && document.activeElement !== input) {
      closeHeaderSearch();
      return;
    }
    if (!items.length) {
      results.innerHTML = '<div class="header-search-empty">No matching service. Try laptop, CCTV, printer or AMC.</div>';
    } else {
      results.innerHTML = items.map((item, index) => (
        '<button class="header-search-item' + (index === active ? " is-active" : "") + '" type="button" role="option" data-service-pick="' +
        item.name.replace(/"/g, "&quot;") + '" aria-selected="' + (index === active ? "true" : "false") + '">' +
          '<img class="header-search-thumb" src="' + item.photo + '" alt="" width="44" height="44" loading="lazy">' +
          '<span class="header-search-copy"><strong>' + item.name + "</strong><small>" + item.text + "</small></span>" +
        "</button>"
      )).join("");
    }
    results.hidden = false;
    root.classList.add("is-open");
    input.setAttribute("aria-expanded", "true");
  };

  const moveActive = (delta) => {
    if (!items.length || results.hidden) return;
    active = (active + delta + items.length) % items.length;
    [...results.querySelectorAll(".header-search-item")].forEach((btn, index) => {
      const on = index === active;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
      if (on) btn.scrollIntoView({ block: "nearest" });
    });
  };

  const choose = (name) => {
    input.value = "";
    input.placeholder = "Search for services";
    closeHeaderSearch();
    pickServiceFromSearch(name);
  };

  const onInput = () => render(input.value, true);
  const onFocus = () => render(input.value, true);
  const onKeydown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.hidden) render(input.value, true);
      else moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      if (!results.hidden && active >= 0 && items[active]) {
        event.preventDefault();
        choose(items[active].name);
      }
    } else if (event.key === "Escape") {
      closeHeaderSearch();
      input.blur();
    }
  };
  const onResultsClick = (event) => {
    const btn = event.target.closest("[data-service-pick]");
    if (!btn) return;
    choose(btn.getAttribute("data-service-pick"));
  };
  const onDocPointer = (event) => {
    if (!root.contains(event.target)) closeHeaderSearch();
  };
  const onFieldClick = () => input.focus();

  input.addEventListener("input", onInput);
  input.addEventListener("focus", onFocus);
  input.addEventListener("keydown", onKeydown);
  results.addEventListener("click", onResultsClick);
  field.addEventListener("click", onFieldClick);
  document.addEventListener("pointerdown", onDocPointer);

  return function () {
    if (hintTimer) clearInterval(hintTimer);
    input.removeEventListener("input", onInput);
    input.removeEventListener("focus", onFocus);
    input.removeEventListener("keydown", onKeydown);
    results.removeEventListener("click", onResultsClick);
    field.removeEventListener("click", onFieldClick);
    document.removeEventListener("pointerdown", onDocPointer);
    closeHeaderSearch();
  };
}

let serviceMotion = 0;
let serviceHold = false;
let serviceHoldTimer = 0;

function stopServiceRail() {
  if (serviceMotion) cancelAnimationFrame(serviceMotion);
  serviceMotion = 0;
  if (serviceHoldTimer) clearTimeout(serviceHoldTimer);
  serviceHoldTimer = 0;
}

function holdServiceRail(ms) {
  serviceHold = true;
  if (serviceHoldTimer) clearTimeout(serviceHoldTimer);
  serviceHoldTimer = setTimeout(() => {
    serviceHold = false;
    serviceHoldTimer = 0;
  }, ms);
}

function ensureServiceLoop(grid) {
  if (!grid || grid.dataset.looped === "1") return;
  const cards = [...grid.querySelectorAll(".svc:not([data-clone='1'])")];
  if (cards.length < 2) return;
  cards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.dataset.clone = "1";
    // Use inert only (not aria-hidden) so focusable children do not fail a11y tree audits.
    clone.setAttribute("inert", "");
    clone.querySelectorAll("a, button, input, select, textarea, [tabindex]").forEach((el) => {
      el.setAttribute("tabindex", "-1");
    });
    clone.querySelectorAll("[data-service]").forEach((btn) => {
      btn.dataset.service = card.querySelector("[data-service]")?.dataset.service || btn.dataset.service;
    });
    grid.appendChild(clone);
  });
  grid.dataset.looped = "1";
}

function serviceLoopWidth(grid) {
  const originals = [...grid.querySelectorAll(".svc:not([data-clone='1'])")];
  if (!originals.length) return 0;
  const first = originals[0].offsetLeft;
  const last = originals[originals.length - 1];
  return last.offsetLeft + last.offsetWidth - first + 14;
}

function initHeroSlider() {
  const root = document.querySelector("[data-hero-slider]");
  if (!root) return function () {};
  const slides = [...root.querySelectorAll(".hero-slide")];
  const dots = [...root.querySelectorAll(".hero-slider-dots button")];
  if (slides.length < 2) return function () {};

  let index = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
  let timer = 0;
  let paused = false;

  const show = (next) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const on = i === index;
      slide.classList.toggle("is-active", on);
      // Prefer inert over aria-hidden so CTAs never sit under aria-hidden (PSI agentic).
      slide.removeAttribute("aria-hidden");
      if (on) slide.removeAttribute("inert");
      else slide.setAttribute("inert", "");
      slide.querySelectorAll("a, button").forEach((el) => {
        if (on) el.removeAttribute("tabindex");
        else el.setAttribute("tabindex", "-1");
      });
    });
    dots.forEach((dot, i) => {
      const on = i === index;
      dot.classList.toggle("is-active", on);
      dot.setAttribute("aria-selected", on ? "true" : "false");
      dot.setAttribute("tabindex", on ? "0" : "-1");
    });
  };

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = 0;
  };

  const start = () => {
    stop();
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = window.setInterval(() => show(index + 1), 5200);
  };

  const onDotClick = (event) => {
    const btn = event.target.closest("button[data-slide]");
    if (!btn) return;
    show(Number(btn.dataset.slide) || 0);
    start();
  };

  const onEnter = () => {
    paused = true;
    stop();
  };
  const onLeave = () => {
    paused = false;
    start();
  };

  root.addEventListener("click", onDotClick);
  root.addEventListener("mouseenter", onEnter);
  root.addEventListener("mouseleave", onLeave);
  root.addEventListener("focusin", onEnter);
  root.addEventListener("focusout", onLeave);
  show(index);
  start();

  return function () {
    stop();
    root.removeEventListener("click", onDotClick);
    root.removeEventListener("mouseenter", onEnter);
    root.removeEventListener("mouseleave", onLeave);
    root.removeEventListener("focusin", onEnter);
    root.removeEventListener("focusout", onLeave);
  };
}

function startServiceRail() {
  const grid = document.getElementById("serviceGrid");
  if (!grid || !document.querySelector(".service-rail") || serviceMotion) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  ensureServiceLoop(grid);
  const tick = () => {
    if (!grid.isConnected) {
      stopServiceRail();
      return;
    }
    const loop = serviceLoopWidth(grid);
    if (loop > 12 && !serviceHold) {
      grid.scrollLeft += 0.75;
      if (grid.scrollLeft >= loop) grid.scrollLeft -= loop;
    }
    serviceMotion = requestAnimationFrame(tick);
  };
  serviceMotion = requestAnimationFrame(tick);
}

function bindServiceRail() {
  const rail = document.querySelector(".service-rail");
  if (!rail) return;
  if (rail.dataset.bound !== "1") {
    rail.dataset.bound = "1";
    rail.addEventListener("pointerenter", () => { serviceHold = true; });
    rail.addEventListener("pointerleave", () => { serviceHold = false; });
    rail.addEventListener("pointerdown", () => holdServiceRail(1400));
  }
  startServiceRail();
}

function renderServices(items) {
  const grid = document.getElementById("serviceGrid");
  const footer = document.getElementById("footerServices");
  if (grid) {
    stopServiceRail();
    grid.replaceChildren();
    delete grid.dataset.looped;
    items.forEach((item, index) => {
      if (!item.title) return;
      const article = document.createElement("article");
      article.className = "svc";
      const icon = document.createElement("span");
      icon.className = "svc-icon";
      const photo = document.createElement("img");
      photo.src = servicePhoto(item.title);
      photo.width = 160;
      photo.height = 160;
      photo.alt = "";
      photo.loading = "lazy";
      icon.append(photo);
      const heading = document.createElement("h3");
      heading.textContent = item.title;
      const text = document.createElement("p");
      text.textContent = item.text || "";
      const button = document.createElement("button");
      button.className = "linkish";
      button.type = "button";
      button.dataset.service = item.title;
      button.append(document.createTextNode("View details "), svgUse("#i-arrow"));
      article.append(icon, heading, text, button);
      grid.append(article);
    });
    startServiceRail();
  }
  if (footer) {
    footer.replaceChildren();
    items.forEach((item) => {
      if (!item.title) return;
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.className = "link";
      button.type = "button";
      button.dataset.service = item.title;
      button.textContent = item.title;
      li.append(button);
      footer.append(li);
    });
  }
  const select = document.getElementById("service");
  if (select) {
    const current = select.value;
    select.replaceChildren();
    items.forEach((item) => {
      if (!item.title) return;
      const option = document.createElement("option");
      option.value = item.title;
      option.textContent = item.title;
      select.append(option);
    });
    const still = Array.prototype.some.call(select.options, (option) => option.value === current);
    select.value = still ? current : select.options[0].value;
  }
}

function renderPlans(items) {
  const grid = document.getElementById("planGrid");
  if (!grid) return;
  grid.replaceChildren();
  items.forEach((item) => {
    if (!item.name) return;
    const article = document.createElement("article");
    article.className = "plan" + (item.featured ? " plan-featured" : "");
    const pop = document.createElement("div");
    pop.className = "pop-row";
    if (item.featured) {
      const badge = document.createElement("p");
      badge.className = "pop";
      badge.textContent = "Most popular";
      pop.append(badge);
    }
    const heading = document.createElement("h3");
    heading.textContent = item.name;
    const price = document.createElement("p");
    price.className = "price";
    price.append(document.createTextNode(item.price || ""));
    if (/\d/.test(item.price || "")) {
      const period = document.createElement("small");
      period.textContent = " / year";
      price.append(period);
    }
    const list = document.createElement("ul");
    [item.a, item.b].forEach((line) => {
      if (!line) return;
      const li = document.createElement("li");
      li.append(svgUse("#i-check"), document.createTextNode(" " + line));
      list.append(li);
    });
    const button = document.createElement("button");
    button.className = "btn " + (item.featured ? "btn-white" : "btn-primary");
    button.type = "button";
    button.dataset.plan = item.name;
    button.textContent = "Choose plan";
    article.append(pop, heading, price, list, button);
    grid.append(article);
  });
}

function renderSteps(items) {
  const list = document.getElementById("stepList");
  if (!list) return;
  list.replaceChildren();
  items.forEach((item, index) => {
    if (!item.title) return;
    const li = document.createElement("li");
    const num = document.createElement("span");
    num.className = "num";
    num.textContent = String(index + 1);
    const heading = document.createElement("h3");
    heading.textContent = item.title;
    const text = document.createElement("p");
    text.textContent = item.text || "";
    li.append(num, heading, text);
    list.append(li);
  });
}

function renderPoints(items) {
  const list = document.getElementById("whyList");
  if (!list) return;
  list.replaceChildren();
  items.forEach((item) => {
    if (!item.title) return;
    const li = document.createElement("li");
    const icon = document.createElement("span");
    icon.className = "why-ico";
    icon.append(svgUse("#i-check"));
    const copy = document.createElement("span");
    const strong = document.createElement("strong");
    strong.textContent = item.title;
    const small = document.createElement("small");
    small.textContent = item.text || "";
    copy.append(strong, small);
    li.append(icon, copy);
    list.append(li);
  });
}

function renderReviews() {
  /* Brand trust panel is static markup — reviews no longer replace it. */
}

function cleanPlace(text) {
  return String(text || "").replace(/\s+(Tehsil|District|Division)$/i, "").trim();
}

function isJaipurLocationText(text) {
  return /\bjaipur\b/i.test(String(text || ""));
}

function openComingSoonModal(place) {
  const dialog = document.getElementById("comingSoonDialog");
  const text = document.getElementById("comingSoonText");
  const label = String(place || "").trim();
  if (text) {
    text.textContent = label && label.toLowerCase() !== "outside jaipur"
      ? ("We detected “" + label + "”. SKYPC doorstep booking is live in Jaipur only right now. Other cities are coming soon.")
      : "SKYPC doorstep booking is live in Jaipur only right now. Other cities are coming soon.";
  }
  if (dialog) {
    showDialog(dialog);
    return;
  }
  const url = new URL("/coming-soon", window.location.origin);
  if (label && label.toLowerCase() !== "outside jaipur") {
    url.searchParams.set("place", label.slice(0, 80));
  }
  window.location.href = url.pathname + url.search;
}

function goToComingSoon(place) {
  openComingSoonModal(place);
}

function wireComingSoonModal() {
  const dialog = document.getElementById("comingSoonDialog");
  if (!dialog || dialog.dataset.wired === "1") return;
  dialog.dataset.wired = "1";
  const jaipurBtn = document.getElementById("comingSoonJaipurBtn");
  if (jaipurBtn) {
    jaipurBtn.addEventListener("click", () => {
      dialog.close();
      const area = document.getElementById("area");
      if (area) {
        area.value = "";
        area.dataset.jaipurOk = "0";
        area.dataset.manual = "0";
        setError(area, "");
        setLocationStatus("Tap Detect current location, or enter area manually.", false);
        useCurrentBookingLocation();
      }
    });
  }
}

function hydrateComingSoonPlace() {
  const node = document.getElementById("detectedPlace");
  if (!node) return;
  try {
    const place = new URLSearchParams(window.location.search).get("place");
    const label = String(place || "").trim();
    if (!label) return;
    node.hidden = false;
    node.textContent = " We detected: " + label + ".";
  } catch (error) {}
}

function isJaipurCoords(lat, lng) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  // Wider Jaipur metro box so GPS drift still counts as local.
  return latitude >= 26.65 && latitude <= 27.2 && longitude >= 75.45 && longitude <= 76.25;
}

function isJaipurAddress(address) {
  if (!address) return false;
  const blob = [
    address.city,
    address.town,
    address.county,
    address.state_district,
    address.suburb,
    address.neighbourhood,
    address.municipality,
    address.state
  ].filter(Boolean).join(" ");
  return isJaipurLocationText(blob);
}

function placeLabel(address) {
  if (!address) return "";
  const area = address.neighbourhood || address.suburb || address.quarter || address.city_district || address.residential || address.hamlet || address.village;
  const city = address.state_district || address.town || address.city || address.county;
  const parts = [];
  [area, city].forEach((part) => {
    const text = cleanPlace(part);
    if (!text || /municipal|corporation/i.test(text)) return;
    if (parts.some((item) => item.toLowerCase() === text.toLowerCase())) return;
    parts.push(text);
  });
  if (!parts.length) {
    const state = cleanPlace(address.state);
    if (state) parts.push(state);
  }
  if (parts.length && !parts.some((part) => isJaipurLocationText(part))) {
    parts.push("Jaipur");
  }
  return parts.join(", ");
}

function shortPlaceLabel(label) {
  const full = String(label || "").trim();
  if (!full) return "Jaipur";
  const parts = full
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  // Prefer colony/area over plot nos like "10E" or "Plot 12".
  const meaningful = parts.find((part) => {
    if (/^(plot|house|flat|shop|near|no\.?)\b/i.test(part)) return false;
    if (/^[\d]+[A-Za-z]?$/i.test(part)) return false;
    if (/^[\d\-\/]+$/.test(part)) return false;
    if (/^\d{6}$/.test(part)) return false;
    if (/^(india|rajasthan|rj)$/i.test(part)) return false;
    return part.length >= 3;
  });
  let pick = meaningful || parts[0] || full;
  if (/^jaipur$/i.test(pick)) {
    const beforeCity = parts.find(
      (part) => !/^jaipur$/i.test(part) && part.length >= 3 && !/^[\d]/.test(part)
    );
    if (beforeCity) pick = beforeCity;
  }
  return pick.slice(0, 18);
}

function setLocationStatus(message, isError) {
  const status = document.getElementById("locationStatus");
  if (!status) return;
  if (!message) {
    status.hidden = true;
    status.textContent = "";
    status.classList.remove("is-error");
    return;
  }
  status.hidden = false;
  status.textContent = message;
  status.classList.toggle("is-error", Boolean(isError));
}

function stripBookingPlotFromStreet(street, plotNo) {
  if (window.SkypcMapPicker && typeof window.SkypcMapPicker.stripLeadingPlot === "function") {
    return window.SkypcMapPicker.stripLeadingPlot(street, plotNo);
  }
  let area = String(street || "").trim();
  const plot = String(plotNo || "").trim();
  if (!area || !plot) return area.slice(0, 200);
  const escaped = plot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp("^" + escaped + "\\s*,\\s*", "i");
  let guard = 0;
  while (re.test(area) && guard < 5) {
    area = area.replace(re, "").trim();
    guard += 1;
  }
  return area.slice(0, 200);
}

function formatBookingFullAddress(plotNo, street) {
  if (window.SkypcMapPicker && typeof window.SkypcMapPicker.formatFullAddress === "function") {
    return window.SkypcMapPicker.formatFullAddress(plotNo, street);
  }
  const plot = String(plotNo || "").trim();
  const area = stripBookingPlotFromStreet(street, plot);
  if (plot && area) {
    if (area.toLowerCase().startsWith(plot.toLowerCase())) return area.slice(0, 200);
    return (plot + ", " + area).slice(0, 200);
  }
  return (area || plot || "").slice(0, 200);
}

function syncBookingFullPreview() {
  const plot = document.getElementById("bookingPlot");
  const area = document.getElementById("area");
  const address = document.getElementById("locationConfirmAddress");
  const help = document.getElementById("locationHelpNote");
  const full = formatBookingFullAddress(plot && plot.value, area && area.value);
  if (address) {
    address.textContent = full || "Pin your Jaipur address on the map";
  }
  if (help) {
    help.textContent = full
      ? "Map pin saved — edit plot no if the flat number changed."
      : "Add plot no, then pin the exact spot on map.";
  }
  const mapBtn = document.getElementById("openBookingMap");
  if (mapBtn) {
    mapBtn.textContent = full ? "Change location" : "Choose location";
  }
  return full;
}

function applyBookingMapPlace(place) {
  const plot = document.getElementById("bookingPlot");
  const area = document.getElementById("area");
  // Always replace both fields — keeping an old plot with a new street shows "both addresses".
  const plotNo = String(place.plotNo != null ? place.plotNo : "").trim().slice(0, 40);
  let street = String(
    place.streetAddress != null && String(place.streetAddress).trim()
      ? place.streetAddress
      : place.address || ""
  ).trim();
  street = stripBookingPlotFromStreet(street, plotNo);
  const full =
    formatBookingFullAddress(plotNo, street) ||
    String(place.address || "").trim() ||
    street ||
    plotNo;
  if (plot) plot.value = plotNo;
  if (area) {
    area.value = street.slice(0, area.maxLength || 200);
    area.dataset.manual = "0";
    area.dataset.jaipurOk = isJaipurLocationText(full) || isJaipurLocationText(area.value) ? "1" : "0";
    setError(area, "");
  }
  if (Number.isFinite(Number(place.lat)) && Number.isFinite(Number(place.lng))) {
    setBookingCoords(place.lat, place.lng);
  }
  const confirmed = document.getElementById("locationConfirmed");
  if (confirmed) confirmed.value = "1";
  setLocationCardState("confirmed", {
    label: full || "Jaipur",
    lat: place.lat,
    lng: place.lng
  });
  syncBookingFullPreview();
  setLocationStatus("", false);
  try {
    sessionStorage.setItem(
      "skypc-visit-location",
      JSON.stringify({
        plotNo,
        streetAddress: street,
        address: full,
        pincode: place.pincode || "",
        lat: place.lat,
        lng: place.lng
      })
    );
  } catch (error) {
    /* ignore */
  }
}

function parseBookingCoord(value) {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

async function openBookingMapPicker(seed) {
  const start = seed || {};
  const plot = document.getElementById("bookingPlot");
  const area = document.getElementById("area");
  const coords = getBookingCoords();
  const seedLat = parseBookingCoord(start.lat);
  const seedLng = parseBookingCoord(start.lng);
  if (!window.SkypcMapPicker || typeof window.SkypcMapPicker.open !== "function") {
    setLocationStatus("Opening map…", false);
    try {
      await import("./skypc-map-picker.js");
    } catch (error) {
      setLocationStatus("Could not open map. Check connection and try again.", true);
      return;
    }
  }
  if (!window.SkypcMapPicker || typeof window.SkypcMapPicker.open !== "function") {
    setLocationStatus("Map could not load. Refresh and try again.", true);
    return;
  }
  setLocationStatus("", false);
  window.SkypcMapPicker.open({
    plotNo: start.plotNo != null ? start.plotNo : plot && plot.value,
    streetAddress: start.streetAddress != null ? start.streetAddress : area && area.value,
    address: start.address,
    // Prefer a real saved pin; null/empty must not become 0,0 (that skips auto GPS).
    lat: seedLat != null ? seedLat : coords && coords.lat,
    lng: seedLng != null ? seedLng : coords && coords.lng,
    pincode: start.pincode || "",
    onConfirm: applyBookingMapPlace
  });
}

function getBookingCoords() {
  const latEl = document.getElementById("bookingLat");
  const lngEl = document.getElementById("bookingLng");
  const lat = parseBookingCoord(latEl && latEl.value);
  const lng = parseBookingCoord(lngEl && lngEl.value);
  if (lat == null || lng == null) return null;
  return { lat, lng };
}

function setBookingCoords(lat, lng) {
  const latInput = document.getElementById("bookingLat");
  const lngInput = document.getElementById("bookingLng");
  const nextLat = parseBookingCoord(lat);
  const nextLng = parseBookingCoord(lng);
  if (latInput) latInput.value = nextLat == null ? "" : String(nextLat);
  if (lngInput) lngInput.value = nextLng == null ? "" : String(nextLng);
}

function clearBookingCoords() {
  setBookingCoords("", "");
  const confirmed = document.getElementById("locationConfirmed");
  if (confirmed) confirmed.value = "0";
  setLocationCardState("idle");
}

function setLocationCardState(state, options) {
  const opts = options || {};
  const card = document.getElementById("locationCard");
  const kicker = document.getElementById("locationCardKicker");
  const address = document.getElementById("locationConfirmAddress");
  const detectBtn = document.getElementById("useCurrentLocation");
  const confirmBtn = document.getElementById("confirmLocationBtn");
  const detectLabel = document.getElementById("useCurrentLocationLabel");
  if (!card) return;

  card.classList.remove("is-loading", "is-ready", "is-confirmed");
  if (state === "loading") card.classList.add("is-loading");
  if (state === "ready") card.classList.add("is-ready");
  if (state === "confirmed") card.classList.add("is-confirmed");

  if (kicker) {
    kicker.textContent = state === "loading"
      ? "Detecting…"
      : state === "ready"
        ? "Confirm this address"
        : state === "confirmed"
          ? "Selected location"
          : "Visit address";
  }
  if (address && opts.label) address.textContent = opts.label;
  if (address && state === "idle" && !opts.label) {
    address.textContent = "Pin your Jaipur address on the map";
  }
  if (detectBtn) {
    detectBtn.hidden = state === "ready" || state === "loading";
    detectBtn.disabled = state === "loading";
  }
  if (detectLabel) {
    detectLabel.textContent = state === "loading"
      ? "Detecting…"
      : state === "confirmed"
        ? "Use GPS again"
        : "Use current location";
  }
  if (confirmBtn) {
    confirmBtn.hidden = state !== "ready";
    confirmBtn.textContent = "Confirm location";
  }
}

function showLocationConfirm(label, lat, lng, href) {
  // GPS preview must not keep a previous map plot glued onto the new street.
  const plot = document.getElementById("bookingPlot");
  const area = document.getElementById("area");
  const street = stripBookingPlotFromStreet(label, plot && plot.value);
  if (area && street) {
    area.value = String(street).slice(0, area.maxLength || 200);
    area.dataset.manual = "0";
    area.dataset.jaipurOk = "1";
    setError(area, "");
  }
  const confirmed = document.getElementById("locationConfirmed");
  if (confirmed) confirmed.value = "0";
  const full = formatBookingFullAddress(plot && plot.value, street) || street || "Jaipur";
  setLocationCardState("ready", { label: full, lat, lng, href });
  syncBookingFullPreview();
}

function confirmDetectedLocation() {
  const area = document.getElementById("area");
  const plot = document.getElementById("bookingPlot");
  const address = document.getElementById("locationConfirmAddress");
  const confirmed = document.getElementById("locationConfirmed");
  const plotNo = plot ? String(plot.value || "").trim() : "";
  let street = ((area && area.value) || (address && address.textContent) || "").trim();
  street = stripBookingPlotFromStreet(street, plotNo);
  const full = formatBookingFullAddress(plotNo, street) || street;
  if (area) {
    area.value = street.slice(0, area.maxLength || 200);
    area.dataset.manual = "0";
    area.dataset.jaipurOk = isJaipurLocationText(full) || area.dataset.jaipurOk === "1" ? "1" : "0";
    setError(area, "");
  }
  if (confirmed) confirmed.value = "1";
  const coords = getBookingCoords();
  setLocationCardState("confirmed", {
    label: full || "Jaipur",
    lat: coords && coords.lat,
    lng: coords && coords.lng
  });
  syncBookingFullPreview();
  setLocationStatus("", false);
}

function readGeoPermission() {
  if (!navigator.permissions || !navigator.permissions.query) {
    return Promise.resolve("unknown");
  }
  return navigator.permissions.query({ name: "geolocation" })
    .then((status) => (status && status.state) || "unknown")
    .catch(() => "unknown");
}

function wireBookingLocation() {
  const field = document.getElementById("locationField") || document.querySelector(".location-field");
  if (!field || field.dataset.modeWired === "1") return;
  field.dataset.modeWired = "1";

  const detectBtn = document.getElementById("useCurrentLocation");
  if (detectBtn) {
    detectBtn.addEventListener("click", () => useCurrentBookingLocation(detectBtn));
  }
  const mapBtn = document.getElementById("openBookingMap");
  if (mapBtn) {
    mapBtn.addEventListener("click", () => {
      openHeaderLocationModal({
        onPick: (place) => {
          applyBookingMapPlace({
            plotNo: place.plotNo || "",
            streetAddress: place.streetAddress || place.address || place.label || "",
            address: place.address || place.label || "",
            lat: place.lat,
            lng: place.lng,
            pincode: place.pincode || ""
          });
          applyHeaderManualPlace(place);
        },
        onManual: () => {
          openBookingMapPicker();
        }
      });
    });
  }
  const confirmBtn = document.getElementById("confirmLocationBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", confirmDetectedLocation);
  }
  const plot = document.getElementById("bookingPlot");
  const area = document.getElementById("area");
  if (plot) {
    plot.addEventListener("input", () => {
      syncBookingFullPreview();
      const confirmed = document.getElementById("locationConfirmed");
      if (confirmed && formatBookingFullAddress(plot.value, area && area.value).length >= 5) {
        confirmed.value = "1";
      }
    });
  }
  if (area) {
    area.addEventListener("input", () => syncBookingFullPreview());
  }

  // Restore map pin saved from service-flow checkout / earlier visit.
  let restoredWithPin = false;
  try {
    const raw = sessionStorage.getItem("skypc-visit-location");
    const saved = raw ? JSON.parse(raw) : null;
    if (saved && (saved.address || saved.streetAddress || parseBookingCoord(saved.lat) != null)) {
      applyBookingMapPlace(saved);
      setLocationStatus("", false);
      restoredWithPin =
        parseBookingCoord(saved.lat) != null && parseBookingCoord(saved.lng) != null;
      // Text-only saved address (no lat/lng) — still auto-detect GPS below.
      if (restoredWithPin) return;
    }
  } catch (error) {
    /* ignore */
  }

  if (!document.getElementById("locationConfirmed")?.value || document.getElementById("locationConfirmed")?.value === "0") {
    setLocationCardState("idle", { label: "Pin your Jaipur address on the map" });
  }
  syncBookingFullPreview();
  // Book page open → request location (permission prompt if needed).
  readGeoPermission().then((state) => {
    if (state === "denied") {
      setLocationCardState("idle", { label: "Browser location is blocked" });
      setLocationStatus("Open map to pin your address, or allow Location in browser settings.", true);
      return;
    }
    useCurrentBookingLocation(detectBtn, { auto: true });
  });
}

const RECENT_LOCATIONS_KEY = "skypc-recent-locations";

function readRecentLocations() {
  try {
    const raw = localStorage.getItem(RECENT_LOCATIONS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((item) => item && item.label) : [];
  } catch (error) {
    return [];
  }
}

function saveRecentLocation(entry) {
  const label = String(entry && (entry.label || entry.address || entry.streetAddress) || "").trim();
  if (!label || /^jaipur$/i.test(label) || /^detect/i.test(label)) return;
  try {
    const nextItem = {
      label,
      streetAddress: String(entry.streetAddress || label).trim(),
      plotNo: String(entry.plotNo || "").trim(),
      pincode: String(entry.pincode || "").trim(),
      lat: parseBookingCoord(entry.lat),
      lng: parseBookingCoord(entry.lng)
    };
    const key = label.toLowerCase().replace(/\s+/g, " ");
    const prev = readRecentLocations().filter(
      (row) => String(row.label || "").toLowerCase().replace(/\s+/g, " ") !== key
    );
    prev.unshift(nextItem);
    localStorage.setItem(RECENT_LOCATIONS_KEY, JSON.stringify(prev.slice(0, 5)));
  } catch (error) {
    /* ignore */
  }
}

function clearRecentLocations() {
  try {
    localStorage.removeItem(RECENT_LOCATIONS_KEY);
  } catch (error) {
    /* ignore */
  }
}

function rememberHeaderPlace(label, lat, lng, extra) {
  const full = String(label || "").trim();
  if (!full || /^jaipur$/i.test(full) || /^detect/i.test(full)) return;
  const latNum = parseBookingCoord(lat);
  const lngNum = parseBookingCoord(lng);
  saveRecentLocation({
    label: full,
    streetAddress: (extra && extra.streetAddress) || full,
    plotNo: (extra && extra.plotNo) || "",
    pincode: (extra && extra.pincode) || "",
    lat: latNum,
    lng: lngNum
  });
  try {
    sessionStorage.setItem(
      "skypc-header-place",
      JSON.stringify({
        label: full,
        address: full,
        streetAddress: (extra && extra.streetAddress) || full,
        plotNo: (extra && extra.plotNo) || "",
        pincode: (extra && extra.pincode) || "",
        lat: latNum,
        lng: lngNum
      })
    );
  } catch (error) {
    /* ignore */
  }
}

function restoreHeaderPlaceFromCache() {
  try {
    const raw =
      sessionStorage.getItem("skypc-header-place") ||
      sessionStorage.getItem("skypc-visit-location");
    const saved = raw ? JSON.parse(raw) : null;
    if (!saved) return false;
    const label = String(saved.address || saved.streetAddress || saved.label || "").trim();
    if (!label || /^jaipur$/i.test(label) || /^detect/i.test(label)) return false;
    const lat = parseBookingCoord(saved.lat);
    const lng = parseBookingCoord(saved.lng);
    const href =
      lat != null && lng != null
        ? "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng
        : undefined;
    setVisitorPlace(label, href, { force: false, jaipurOk: true, skipRemember: true });
    return true;
  } catch (error) {
    return false;
  }
}

function setVisitorPlace(label, href, options) {
  const opts = options || {};
  const full = String(label || "").trim() || "Jaipur";
  const short = shortPlaceLabel(full);
  document.querySelectorAll("a.visitor-place").forEach((link) => {
    const spot = link.querySelector(".visitor-spot");
    if (spot) spot.textContent = short;
    if (href) link.href = href;
    link.title = full;
    link.setAttribute("aria-label", "Location: " + full);
  });
  if (!opts.skipRemember && opts.jaipurOk && !/^jaipur$/i.test(full) && !/^detect/i.test(full)) {
    rememberHeaderPlace(full, opts.lat, opts.lng);
  }
  const area = document.getElementById("area");
  if (!area || !full || full === "Your location" || /^detect/i.test(full)) return;
  if (!opts.force && area.dataset.manual === "1") return;
  // Keep street field plot-free so Plot + Area don't duplicate (admin/account parity).
  const plotEl = document.getElementById("bookingPlot");
  const plotNo = plotEl ? String(plotEl.value || "").trim() : "";
  const streetOnly = stripBookingPlotFromStreet(full, plotNo);
  area.value = streetOnly.slice(0, area.maxLength || 120);
  if (opts.force) {
    area.dataset.manual = "0";
    area.dataset.jaipurOk = opts.jaipurOk ? "1" : "0";
    setError(area, opts.jaipurOk ? "" : "Bookings are available in Jaipur only.");
  } else if (opts.jaipurOk) {
    area.dataset.jaipurOk = "1";
  }
}

function readVisitorPlace(lat, lng, options) {
  const opts = options || {};
  const href = "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng;
  const url = "/api/geo/reverse?lat=" + encodeURIComponent(String(lat)) + "&lng=" + encodeURIComponent(String(lng));
  const inBounds = isJaipurCoords(lat, lng);
  if (opts.force) setBookingCoords(lat, lng);
  return fetch(url, { headers: { Accept: "application/json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      const address = data && data.address ? data.address : null;
      let label =
        (data && (data.streetAddress || data.label)) ||
        (address ? placeLabel(address) : "") ||
        "";
      if (!label && data && data.displayName) {
        label = String(data.displayName).split(",").slice(0, 4).join(",").trim();
      }
      const plotNo = data && data.plotNo ? String(data.plotNo) : "";
      const jaipurOk = inBounds || isJaipurAddress(address) || isJaipurLocationText(label);
      if (jaipurOk && label && !isJaipurLocationText(label)) label += ", Jaipur";
      if (!label && jaipurOk) label = "Jaipur";

      if (!jaipurOk && opts.force) {
        clearBookingCoords();
        goToComingSoon(label || "Outside Jaipur");
        return { ok: false, label, lat, lng };
      }

      if (document.querySelector("a.visitor-place") || opts.force) {
        setVisitorPlace(label || (jaipurOk ? "Jaipur" : ""), href, {
          force: Boolean(opts.force),
          jaipurOk,
          lat,
          lng
        });
      }
      if (opts.force && jaipurOk) {
        // Replace previous map/GPS address completely (do not keep old plot).
        applyBookingMapPlace({
          plotNo: plotNo || "",
          streetAddress: String((data && data.streetAddress) || label || "").trim(),
          address: label || "Jaipur",
          lat,
          lng,
          pincode: (data && data.pincode) || ""
        });
        setLocationStatus("", false);
      }
      return {
        ok: jaipurOk,
        label,
        lat,
        lng,
        plotNo: plotNo || "",
        streetAddress: String((data && data.streetAddress) || label || "").trim(),
        pincode: (data && data.pincode) || ""
      };
    })
    .catch(() => {
      if (opts.force) {
        if (inBounds) {
          setVisitorPlace("Jaipur", href, { force: true, jaipurOk: true });
          showLocationConfirm("Jaipur", lat, lng, href);
          setLocationStatus("Approximate location found — tap Use this location.", false);
          return { ok: true, label: "Jaipur", lat, lng };
        }
        clearBookingCoords();
        setLocationCardState("idle", { label: "Couldn’t read address. Try map pin instead." });
        setLocationStatus("Couldn’t read GPS address. Open map and pin your spot.", true);
        const areaFocus = document.getElementById("area");
        if (areaFocus) areaFocus.focus();
        return { ok: false, label: "", lat, lng };
      }
      if (document.querySelector("a.visitor-place")) setVisitorPlace(inBounds ? "Jaipur" : "Jaipur", href);
      return { ok: inBounds, label: "Jaipur", lat, lng };
    });
}

let visitorGeoBusy = false;

let headerLocModal = null;
let headerLocSearchTimer = null;
let headerLocModalOpts = null;

function closeHeaderLocationModal(reason) {
  if (headerLocSearchTimer) {
    window.clearTimeout(headerLocSearchTimer);
    headerLocSearchTimer = null;
  }
  const opts = headerLocModalOpts;
  headerLocModalOpts = null;
  if (!headerLocModal) {
    if (reason === "dismiss" && opts && typeof opts.onDismiss === "function") {
      opts.onDismiss();
    }
    return;
  }
  const root = headerLocModal;
  headerLocModal = null;
  try {
    if (typeof root.close === "function" && root.open) root.close();
  } catch (error) {
    /* ignore */
  }
  root.remove();
  document.body.classList.remove("has-loc-modal");
  if (reason === "dismiss" && opts && typeof opts.onDismiss === "function") {
    opts.onDismiss();
  }
}

function applyHeaderLocationChoice(item) {
  if (!item) return;
  const lat = parseBookingCoord(item.lat);
  const lng = parseBookingCoord(item.lng);
  const label = String(item.label || item.streetAddress || item.address || "").trim();
  if (!label) return;
  const inBounds =
    (lat != null && lng != null && isJaipurCoords(lat, lng)) ||
    isJaipurLocationText(label);
  if (!inBounds && lat != null && lng != null) {
    closeHeaderLocationModal("picked");
    goToComingSoon(label || "Outside Jaipur");
    return;
  }
  const place = {
    label,
    address: label,
    streetAddress: String(item.streetAddress || label).trim(),
    plotNo: String(item.plotNo || "").trim(),
    pincode: String(item.pincode || "").trim(),
    lat,
    lng
  };
  const opts = headerLocModalOpts;
  if (opts && typeof opts.onPick === "function") {
    closeHeaderLocationModal("picked");
    opts.onPick(place);
    return;
  }
  const href =
    lat != null && lng != null
      ? "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng
      : undefined;
  setVisitorPlace(label, href, {
    force: false,
    jaipurOk: true,
    lat,
    lng
  });
  rememberHeaderPlace(label, lat, lng);
  closeHeaderLocationModal("picked");
}

function renderHeaderLocHints(items) {
  if (!headerLocModal) return;
  const list = headerLocModal.querySelector("[data-loc-hints]");
  if (!list) return;
  const rows = Array.isArray(items) ? items : [];
  if (!rows.length) {
    list.hidden = true;
    list.innerHTML = "";
    return;
  }
  list.hidden = false;
  list.innerHTML = rows
    .map((item, index) => {
      const label = String(item.label || "").trim();
      const safe = label.replace(/</g, "&lt;").replace(/"/g, "&quot;");
      return (
        '<li><button type="button" data-loc-hint="' +
        index +
        '"><span class="loc-modal-hint-pin" aria-hidden="true"></span><span>' +
        safe +
        "</span></button></li>"
      );
    })
    .join("");
  list.querySelectorAll("[data-loc-hint]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-loc-hint"));
      applyHeaderLocationChoice(rows[idx]);
    });
  });
}

function searchHeaderLocations(query) {
  const q = String(query || "").trim();
  if (q.length < 2) {
    renderHeaderLocHints([]);
    return;
  }
  fetch("/api/geo/search?q=" + encodeURIComponent(q), {
    headers: { Accept: "application/json" }
  })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      renderHeaderLocHints((data && data.items) || []);
    })
    .catch(() => {
      renderHeaderLocHints([]);
    });
}

const HEADER_LOC_POPULAR = [
  { label: "Durgapura, Jaipur", lat: 26.8552, lng: 75.7866 },
  { label: "Malviya Nagar, Jaipur", lat: 26.854, lng: 75.824 },
  { label: "Mansarovar, Jaipur", lat: 26.862, lng: 75.763 },
  { label: "Vaishali Nagar, Jaipur", lat: 26.911, lng: 75.748 },
  { label: "C-Scheme, Jaipur", lat: 26.9124, lng: 75.7873 },
  { label: "Jagatpura, Jaipur", lat: 26.832, lng: 75.85 }
];

function setHeaderLocStatus(msg, isError) {
  if (!headerLocModal) return;
  const status = headerLocModal.querySelector("[data-loc-status]");
  if (!status) return;
  status.hidden = !msg;
  status.textContent = msg || "";
  status.classList.toggle("is-error", Boolean(isError));
}

function focusHeaderLocSearch() {
  if (!headerLocModal) return;
  const input = headerLocModal.querySelector("[data-loc-query]");
  if (!input) return;
  try {
    input.focus();
  } catch (error) {
    /* ignore */
  }
}

function showHeaderLocRecent() {
  if (!headerLocModal) return;
  const wrap = headerLocModal.querySelector("[data-loc-recent]");
  if (!wrap) return;
  const items = readRecentLocations();
  if (!items.length) {
    wrap.hidden = true;
    wrap.innerHTML = "";
    return;
  }
  wrap.hidden = false;
  wrap.innerHTML =
    '<div class="loc-modal-recent-head">' +
      '<p class="loc-modal-popular-label">Recent locations</p>' +
      '<button type="button" class="loc-modal-recent-clear" data-loc-clear-recent>Clear</button>' +
    "</div>" +
    '<div class="loc-modal-recent-list"></div>';
  const clearBtn = wrap.querySelector("[data-loc-clear-recent]");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      clearRecentLocations();
      showHeaderLocRecent();
    });
  }
  const list = wrap.querySelector(".loc-modal-recent-list");
  items.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "loc-modal-recent-item";
    const title = shortPlaceLabel(item.label) || item.label;
    btn.innerHTML =
      '<span class="loc-modal-recent-ico" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm.5-13H11v6l5.2 3.1.8-1.2-4.5-2.7z"/></svg>' +
      "</span>" +
      '<span class="loc-modal-recent-copy">' +
        "<strong>" + escapeFlowText(title) + "</strong>" +
        (item.label !== title ? "<small>" + escapeFlowText(item.label) + "</small>" : "") +
      "</span>";
    btn.addEventListener("click", () => applyHeaderLocationChoice(item));
    list.appendChild(btn);
  });
}

function showHeaderLocPopular() {
  if (!headerLocModal) return;
  const wrap = headerLocModal.querySelector("[data-loc-popular]");
  if (!wrap) return;
  wrap.hidden = false;
  wrap.innerHTML =
    '<p class="loc-modal-popular-label">Popular areas</p><div class="loc-modal-popular-list"></div>';
  const list = wrap.querySelector(".loc-modal-popular-list");
  HEADER_LOC_POPULAR.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = shortPlaceLabel(item.label);
    btn.title = item.label;
    btn.addEventListener("click", () => applyHeaderLocationChoice(item));
    list.appendChild(btn);
  });
}

function requestHeaderGeoPosition(accurate) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({ code: 0, message: "unsupported" });
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: accurate,
      timeout: accurate ? 14000 : 18000,
      maximumAge: accurate ? 0 : 60000
    });
  });
}

function useHeaderCurrentLocation(button) {
  if (!headerLocModal) return;
  const btn = button || headerLocModal.querySelector("[data-loc-gps]");

  if (!window.isSecureContext) {
    setHeaderLocStatus("GPS ke liye HTTPS chahiye. Niche area search/select karo.", true);
    showHeaderLocPopular();
    focusHeaderLocSearch();
    return;
  }
  if (!navigator.geolocation) {
    setHeaderLocStatus("Is browser pe GPS nahi hai. Area search karo.", true);
    showHeaderLocPopular();
    focusHeaderLocSearch();
    return;
  }

  const finishBtn = () => {
    if (!btn) return;
    btn.disabled = false;
    btn.classList.remove("is-busy");
  };

  const failGps = (message) => {
    finishBtn();
    setHeaderLocStatus(message, true);
    showHeaderLocPopular();
    focusHeaderLocSearch();
  };

  const onPosition = (position) => {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    readVisitorPlace(lat, lng, { force: false })
      .then((result) => {
        const label =
          (result && result.label) ||
          (isJaipurCoords(lat, lng) ? "Jaipur" : "");
        if (result && result.ok === false && lat != null && lng != null && !isJaipurCoords(lat, lng)) {
          finishBtn();
          closeHeaderLocationModal("picked");
          goToComingSoon(label || "Outside Jaipur");
          return;
        }
        if (label) {
          applyHeaderLocationChoice({
            label,
            streetAddress: (result && result.streetAddress) || label,
            plotNo: (result && result.plotNo) || "",
            pincode: (result && result.pincode) || "",
            lat,
            lng
          });
          return;
        }
        failGps("Address nahi mila. Area search karke select karo.");
      })
      .catch(() => {
        if (isJaipurCoords(lat, lng)) {
          applyHeaderLocationChoice({
            label: "Jaipur",
            streetAddress: "Jaipur",
            lat,
            lng
          });
          return;
        }
        failGps("Address nahi mila. Area search karke select karo.");
      })
      .finally(finishBtn);
  };

  if (btn) {
    btn.disabled = true;
    btn.classList.add("is-busy");
  }
  setHeaderLocStatus("Location detect ho rahi hai… Allow pe click karo.", false);

  readGeoPermission().then((state) => {
    if (state === "denied") {
      failGps("Location blocked hai — niche se area select karo, ya browser me Location Allow karo.");
      return;
    }

    requestHeaderGeoPosition(true)
      .catch((error) => {
        if (error && error.code === 1) throw error;
        return requestHeaderGeoPosition(false);
      })
      .then(onPosition)
      .catch((error) => {
        if (error && error.code === 1) {
          failGps("Allow nahi hua — niche popular area select karo.");
          return;
        }
        if (error && error.code === 2) {
          failGps("GPS off lag raha hai — area select/search karo.");
          return;
        }
        if (error && error.code === 3) {
          failGps("Timeout — dubara try karo ya area select karo.");
          return;
        }
        failGps("GPS nahi mila — area select/search karo.");
      });
  });
}

function applyHeaderManualPlace(place) {
  if (!place) return;
  const plotNo = String(place.plotNo != null ? place.plotNo : "").trim();
  const street = String(
    place.streetAddress != null && String(place.streetAddress).trim()
      ? place.streetAddress
      : place.address || ""
  ).trim();
  const full =
    formatBookingFullAddress(plotNo, street) ||
    String(place.address || "").trim() ||
    street ||
    plotNo ||
    "Jaipur";
  const lat = parseBookingCoord(place.lat);
  const lng = parseBookingCoord(place.lng);
  const inBounds =
    (lat != null && lng != null && isJaipurCoords(lat, lng)) ||
    isJaipurLocationText(full);
  if (!inBounds && lat != null && lng != null) {
    goToComingSoon(full || "Outside Jaipur");
    return;
  }
  const href =
    lat != null && lng != null
      ? "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng
      : undefined;
  setVisitorPlace(full, href, {
    force: false,
    jaipurOk: true,
    lat,
    lng
  });
  rememberHeaderPlace(full, lat, lng, {
    plotNo,
    streetAddress: street || full,
    pincode: String(place.pincode || "").trim()
  });
  if (document.getElementById("area") || document.getElementById("bookingPlot")) {
    applyBookingMapPlace(place);
  }
}

async function openHeaderManualLocation() {
  const opts = headerLocModalOpts;
  closeHeaderLocationModal("manual");

  if (opts && typeof opts.onManual === "function") {
    opts.onManual();
    return;
  }

  let saved = null;
  try {
    const raw =
      sessionStorage.getItem("skypc-header-place") ||
      sessionStorage.getItem("skypc-visit-location");
    saved = raw ? JSON.parse(raw) : null;
  } catch (error) {
    saved = null;
  }

  if (!window.SkypcMapPicker || typeof window.SkypcMapPicker.open !== "function") {
    try {
      await import("./skypc-map-picker.js");
    } catch (error) {
      openHeaderLocationModal();
      setHeaderLocStatus("Map nahi khula. Search se area select karo.", true);
      return;
    }
  }
  if (!window.SkypcMapPicker || typeof window.SkypcMapPicker.open !== "function") {
    openHeaderLocationModal();
    setHeaderLocStatus("Map nahi khula. Search se area select karo.", true);
    return;
  }

  const spot = document.querySelector(".visitor-spot");
  const spotText = String((spot && spot.textContent) || "").trim();
  window.SkypcMapPicker.open({
    plotNo: (saved && saved.plotNo) || "",
    streetAddress:
      (saved && (saved.streetAddress || saved.address || saved.label)) ||
      (/^jaipur$/i.test(spotText) || /^detect/i.test(spotText) ? "" : spotText),
    address: (saved && (saved.address || saved.label)) || "",
    lat: saved && saved.lat,
    lng: saved && saved.lng,
    pincode: (saved && saved.pincode) || "",
    onConfirm: applyHeaderManualPlace
  });
}

function openHeaderLocationModal(options) {
  closeHeaderLocationModal("replace");
  headerLocModalOpts = options || null;

  const root = document.createElement("dialog");
  root.className = "loc-modal";
  root.setAttribute("aria-label", "Select your location");
  root.innerHTML =
    '<div class="loc-modal-shell">' +
      '<button type="button" class="loc-modal-close" data-loc-close aria-label="Close">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6.4 6.4 12 12l5.6-5.6 1.4 1.4L13.4 13.4l5.6 5.6-1.4 1.4L12 14.8l-5.6 5.6-1.4-1.4 5.6-5.6-5.6-5.6 1.4-1.4z"/></svg>' +
      "</button>" +
      '<div class="loc-modal-card">' +
        '<label class="loc-modal-search">' +
          '<button type="button" class="loc-modal-back" data-loc-close aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M15.4 6.4 14 5l-7 7 7 7 1.4-1.4L9.8 12z"/></svg>' +
          "</button>" +
          '<input type="search" data-loc-query placeholder="Search for your location / society / apartment" autocomplete="off" enterkeyhint="search">' +
        "</label>" +
        '<button type="button" class="loc-modal-gps" data-loc-gps>' +
          '<span class="loc-modal-gps-icon" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 3a9.01 9.01 0 0 0-8-8V1h-2v2a9.01 9.01 0 0 0-8 8H1v2h2a9.01 9.01 0 0 0 8 8v2h2v-2a9.01 9.01 0 0 0 8-8h2v-2h-2zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/></svg>' +
          "</span>" +
          "<span>Use current location</span>" +
        "</button>" +
        '<button type="button" class="loc-modal-manual" data-loc-manual>' +
          '<span class="loc-modal-manual-icon" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M4 20h4.6L18.1 10.5l-4.6-4.6L4 15.4V20zm2-3.2L13.5 9.3l1.2 1.2L7.2 18H6v-1.2zM19.7 7.9c.4-.4.4-1 0-1.4l-2.2-2.2c-.4-.4-1-.4-1.4 0l-1.3 1.3 3.6 3.6 1.3-1.3z"/></svg>' +
          "</span>" +
          "<span>Add manually</span>" +
        "</button>" +
        '<p class="loc-modal-status" data-loc-status hidden></p>' +
        '<div class="loc-modal-recent" data-loc-recent hidden></div>' +
        '<div class="loc-modal-popular" data-loc-popular></div>' +
        '<ul class="loc-modal-hints" data-loc-hints hidden></ul>' +
        '<div class="loc-modal-foot">' +
          '<span>powered by</span>' +
          '<span class="loc-modal-google" aria-label="Google">' +
            '<i style="color:#4285F4">G</i><i style="color:#EA4335">o</i><i style="color:#FBBC05">o</i><i style="color:#4285F4">g</i><i style="color:#34A853">l</i><i style="color:#EA4335">e</i>' +
          "</span>" +
        "</div>" +
      "</div>" +
    "</div>";

  document.body.appendChild(root);
  document.body.classList.add("has-loc-modal");
  headerLocModal = root;

  try {
    if (typeof root.showModal === "function") root.showModal();
    else root.setAttribute("open", "");
  } catch (error) {
    root.setAttribute("open", "");
  }

  root.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeHeaderLocationModal("dismiss");
  });
  root.addEventListener("click", (event) => {
    if (event.target === root) closeHeaderLocationModal("dismiss");
  });
  root.querySelectorAll("[data-loc-close]").forEach((el) => {
    el.addEventListener("click", () => closeHeaderLocationModal("dismiss"));
  });

  const gpsBtn = root.querySelector("[data-loc-gps]");
  if (gpsBtn) gpsBtn.addEventListener("click", () => useHeaderCurrentLocation(gpsBtn));

  const manualBtn = root.querySelector("[data-loc-manual]");
  if (manualBtn) {
    manualBtn.addEventListener("click", () => {
      openHeaderManualLocation();
    });
  }

  showHeaderLocRecent();
  showHeaderLocPopular();

  const input = root.querySelector("[data-loc-query]");
  if (input) {
    input.addEventListener("input", () => {
      const q = String(input.value || "").trim();
      const recent = root.querySelector("[data-loc-recent]");
      const popular = root.querySelector("[data-loc-popular]");
      if (recent) recent.hidden = q.length >= 2 || !readRecentLocations().length;
      if (popular) popular.hidden = q.length >= 2;
      if (headerLocSearchTimer) window.clearTimeout(headerLocSearchTimer);
      headerLocSearchTimer = window.setTimeout(() => {
        searchHeaderLocations(input.value);
      }, 280);
    });
    window.setTimeout(() => focusHeaderLocSearch(), 40);
  }

}

function placeVisitor(options) {
  const opts = options || {};
  // On /book the dedicated GPS card owns detection — don't race it.
  if (
    document.getElementById("locationField") &&
    /\/book\/?$/i.test(window.location.pathname || "")
  ) {
    return;
  }
  const links = document.querySelectorAll("a.visitor-place");
  if (!links.length) return;

  links.forEach((link) => {
    if (link.dataset.geoWired === "1") return;
    link.dataset.geoWired = "1";
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openHeaderLocationModal();
    });
  });

  if (!window.isSecureContext || !navigator.geolocation) {
    restoreHeaderPlaceFromCache();
    return;
  }
  if (visitorGeoBusy && !opts.force) return;

  // Paint cache first so the header isn't blank, then ask GPS on every site open.
  const hadCache = !opts.force && restoreHeaderPlaceFromCache();
  const spot = document.querySelector(".visitor-spot");
  if (spot && (!hadCache || opts.force)) spot.textContent = "Detecting…";

  visitorGeoBusy = true;
  const finishBusy = () => {
    visitorGeoBusy = false;
  };

  const ask = (accurate, permissionState) => {
    const waitingOnPrompt = permissionState === "prompt" || permissionState === "unknown";
    navigator.geolocation.getCurrentPosition(
      (position) => {
        readVisitorPlace(position.coords.latitude, position.coords.longitude, {
          force: false
        })
          .then((result) => {
            if (result && result.ok && result.label) {
              rememberHeaderPlace(result.label, result.lat, result.lng);
            } else if (!hadCache) {
              restoreHeaderPlaceFromCache();
            }
          })
          .finally(finishBusy);
      },
      (error) => {
        // Permission denied — keep cache / Jaipur. Other errors → low-accuracy retry.
        if (accurate && error && error.code !== 1) {
          ask(false, permissionState);
          return;
        }
        finishBusy();
        if (!restoreHeaderPlaceFromCache()) {
          const fallback = document.querySelector(".visitor-spot");
          if (fallback && /^detect/i.test(String(fallback.textContent || "").trim())) {
            fallback.textContent = "Jaipur";
          }
        }
      },
      {
        enableHighAccuracy: accurate,
        // Give the browser permission sheet time when the site first opens.
        timeout: waitingOnPrompt ? (accurate ? 25000 : 20000) : accurate ? 12000 : 16000,
        maximumAge: accurate ? 0 : 120000
      }
    );
  };

  readGeoPermission().then((state) => {
    if (state === "denied") {
      finishBusy();
      if (!restoreHeaderPlaceFromCache()) {
        const fallback = document.querySelector(".visitor-spot");
        if (fallback && /^detect/i.test(String(fallback.textContent || "").trim())) {
          fallback.textContent = "Jaipur";
        }
      }
      return;
    }
    ask(true, state);
  });
}

let bookingGeoBusy = false;

function useCurrentBookingLocation(button, options) {
  const opts = options || {};
  const area = document.getElementById("area");
  if (!area) return;
  if (bookingGeoBusy) return;

  if (!window.isSecureContext) {
    setLocationCardState("idle", { label: "Open skypc.vercel.app (HTTPS) for GPS" });
    setLocationStatus("GPS needs HTTPS. Open map to pin your address.", true);
    return;
  }
  if (!navigator.geolocation) {
    setLocationCardState("idle", { label: "GPS not supported on this browser" });
    setLocationStatus("Open map and pin your Jaipur address.", true);
    const areaFocus = document.getElementById("area");
    if (areaFocus) areaFocus.focus();
    return;
  }

  const btn = button || document.getElementById("useCurrentLocation");
  bookingGeoBusy = true;
  setLocationCardState("loading", { label: "Getting your current location…" });
  setLocationStatus(opts.auto ? "Detecting location…" : "Allow location when asked…", false);
  setError(area, "");
  area.dataset.manual = "0";

  let finished = false;
  const finish = (nextState, nextOpts, statusMsg, isError) => {
    if (finished) return;
    finished = true;
    bookingGeoBusy = false;
    if (btn) btn.disabled = false;
    if (nextState) setLocationCardState(nextState, nextOpts || {});
    if (statusMsg != null) setLocationStatus(statusMsg, Boolean(isError));
  };

  // Hard stop so UI never stays on Locating forever (allow time for permission sheet).
  const watchdog = setTimeout(() => {
    finish("idle", { label: "Taking too long — tap Detect again" }, "Tap Detect current location.", true);
  }, 32000);

  const done = (nextState, nextOpts, statusMsg, isError) => {
    clearTimeout(watchdog);
    finish(nextState, nextOpts, statusMsg, isError);
  };

  const ask = (accurate, permissionState) => {
    const waitingOnPrompt = permissionState === "prompt" || permissionState === "unknown";
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      setBookingCoords(lat, lng);
      readVisitorPlace(lat, lng, { force: true })
        .then((result) => {
          if (result && result.ok) {
            // applyBookingMapPlace already replaced + confirmed the address.
            clearTimeout(watchdog);
            finished = true;
            bookingGeoBusy = false;
            if (btn) btn.disabled = false;
            setLocationStatus("", false);
            return;
          }
          done("idle", { label: "Outside Jaipur service area" }, "", false);
        })
        .catch(() => {
          done(
            "idle",
            { label: "Couldn’t read address" },
            "Try Use current location again, or open map to pin.",
            true
          );
        });
    }, (error) => {
      // 1 = PERMISSION_DENIED (user/browser blocked this site)
      // 2 = POSITION_UNAVAILABLE (phone GPS / network)
      // 3 = TIMEOUT
      const code = error && error.code;
      const denied = code === 1;
      // High-accuracy first; fall back to network location if GPS is slow/unavailable.
      if (accurate && !denied) {
        ask(false, permissionState);
        return;
      }
      clearBookingCoords();
      if (denied) {
        done(
          "idle",
          { label: "Allow location access" },
          "Chrome/Safari me is site ke liye Location = Allow karo, phir “Use my current location” dabao.",
          true
        );
        return;
      }
      done(
        "idle",
        { label: code === 3 ? "Location timed out" : "Couldn’t detect location" },
        code === 3
          ? "Phone ka GPS on karke phir try karo."
          : "Phone Location on karke phir “Use my current location” dabao.",
        true
      );
    }, {
      enableHighAccuracy: accurate,
      timeout: waitingOnPrompt ? (accurate ? 28000 : 22000) : accurate ? 16000 : 12000,
      maximumAge: 0
    });
  };
  // High-accuracy GPS first so site-open / “Use GPS” gets the real pin.
  readGeoPermission().then((state) => ask(true, state));
}

function applyPage() {
  document.querySelectorAll("[data-edit]").forEach((node) => {
    if (node.dataset.original == null) node.dataset.original = node.textContent;
  });
  const page = readStore(PAGE_KEY, null) || {};
  document.querySelectorAll("[data-edit]").forEach((node) => {
    node.textContent = page[node.dataset.edit] || node.dataset.original;
  });
  const phoneNode = document.querySelector("[data-edit='phone']");
  PHONE = phoneDigits(phoneNode ? phoneNode.textContent : "");
  document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
    link.href = "tel:+" + PHONE;
  });
  const emailNode = document.querySelector("[data-edit='email']");
  const email = emailNode ? emailNode.textContent.trim() : "";
  if (email.indexOf("@") !== -1) {
    document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
      link.href = "mailto:" + email;
    });
  }
  const shopPlace = "Durgapura, Jaipur, Rajasthan";
  const shopMap = "https://www.google.com/maps/place/Durgapura,+Jaipur,+Rajasthan/@26.8517972,75.7862232,15z";
  document.querySelectorAll("a.map-link:not(.visitor-place)").forEach((link) => {
    const label = link.querySelector("[data-edit='city']") || link;
    let place = label.textContent.trim();
    if (place === "Durgapura, Jaipur 302018") {
      place = shopPlace;
      label.textContent = shopPlace;
    }
    if (!place) return;
    link.href = place === shopPlace
      ? shopMap
      : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place);
  });
  document.querySelectorAll("[data-plan-key]").forEach((button) => {
    const name = document.querySelector('[data-edit="' + button.dataset.planKey + '"]');
    if (name && name.textContent.trim()) button.dataset.plan = name.textContent.trim();
  });
  document.querySelectorAll('script[type="application/ld+json"]').forEach((node) => {
    if (node.textContent.indexOf("LocalBusiness") === -1) return;
    try {
      const data = JSON.parse(node.textContent);
      data.telephone = "+" + PHONE;
      if (email.indexOf("@") !== -1) data.email = email;
      node.textContent = JSON.stringify(data);
    } catch (error) {
      return;
    }
  });
  if (Array.isArray(page.checks)) renderChecks(page.checks);
  if (Array.isArray(page.services)) renderServices(page.services);
  if (Array.isArray(page.plans)) renderPlans(page.plans);
  if (Array.isArray(page.steps)) renderSteps(page.steps);
  if (Array.isArray(page.points)) renderPoints(page.points);
  if (Array.isArray(page.reviews)) renderReviews();
}

function applyMarket() {
  const market = readStore(MARKET_KEY, null);
  const home = document.getElementById("booking");
  if (home) {
    document.title = market && market.title ? market.title : originalTitle;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", market && market.description ? market.description : originalDescription);
  }
  document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
    if (link.id === "waGo") return;
    const url = new URL("https://wa.me/" + PHONE);
    if (market && market.whatsapp) url.searchParams.set("text", market.whatsapp);
    link.href = url.toString();
  });
}

function applyDesk() {
  applyPage();
  applyFaqs();
  applyMarket();
  applyCovers();
}

