import { PrismaClient } from "@prisma/client";
import { readLegacy } from "../lib/legacy.js";
import { applyHomepageToHtml } from "../lib/homepage.js";
import { parseJson } from "../lib/cms.js";

const prisma = new PrismaClient();

try {
  const page = await prisma.page.findUnique({
    where: { slug: "home" },
    include: { sections: { orderBy: { sortOrder: "asc" } } }
  });
  console.log("page", page?.status, page?.sections?.length);
  const legacy = readLegacy("index.html");
  const home =
    page && page.status === "PUBLISHED"
      ? {
          ...page,
          sections: page.sections.map((s) => ({
            ...s,
            content: parseJson(s.contentJson, {})
          }))
        }
      : null;
  const html = home ? applyHomepageToHtml(legacy.html, home) : legacy.html;
  console.log("htmlLen", html.length);
} catch (error) {
  console.error("ERR", error);
} finally {
  await prisma.$disconnect();
}
