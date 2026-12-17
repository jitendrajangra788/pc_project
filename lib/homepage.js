import { prisma } from "./prisma";
import { parseJson } from "./cms";
export { HOME_SECTION_TYPES, blankSection } from "./homepage-shared";

export function defaultHomeSections() {
  return [
    {
      type: "hero",
      title: "Hero",
      sortOrder: 1,
      visible: true,
      content: {
        title: "Doorstep laptop & computer repair in Jaipur",
        slides: [
          {
            kicker: "Doorstep laptop repair Jaipur",
            heading: "Same-day laptop repair in Jaipur — screen, battery & slow PC",
            cta: "Book now",
            href: "/book",
            image: "/images/laptop-repair.jpg"
          },
          {
            kicker: "CCTV installation Jaipur",
            heading: "CCTV installation in Jaipur with phone viewing setup",
            cta: "Book now",
            href: "/book",
            image: "/images/cctv-install.jpg"
          },
          {
            kicker: "Computer AMC Jaipur",
            heading: "Annual maintenance for offices, shops and home PCs",
            cta: "Book now",
            href: "/book",
            image: "/images/computer-amc.jpg"
          }
        ]
      }
    },
    {
      type: "categories",
      title: "Service categories",
      sortOrder: 2,
      visible: true,
      content: { source: "categories" }
    },
    {
      type: "services",
      title: "Our services",
      sortOrder: 3,
      visible: true,
      content: {
        kicker: "Services",
        title: "Laptop, CCTV, printer & AMC services in Jaipur",
        lede: "From system diagnostics to repair, SKYPC looks after computers, laptops, printers and CCTV for homes, professionals and small businesses in Jaipur."
      }
    },
    {
      type: "why",
      title: "Why SKYPC",
      sortOrder: 4,
      visible: true,
      content: {
        title: "Why Jaipur chooses SKYPC",
        lead: "From first-time users to repeat clients, clear diagnosis and careful work earn trust and referrals."
      }
    },
    {
      type: "steps",
      title: "How it works",
      sortOrder: 5,
      visible: true,
      content: {
        title: "How doorstep computer repair works in Jaipur",
        lede: "Simple steps. Quick solution.",
        items: [
          { title: "Book your service", text: "Online, on a call, or on WhatsApp." },
          { title: "Our technician visits", text: "We come to your home, shop or office." },
          { title: "We fix your device", text: "With genuine parts, explained first." },
          { title: "Pay after service", text: "After the job is finished." }
        ]
      }
    }
  ];
}

export async function ensureHomepage() {
  let page = await prisma.page.findUnique({
    where: { slug: "home" },
    include: { sections: { orderBy: { sortOrder: "asc" } } }
  });

  if (!page) {
    page = await prisma.page.create({
      data: {
        title: "Homepage",
        slug: "home",
        status: "DRAFT",
        seoTitle: "Laptop & Computer Repair Jaipur | Doorstep CCTV, Printer, AMC | SKYPC",
        seoDescription:
          "Doorstep laptop repair, MacBook service, computer repair, CCTV installation, printer repair, Wi-Fi setup and computer AMC in Durgapura, Jaipur. Call +91 90246 83436.",
        sections: {
          create: defaultHomeSections().map((section) => ({
            type: section.type,
            title: section.title,
            sortOrder: section.sortOrder,
            visible: section.visible,
            contentJson: JSON.stringify(section.content)
          }))
        }
      },
      include: { sections: { orderBy: { sortOrder: "asc" } } }
    });
  }

  if (!page.sections.length) {
    await prisma.pageSection.createMany({
      data: defaultHomeSections().map((section) => ({
        pageId: page.id,
        type: section.type,
        title: section.title,
        sortOrder: section.sortOrder,
        visible: section.visible,
        contentJson: JSON.stringify(section.content)
      }))
    });
    page = await prisma.page.findUnique({
      where: { slug: "home" },
      include: { sections: { orderBy: { sortOrder: "asc" } } }
    });
  }

  return page;
}

export function normalizeHomeSeoTitle(title) {
  const value = String(title || "").trim();
  if (!value || /on-site laptop, computer/i.test(value)) return SEO_HOME_TITLE;
  return value;
}

export function normalizeHomeSeoDescription(description) {
  const value = String(description || "").trim();
  if (!value || /^SKYPC in Durgapura, Jaipur:/i.test(value)) return SEO_HOME_DESCRIPTION;
  return value;
}

export function serializeHomepage(page) {
  const defaults = defaultHomeSections();
  return {
    id: page.id,
    title: page.title,
    slug: page.slug,
    status: page.status,
    seoTitle: normalizeHomeSeoTitle(page.seoTitle),
    seoDescription: normalizeHomeSeoDescription(page.seoDescription),
    h1: page.h1 || "",
    h2: page.h2 || "",
    h3: page.h3 || "",
    canonicalUrl: page.canonicalUrl || "",
    noIndex: Boolean(page.noIndex),
    schemaJson: page.schemaJson || "",
    publishedAt: page.publishedAt ? new Date(page.publishedAt).toISOString() : null,
    updatedAt: page.updatedAt ? new Date(page.updatedAt).toISOString() : null,
    sections: page.sections.map((section) => {
      const fallback = defaults.find((row) => row.type === section.type);
      const content = {
        ...(fallback?.content || {}),
        ...parseJson(section.contentJson, {})
      };
      return {
        id: section.id,
        type: section.type,
        title: section.title,
        visible: section.visible,
        sortOrder: section.sortOrder,
        content
      };
    })
  };
}

export function sectionMap(page) {
  const map = {};
  for (const section of page.sections || []) {
    map[section.type] = {
      ...section,
      content: typeof section.content === "object" ? section.content : parseJson(section.contentJson, {})
    };
  }
  return map;
}

function replaceText(html, selectorAttr, value) {
  if (!value) return html;
  const safe = escapeHtml(value);
  const re = new RegExp(
    `(data-edit="${selectorAttr}"[^>]*>)([\\s\\S]*?)(<\\/[^>]+>)`,
    "i"
  );
  if (re.test(html)) return html.replace(re, `$1${safe}$3`);
  return html;
}

const WEAK_HOME_H1 = /^(what do you need help with\??|what do you need\??)$/i;
const BAD_HOME_H1 = /publish-ok|public-check|draft-check|test[-_\s]?banner/i;
const SEO_HOME_H1 = "Doorstep laptop & computer repair in Jaipur";
const SEO_HOME_TITLE = "Laptop & Computer Repair Jaipur | Doorstep CCTV, Printer, AMC | SKYPC";
const SEO_HOME_DESCRIPTION =
  "Doorstep laptop repair, MacBook service, computer repair, CCTV installation, printer repair, Wi-Fi setup and computer AMC in Durgapura, Jaipur. Call +91 90246 83436.";

function normalizeHomeHeroTitle(title) {
  const value = String(title || "").trim();
  if (!value || WEAK_HOME_H1.test(value) || BAD_HOME_H1.test(value)) return SEO_HOME_H1;
  return value;
}

export function applyHomepageToHtml(html, page) {
  if (!page || page.status !== "PUBLISHED") return html;
  const map = sectionMap(page);
  let next = html;

  const heroSection = map.hero;
  const hero = heroSection?.content || {};
  if (heroSection && heroSection.visible === false) {
    next = next.replace(/(<div class="hero-slider"[^>]*>)/i, '<div class="hero-slider" hidden>');
  }
  const heroTitle = normalizeHomeHeroTitle(page.h1 || hero.title);
  if (heroTitle) {
    next = next.replace(
      /(<h1 class="hero-cats-title">)([\s\S]*?)(<\/h1>)/i,
      `$1${escapeHtml(heroTitle)}$3`
    );
    if (!/<p class="hero-cats-lead">/i.test(next)) {
      next = next.replace(
        /(<h1 class="hero-cats-title">[\s\S]*?<\/h1>)/i,
        `$1\n          <p class="hero-cats-lead">What do you need help with?</p>`
      );
    }
  }
  if (Array.isArray(hero.slides) && hero.slides.length) {
    const slidesHtml = hero.slides
      .map((slide, index) => {
        const n = (index % 2) + 1;
        const active = index === 0 ? " is-active" : "";
        const loading = index === 0 ? "eager" : "lazy";
        const image = absoluteHomeMedia(slide.image || "/images/laptop-repair.jpg?v=5");
        const imagePath = String(image).replace(/\?.*$/, "").replace(/^https?:\/\/[^/]+/i, "");
        const canWebp = /^\/images\/[^/?#]+\.(jpe?g|png)$/i.test(imagePath);
        const webpBase = imagePath.replace(/\.(jpe?g|png)$/i, "");
        const media = canWebp
          ? `<picture>
                  <source type="image/webp" srcset="${escapeAttr(`${webpBase}-480.webp?v=5`)} 480w, ${escapeAttr(`${webpBase}.webp?v=5`)} 960w" sizes="(max-width: 720px) 70vw, 360px">
                  <img src="${escapeAttr(image)}" width="640" height="480" alt="" loading="${loading}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""}>
                </picture>`
          : `<img src="${escapeAttr(image)}" width="640" height="480" alt="" loading="${loading}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""}>`;
        return `<article class="hero-slide${active} s${n}"${index === 0 ? "" : " inert"} aria-hidden="${index === 0 ? "false" : "true"}">
              <div class="hero-slide-copy">
                <p class="hero-slide-kicker">${escapeHtml(slide.kicker || "")}</p>
                <h2>${escapeHtml(slide.heading || "")}</h2>
                <a class="hero-slide-cta" href="${escapeAttr(slide.href || "/book")}"${index === 0 ? "" : ' tabindex="-1"'}>${escapeHtml(slide.cta || "Book now")} <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>
              <div class="hero-slide-media" aria-hidden="true">
                ${media}
              </div>
            </article>`;
      })
      .join("\n");
    const dotsHtml = hero.slides
      .map(
        (_, index) =>
          `<button type="button"${index === 0 ? ' class="is-active"' : ""} role="tab" aria-selected="${
            index === 0 ? "true" : "false"
          }" aria-label="Slide ${index + 1}" data-slide="${index}"></button>`
      )
      .join("\n");

    // Nested <div>s inside slides break a naive regex — rewrite with balanced matching.
    next = replaceBalancedDiv(
      next,
      /<div class="hero-slides">/i,
      slidesHtml
    );
    next = replaceBalancedDiv(
      next,
      /<div class="hero-slider-dots"[^>]*>/i,
      dotsHtml
    );
  }

  const services = map.services?.content || {};
  next = replaceText(next, "services.kicker", services.kicker);
  next = replaceText(next, "services.title", services.title);
  next = replaceText(next, "services.lede", services.lede);

  const why = map.why?.content || {};
  next = replaceText(next, "why.title", why.title);
  next = replaceText(next, "why.lead", why.lead || why.lede);

  const steps = map.steps?.content || {};
  next = replaceText(next, "process.title", steps.title);
  next = replaceText(next, "process.lede", steps.lede);
  if (Array.isArray(steps.items)) {
    steps.items.forEach((item, index) => {
      next = replaceText(next, `step${index + 1}.title`, item.title);
      next = replaceText(next, `step${index + 1}.text`, item.text);
    });
  }

  if (map.services && map.services.visible === false) {
    next = next.replace(/<section([^>]*\bid="services")/i, '<section hidden$1');
  }
  if (map.steps && map.steps.visible === false) {
    next = next.replace(/<section([^>]*\bid="process")/i, '<section hidden$1');
  }
  if (map.why && map.why.visible === false) {
    next = next.replace(/(<div class="wrap why-box">)/i, '<div class="wrap why-box" hidden>');
  }
  if (map.categories && map.categories.visible === false) {
    next = next.replace(/(<div class="hero-cats">)/i, '<div class="hero-cats" hidden>');
  }

  // Intentionally skip blind first-<h2>/<h3> replacement — that overwrote hero
  // slide headings and section titles. Use dedicated data-edit section fields.

  const extras = (page.sections || [])
    .filter((section) => section.visible !== false && (section.type === "banner" || section.type === "cta"))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (extras.length) {
    const blocks = extras
      .map((section) => {
        const content = typeof section.content === "object" ? section.content : parseJson(section.contentJson, {});
        if (section.type === "banner") {
          return `<section class="band cms-home-banner" data-cms-section="banner">
      <div class="wrap" style="display:grid;gap:18px;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center">
        <div>
          <p class="kicker">${escapeHtml(content.kicker || "Offer")}</p>
          <h2>${escapeHtml(content.title || "")}</h2>
          <p class="lede">${escapeHtml(content.text || "")}</p>
          <a class="btn btn-primary" href="${escapeAttr(content.href || "/book")}">${escapeHtml(content.cta || "Book now")}</a>
        </div>
        ${
          content.image
            ? `<img src="${escapeAttr(content.image)}" alt="${escapeAttr(content.title || "SKYPC")}" width="640" height="360" style="width:100%;border-radius:18px;object-fit:cover;max-height:280px" loading="lazy" decoding="async">`
            : ""
        }
      </div>
    </section>`;
        }
        return `<section class="band-dark cms-home-cta" data-cms-section="cta">
      <div class="wrap" style="text-align:center;display:grid;gap:12px;justify-items:center">
        <h2>${escapeHtml(content.title || "")}</h2>
        <p class="lede" style="max-width:42ch">${escapeHtml(content.text || "")}</p>
        <a class="btn btn-white" href="${escapeAttr(content.href || "/book")}">${escapeHtml(content.cta || "Book now")}</a>
      </div>
    </section>`;
      })
      .join("\n");
    next = next.replace(/(<\/main>)/i, `${blocks}\n  $1`);
  }

  return next;
}

/** Replace a <div …>…</div> block, respecting nested divs. */
function replaceBalancedDiv(source, openRegex, innerHtml) {
  const start = source.search(openRegex);
  if (start < 0) return source;
  const openMatch = source.slice(start).match(openRegex);
  if (!openMatch) return source;
  let i = start + openMatch[0].length;
  let depth = 1;
  while (i < source.length && depth > 0) {
    const nextOpen = source.indexOf("<div", i);
    const nextClose = source.indexOf("</div>", i);
    if (nextClose < 0) break;
    if (nextOpen >= 0 && nextOpen < nextClose) {
      depth += 1;
      i = nextOpen + 4;
      continue;
    }
    depth -= 1;
    i = nextClose + 6;
    if (depth === 0) {
      return `${source.slice(0, start)}${openMatch[0]}\n${innerHtml}\n          </div>${source.slice(i)}`;
    }
  }
  return source;
}

/** True when published homepage hero has at least one slide to show on /. */
export function homepageHasHeroSlides(page) {
  if (!page || page.status !== "PUBLISHED") return false;
  const map = sectionMap(page);
  const hero = map.hero;
  if (!hero || hero.visible === false) return false;
  const slides = hero.content?.slides;
  return Array.isArray(slides) && slides.length > 0;
}

function absoluteHomeMedia(path) {
  const raw = String(path || "").trim();
  if (!raw) return "";
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith("data:")) return raw;
  return "/" + raw.replace(/^\.\//, "").replace(/^\//, "");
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
