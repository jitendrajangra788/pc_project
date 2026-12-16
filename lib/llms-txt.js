import { SITE_URL } from "./site";

/** LLM-friendly site map — https://llmstxt.org/ */
export function buildLlmsTxt() {
  const base = SITE_URL.replace(/\/$/, "");
  return `# SKYPC

> SKYPC is a Jaipur tech business for doorstep laptop and computer service, CCTV, printers, AMC, and a retail shop for laptops, parts, and accessories.

Base URL: ${base}/

SKYPC serves homes, shops, and offices in Jaipur (base: Durgapura). Customers can book doorstep visits, browse services, shop products, and read local tech guides on the blog.

## Main pages

- [Home](${base}/): Booking entry and overview of SKYPC services in Jaipur
- [Services](${base}/services): Laptop, computer, Apple/Mac, CCTV, printer, Wi‑Fi, AMC, custom PC
- [Products](${base}/products): Laptops, parts, CCTV kits, printers, and accessories for sale
- [Book a service](${base}/book): Schedule a doorstep or workshop visit
- [AMC](${base}/amc): Annual maintenance plans
- [About](${base}/about): Company background and how SKYPC works
- [Contact](${base}/contact): Phone, WhatsApp, and location
- [FAQs](${base}/faqs): Common questions
- [Blog](${base}/blog): Guides and tips for Jaipur customers

## Discovery

- [Sitemap](${base}/sitemap.xml): Full list of public URLs for crawlers
- [Robots](${base}/robots.txt): Crawl rules for bots
- [RSS](${base}/rss.xml): Blog feed

## Notes

- Canonical public site: ${base} (https://skypc.in redirects here)
- Partner / retail landing: https://admin.skypc.in (product sales landing)
- Do not treat /admin, /api, or /account as public documentation
`;
}
