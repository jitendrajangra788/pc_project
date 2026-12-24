import fs from "fs";
import path from "path";

const blogFiles = {
  "laptop-repair-jaipur": "blog/laptop-repair-jaipur.html",
  "cctv-installation-jaipur": "blog/cctv-installation-jaipur.html",
  "computer-amc-jaipur": "blog/computer-amc-jaipur.html",
  "slow-wifi-jaipur": "blog/slow-wifi-jaipur.html"
};

const SITE_SECTIONS = [
  "services",
  "products",
  "book",
  "about",
  "contact",
  "amc",
  "faqs",
  "blog",
  "privacy",
  "terms",
  "refund",
  "coming-soon",
  "account",
  "admin",
  "partner"
];

function decode(text) {
  return String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, "\"");
}

/** Force root-absolute paths so /laptop-repair/... deep links do not break assets/nav. */
export function rewriteLegacyPaths(html, file = "") {
  let next = String(html || "");

  // Static folders (css/js/images) — both ../folder/ and folder/
  next = next.replace(/(src|href|poster)="(?:\.\.\/)+(images|css|js)\//gi, '$1="/$2/');
  next = next.replace(/(src|href|poster)="(?:\.\/)?(images|css|js)\//gi, '$1="/$2/');
  next = next.replace(/(?:url\(|srcset=")(?:\.\.\/)+(images)\//gi, (match) =>
    match.replace(/(?:\.\.\/)+images\//g, "/images/")
  );

  // Home links
  next = next.replace(/\.\.\/index\.html/g, "/");
  next = next.replace(/href="(?:\.\/)?index\.html(#[^"]*)?"/g, (match, hash) => {
    if (file.startsWith("blog/")) return 'href="/blog' + (hash || "") + '"';
    if (file.startsWith("services/")) return 'href="/services' + (hash || "") + '"';
    if (file.startsWith("book/")) return 'href="/book' + (hash || "") + '"';
    if (file.startsWith("about/")) return 'href="/about' + (hash || "") + '"';
    if (file.startsWith("contact/")) return 'href="/contact' + (hash || "") + '"';
    if (file.startsWith("amc/")) return 'href="/amc' + (hash || "") + '"';
    if (file.startsWith("faqs/")) return 'href="/faqs' + (hash || "") + '"';
    if (file.startsWith("coming-soon/")) return 'href="/coming-soon' + (hash || "") + '"';
    return 'href="/' + (hash || "") + '"';
  });

  if (file.startsWith("blog/")) {
    next = next.replace(/href="([a-z0-9-]+)\.html(#[^"]*)?"/g, 'href="/blog/$1$2"');
  }

  // Section index pages
  for (const section of SITE_SECTIONS) {
    const re = new RegExp(`href="(?:\\.\\.\\/)*(?:\\.\\/)?${section}\\/index\\.html(#[^"]*)?"`, "gi");
    next = next.replace(re, `href="/${section}$1"`);
    const bare = new RegExp(`href="(?:\\.\\.\\/)*(?:\\.\\/)?${section}\\/?(#[^"]*)?"`, "gi");
    next = next.replace(bare, (_m, hash) => `href="/${section}${hash || ""}"`);
  }

  next = next.replace(/href="(?:\.\.\/)*blog\/([a-z0-9-]+)\.html(#[^"]*)?"/gi, 'href="/blog/$1$2"');
  next = next.replace(/href="admin\/index\.html"/gi, 'href="/admin"');

  // Strip legacy boot scripts — Next SiteFrame loads JS as a module.
  next = next.replace(/<script\s+src="[^"]*"><\/script>/gi, "");
  next = next.replace(/<script\s+type="module">[\s\S]*?<\/script>/gi, "");

  // Prefer no trailing slash on internal links (avoids 308 slash mismatch crawl noise).
  next = next.replace(/href="(\/[^"#?]*)\/"/g, 'href="$1"');
  next = next.replace(/href="(\/[^"#?]*)\/(#|\?)/g, 'href="$1$2"');
  return next;
}

const FOOTER_CONTACT_HTML =
  '<p class="footer-contact">Call / WhatsApp: <a href="tel:+919024683436">+91 9024683436</a> · Doorstep computer, laptop, printer &amp; CCTV service in Durgapura, Jaipur</p>';

/** Plain-HTML phone line in every footer, so no-JS crawlers can read and cite it. */
function injectFooterContact(html) {
  if (html.includes('class="footer-contact"')) return html;
  return html.replace(/(<p\b[^>]*>\s*©\s*<span id="year">)/i, `${FOOTER_CONTACT_HTML}$1`);
}

function rewrite(html, file) {
  return injectFooterContact(rewriteLegacyPaths(html, file));
}

export function readLegacy(file) {
  const fullPath = path.join(process.cwd(), file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Legacy HTML missing: ${file}`);
  }
  const raw = fs.readFileSync(fullPath, "utf8");
  const title = decode((raw.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "SKYPC");
  const description = decode((raw.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
  const jsonld = [...raw.matchAll(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g)].join("\n");
  const bodyMatch = raw.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  const body = bodyMatch ? bodyMatch[1] : "";
  return {
    title: title.trim(),
    description: description.trim(),
    html: rewrite(jsonld + body, file)
  };
}

export function safeReadLegacy(file) {
  try {
    return readLegacy(file);
  } catch (error) {
    console.error("legacy html read failed", file, error);
    return {
      title: "SKYPC",
      description: "On-site computer, laptop, printer, CCTV and AMC service in Jaipur.",
      html: `<main style="min-height:50vh;display:grid;place-items:center;padding:24px;text-align:center;font-family:Manrope,sans-serif"><div><h1>SKYPC</h1><p>Site content is temporarily unavailable. Please refresh in a moment.</p><p><a href="/" style="color:#125bd4;font-weight:800">Open homepage</a></p></div></main>`
    };
  }
}

export function blogSlugs() {
  return Object.keys(blogFiles);
}

export function readBlog(slug) {
  const file = blogFiles[slug];
  if (!file) return null;
  return readLegacy(file);
}
