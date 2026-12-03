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

const LAPTOP_BRANDS = ["Dell", "HP", "Lenovo", "Apple", "Asus", "Acer", "Other"];
const DESKTOP_BRANDS = ["Dell", "HP", "Lenovo", "Custom PC", "Apple", "Other"];
const PRINTER_BRANDS = ["HP", "Canon", "Epson", "Brother", "Other"];
const PLACE_TYPES = ["Home", "Shop", "Office", "Other"];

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

const FLOW_IMAGES = {
  screen: "/images/tiles/flow-screen.jpg",
  battery: "/images/tiles/flow-battery.jpg",
  heating: "/images/tiles/flow-heating.jpg",
  keyboard: "/images/tiles/flow-keyboard.jpg",
  charging: "/images/tiles/flow-charging.jpg",
  performance: "/images/tiles/flow-performance.jpg",
  audio: "/images/tiles/flow-audio.jpg",
  other: "/images/tiles/flow-other.jpg",
  ports: "/images/tiles/flow-ports.jpg",
  software: "/images/tiles/flow-software.jpg",
  camera: "/images/tiles/flow-camera.jpg",
  wiring: "/images/tiles/flow-wiring.jpg",
  wifi: "/images/tiles/flow-wifi.jpg",
  print: "/images/tiles/flow-print.jpg",
  build: "/images/tiles/flow-build.jpg",
  amc: "/images/tiles/flow-amc.jpg",
  install: "/images/tiles/flow-camera.jpg",
  viewing: "/images/tiles/flow-camera.jpg",
  repair: "/images/tiles/flow-other.jpg",
  add: "/images/tiles/flow-camera.jpg",
  gaming: "/images/tiles/flow-build.jpg",
  office: "/images/tiles/flow-software.jpg",
  edit: "/images/tiles/flow-performance.jpg",
  upgrade: "/images/tiles/flow-ports.jpg",
  assemble: "/images/tiles/flow-build.jpg",
  advice: "/images/tiles/flow-amc.jpg",
  setup: "/images/tiles/flow-print.jpg",
  quality: "/images/tiles/flow-print.jpg",
  jam: "/images/tiles/flow-wiring.jpg",
  ink: "/images/tiles/flow-battery.jpg",
  error: "/images/tiles/flow-software.jpg",
  service: "/images/tiles/flow-amc.jpg",
  slow: "/images/tiles/flow-wifi.jpg",
  extend: "/images/tiles/flow-wifi.jpg",
  devices: "/images/tiles/flow-ports.jpg",
  secure: "/images/tiles/flow-other.jpg",
  home: "/images/tiles/flow-amc.jpg",
  laptop: "/images/tiles/flow-screen.jpg",
  printer: "/images/tiles/flow-print.jpg",
  cctv: "/images/tiles/flow-camera.jpg",
  custom: "/images/tiles/flow-other.jpg"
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

const FLOW_ISSUE_META = {
  lines: { description: "Lines or banding on the panel. We check the display before recommending parts.", price: "₹1,999" },
  crack: { description: "Cracked glass or LCD. Model-matched panel fitted at your place.", price: "₹2,999" },
  flexgate: { description: "Stage-light / flex cable wear on MacBook. Confirmed before replacement.", price: "₹4,999" },
  dim: { description: "Dim, flicker or backlight issues. Diagnosed on-site first.", price: "₹1,499" },
  blank: { description: "No image on screen. We isolate panel vs board before any part change.", price: "₹999" },
  "not-charge": { description: "Won't charge or charge drops. Port, board and adapter checked.", price: "₹799" },
  drain: { description: "Battery drains fast. Health test, then service or replace.", price: "₹1,499" },
  swollen: { description: "Puffy battery is unsafe — careful removal and genuine replacement.", price: "₹1,999" },
  replace: { description: "Battery replacement with capacity check after fitment.", price: "₹1,799" },
  service: { description: "Battery service and health report for your Mac.", price: "₹1,999" },
  overheat: { description: "Runs hot under load. Cleaning, paste and airflow check.", price: "₹699" },
  "fan-noise": { description: "Loud or grinding fan. Clean, lubricate or replace as needed.", price: "₹699" },
  fan: { description: "Fan stays loud. Dust, paste and sensor check included.", price: "₹699" },
  shutdown: { description: "Shuts down when warm. Thermal path and power path checked.", price: "₹899" },
  cleaning: { description: "Full dust clean with fresh thermal paste where needed.", price: "₹599" },
  throttle: { description: "Slows when warm. Cooling and power limits reviewed.", price: "₹799" },
  keys: { description: "Sticky or dead keys. Keycap, membrane or full keyboard options.", price: "₹899" },
  spill: { description: "Liquid spill. Urgent clean to limit corrosion, then quote parts.", price: "₹999" },
  "replace-kb": { description: "Full keyboard replacement with fitment check.", price: "₹1,799" },
  butterfly: { description: "Butterfly / Magic Keyboard style replacement on supported Macs.", price: "₹3,999" },
  port: { description: "Damaged charge port. Repair or board-level work after diagnosis.", price: "₹999" },
  adapter: { description: "Adapter or cable fault. Tested against a known-good supply.", price: "₹399" },
  intermittent: { description: "Charges only at an angle — usually port wear.", price: "₹899" },
  "usb-c": { description: "USB-C / MagSafe not stable. Port and power path checked.", price: "₹1,299" },
  audio: { description: "Headphone or speaker port issues, tested before parts.", price: "₹699" },
  slow: { description: "Slow or hanging system. Cleanup, storage and RAM check.", price: "₹599" },
  virus: { description: "Malware scan, cleanup and basic hardening.", price: "₹699" },
  upgrade: { description: "SSD / RAM upgrade for snappier everyday use.", price: "₹499" },
  os: { description: "Fresh OS install with drivers and data care options.", price: "₹799" },
  update: { description: "macOS update, setup and account handoff help.", price: "₹599" },
  data: { description: "Backup or transfer between devices, done carefully.", price: "₹799" },
  boot: { description: "Slow startup. Disk, startup apps and OS health checked.", price: "₹499" },
  drivers: { description: "Missing drivers and updates fixed for stable use.", price: "₹399" },
  usb: { description: "USB ports not detecting devices reliably.", price: "₹599" },
  display: { description: "HDMI / DisplayPort output issues to monitor or TV.", price: "₹599" },
  speaker: { description: "No sound from speakers or wrong output selected.", price: "₹399" },
  mic: { description: "Mic not working in calls or apps.", price: "₹399" },
  power: { description: "No power / no boot. PSU and board checks first.", price: "₹699" },
  general: { description: "General diagnosis with a clear next-step quote.", price: "₹399" },
  home: { description: "Home camera layout, cabling and phone app setup.", price: "₹1,999" },
  shop: { description: "Shop or office CCTV with recording and remote view.", price: "₹2,999" },
  "install:multi": { description: "Multi-camera plan with DVR/NVR and wiring.", price: "₹3,999" },
  "viewing:setup": { description: "App / remote viewing setup on your phone.", price: "₹699" },
  "not-work": { description: "Cameras not reaching the phone app — network fix.", price: "₹799" },
  "no-video": { description: "Blank feed or no recording. Camera and recorder checked.", price: "₹799" },
  night: { description: "Night vision weak or washed out — lens and IR check.", price: "₹699" },
  dvr: { description: "DVR / NVR faults, disk and power diagnosis.", price: "₹899" },
  "wiring:cable": { description: "Cable or power fault along the camera run.", price: "₹699" },
  shift: { description: "Re-aim / reposition cameras for better coverage.", price: "₹499" },
  extra: { description: "Add another camera to an existing system.", price: "₹1,499" },
  health: { description: "Health check visit for your CCTV system.", price: "₹999" },
  "amc:clean": { description: "Cleaning and tune-up for clearer recordings.", price: "₹799" },
  esports: { description: "Esports / 1080p gaming build around your budget.", price: "₹4,999" },
  aaa: { description: "High settings / 1440p ready parts list and build.", price: "₹7,999" },
  stream: { description: "Gaming plus streaming — CPU/GPU balanced build.", price: "₹8,999" },
  "office:basic": { description: "Office and browsing PC, quiet and reliable.", price: "₹2,999" },
  accounts: { description: "Accounts / billing workstation setup.", price: "₹3,499" },
  video: { description: "Video editing PC with fast storage advice.", price: "₹6,999" },
  design: { description: "Design / CAD oriented build recommendations.", price: "₹7,499" },
  gpu: { description: "GPU upgrade with power and case fit check.", price: "₹999" },
  storage: { description: "SSD / RAM upgrade and OS migration help.", price: "₹699" },
  parts: { description: "You have parts — we assemble and cable-manage.", price: "₹999" },
  "assemble:full": { description: "Full custom build from parts list to first boot.", price: "₹1,499" },
  list: { description: "Parts list help matched to budget and use.", price: "₹299" },
  budget: { description: "Best value picks for your budget range.", price: "₹299" },
  "setup:wifi": { description: "Wi-Fi printer setup on your home or office network.", price: "₹399" },
  "setup:cable": { description: "USB or network printer setup and sharing.", price: "₹349" },
  share: { description: "Share one printer across multiple PCs.", price: "₹399" },
  color: { description: "Colour shift or wrong tones — nozzles and drivers.", price: "₹499" },
  feed: { description: "Paper not picking — rollers and path cleaned.", price: "₹449" },
  refill: { description: "Ink / toner refill or cartridge replace guidance.", price: "₹349" },
  chip: { description: "Cartridge not detected — chip and contacts checked.", price: "₹399" },
  offline: { description: "Printer shows offline — queue and network reset.", price: "₹399" },
  driver: { description: "Driver reinstall for stable printing.", price: "₹349" },
  speed: { description: "Slow Wi-Fi speeds — channel, band and placement.", price: "₹499" },
  drop: { description: "Connection keeps dropping. Stability tune-up.", price: "₹599" },
  range: { description: "Weak signal in rooms — extender / mesh advice.", price: "₹699" },
  new: { description: "New router setup with secure Wi-Fi names.", price: "₹499" },
  isp: { description: "ISP / fibre ONU and Wi-Fi handoff setup.", price: "₹599" },
  mesh: { description: "Mesh or extender for whole-home coverage.", price: "₹799" },
  ap: { description: "Access point for office floors or longer runs.", price: "₹899" },
  tv: { description: "TV or CCTV joined to your Wi-Fi cleanly.", price: "₹399" },
  password: { description: "Password, guest Wi-Fi and basic security.", price: "₹299" },
  unknown: { description: "Unknown devices on Wi-Fi — review and lock down.", price: "₹399" },
  reboot: { description: "Router keeps restarting — power and firmware check.", price: "₹599" },
  dead: { description: "No internet light — ISP and WAN diagnosis.", price: "₹499" },
  "home:basic": { description: "Basic yearly care visits for home devices.", price: "₹2,499" },
  priority: { description: "Priority visits through the year for home devices.", price: "₹3,999" },
  small: { description: "Small office AMC with scheduled check visits.", price: "₹7,999" },
  "office:multi": { description: "Multi-desk office cover with faster response.", price: "₹12,999" },
  single: { description: "Yearly care for one primary laptop.", price: "₹1,999" },
  family: { description: "Family laptops under one simple plan.", price: "₹3,499" },
  one: { description: "Single printer AMC with service visits.", price: "₹1,499" },
  fleet: { description: "Office printer fleet maintenance plan.", price: "₹4,999" },
  check: { description: "Quarterly CCTV health checks.", price: "₹2,999" },
  "cctv:full": { description: "Full CCTV maintenance through the year.", price: "₹5,999" },
  mix: { description: "Mixed devices — we tailor a plan with you.", price: "₹999" },
  call: { description: "Quick call first so we scope the right AMC.", price: "Talk to us" }
};

const FLOW_BRAND_HINTS = {
  "MacBook Air": "Air / M-series everyday models",
  "MacBook Pro": "Pro, Touch Bar and newer",
  iMac: "All-in-one desktop Macs",
  "Mac mini": "Compact desktop Macs",
  Other: "Another Apple or unsure",
  Dell: "Inspiron, Vostro, Latitude…",
  HP: "Pavilion, EliteBook, 15s…",
  Lenovo: "IdeaPad, ThinkPad, Legion…",
  Asus: "VivoBook, TUF, ROG…",
  Acer: "Aspire, Swift, Nitro…",
  "Custom PC": "Assembled / gaming tower",
  Apple: "Mac desktop or laptop",
  Home: "House or flat",
  Shop: "Retail / clinic / counter",
  Office: "Desk or cabin setup",
  "Not sure": "We'll help you decide",
  "Under ₹40k": "Value builds",
  "₹40k–70k": "Balanced gaming / work",
  "₹70k–1L": "High settings ready",
  "Above ₹1L": "Creator / premium",
  "1–3 devices": "Home starter cover",
  "4–8 devices": "Family or small team",
  "9+ devices": "Growing office set"
};

function enrichFlowIssue(issue, category) {
  const base = issue || {};
  const catId = category ? category.id : "";
  const meta = FLOW_ISSUE_META[catId + ":" + base.id] || FLOW_ISSUE_META[base.id] || {};
  const catKey = category ? (category.icon || category.id || "") : "";
  const price = base.price || meta.price || FLOW_CAT_PRICE[catKey] || FLOW_CAT_PRICE[base.id] || "₹499";
  const description = base.description || meta.description ||
    ("Doorstep visit in Jaipur for " + (base.name || "this issue") + ". Final amount after on-site check.");
  return {
    id: base.id,
    name: base.name,
    price: price,
    description: description
  };
}

function brandHintFor(brand) {
  return FLOW_BRAND_HINTS[brand] || "Tap to continue";
}

const serviceFlows = {
  "Laptop Services": {
    title: "Laptop Repair",
    lead: "Pick an issue — clear starting price for Jaipur visits",
    brandLabel: "Choose your laptop brand",
    brands: LAPTOP_BRANDS,
    sections: [{
      title: "Popular issues",
      items: [
        flowItem("screen", "Screen", "screen", [
          { id: "lines", name: "Screen lines / lining" },
          { id: "crack", name: "Cracked / broken screen" },
          { id: "dim", name: "Dim or flickering" },
          { id: "blank", name: "No display" }
        ]),
        flowItem("battery", "Battery", "battery", [
          { id: "not-charge", name: "Not charging" },
          { id: "drain", name: "Drains fast" },
          { id: "swollen", name: "Swollen battery" },
          { id: "replace", name: "Battery replacement" }
        ]),
        flowItem("heating", "Heating", "heating", [
          { id: "overheat", name: "Overheating" },
          { id: "fan-noise", name: "Loud fan" },
          { id: "shutdown", name: "Shuts down when hot" },
          { id: "cleaning", name: "Cleaning + paste" }
        ]),
        flowItem("keyboard", "Keyboard", "keyboard", [
          { id: "keys", name: "Keys not working" },
          { id: "spill", name: "Liquid spill" },
          { id: "replace-kb", name: "Keyboard replacement" }
        ]),
        flowItem("charging", "Charging", "charging", [
          { id: "port", name: "Port damaged" },
          { id: "adapter", name: "Adapter issue" },
          { id: "intermittent", name: "Charges at an angle" }
        ]),
        flowItem("performance", "Slow PC", "performance", [
          { id: "slow", name: "Very slow / hanging" },
          { id: "virus", name: "Virus cleanup" },
          { id: "upgrade", name: "SSD / RAM upgrade" },
          { id: "os", name: "OS install" }
        ])
      ]
    }]
  },
  "Apple Services": {
    title: "MacBook Repair",
    lead: "Pick an issue — clear starting price for Jaipur visits",
    brandLabel: "Choose your Apple device",
    brands: ["MacBook Air", "MacBook Pro", "iMac", "Mac mini", "Other"],
    sections: [{
      title: "Popular issues",
      items: [
        flowItem("screen", "Screen", "screen", [
          { id: "lines", name: "Screen lines / lining" },
          { id: "crack", name: "Cracked screen" },
          { id: "flexgate", name: "Stage light / flexgate" },
          { id: "blank", name: "No display" }
        ]),
        flowItem("battery", "Battery", "battery", [
          { id: "drain", name: "Drains fast" },
          { id: "not-charge", name: "Not charging" },
          { id: "service", name: "Battery service" }
        ]),
        flowItem("heating", "Heating", "heating", [
          { id: "overheat", name: "Overheating" },
          { id: "fan", name: "Fan always loud" },
          { id: "throttle", name: "Slows when warm" }
        ]),
        flowItem("keyboard", "Keyboard", "keyboard", [
          { id: "keys", name: "Sticky / dead keys" },
          { id: "butterfly", name: "Keyboard replacement" }
        ]),
        flowItem("ports", "Ports", "ports", [
          { id: "usb-c", name: "USB-C / MagSafe" },
          { id: "audio", name: "Audio port" }
        ]),
        flowItem("software", "Software", "software", [
          { id: "slow", name: "macOS slow" },
          { id: "update", name: "Update / setup" },
          { id: "data", name: "Backup / transfer" }
        ])
      ]
    }]
  },
  "Computer Services": {
    title: "Computer Repair",
    lead: "Pick an issue — clear starting price for Jaipur visits",
    brandLabel: "Choose your PC brand",
    brands: DESKTOP_BRANDS,
    sections: [{
      title: "Popular issues",
      items: [
        flowItem("performance", "Slow PC", "performance", [
          { id: "slow", name: "Very slow / hanging" },
          { id: "boot", name: "Slow startup" },
          { id: "upgrade", name: "SSD / RAM upgrade" }
        ]),
        flowItem("software", "Software", "software", [
          { id: "os", name: "Windows install" },
          { id: "virus", name: "Virus cleanup" },
          { id: "drivers", name: "Drivers / updates" }
        ]),
        flowItem("heating", "Heating", "heating", [
          { id: "overheat", name: "Overheating" },
          { id: "fan", name: "Fan noise" },
          { id: "cleaning", name: "Dust cleaning" }
        ]),
        flowItem("ports", "Ports", "ports", [
          { id: "usb", name: "USB not working" },
          { id: "display", name: "Display port / HDMI" }
        ]),
        flowItem("audio", "Audio", "audio", [
          { id: "speaker", name: "No sound" },
          { id: "mic", name: "Mic issue" }
        ]),
        flowItem("other", "Other", "other", [
          { id: "power", name: "No power" },
          { id: "data", name: "Data recovery" },
          { id: "general", name: "General diagnosis" }
        ])
      ]
    }]
  },
  "CCTV Services": {
    title: "CCTV Installation",
    lead: "Install, repair or AMC — starting prices shown up front",
    brandLabel: "Where do you need it?",
    brands: PLACE_TYPES,
    sections: [{
      title: "Choose service",
      items: [
        flowItem("install", "New install", "camera", [
          { id: "home", name: "Home cameras" },
          { id: "shop", name: "Shop / office" },
          { id: "multi", name: "Multi-camera setup" }
        ]),
        flowItem("viewing", "Phone viewing", "camera", [
          { id: "setup", name: "App / remote viewing" },
          { id: "not-work", name: "Not connecting" }
        ]),
        flowItem("repair", "Repair", "other", [
          { id: "no-video", name: "No video / blank" },
          { id: "night", name: "Night vision issue" },
          { id: "dvr", name: "DVR / NVR problem" }
        ]),
        flowItem("wiring", "Wiring", "wiring", [
          { id: "cable", name: "Cable / power issue" },
          { id: "shift", name: "Camera shift / re-aim" }
        ]),
        flowItem("add", "Add camera", "camera", [
          { id: "extra", name: "Add extra camera" },
          { id: "upgrade", name: "Upgrade system" }
        ]),
        flowItem("amc", "AMC check", "amc", [
          { id: "health", name: "Health check visit" },
          { id: "clean", name: "Cleaning + tune-up" }
        ])
      ]
    }]
  },
  "Custom PC Build": {
    title: "Custom PC Build",
    lead: "Tell us the use — budget and build help with clear starting fees",
    brandLabel: "What's your budget?",
    brands: ["Under ₹40k", "₹40k–70k", "₹70k–1L", "Above ₹1L"],
    sections: [{
      title: "What do you need?",
      items: [
        flowItem("gaming", "Gaming PC", "build", [
          { id: "esports", name: "Esports / 1080p" },
          { id: "aaa", name: "High settings / 1440p" },
          { id: "stream", name: "Gaming + streaming" }
        ]),
        flowItem("office", "Office PC", "software", [
          { id: "basic", name: "Office / browsing" },
          { id: "accounts", name: "Accounts / billing" }
        ]),
        flowItem("edit", "Editing PC", "performance", [
          { id: "video", name: "Video editing" },
          { id: "design", name: "Design / CAD" }
        ]),
        flowItem("upgrade", "Upgrade", "ports", [
          { id: "gpu", name: "GPU upgrade" },
          { id: "storage", name: "SSD / RAM" }
        ]),
        flowItem("assemble", "Assemble", "other", [
          { id: "parts", name: "I have parts" },
          { id: "full", name: "Full build for me" }
        ]),
        flowItem("advice", "Advice", "amc", [
          { id: "list", name: "Parts list help" },
          { id: "budget", name: "Best for budget" }
        ])
      ]
    }]
  },
  "Printer Services": {
    title: "Printer Repair",
    lead: "Setup, jams, ink and quality — starting prices for Jaipur",
    brandLabel: "Choose printer brand",
    brands: PRINTER_BRANDS,
    sections: [{
      title: "Popular issues",
      items: [
        flowItem("setup", "Setup", "print", [
          { id: "wifi", name: "Wi-Fi setup" },
          { id: "cable", name: "USB / network setup" },
          { id: "share", name: "Share on network" }
        ]),
        flowItem("quality", "Print quality", "other", [
          { id: "lines", name: "Lines / faded print" },
          { id: "color", name: "Colour issue" },
          { id: "blank", name: "Blank pages" }
        ]),
        flowItem("jam", "Paper jam", "wiring", [
          { id: "jam", name: "Paper jam" },
          { id: "feed", name: "Not picking paper" }
        ]),
        flowItem("ink", "Ink / toner", "battery", [
          { id: "refill", name: "Refill / replace" },
          { id: "chip", name: "Cartridge not detected" }
        ]),
        flowItem("error", "Error", "software", [
          { id: "offline", name: "Shows offline" },
          { id: "driver", name: "Driver problem" }
        ]),
        flowItem("service", "Service", "amc", [
          { id: "clean", name: "Deep clean" },
          { id: "repair", name: "Repair visit" }
        ])
      ]
    }]
  },
  "Wifi Services": {
    title: "Wi-Fi & Network",
    lead: "Slow Wi-Fi, router setup and coverage — priced for doorstep visits",
    brandLabel: "Where is the network?",
    brands: PLACE_TYPES,
    sections: [{
      title: "Choose issue",
      items: [
        flowItem("slow", "Slow Wi-Fi", "wifi", [
          { id: "speed", name: "Slow speed" },
          { id: "drop", name: "Keeps dropping" },
          { id: "range", name: "Weak in rooms" }
        ]),
        flowItem("setup", "Router setup", "software", [
          { id: "new", name: "New router setup" },
          { id: "isp", name: "ISP / fibre setup" }
        ]),
        flowItem("extend", "Extend", "wiring", [
          { id: "mesh", name: "Mesh / extender" },
          { id: "ap", name: "Access point" }
        ]),
        flowItem("devices", "Devices", "ports", [
          { id: "printer", name: "Printer on Wi-Fi" },
          { id: "tv", name: "TV / CCTV connect" }
        ]),
        flowItem("secure", "Security", "other", [
          { id: "password", name: "Password / guests" },
          { id: "unknown", name: "Unknown devices" }
        ]),
        flowItem("repair", "Repair", "heating", [
          { id: "reboot", name: "Router keeps restarting" },
          { id: "dead", name: "No internet light" }
        ])
      ]
    }]
  },
  "AMC Services": {
    title: "AMC Plans",
    lead: "Year-round care with clear starting plan prices",
    brandLabel: "How many devices?",
    brands: ["1–3 devices", "4–8 devices", "9+ devices", "Not sure"],
    sections: [{
      title: "Choose plan type",
      items: [
        flowItem("home", "Home AMC", "amc", [
          { id: "basic", name: "Basic yearly care" },
          { id: "priority", name: "Priority visits" }
        ]),
        flowItem("office", "Office AMC", "software", [
          { id: "small", name: "Small office" },
          { id: "multi", name: "Multi-desk setup" }
        ]),
        flowItem("laptop", "Laptop AMC", "screen", [
          { id: "single", name: "One laptop" },
          { id: "family", name: "Family laptops" }
        ]),
        flowItem("printer", "Printer AMC", "print", [
          { id: "one", name: "Single printer" },
          { id: "fleet", name: "Office printers" }
        ]),
        flowItem("cctv", "CCTV AMC", "camera", [
          { id: "check", name: "Quarterly check" },
          { id: "full", name: "Full maintenance" }
        ]),
        flowItem("custom", "Custom", "other", [
          { id: "mix", name: "Mixed devices" },
          { id: "call", name: "Talk to us first" }
        ])
      ]
    }]
  }
};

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
  if (dialog.open) dialog.close();
  dialog.showModal();
}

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

function ensureServiceFlow(rawKey) {
  const key = resolveServiceFlowKey(rawKey) || String(rawKey || "").trim();
  if (!key) return "";
  if (serviceFlows[key]) return key;
  serviceFlows[key] = {
    title: key,
    brandLabel: "Select option",
    brands: [],
    sections: [{
      title: "Popular issues",
      items: [{
        id: "general",
        name: "General",
        icon: "other",
        image: FLOW_IMAGES.other,
        issues: [{ id: "help", name: "Need help with this service" }]
      }]
    }]
  };
  rememberFlowAlias(key, key);
  return key;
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
      const flow = normalizeFlowFromCms(item.flow, item.name);
      if (!flow) return;
      registerServiceFlow(item.name, flow, [
        item.slug,
        item.category && item.category.name,
        item.category && item.category.slug,
        item.category && item.category.pickerLabel
      ]);
    });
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
    location.href = "/" + slugifyFlowPart(name) + "/";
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
  cart: []
};
let serviceFlowWired = false;
const CUSTOMER_KEY = "skypc-customer";
let customerSession = null;
let customerSessionLoaded = false;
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
  if (dialog && !dialog.querySelector(".flow-frame")) {
    dialog.remove();
    dialog = null;
    serviceFlowWired = false;
  }
  if (dialog) return dialog;

  dialog = document.createElement("dialog");
  dialog.id = "serviceFlowDialog";
  dialog.className = "modal flow-modal";
  dialog.setAttribute("aria-labelledby", "flowTitle");
  dialog.innerHTML =
    '<div class="flow-frame">' +
      '<button class="flow-close" type="button" data-close aria-label="Close">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      "</button>" +
      '<div class="flow-sheet">' +
        '<div class="flow-top">' +
          '<button class="flow-back" type="button" data-flow-back hidden aria-label="Back">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6 9 12l6 6"/></svg>' +
          "</button>" +
          '<div class="flow-top-copy">' +
            '<h3 id="flowTitle">Service</h3>' +
            '<p class="flow-lead" id="flowLead" hidden></p>' +
          "</div>" +
        "</div>" +
        '<div class="flow-body" id="flowBody"></div>' +
        '<div class="flow-foot" id="flowFoot" hidden>' +
          '<div class="flow-foot-copy">' +
            '<strong id="flowCartCount">0 added</strong>' +
            '<span id="flowCartSummary"></span>' +
          "</div>" +
          '<button class="btn btn-primary" type="button" data-flow-continue>Continue</button>' +
        "</div>" +
      "</div>" +
    "</div>";
  document.body.append(dialog);
  return dialog;
}

const ALL_SERVICE_PICKS = [
  { key: "Laptop Services", label: "Laptop", icon: "screen", image: "/images/cat-laptop.jpg" },
  { key: "Apple Services", label: "MacBook", icon: "software", image: "/images/cat-macbook.jpg" },
  { key: "Computer Services", label: "Computer", icon: "performance", image: "/images/cat-computer.jpg" },
  { key: "CCTV Services", label: "CCTV", icon: "camera", image: "/images/cat-cctv.jpg" },
  { key: "Custom PC Build", label: "PC Build", icon: "build", image: "/images/cat-pc.jpg" },
  { key: "Printer Services", label: "Printer", icon: "print", image: "/images/cat-printer.jpg" },
  { key: "Wifi Services", label: "Wi‑Fi", icon: "wifi", image: "/images/cat-wifi.jpg" },
  { key: "AMC Services", label: "AMC", icon: "amc", image: "/images/cat-amc.jpg" }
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
  "partner", "coming-soon", "login", "account", "images", "favicon.ico", "robots.txt",
  "sitemap.xml", "_next", "media"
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

function buildServiceFlowPath(state) {
  if (!state) return "";
  if (state.step === "all") return "/all-services";
  if (!state.serviceKey) return "";
  const parts = [serviceSlugForKey(state.serviceKey)];
  if (state.category && state.step !== "categories") {
    parts.push(slugifyFlowPart(state.category.name || state.category.id));
  }
  if (state.issue && (state.step === "brands" || state.step === "confirm")) {
    parts.push(slugifyFlowPart(state.issue.name || state.issue.id));
  }
  if (state.brand && state.step === "confirm") {
    parts.push(slugifyFlowPart(state.brand));
  }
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

function rememberFlowEntryUrl() {
  const dialogOpen = Boolean(serviceFlowDialog && serviceFlowDialog.open);
  if (dialogOpen || flowEntryUrl) return;
  flowEntryUrl = location.pathname + location.search + location.hash;
}

function syncServiceFlowUrl() {
  if (typeof history === "undefined" || flowUrlSilent) return;
  const dialogOpen = Boolean(serviceFlowDialog && serviceFlowDialog.open);
  if (!dialogOpen && serviceFlowState.step !== "all" && !serviceFlowState.serviceKey) return;
  const nextPath = buildServiceFlowPath(serviceFlowState);
  if (!nextPath) return;
  const current = location.pathname.replace(/\/$/, "") || "/";
  const normalizedNext = nextPath.replace(/\/$/, "") || "/";
  if (current === normalizedNext && !location.search) {
    const label = flowTitleFromState(serviceFlowState);
    if (label) document.title = label + " | SKYPC";
    return;
  }
  history.pushState({ skypcFlow: true, path: normalizedNext }, "", normalizedNext);
  const label = flowTitleFromState(serviceFlowState);
  if (label) document.title = label + " | SKYPC";
}

function restoreFlowEntryUrl() {
  if (flowUrlSilent) return;
  const target = flowEntryUrl || "/";
  flowEntryUrl = "";
  const now = location.pathname + location.search + location.hash;
  if (now !== target) {
    history.pushState({ skypcFlow: false }, "", target);
  }
  if (flowPageTitle) {
    document.title = flowPageTitle;
    flowPageTitle = "";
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

function findFlowBrandBySlug(flow, slug) {
  const want = String(slug || "").toLowerCase();
  return (flow?.brands || []).find((brand) =>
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
  if (parts[1]) {
    const category = findFlowCategoryBySlug(flow, parts[1]);
    if (!category) return state;
    state.category = category;
    if (category.issues && category.issues.length) state.step = "issues";
    else state.step = nextStepAfterIssue(flow);
  }
  if (parts[2] && state.category) {
    const issue = findFlowIssueBySlug(state.category, parts[2]);
    if (issue) {
      state.issue = issue;
      state.step = nextStepAfterIssue(flow);
    } else {
      const brand = findFlowBrandBySlug(flow, parts[2]);
      if (brand) {
        state.brand = brand;
        state.step = "confirm";
      }
    }
  }
  if (parts[3] && state.issue) {
    const brand = findFlowBrandBySlug(flow, parts[3]);
    if (brand) {
      state.brand = brand;
      state.step = "confirm";
    }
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
  serviceFlowState = {
    serviceKey: parsed.serviceKey || "",
    step: parsed.step,
    category: parsed.category,
    issue: parsed.issue,
    brand: parsed.brand,
    model: parsed.model || "",
    cart: parsed.cart || [],
    fromAll: Boolean(parsed.fromAll)
  };
  flowUrlSilent = true;
  renderServiceFlow();
  flowUrlSilent = false;
  if (!serviceFlowDialog.open) showDialog(serviceFlowDialog);
  if (opts.replaceUrl !== false) {
    const path = buildServiceFlowPath(serviceFlowState);
    if (path) history.replaceState({ skypcFlow: true, path }, "", path);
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
  renderServiceFlow();
  showDialog(serviceFlowDialog);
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
  renderServiceFlow();
  showDialog(serviceFlowDialog);
}

function flowHasBrands(flow) {
  return Boolean(flow && flow.brands && flow.brands.length);
}

function nextStepAfterIssue(flow) {
  return flowHasBrands(flow) ? "brands" : "confirm";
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
    address: customer.address || "",
    pincode: customer.pincode || ""
  };
  writeStore(CUSTOMER_KEY, customerSession);
}

async function hydrateCustomerSession() {
  if (customerSessionLoaded) return getCustomerSession();
  customerSessionLoaded = true;
  try {
    const response = await fetch("/api/customer/me", { headers: { Accept: "application/json" } });
    const data = await response.json();
    if (response.ok && data.customer && data.customer.phone) {
      setCustomerSession(data.customer);
      return customerSession;
    }
  } catch (error) {
    // keep local cache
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
  pendingFlowAction = action;
  resetFlowAuthUi({
    phone: "",
    name: ""
  });
  ensureFlowAuthOtpStatus().finally(() => {
    serviceFlowState.step = "auth";
    renderServiceFlow();
  });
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
  const action = pendingFlowAction || "add";
  pendingFlowAction = null;
  serviceFlowState.step = "confirm";
  if (action === "book") continueFlowBooking();
  else addFlowItemToCart();
}

async function submitFlowAuthLogin() {
  const phone = String(flowAuthUi.phone || "").replace(/\D/g, "").slice(-10);
  const password = String(flowAuthUi.password || "");
  if (!/^[6-9]\d{9}$/.test(phone)) {
    flowAuthUi.error = "Enter your phone number (user id).";
    renderServiceFlow();
    return;
  }
  if (password.length < 6) {
    flowAuthUi.error = "Enter your password.";
    renderServiceFlow();
    return;
  }
  flowAuthUi.busy = true;
  flowAuthUi.error = "";
  flowAuthUi.status = "";
  renderServiceFlow();
  try {
    const response = await fetch("/api/customer/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ phone, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Login failed.");
    setCustomerSession(data.customer || { phone, name: data.customer?.name || "" });
    finishPendingFlowAction();
  } catch (error) {
    flowAuthUi.error = error.message || "Login failed.";
    flowAuthUi.busy = false;
    renderServiceFlow();
  }
}

async function logoutCustomerSession() {
  try {
    await fetch("/api/customer/logout", { method: "POST" });
  } catch (error) {
    // ignore
  }
  setCustomerSession(null);
  if (serviceFlowState.step === "confirm" || serviceFlowState.step === "auth") {
    renderServiceFlow();
  }
}

function flowBack() {
  const state = serviceFlowState;
  const flow = serviceFlows[state.serviceKey];
  if (state.step === "auth") {
    pendingFlowAction = null;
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
    '<span class="flow-tile-ico' + (hasPhoto ? " has-photo" : "") + '" aria-hidden="true">' +
      flowMediaHtml(cat.image, cat.icon || cat.id) +
    "</span>" +
    (cat.mins ? '<span class="flow-tile-mins">' + cat.mins + "</span>" : "") +
    '<span class="flow-tile-label">' + cat.name + "</span>";
  return btn;
}

function renderAllServicePick(pick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "flow-tile";
  btn.dataset.flowService = pick.key;
  const hasPhoto = Boolean(pick.image);
  btn.innerHTML =
    '<span class="flow-tile-ico' + (hasPhoto ? " has-photo" : "") + '" aria-hidden="true">' +
      flowMediaHtml(pick.image, pick.icon) +
    "</span>" +
    '<span class="flow-tile-label">' + pick.label + "</span>";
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

  const showBack = serviceFlowState.step === "auth" || (
    serviceFlowState.step !== "all" && (
      serviceFlowState.step !== "categories" || serviceFlowState.fromAll
    )
  );
  backBtn.hidden = !showBack;
  dialog.classList.toggle("has-back", showBack);

  body.classList.remove("is-animating");
  // Force reflow so step changes replay the enter animation.
  void body.offsetWidth;
  body.classList.add("is-animating");

  if (serviceFlowState.step === "all") {
    title.textContent = "All services";
    setFlowLead(lead, "Pick a service to continue");
    body.replaceChildren();
    const block = document.createElement("section");
    block.className = "flow-section";
    const grid = document.createElement("div");
    grid.className = "flow-grid";
    ALL_SERVICE_PICKS.forEach((pick) => grid.append(renderAllServicePick(pick)));
    block.append(grid);
    body.append(block);
  } else if (serviceFlowState.step === "categories") {
    title.textContent = flow.title;
    setFlowLead(lead, flow.lead || "Popular fixes near you");
    body.replaceChildren();
    const sections = flow.sections && flow.sections.length
      ? flow.sections
      : [{ title: "", items: flowCategories(flow) }];
    sections.forEach((section) => {
      const block = document.createElement("section");
      block.className = "flow-section";
      if (section.title) {
        const heading = document.createElement("h4");
        heading.className = "flow-section-title";
        heading.textContent = section.title;
        block.append(heading);
      }
      const grid = document.createElement("div");
      grid.className = "flow-grid";
      (section.items || []).forEach((cat) => grid.append(renderFlowTile(cat)));
      block.append(grid);
      body.append(block);
    });
  } else if (serviceFlowState.step === "issues") {
    const cat = serviceFlowState.category;
    title.textContent = cat ? (cat.name + " issues") : "Choose issue";
    setFlowLead(lead, "Starting prices shown — final amount after on-site check");
    body.replaceChildren();
    const list = document.createElement("div");
    list.className = "flow-list";
    (cat && cat.issues ? cat.issues : []).forEach((rawIssue) => {
      const issue = enrichFlowIssue(rawIssue, cat);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flow-list-item";
      btn.dataset.flowIssue = issue.id;
      btn.innerHTML =
        '<span class="flow-list-thumb" aria-hidden="true">' +
          flowMediaHtml(cat.image, cat.icon || cat.id, 52) +
        "</span>" +
        '<span class="flow-list-copy">' +
          "<strong>" + escapeFlowText(issue.name) + "</strong>" +
          '<span class="flow-list-desc">' + escapeFlowText(issue.description) + "</span>" +
          '<span class="flow-list-meta">' +
            '<em class="flow-list-price">' + escapeFlowText(issue.price) + "</em>" +
            "<span>Doorstep in Jaipur</span>" +
          "</span>" +
        "</span>" +
        '<span class="flow-list-go" aria-hidden="true">›</span>';
      list.append(btn);
    });
    body.append(list);
  } else if (serviceFlowState.step === "brands") {
    const issue = enrichFlowIssue(serviceFlowState.issue, serviceFlowState.category);
    title.textContent = flow.brandLabel || "Choose your device";
    setFlowLead(
      lead,
      issue.name
        ? (issue.name + " · from " + issue.price + " · brand optional")
        : "Pick a brand, or skip if you are not sure"
    );
    body.replaceChildren();
    const grid = document.createElement("div");
    grid.className = "flow-brand-grid";
    (flow.brands || []).forEach((brand) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flow-brand";
      btn.dataset.flowBrand = brand;
      btn.innerHTML =
        "<strong>" + escapeFlowText(brand) + "</strong>" +
        '<span class="flow-brand-hint">' + escapeFlowText(brandHintFor(brand)) + "</span>";
      grid.append(btn);
    });
    body.append(grid);
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "flow-brand-skip";
    skip.dataset.flowBrandSkip = "1";
    skip.innerHTML =
      "<strong>Not sure / Other</strong>" +
      '<span>Skip brand — continue to confirm</span>';
    body.append(skip);
  } else if (serviceFlowState.step === "auth") {
    const customerAction = pendingFlowAction === "book" ? "book this visit" : "add this service";
    title.textContent = "Login to continue";
    setFlowLead(lead, "Phone is your user id · password login to " + customerAction);
    body.replaceChildren();
    const panel = document.createElement("div");
    panel.className = "flow-auth";
    const phoneValue = escapeFlowText(flowAuthUi.phone || "");
    const passwordValue = escapeFlowText(flowAuthUi.password || "");
    panel.innerHTML =
      '<div class="flow-auth-hero">' +
        "<strong>Welcome back</strong>" +
        "<p>Login with phone + password. New here? Create account first.</p>" +
      "</div>" +
      '<label class="flow-model-field" for="flowAuthPhone">' +
        '<span class="flow-model-label">Phone / User id</span>' +
        '<div class="flow-auth-phone-row">' +
          '<span class="flow-auth-cc">+91</span>' +
          '<input id="flowAuthPhone" type="tel" inputmode="numeric" maxlength="10" ' +
            'placeholder="9876543210" value="' + phoneValue + '" autocomplete="username">' +
        "</div>" +
      "</label>" +
      '<label class="flow-model-field" for="flowAuthPassword">' +
        '<span class="flow-model-label">Password</span>' +
        '<input id="flowAuthPassword" type="password" autocomplete="current-password" ' +
          'placeholder="Your password" value="' + passwordValue + '">' +
      "</label>" +
      (flowAuthUi.status ? '<p class="flow-auth-status">' + escapeFlowText(flowAuthUi.status) + "</p>" : "") +
      (flowAuthUi.error ? '<p class="flow-auth-error">' + escapeFlowText(flowAuthUi.error) + "</p>" : "") +
      '<button class="flow-btn-add flow-auth-submit" type="button" data-flow-auth-submit ' +
        (flowAuthUi.busy ? "disabled " : "") + ">" +
        (flowAuthUi.busy ? "Please wait…" : "Login & continue") +
      "</button>" +
      '<div class="flow-auth-secondary">' +
        '<a class="flow-auth-change" href="/account?mode=signup">Create account</a>' +
        '<a class="flow-auth-change" href="/account?mode=forgot">Forgot password?</a>' +
      "</div>" +
      '<p class="flow-model-hint">Signup asks name, phone, address, PIN and password.</p>';
    body.append(panel);
  } else if (serviceFlowState.step === "confirm") {
    const cat = serviceFlowState.category || {};
    const issue = enrichFlowIssue(
      serviceFlowState.issue || { id: cat.id, name: cat.name },
      cat
    );
    const customer = getCustomerSession();
    title.textContent = "Confirm visit";
    setFlowLead(lead, customer?.phone
      ? "Looks good — add more services or book this visit"
      : "Login to save this service, then book your visit");
    body.replaceChildren();
    const card = document.createElement("div");
    card.className = "flow-confirm flow-confirm-urban";
    const meta = [serviceFlowState.brand, cat.name, "Doorstep in Jaipur"].filter(Boolean).join(" · ");
    const media = cat.image
      ? '<img src="' + mediaUrl(cat.image) + '" alt="" width="72" height="72" loading="eager" decoding="async">'
      : flowIconSvg(cat.icon || cat.id);
    const modelValue = escapeFlowText(serviceFlowState.model || "");
    const accountHtml = customer?.phone
      ? (
        '<div class="flow-account-chip is-user">' +
          '<div class="flow-account-avatar" aria-hidden="true">' +
            escapeFlowText((customer.name || "U").slice(0, 1).toUpperCase()) +
          "</div>" +
          "<div>" +
            "<strong>" + escapeFlowText(customer.name || "Logged in") + "</strong>" +
            "<span>+91 " + escapeFlowText(maskCustomerPhone(customer.phone)) + "</span>" +
          "</div>" +
          '<div class="flow-account-chip-actions">' +
            '<a class="flow-account-logout" href="/account">Bookings</a>' +
            '<button type="button" class="flow-account-logout" data-flow-logout>Switch</button>' +
          "</div>" +
        "</div>"
      )
      : (
        '<div class="flow-login-banner">' +
          "<div>" +
            "<strong>Login to continue</strong>" +
            "<span>Phone + password se login karein</span>" +
          "</div>" +
          '<a class="flow-login-cta" href="/account?mode=signup">Sign up</a>' +
        "</div>"
      );
    card.innerHTML =
      accountHtml +
      '<article class="flow-package">' +
        '<div class="flow-package-main">' +
          '<span class="flow-confirm-ico" aria-hidden="true">' + media + "</span>" +
          '<div class="flow-confirm-copy">' +
            "<strong>" + escapeFlowText(issue.name) + "</strong>" +
            '<p class="flow-confirm-meta">' + escapeFlowText(meta) + "</p>" +
            '<p class="flow-confirm-desc">' + escapeFlowText(issue.description) + "</p>" +
          "</div>" +
          '<div class="flow-package-price">' +
            "<span>starts</span>" +
            "<strong>" + escapeFlowText(issue.price) + "</strong>" +
          "</div>" +
        "</div>" +
      "</article>" +
      '<div class="flow-confirm-trust" aria-hidden="true">' +
        "<span>✓ Doorstep visit</span>" +
        "<span>✓ Pay after service</span>" +
        "<span>✓ Genuine parts</span>" +
      "</div>" +
      '<div class="flow-model-box">' +
        '<label class="flow-model-field" for="flowModelInput">' +
          '<span class="flow-model-label">Model number <em>optional</em></span>' +
          '<input id="flowModelInput" type="text" name="model" autocomplete="off" ' +
            'placeholder="e.g. HP 15s-fq5111TU" value="' + modelValue + '">' +
        "</label>" +
        '<p class="flow-model-hint">Skip if unsure — technician will confirm on visit</p>' +
      "</div>" +
      '<div class="flow-confirm-actions">' +
        '<button class="flow-btn-add" type="button" data-flow-add>' +
          (customer?.phone ? "Add" : "Login & add") +
        "</button>" +
        '<button class="flow-btn-book" type="button" data-flow-book-one>' +
          (customer?.phone ? "Book now" : "Login & book") +
        "</button>" +
      "</div>";
    body.append(card);
  }

  const cart = serviceFlowState.cart;
  if (cart.length) {
    foot.hidden = false;
    cartCount.textContent = cart.length + (cart.length === 1 ? " service added" : " services added");
    cartSummary.textContent = cart
      .map((item) => {
        const bits = [item.issue];
        if (item.brand) bits.push(item.brand);
        if (item.model) bits.push(item.model);
        const label = bits.join(" · ");
        return item.price ? label + " (" + item.price + ")" : label;
      })
      .join(" · ");
  } else {
    foot.hidden = true;
    cartCount.textContent = "0 added";
    cartSummary.textContent = "";
  }

  syncServiceFlowUrl();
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
    description: enriched.description || ""
  };
}

function addFlowItemToCart() {
  const item = currentFlowCartItem();
  if (!item) return;
  serviceFlowState.cart.push(item);
  serviceFlowState.step = "categories";
  serviceFlowState.category = null;
  serviceFlowState.issue = null;
  serviceFlowState.brand = null;
  serviceFlowState.model = "";
  renderServiceFlow();
}

function continueFlowBooking() {
  const cart = serviceFlowState.cart.slice();
  const canUseCurrent = serviceFlowState.step === "confirm" && (serviceFlowState.issue || serviceFlowState.category);
  if (canUseCurrent) {
    const live = currentFlowCartItem();
    if (live) cart.push(live);
  }
  if (!cart.length) return;

  const primary = cart[0];
  const issueText = cart
    .map((item) => {
      const bits = [item.issue];
      if (item.brand) bits.push(item.brand);
      if (item.model) bits.push(item.model);
      const bit = bits.join(" · ");
      return item.price ? bit + " · from " + item.price : bit;
    })
    .join("; ");
  const customer = getCustomerSession();
  const params = new URLSearchParams({
    service: primary.service,
    issue: issueText
  });
  if (primary.brand) params.set("brand", primary.brand);
  if (primary.model) params.set("model", primary.model);
  if (primary.price) params.set("price", primary.price);
  if (customer?.phone) params.set("phone", customer.phone);
  if (customer?.name) params.set("name", customer.name);
  if (serviceFlowDialog && serviceFlowDialog.open) serviceFlowDialog.close();
  location.href = "/book?" + params.toString();
}

function wireServiceFlowDialog() {
  serviceFlowDialog = ensureServiceFlowDialog();
  if (serviceFlowWired) return;
  serviceFlowWired = true;
  serviceFlowDialog.addEventListener("close", () => {
    if (!flowUrlSilent) restoreFlowEntryUrl();
  });
  serviceFlowDialog.addEventListener("click", (event) => {
    const target = event.target;
    if (target.closest("[data-flow-back]")) {
      flowBack();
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
        serviceFlowState.step = nextStepAfterIssue(flow);
        if (serviceFlowState.step === "confirm" && !flowHasBrands(flow)) {
          serviceFlowState.brand = "";
        }
      }
      renderServiceFlow();
      return;
    }
    const issueBtn = target.closest("[data-flow-issue]");
    if (issueBtn) {
      const flow = serviceFlows[serviceFlowState.serviceKey];
      const cat = serviceFlowState.category;
      const issue = (cat && cat.issues ? cat.issues : []).find((item) => item.id === issueBtn.dataset.flowIssue);
      if (!issue) return;
      serviceFlowState.issue = issue;
      serviceFlowState.brand = flowHasBrands(flow) ? null : "";
      serviceFlowState.model = "";
      serviceFlowState.step = nextStepAfterIssue(flow);
      renderServiceFlow();
      return;
    }
    const brandBtn = target.closest("[data-flow-brand]");
    if (brandBtn) {
      serviceFlowState.brand = brandBtn.dataset.flowBrand;
      serviceFlowState.model = "";
      serviceFlowState.step = "confirm";
      renderServiceFlow();
      return;
    }
    if (target.closest("[data-flow-brand-skip]")) {
      serviceFlowState.brand = "";
      serviceFlowState.model = "";
      serviceFlowState.step = "confirm";
      renderServiceFlow();
      return;
    }
    if (target.closest("[data-flow-add]")) {
      requireCustomerThen("add");
      return;
    }
    if (target.closest("[data-flow-book-one]")) {
      requireCustomerThen("book");
      return;
    }
    if (target.closest("[data-flow-continue]")) {
      requireCustomerThen("book");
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
    if (target.id === "flowAuthPhone") {
      flowAuthUi.phone = target.value.replace(/\D/g, "").slice(0, 10);
      target.value = flowAuthUi.phone;
      return;
    }
    if (target.id === "flowAuthPassword") {
      flowAuthUi.password = target.value.slice(0, 72);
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

export function bootSite() {
  if (typeof document === "undefined") return function () {};
  hydrateCmsServices();
  hydrateCmsCategories();
  hydrateCustomerSession().then(() => {
    document.querySelectorAll("a.login-btn").forEach((el) => {
      el.setAttribute("href", "/account");
      el.setAttribute("aria-label", getCustomerSession()?.phone ? "My account" : "Login / Sign up");
      el.setAttribute("title", getCustomerSession()?.phone ? "My account" : "Login / Sign up");
      el.classList.toggle("is-logged-in", Boolean(getCustomerSession()?.phone));
    });
  });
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
  syncServiceSelectOptions();
  wireSupportModal();
  wireServiceFlowDialog();
  wireServiceFlowUrl();
  wireDialogBackdropClose(
    serviceDialog,
    policyDialog,
    supportDialog,
    document.getElementById("comingSoonDialog"),
    document.getElementById("serviceFlowDialog")
  );
  if (parseServiceFlowPath(location.pathname)) {
    applyServiceFlowFromPath(location.pathname);
  }
  decorateServiceSlugLinks();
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
        placeMobileNav();
        lockNavScroll();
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
    }
  };
  const onResize = () => {
    mountNavForViewport();
    if (window.innerWidth > 1080) closeMenu();
    else if (nav?.classList.contains("open")) placeMobileNav();
  };
  const onBodyClick = (event) => {
    if (
      document.body.classList.contains("nav-open") &&
      !event.target.closest("#siteNav, #menuBtn")
    ) {
      closeMenu();
    }

    const closer = event.target.closest("[data-close]");
    if (closer) closer.closest("dialog")?.close();

    if (event.target.closest("[data-open-all-services]")) {
      event.preventDefault();
      openAllServicesPicker();
      return;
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
  let areaValue = area.value.trim();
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
        setError(area, "Tap “Confirm & continue” for the detected location.");
    locationCard.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (areaValue.length < 2) {
    setError(area, "Allow GPS, or enter your Jaipur area manually.");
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
      areaValue = (areaValue + ", Jaipur").slice(0, area.maxLength || 120);
      area.value = areaValue;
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
  document.getElementById("waGo").href = url.toString();
  formGrid.hidden = true;
  formSuccess.hidden = false;
  saveBooking({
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
  });
  trackClick("book");
  window.open(url.toString(), "_blank", "noopener");
});

document.getElementById("editForm").addEventListener("click", () => {
  formSuccess.hidden = true;
  formGrid.hidden = false;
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

  const bookBar = document.createElement("a");
  bookBar.className = "book-bar";
  bookBar.setAttribute("aria-label", "Book now");
  bookBar.innerHTML =
    '<span class="book-bar-label">Book now</span>' +
    '<span class="book-bar-go" aria-hidden="true">' +
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
    "</span>";
  const onBookPage = /\/book\/?$/.test(location.pathname);
  bookBar.href = onBookPage ? "#booking" : "/book";
  document.body.appendChild(bookBar);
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
  placeVisitor();
  window.addEventListener("storage", applyDesk);
  return function () {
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
    bookBar.remove();
    document.body.classList.remove("has-book-bar");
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

function saveBooking(entry) {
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
  fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});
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
  if (name.indexOf("apple") !== -1 || name.indexOf("mac") !== -1) return "/images/cat-macbook.jpg";
  if (name.indexOf("laptop") !== -1) return "/images/cat-laptop.jpg";
  if (name.indexOf("print") !== -1) return "/images/cat-printer.jpg";
  if (name.indexOf("cctv") !== -1 || name.indexOf("camera") !== -1) return "/images/cat-cctv.jpg";
  if (name.indexOf("wifi") !== -1 || name.indexOf("wi-fi") !== -1 || name.indexOf("network") !== -1) return "/images/slow-wifi.jpg";
  if (name.indexOf("amc") !== -1) return "/images/computer-amc.jpg";
  if (name.indexOf("custom pc") !== -1 || name.indexOf("computer") !== -1 || name.indexOf("desktop") !== -1) return "/images/cat-pc.jpg";
  return "/images/cat-laptop.jpg";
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
  location.href = "/" + serviceSlugForKey(name) + "/";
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
    clone.setAttribute("aria-hidden", "true");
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
      slide.setAttribute("aria-hidden", on ? "false" : "true");
    });
    dots.forEach((dot, i) => {
      const on = i === index;
      dot.classList.toggle("is-active", on);
      dot.setAttribute("aria-selected", on ? "true" : "false");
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
  const first = full.split(",")[0].trim();
  return (first || full).slice(0, 16);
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

function getBookingCoords() {
  const latEl = document.getElementById("bookingLat");
  const lngEl = document.getElementById("bookingLng");
  const lat = Number(latEl && latEl.value);
  const lng = Number(lngEl && lngEl.value);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function setBookingCoords(lat, lng) {
  const latInput = document.getElementById("bookingLat");
  const lngInput = document.getElementById("bookingLng");
  if (latInput) latInput.value = Number.isFinite(Number(lat)) ? String(lat) : "";
  if (lngInput) lngInput.value = Number.isFinite(Number(lng)) ? String(lng) : "";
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
  const coords = document.getElementById("locationConfirmCoords");
  const map = document.getElementById("locationConfirmMap");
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
      ? "Detecting"
      : state === "ready"
        ? "Address found"
        : state === "confirmed"
          ? "Selected location"
          : "Current location";
  }
  if (address && opts.label) address.textContent = opts.label;
  if (address && state === "idle" && !opts.label) {
    address.textContent = "Tap to detect your Jaipur address";
  }
  if (coords) {
    if (opts.lat != null && opts.lng != null && Number.isFinite(Number(opts.lat)) && Number.isFinite(Number(opts.lng))) {
      coords.hidden = false;
      coords.textContent = Number(opts.lat).toFixed(5) + ", " + Number(opts.lng).toFixed(5);
    } else if (state === "idle" || state === "loading") {
      coords.hidden = true;
      coords.textContent = "";
    }
  }
  if (map) {
    if (opts.href) {
      map.href = opts.href;
      map.hidden = false;
    } else if (state === "idle" || state === "loading") {
      map.hidden = true;
    }
  }
  if (detectBtn) {
    // Hide while detecting/confirming to keep the form short.
    detectBtn.hidden = state === "ready" || state === "loading";
    detectBtn.disabled = state === "loading";
  }
  if (detectLabel) {
    detectLabel.textContent = state === "loading"
      ? "Detecting…"
      : state === "confirmed"
        ? "Update location"
        : "Use current location";
  }
  if (confirmBtn) {
    confirmBtn.hidden = state !== "ready";
    confirmBtn.textContent = "Confirm location";
  }
}

function showLocationConfirm(label, lat, lng, href) {
  const area = document.getElementById("area");
  if (area && label) {
    area.value = String(label).slice(0, area.maxLength || 120);
    area.dataset.manual = "0";
    area.dataset.jaipurOk = "1";
    setError(area, "");
  }
  const confirmed = document.getElementById("locationConfirmed");
  if (confirmed) confirmed.value = "0";
  setLocationCardState("ready", { label: label || "Jaipur", lat, lng, href });
}

function confirmDetectedLocation() {
  const area = document.getElementById("area");
  const address = document.getElementById("locationConfirmAddress");
  const confirmed = document.getElementById("locationConfirmed");
  const label = ((address && address.textContent) || (area && area.value) || "").trim();
  if (area && label) {
    area.value = label.slice(0, area.maxLength || 120);
    area.dataset.manual = "0";
    area.dataset.jaipurOk = isJaipurLocationText(label) || area.dataset.jaipurOk === "1" ? "1" : "0";
    setError(area, "");
  }
  if (confirmed) confirmed.value = "1";
  const coords = getBookingCoords();
  setLocationCardState("confirmed", {
    label: label || "Jaipur",
    lat: coords && coords.lat,
    lng: coords && coords.lng,
    href: coords
      ? ("https://www.google.com/maps/search/?api=1&query=" + coords.lat + "," + coords.lng)
      : undefined
  });
  setLocationStatus("", false);
}

function openManualLocation() {
  const field = document.getElementById("locationField") || document.querySelector(".location-field");
  const panel = document.getElementById("locationManualPanel");
  const toggle = document.getElementById("toggleManualLocation");
  if (field) field.classList.add("is-manual");
  if (panel) panel.hidden = false;
  if (toggle) toggle.textContent = "Hide manual search";
  const area = document.getElementById("area");
  if (area) area.focus();
}

function closeManualLocation() {
  const field = document.getElementById("locationField") || document.querySelector(".location-field");
  const panel = document.getElementById("locationManualPanel");
  const toggle = document.getElementById("toggleManualLocation");
  if (field) field.classList.remove("is-manual");
  if (panel) panel.hidden = true;
  if (toggle) toggle.textContent = "Enter area manually";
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
  const confirmBtn = document.getElementById("confirmLocationBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", confirmDetectedLocation);
  }
  const toggle = document.getElementById("toggleManualLocation");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const panel = document.getElementById("locationManualPanel");
      if (panel && panel.hidden) openManualLocation();
      else closeManualLocation();
    });
  }

  setLocationCardState("idle", { label: "Detecting your Jaipur address…" });
  // Auto GPS when already allowed. If browser needs a tap, button stays ready.
  readGeoPermission().then((state) => {
    if (state === "denied") {
      setLocationCardState("idle", { label: "Location is blocked in browser" });
      setLocationStatus("Allow Location for this site, then tap Detect — or enter manually.", true);
      return;
    }
    useCurrentBookingLocation(detectBtn, { auto: true });
  });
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
  const area = document.getElementById("area");
  if (!area || !full || full === "Your location") return;
  if (!opts.force && area.dataset.manual === "1") return;
  area.value = full.slice(0, area.maxLength || 120);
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
      let label = address ? placeLabel(address) : "";
      if (!label && data && data.displayName) {
        label = String(data.displayName).split(",").slice(0, 3).join(",").trim();
      }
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
          jaipurOk
        });
      }
      if (opts.force && jaipurOk) {
        showLocationConfirm(label || "Jaipur", lat, lng, href);
        setLocationStatus("Location found — tap Use this location.", false);
      }
      return { ok: jaipurOk, label, lat, lng };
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
        setLocationCardState("idle", { label: "Couldn’t read address. Try again or enter manually." });
        setLocationStatus("Couldn’t read address. Try Detect again, or enter manually.", true);
        openManualLocation();
        return { ok: false, label: "", lat, lng };
      }
      if (document.querySelector("a.visitor-place")) setVisitorPlace(inBounds ? "Jaipur" : "Jaipur", href);
      return { ok: inBounds, label: "Jaipur", lat, lng };
    });
}

function placeVisitor() {
  // Booking page has its own GPS flow — don't race it.
  if (document.getElementById("locationField")) return;
  if (!document.querySelector("a.visitor-place") || !navigator.geolocation) return;
  const ask = (accurate) => {
    navigator.geolocation.getCurrentPosition((position) => {
      readVisitorPlace(position.coords.latitude, position.coords.longitude, { force: false });
    }, () => {
      if (accurate) ask(false);
    }, { enableHighAccuracy: accurate, timeout: accurate ? 12000 : 8000, maximumAge: 60000 });
  };
  ask(true);
}

let bookingGeoBusy = false;

function useCurrentBookingLocation(button, options) {
  const opts = options || {};
  const area = document.getElementById("area");
  if (!area) return;
  if (bookingGeoBusy) return;

  if (!window.isSecureContext) {
    setLocationCardState("idle", { label: "Open skypc.vercel.app (HTTPS) for GPS" });
    setLocationStatus("GPS needs HTTPS. Enter area manually if needed.", true);
    return;
  }
  if (!navigator.geolocation) {
    setLocationCardState("idle", { label: "GPS not supported on this browser" });
    setLocationStatus("Enter your Jaipur area manually.", true);
    openManualLocation();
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

  // Hard stop so UI never stays on Locating forever.
  const watchdog = setTimeout(() => {
    finish("idle", { label: "Taking too long — tap Detect again" }, "Tap Detect current location.", true);
  }, 18000);

  const done = (nextState, nextOpts, statusMsg, isError) => {
    clearTimeout(watchdog);
    finish(nextState, nextOpts, statusMsg, isError);
  };

  const ask = (accurate) => {
    navigator.geolocation.getCurrentPosition((position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      setBookingCoords(lat, lng);
      readVisitorPlace(lat, lng, { force: true })
        .then((result) => {
          if (result && result.ok) {
            // Fully automatic: fill address + lat/lng and confirm.
            confirmDetectedLocation();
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
            "Tap Detect again, or enter manually.",
            true
          );
        });
    }, (error) => {
      // 1 = PERMISSION_DENIED (user/browser blocked this site)
      // 2 = POSITION_UNAVAILABLE (phone GPS / network)
      // 3 = TIMEOUT
      const code = error && error.code;
      const denied = code === 1;
      if (!accurate && !denied) {
        ask(true);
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
      timeout: accurate ? 14000 : 9000,
      maximumAge: accurate ? 0 : 30000
    });
  };
  ask(false);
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

