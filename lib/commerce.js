import { prisma } from "./prisma";
import { parseJson } from "./cms";
import { shouldAutoSeedDemoRows } from "./demo-seed";

export function serializePayment(row) {
  return {
    id: row.id,
    txnId: row.txnId,
    orderId: row.orderId || null,
    orderNumber: row.order?.orderNumber || "",
    amount: row.amount || "",
    method: row.method || "UPI",
    status: row.status,
    customerName: row.customerName || "",
    customerPhone: row.customerPhone || "",
    notes: row.notes || "",
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export function serializeRefund(row) {
  return {
    id: row.id,
    paymentId: row.paymentId,
    txnId: row.payment?.txnId || "",
    amount: row.amount || "",
    reason: row.reason || "",
    status: row.status,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export function serializePaymentSettings(row) {
  if (!row) return null;
  return {
    id: row.id,
    provider: row.provider || "razorpay",
    keyId: row.keyId || "",
    keySecret: row.keySecret || "",
    webhookSecret: row.webhookSecret || "",
    enabled: Boolean(row.enabled),
    testMode: row.testMode !== false,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

/** Hide internal visit tags like [booking:cmx…] from public/admin display. */
export function stripReviewBookingTag(comment) {
  return String(comment || "")
    .replace(/\[?\s*booking:[a-z0-9_-]+\s*\]?/gi, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function serializeReview(row) {
  return {
    id: row.id,
    customerName: row.customerName,
    rating: Number(row.rating) || 5,
    comment: stripReviewBookingTag(row.comment || ""),
    about: row.about || "",
    status: row.status,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export function serializeBanner(row) {
  return {
    id: row.id,
    title: row.title,
    imageUrl: row.imageUrl || "",
    imageAlt: row.imageAlt || "",
    href: row.href || "",
    placement: row.placement || "home",
    sortOrder: row.sortOrder || 0,
    status: row.status,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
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

export async function listPublishedBanners(placement = "home") {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    const rows = await prisma.banner.findMany({
      where: {
        status: "PUBLISHED",
        ...(placement ? { placement } : {})
      },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }]
    });
    return rows.map(serializeBanner);
  } catch (error) {
    console.error("published banners load failed", error);
    return [];
  }
}

export async function listPublishedReviews(limit = 6) {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];
    const rows = await prisma.review.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
      take: Math.max(1, Number(limit) || 6)
    });
    return rows.map(serializeReview);
  } catch (error) {
    console.error("published reviews load failed", error);
    return [];
  }
}

/**
 * Push Homepage Builder hero slides into home banners.
 * - Default: only seed when banners are empty (safe for one-way backfill).
 * - force: replace all home banners so Publish from Homepage Builder updates live hero.
 */
export async function syncHomeBannersFromHeroSlides(slides, { force = false } = {}) {
  const existing = await prisma.banner.count({ where: { placement: "home" } });
  if (!force && existing > 0) return { synced: 0, skipped: true };

  const list = (Array.isArray(slides) ? slides : [])
    .map((slide, index) => ({
      title: String(slide?.heading || slide?.kicker || `Slide ${index + 1}`).trim() || `Slide ${index + 1}`,
      imageUrl: String(slide?.image || "").trim() || "/images/laptop-repair.jpg",
      imageAlt: String(slide?.kicker || slide?.heading || "").trim() || null,
      href: String(slide?.href || "/book").trim() || "/book",
      placement: "home",
      sortOrder: index + 1,
      status: "PUBLISHED"
    }))
    .filter((row) => row.title);

  await prisma.$transaction(async (tx) => {
    if (force || existing > 0) {
      await tx.banner.deleteMany({ where: { placement: "home" } });
    }
    if (!list.length) return;
    for (const row of list) {
      await tx.banner.create({ data: row });
    }
  });

  return { synced: list.length, cleared: Boolean(force || existing > 0) };
}

/** Push published home banners into Homepage Builder hero slides (including empty = clear). */
export async function syncHeroSlidesFromHomeBanners() {
  const rows = await prisma.banner.findMany({
    where: { placement: "home", status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }]
  });

  const slides = rows.map((row) => ({
    kicker: String(row.imageAlt || "SKYPC").trim() || "SKYPC",
    heading: String(row.title || "").trim() || "SKYPC",
    image: String(row.imageUrl || "").trim() || "/images/laptop-repair.jpg",
    cta: "Book now",
    href: String(row.href || "/book").trim() || "/book"
  }));

  const page = await prisma.page.findUnique({
    where: { slug: "home" },
    include: { sections: true }
  });
  if (!page) return { synced: 0, skipped: true };

  const hero = (page.sections || []).find((section) => section.type === "hero");
  if (!hero) return { synced: 0, skipped: true };

  const content = parseJson(hero.contentJson, {});
  content.slides = slides;

  await prisma.pageSection.update({
    where: { id: hero.id },
    data: { contentJson: JSON.stringify(content) }
  });

  return { synced: slides.length };
}

/** Replace homepage hero slides with published Banner rows (placement=home). */
export function applyHomeBannersToHtml(html, banners) {
  const list = (Array.isArray(banners) ? banners : []).filter((row) => row.imageUrl || row.title);
  if (!list.length) return html;

  const slides = list
    .map((banner, index) => {
      const href = escapeAttr(banner.href || "/book");
      const rawImg = String(banner.imageUrl || "/images/laptop-repair.jpg").trim() || "/images/laptop-repair.jpg";
      const img = escapeAttr(rawImg);
      const alt = escapeAttr(banner.imageAlt || banner.title || "");
      const active = index === 0 ? " is-active" : "";
      const hidden = index === 0 ? "false" : "true";
      const tone = `s${(index % 2) + 1}`;
      const imagePath = rawImg.replace(/\?.*$/, "").replace(/^https?:\/\/[^/]+/i, "");
      const canWebp = /^\/images\/[^/?#]+\.(jpe?g|png)$/i.test(imagePath);
      const webpBase = imagePath.replace(/\.(jpe?g|png)$/i, "");
      const media = canWebp
        ? `<picture>
                  <source type="image/webp" srcset="${escapeAttr(`${webpBase}-480.webp?v=5`)} 480w, ${escapeAttr(`${webpBase}.webp?v=5`)} 960w" sizes="(max-width: 720px) 70vw, 360px">
                  <img src="${img}" width="640" height="480" alt="${alt}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""}>
                </picture>`
        : `<img src="${img}" width="640" height="480" alt="${alt}" loading="${index === 0 ? "eager" : "lazy"}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""}>`;
      return `<article class="hero-slide${active} ${tone}" aria-hidden="${hidden}">
              <div class="hero-slide-copy">
                <p class="hero-slide-kicker">SKYPC offer</p>
                <h2>${escapeHtml(banner.title)}</h2>
                <a class="hero-slide-cta" href="${href}">Book now <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>
              <div class="hero-slide-media" aria-hidden="true">
                ${media}
              </div>
            </article>`;
    })
    .join("\n");

  const dots = list
    .map(
      (_, index) =>
        `<button type="button"${index === 0 ? ' class="is-active"' : ""} role="tab" aria-selected="${index === 0 ? "true" : "false"}" aria-label="Slide ${index + 1}" data-slide="${index}"></button>`
    )
    .join("\n");

  function replaceBalancedBlock(source, openRegex, innerHtml) {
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

  let next = replaceBalancedBlock(html, /<div class="hero-slides">/i, slides);
  next = replaceBalancedBlock(next, /<div class="hero-slider-dots"[^>]*>/i, dots);
  return next;
}

/** Inject published reviews into homepage (before #guides). */
export function applyHomeReviewsToHtml(html, reviews) {
  const list = Array.isArray(reviews) ? reviews : [];
  if (!list.length) return html;

  const cards = list
    .map((review) => {
      const stars = "★".repeat(Math.max(1, Math.min(5, Number(review.rating) || 5)));
      const comment = stripReviewBookingTag(review.comment || "");
      if (!comment) return "";
      return `<article class="review-card">
            <p class="review-stars" aria-label="${escapeAttr(String(review.rating || 5))} out of 5">${stars}</p>
            <p class="review-comment">${escapeHtml(comment)}</p>
            <p class="review-by"><strong>${escapeHtml(review.customerName || "Customer")}</strong>${
              review.about ? ` <span>· ${escapeHtml(review.about)}</span>` : ""
            }</p>
          </article>`;
    })
    .filter(Boolean)
    .join("\n");

  const section = `<section class="band" id="reviews" aria-labelledby="reviewsTitle">
      <div class="wrap">
        <div class="section-head left">
          <p class="kicker">Customer reviews</p>
          <h2 id="reviewsTitle">What Jaipur customers say</h2>
        </div>
        <div class="review-grid">
          ${cards}
        </div>
      </div>
    </section>

    `;

  if (/id="guides"/i.test(html)) {
    return html.replace(/<section[^>]*id="guides"[^>]*>/i, `${section}$&`);
  }
  if (/<\/main>/i.test(html)) {
    return html.replace(/<\/main>/i, `${section}</main>`);
  }
  return html + section;
}

export function serializeSitePage(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    seoTitle: row.seoTitle || "",
    seoDescription: row.seoDescription || "",
    h1: row.h1 || "",
    h2: row.h2 || "",
    h3: row.h3 || "",
    canonicalUrl: row.canonicalUrl || "",
    noIndex: Boolean(row.noIndex),
    schemaJson: row.schemaJson || "",
    sectionCount: row._count?.sections ?? row.sections?.length ?? 0,
    publishedAt: row.publishedAt ? new Date(row.publishedAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

export async function ensurePaymentSettings() {
  const existing = await prisma.paymentSettings.findUnique({ where: { id: "default" } });
  if (existing) return existing;
  return prisma.paymentSettings.create({
    data: {
      id: "default",
      provider: "razorpay",
      keyId: "rzp_test_skypc_demo",
      keySecret: "",
      webhookSecret: "",
      enabled: false,
      testMode: true
    }
  });
}

export async function ensureCommerceExtras() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) {
      return { payments: [], refunds: [], reviews: [], banners: [], pages: [], settings: null };
    }

    await ensurePaymentSettings();
    const canSeedDemo = await shouldAutoSeedDemoRows(prisma);

    // Page shells (SEO) are safe to ensure anywhere; fake payments/reviews/banners/customers are not.
    if (!canSeedDemo) {
      const [payments, refunds, reviews, banners, pages, settings] = await Promise.all([
        prisma.payment.findMany({
          include: { order: { select: { orderNumber: true } } },
          orderBy: { createdAt: "desc" }
        }),
        prisma.refund.findMany({
          include: { payment: { select: { txnId: true } } },
          orderBy: { createdAt: "desc" }
        }),
        prisma.review.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] }),
        prisma.page.findMany({
          include: { _count: { select: { sections: true } } },
          orderBy: [{ slug: "asc" }]
        }),
        ensurePaymentSettings()
      ]);
      // Still ensure core CMS page shells exist (Services/About/Contact/Blog).
      const pageSeeds = [
        {
          title: "Services",
          slug: "services",
          status: "PUBLISHED",
          seoTitle: "Computer & Laptop Services Jaipur | SKYPC",
          seoDescription: "Doorstep computer, laptop, printer, CCTV and AMC services in Jaipur."
        },
        {
          title: "About",
          slug: "about",
          status: "PUBLISHED",
          seoTitle: "About SKYPC Jaipur",
          seoDescription: "SKYPC doorstep IT service from Durgapura, Jaipur."
        },
        {
          title: "Contact",
          slug: "contact",
          status: "PUBLISHED",
          seoTitle: "Contact SKYPC Jaipur",
          seoDescription: "Call or WhatsApp SKYPC for doorstep repair in Jaipur."
        },
        {
          title: "Blog",
          slug: "blog",
          status: "PUBLISHED",
          seoTitle: "Jaipur Tech Guides & Repair Tips | SKYPC Blog",
          seoDescription: "Laptop repair, CCTV, Wi-Fi and AMC guides from SKYPC technicians in Jaipur."
        }
      ];
      for (const page of pageSeeds) {
        const exists = await prisma.page.findUnique({ where: { slug: page.slug } });
        if (!exists) {
          await prisma.page.create({
            data: {
              ...page,
              publishedAt: new Date(),
              sections: {
                create: [
                  {
                    type: "content",
                    title: page.title,
                    sortOrder: 1,
                    visible: true,
                    contentJson: JSON.stringify({ body: `${page.title} page managed from SKYPC CMS.` })
                  }
                ]
              }
            }
          });
        }
      }
      const pagesFresh = await prisma.page.findMany({
        include: { _count: { select: { sections: true } } },
        orderBy: [{ slug: "asc" }]
      });
      return { payments, refunds, reviews, banners, pages: pagesFresh.length ? pagesFresh : pages, settings };
    }

    if (canSeedDemo && (await prisma.payment.count()) === 0) {
      const orders = await prisma.order.findMany({ take: 4, orderBy: { createdAt: "desc" } });
      for (let i = 0; i < orders.length; i += 1) {
        const order = orders[i];
        await prisma.payment.create({
          data: {
            txnId: `pay_${Date.now()}_${i + 1}`,
            orderId: order.id,
            amount: order.totalAmount || "₹0",
            method: i % 2 === 0 ? "UPI" : "CARD",
            status: order.paymentStatus === "PAID" ? "SUCCESS" : "PENDING",
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            notes: order.paymentStatus === "PAID" ? "Captured" : "Awaiting payment"
          }
        });
      }
    }

    if (canSeedDemo && (await prisma.refund.count()) === 0) {
      const success = await prisma.payment.findFirst({ where: { status: "SUCCESS" } });
      if (success) {
        await prisma.refund.create({
          data: {
            paymentId: success.id,
            amount: "₹499",
            reason: "Partial refund — missing accessory",
            status: "PENDING"
          }
        });
      }
    }

    if (canSeedDemo && (await prisma.review.count()) === 0) {
      const reviews = [
        {
          customerName: "Rahul Sharma",
          rating: 5,
          comment: "Laptop screen replacement done at home same day. Clean work.",
          about: "Laptop Services",
          status: "PUBLISHED"
        },
        {
          customerName: "Neha Verma",
          rating: 5,
          comment: "CCTV install for the shop was neat and phone viewing works.",
          about: "CCTV Services",
          status: "PUBLISHED"
        },
        {
          customerName: "Amit Singh",
          rating: 4,
          comment: "Wi-Fi was dropping — router setup fixed it. Came on time.",
          about: "Wifi Services",
          status: "PUBLISHED"
        },
        {
          customerName: "Priya Jain",
          rating: 5,
          comment: "Battery change for HP laptop, fair price, explained first.",
          about: "Laptop Battery",
          status: "DRAFT"
        }
      ];
      for (const row of reviews) {
        await prisma.review.create({ data: row });
      }
    }

    // Demo banners only on a true fresh install — never after admin deletes.
    if (canSeedDemo && (await prisma.banner.count()) === 0) {
      const banners = [
        {
          title: "Doorstep laptop repair",
          imageUrl: "/images/laptop-repair.jpg",
          href: "/book",
          placement: "home",
          sortOrder: 1,
          status: "PUBLISHED"
        },
        {
          title: "CCTV for home & shop",
          imageUrl: "/images/cctv-install.jpg",
          href: "/book",
          placement: "home",
          sortOrder: 2,
          status: "PUBLISHED"
        },
        {
          title: "Computer AMC Jaipur",
          imageUrl: "/images/computer-amc.jpg",
          href: "/services",
          placement: "services",
          sortOrder: 3,
          status: "PUBLISHED"
        }
      ];
      for (const row of banners) {
        await prisma.banner.create({ data: row });
      }
    }

    const pageSeeds = [
      {
        title: "Services",
        slug: "services",
        status: "PUBLISHED",
        seoTitle: "Computer & Laptop Services Jaipur | SKYPC",
        seoDescription: "Doorstep computer, laptop, printer, CCTV and AMC services in Jaipur."
      },
      {
        title: "About",
        slug: "about",
        status: "PUBLISHED",
        seoTitle: "About SKYPC Jaipur",
        seoDescription: "SKYPC doorstep IT service from Durgapura, Jaipur."
      },
      {
        title: "Contact",
        slug: "contact",
        status: "PUBLISHED",
        seoTitle: "Contact SKYPC Jaipur",
        seoDescription: "Call or WhatsApp SKYPC for doorstep repair in Jaipur."
      },
      {
        title: "Blog",
        slug: "blog",
        status: "PUBLISHED",
        seoTitle: "Jaipur Tech Guides & Repair Tips | SKYPC Blog",
        seoDescription: "Laptop repair, CCTV, Wi-Fi and AMC guides from SKYPC technicians in Jaipur."
      }
    ];
    for (const page of pageSeeds) {
      const exists = await prisma.page.findUnique({ where: { slug: page.slug } });
      if (!exists) {
        await prisma.page.create({
          data: {
            ...page,
            publishedAt: new Date(),
            sections: {
              create: [
                {
                  type: "content",
                  title: page.title,
                  sortOrder: 1,
                  visible: true,
                  contentJson: JSON.stringify({ body: `${page.title} page managed from SKYPC CMS.` })
                }
              ]
            }
          }
        });
      }
    }

    // Extra sample customers only on fresh install — never top-up after deletes.
    if (canSeedDemo && (await prisma.customer.count()) < 3) {
      const extras = [
        { phone: "9876501234", name: "Neha Verma", email: "neha@example.com", address: "Malviya Nagar, Jaipur" },
        { phone: "9988776655", name: "Priya Jain", email: "priya@example.com", address: "Vaishali Nagar, Jaipur" }
      ];
      for (const row of extras) {
        const exists = await prisma.customer.findUnique({ where: { phone: row.phone } });
        if (!exists) await prisma.customer.create({ data: row });
      }
    }

    const [payments, refunds, reviews, banners, pages, settings] = await Promise.all([
      prisma.payment.findMany({
        include: { order: { select: { orderNumber: true } } },
        orderBy: { createdAt: "desc" }
      }),
      prisma.refund.findMany({
        include: { payment: { select: { txnId: true } } },
        orderBy: { createdAt: "desc" }
      }),
      prisma.review.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] }),
      prisma.page.findMany({
        include: { _count: { select: { sections: true } } },
        orderBy: [{ slug: "asc" }]
      }),
      ensurePaymentSettings()
    ]);

    return { payments, refunds, reviews, banners, pages, settings };
  } catch (error) {
    console.error("commerce extras ensure failed", error);
    return { payments: [], refunds: [], reviews: [], banners: [], pages: [], settings: null };
  }
}
