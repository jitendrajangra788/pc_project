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
    startingPrice: row.startingPrice || "",
    duration: row.duration || "",
    features: parseJson(row.featuresJson, []),
    available: row.available !== false,
    status: row.status,
    sortOrder: row.sortOrder || 0,
    seoTitle: row.seoTitle || "",
    seoDescription: row.seoDescription || "",
    categoryId: row.categoryId || null,
    category: row.category
      ? { id: row.category.id, name: row.category.name, slug: row.category.slug }
      : null
  };
}

export async function listPublishedServices() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    const rows = await prisma.service.findMany({
      where: { status: "PUBLISHED", available: true },
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    return rows.map(serializeService);
  } catch (error) {
    console.error("published services load failed", error);
    return [];
  }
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

function renderServiceCard(service, { withImage }) {
  const name = escapeHtml(service.name);
  const nameAttr = escapeAttr(service.name);
  const text = escapeHtml(service.shortDescription || service.fullDescription || "");
  let media = "";
  if (withImage && service.imageUrl) {
    media = `<span class="svc-icon"><img src="${escapeAttr(service.imageUrl)}" width="160" height="160" alt="" loading="lazy"></span>`;
  } else {
    media = `<span class="svc-icon"><svg class="icon" aria-hidden="true"><use href="${iconForService(service.name)}"/></svg></span>`;
  }
  return `<article class="svc">
            ${media}
            <h3>${name}</h3>
            <p>${text}</p>
            <button class="linkish" type="button" data-service="${nameAttr}">View details <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
          </article>`;
}

function injectServicesData(html, services) {
  const payload = JSON.stringify(
    services.map((item) => ({
      name: item.name,
      shortDescription: item.shortDescription,
      fullDescription: item.fullDescription || item.shortDescription,
      features: item.features || [],
      imageUrl: item.imageUrl || ""
    }))
  );
  const tag = `<script type="application/json" id="cms-services-data">${payload.replace(/</g, "\\u003c")}</script>`;
  if (/id="cms-services-data"/.test(html)) {
    return html.replace(/<script type="application\/json" id="cms-services-data">[\s\S]*?<\/script>/i, tag);
  }
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, `${tag}\n</body>`);
  return html + tag;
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
