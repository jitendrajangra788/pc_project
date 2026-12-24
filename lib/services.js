import { prisma } from "./prisma";
import { parseJson } from "./cms";

export function serializeService(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.shortDescription || "",
    fullDescription: row.fullDescription || "",
    imageUrl: row.imageUrl || "",
    imageAlt: row.imageAlt || "",
    iconUrl: row.iconUrl || "",
    startingPrice: row.startingPrice || "",
    duration: row.duration || "",
    features: parseJson(row.featuresJson, []),
    flow: parseJson(row.flowJson, null),
    flowTitle: row.flowTitle || "",
    flowLead: row.flowLead || "",
    brandLabel: row.brandLabel || "",
    brandGroups: parseJson(row.brandGroupsJson, []),
    choiceOptions: parseJson(row.choiceOptionsJson, []),
    available: row.available !== false,
    showOnHomepage: row.showOnHomepage !== false,
    status: row.status,
    sortOrder: row.sortOrder || 0,
    seoTitle: row.seoTitle || "",
    seoDescription: row.seoDescription || "",
    h1: row.h1 || "",
    h2: row.h2 || "",
    h3: row.h3 || "",
    canonicalUrl: row.canonicalUrl || "",
    noIndex: Boolean(row.noIndex),
    schemaJson: row.schemaJson || "",
    categoryId: row.categoryId || null,
    _count: row._count || undefined,
    category: row.category
      ? {
          id: row.category.id,
          name: row.category.name,
          slug: row.category.slug,
          imageUrl: row.category.imageUrl || "",
          pickerLabel: row.category.pickerLabel || ""
        }
      : null
  };
}

async function enrichServicesWithSubServices(services) {
  try {
    const { listPublishedSubServices } = await import("./sub-services");
    const subs = await listPublishedSubServices();
    if (!subs.length) return services;
    const byService = new Map();
    for (const sub of subs) {
      const key = sub.serviceId;
      if (!key) continue;
      if (!byService.has(key)) byService.set(key, []);
      byService.get(key).push(sub);
    }
    // Attach subServices for admin/API only. Do NOT invent flow.sections from
    // feature-bullet rows — that overwrote the built-in photo package tiles.
    return services.map((service) => {
      const items = byService.get(service.id) || [];
      if (!items.length) return service;
      return { ...service, subServices: items };
    });
  } catch (error) {
    console.error("sub-service enrich failed", error);
    return services;
  }
}

export async function listPublishedServices(options = {}) {
  const { buildFallbackPublishedServices } = await import("./flow-catalog");
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) {
      return buildFallbackPublishedServices();
    }
    const homepageOnly = options.homepageOnly === true;
    const rows = await prisma.service.findMany({
      where: {
        status: "PUBLISHED",
        available: true,
        ...(homepageOnly ? { showOnHomepage: true } : {})
      },
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    const services = rows.map(serializeService);
    // Always merge published Sub Categories (products) into flow so home + deep links show prices/details.
    const enriched = await enrichServicesWithSubServices(services);
    if (!enriched.length) return buildFallbackPublishedServices();
    return enriched;
  } catch (error) {
    console.error("published services load failed", error);
    return buildFallbackPublishedServices();
  }
}

export async function listHomepageServices() {
  return listPublishedServices({ homepageOnly: true });
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/'/g, "&#39;");
}

function iconForService(name) {
  const key = String(name || "").toLowerCase();
  if (key.includes("apple") || key.includes("mac") || key.includes("laptop")) return "#i-laptop";
  if (key.includes("print")) return "#i-printer";
  if (key.includes("cctv") || key.includes("camera")) return "#i-cctv";
  if (key.includes("wifi") || key.includes("wi-fi") || key.includes("network")) return "#i-wifi";
  if (key.includes("amc")) return "#i-shield";
  if (key.includes("computer") || key.includes("desktop") || key.includes("custom pc")) return "#i-desktop";
  return "#i-tool";
}

function absoluteMediaUrl(path) {
  const raw = String(path || "").trim();
  if (!raw) return "";
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith("data:")) return raw;
  return "/" + raw.replace(/^\.\//, "").replace(/^\//, "");
}

function priceNumber(value) {
  const digits = String(value ?? "").replace(/[^\d.]/g, "");
  const n = Number.parseFloat(digits);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Lowest sub-service / package price, rendered in HTML so no-JS crawlers see pricing. */
function startingPrice(service) {
  const prices = [];
  for (const sub of Array.isArray(service?.subServices) ? service.subServices : []) {
    prices.push(priceNumber(sub?.price));
    for (const pkg of Array.isArray(sub?.packages) ? sub.packages : []) prices.push(priceNumber(pkg?.price));
  }
  const valid = prices.filter((n) => n != null);
  return valid.length ? Math.min(...valid) : null;
}

function renderServiceCard(service, { withImage }) {
  const name = escapeHtml(service.name);
  const nameAttr = escapeAttr(service.name);
  const text = escapeHtml(service.shortDescription || service.fullDescription || "");
  const from = startingPrice(service);
  const priceLine = from
    ? `<p class="svc-price">Starts at <strong>₹${from.toLocaleString("en-IN")}</strong> · doorstep visit in Jaipur</p>`
    : "";
  let media = "";
  if (withImage && service.imageUrl) {
    media = `<span class="svc-icon"><img src="${escapeAttr(absoluteMediaUrl(service.imageUrl))}" width="160" height="160" alt="${escapeAttr(service.imageAlt || service.name || "")}" loading="lazy"></span>`;
  } else {
    media = `<span class="svc-icon"><svg class="icon" aria-hidden="true"><use href="${iconForService(service.name)}"/></svg></span>`;
  }
  return `<article class="svc">
            ${media}
            <h3>${name}</h3>
            <p>${text}</p>
            ${priceLine}
            <button class="linkish" type="button" data-service="${nameAttr}">View details <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
          </article>`;
}

function injectJsonScript(html, id, payload) {
  const tag = `<script type="application/json" id="${id}">${JSON.stringify(payload).replace(/</g, "\\u003c")}</script>`;
  const re = new RegExp(`<script type="application\\/json" id="${id}">[\\s\\S]*?<\\/script>`, "i");
  if (re.test(html)) return html.replace(re, tag);
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, `${tag}\n</body>`);
  return html + tag;
}

/** Booking UI only — drop SEO/schema fields that bloat first HTML (~60KB → ~25KB). */
function slimFlowPackage(pkg) {
  if (!pkg || typeof pkg !== "object") return pkg;
  return {
    id: pkg.id,
    name: pkg.name,
    slug: pkg.slug || "",
    price: pkg.price || "",
    discount: Number(pkg.discount) || 0,
    duration: pkg.duration || "",
    description: String(pkg.description || "").slice(0, 160),
    imageUrl: pkg.imageUrl || "",
    badge: pkg.badge || "",
    rating: pkg.rating || "",
    reviews: pkg.reviews || "",
    features: Array.isArray(pkg.features) ? pkg.features.slice(0, 6) : [],
    brands: Array.isArray(pkg.brands) ? pkg.brands : []
  };
}

function slimFlowTree(flow) {
  if (!flow || typeof flow !== "object") return flow;
  const next = { ...flow };
  if (Array.isArray(next.sections)) {
    next.sections = next.sections.map((section) => ({
      ...section,
      items: Array.isArray(section.items) ? section.items.map(slimFlowPackage) : []
    }));
  }
  return next;
}

function injectServicesData(html, services) {
  return injectJsonScript(
    html,
    "cms-services-data",
    services.map((item) => ({
      name: item.name,
      slug: item.slug || "",
      shortDescription: item.shortDescription,
      fullDescription: String(item.fullDescription || item.shortDescription || "").slice(0, 400),
      features: Array.isArray(item.features) ? item.features.slice(0, 8) : [],
      imageUrl: item.imageUrl || "",
      flow: slimFlowTree(item.flow || null),
      flowTitle: item.flowTitle || "",
      flowLead: item.flowLead || "",
      brandLabel: item.brandLabel || "",
      brandGroups: Array.isArray(item.brandGroups) ? item.brandGroups : [],
      choiceOptions: Array.isArray(item.choiceOptions) ? item.choiceOptions : [],
      categoryId: item.categoryId || null,
      category: item.category
        ? {
            id: item.category.id,
            name: item.category.name,
            slug: item.category.slug || "",
            pickerLabel: item.category.pickerLabel || ""
          }
        : null,
      // Tier 2+3: Categories (Screen) → Sub services (cracked screen…).
      subServices: Array.isArray(item.subServices)
        ? item.subServices.map((sub) => ({
            id: sub.id,
            name: sub.name,
            slug: sub.slug || "",
            imageUrl: sub.imageUrl || "",
            price: sub.price || "",
            duration: sub.duration || "",
            description: String(sub.description || "").slice(0, 160),
            packages: Array.isArray(sub.packages) ? sub.packages.map(slimFlowPackage) : []
          }))
        : []
    }))
  );
}

function builtinFlowKeyFromText(...parts) {
  const hay = parts
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .replace(/[_/]+/g, " ");
  if (!hay.trim()) return "";
  if (/(macbook|mac book|\bmac\b|apple)/.test(hay)) return "Apple Services";
  if (/(custom\s*pc|pc\s*build|gaming\s*pc)/.test(hay)) return "Custom PC Build";
  if (/(laptop)/.test(hay)) return "Laptop Services";
  if (/(computer|desktop)/.test(hay)) return "Computer Services";
  if (/(cctv|camera)/.test(hay)) return "CCTV Services";
  if (/(printer|print)/.test(hay)) return "Printer Services";
  if (/(wifi|wi-fi|wi fi|router|network)/.test(hay)) return "Wifi Services";
  if (/(amc|maintenance)/.test(hay)) return "AMC Services";
  return "";
}

export async function listPublishedCategories() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    const rows = await prisma.category.findMany({
      where: { status: "PUBLISHED", showInAll: true },
      include: {
        services: {
          where: { status: "PUBLISHED", available: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          select: { id: true, name: true, slug: true, flowJson: true, imageUrl: true }
        }
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return rows.map((row) => {
      const linked =
        row.services.find((service) => String(service.flowJson || "").trim()) ||
        row.services[0] ||
        null;
      const serviceKey =
        linked?.name ||
        builtinFlowKeyFromText(row.slug, row.name, row.pickerLabel) ||
        row.name;
      return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        imageUrl: row.imageUrl || linked?.imageUrl || "",
        pickerLabel: row.pickerLabel || row.name,
        sortOrder: row.sortOrder || 0,
        serviceKey,
        serviceSlug: linked?.slug || ""
      };
    });
  } catch (error) {
    console.error("published categories load failed", error);
    return [];
  }
}

/** SSR hero tiles from CMS categories (keeps “View all” button). */
export function applyHeroCategoriesToHtml(html, categories, options = {}) {
  if (!categories?.length || !/<div class="hero-cat-grid"/i.test(html)) return html;
  const limit = Number.isFinite(options.limit) ? options.limit : 4;
  const list = categories.slice(0, Math.max(1, limit));
  const tiles = list
    .map((cat, index) => {
      const service = escapeAttr(cat.serviceKey || cat.name);
      const label = escapeHtml(cat.pickerLabel || cat.name);
      const img = escapeAttr(absoluteMediaUrl(cat.imageUrl) || "/images/laptop-repair.jpg");
      const eager = index < 2;
      const loadAttrs = eager
        ? ' loading="eager" decoding="async" fetchpriority="high"'
        : ' loading="lazy" decoding="async"';
      return `<button class="hero-cat" type="button" data-service="${service}">
              <span class="hero-cat-ico" aria-hidden="true">
                <img src="${img}" width="160" height="160" alt=""${loadAttrs}>
              </span>
              <span class="hero-cat-label">${label}</span>
            </button>`;
    })
    .join("\n            ");
  const viewAll = `<button class="hero-cat-all" type="button" data-open-all-services>
              <span class="hero-cat-all-copy">
                <strong>View all services</strong>
                <small>Computer, laptop, CCTV, AMC and more</small>
              </span>
              <span class="hero-cat-all-go" aria-hidden="true">
                <svg class="icon"><use href="#i-arrow"/></svg>
              </span>
            </button>`;
  return html.replace(
    /(<div class="hero-cat-grid"[^>]*>)([\s\S]*?)(<\/div>)/i,
    `$1\n            ${tiles}\n            ${viewAll}\n          $3`
  );
}

export function injectCategoriesData(html, categories) {
  if (!categories?.length) return html;
  let next = injectJsonScript(html, "cms-categories-data", categories);
  next = applyHeroCategoriesToHtml(next, categories);
  return next;
}

export function applyServicesToHtml(html, services, options = {}) {
  if (!services?.length) return html;
  const withImage = options.withImage !== false;
  const limit = Number.isFinite(options.limit) ? options.limit : services.length;
  const list = services.slice(0, limit);
  const cards = list.map((service) => renderServiceCard(service, { withImage })).join("\n");
  let next = html.replace(
    /(<div[^>]*\bid="serviceGrid"[^>]*>)([\s\S]*?)(<\/div>)/i,
    `$1\n${cards}\n        $3`
  );
  next = injectServicesData(next, services);
  return next;
}
