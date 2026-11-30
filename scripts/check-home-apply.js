const { PrismaClient } = require("@prisma/client");
const { readLegacy } = require("../lib/legacy.js");
const { applyHomepageToHtml } = require("../lib/homepage.js");
const { parseJson } = require("../lib/cms.js");

async function main() {
  const prisma = new PrismaClient();
  const page = await prisma.page.findUnique({
    where: { slug: "home" },
    include: { sections: { orderBy: { sortOrder: "asc" } } }
  });
  console.log("status", page.status);
  const mapped = {
    ...page,
    sections: page.sections.map((s) => ({ ...s, content: parseJson(s.contentJson, {}) }))
  };
  const hero = mapped.sections.find((s) => s.type === "hero");
  console.log(
    "hero slides",
    JSON.stringify((hero?.content?.slides || []).map((s) => ({ kicker: s.kicker, heading: s.heading })))
  );
  const legacy = readLegacy("index.html");
  const html = applyHomepageToHtml(legacy.html, mapped);
  console.log("applied title", (html.match(/hero-cats-title">([^<]+)/) || [])[1]);
  console.log(
    "applied kickers",
    [...html.matchAll(/hero-slide-kicker">([^<]+)/g)].map((m) => m[1])
  );
  console.log(
    "applied headings",
    [...html.matchAll(/class="hero-slide-copy">[\s\S]*?<h2>([^<]+)/g)].map((m) => m[1])
  );
  const services = mapped.sections.find((s) => s.type === "services");
  console.log("services title cms", services?.content?.title);
  console.log("services title html", (html.match(/data-edit="services.title"[^>]*>([^<]+)/) || [])[1]);
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
