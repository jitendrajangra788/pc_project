const { PrismaClient } = require("@prisma/client");

async function main() {
  const marker = `PUBLISH-OK-${Date.now()}`;
  const prisma = new PrismaClient();
  const page = await prisma.page.findUnique({
    where: { slug: "home" },
    include: { sections: { orderBy: { sortOrder: "asc" } } }
  });
  const hero = page.sections.find((s) => s.type === "hero");
  const content = JSON.parse(hero.contentJson || "{}");
  content.title = marker;
  if (Array.isArray(content.slides) && content.slides[0]) {
    content.slides[0].heading = `${marker}-SLIDE`;
    content.slides[0].kicker = `${marker}-KICKER`;
  }
  await prisma.pageSection.update({
    where: { id: hero.id },
    data: { contentJson: JSON.stringify(content) }
  });
  await prisma.page.update({
    where: { id: page.id },
    data: { status: "PUBLISHED", publishedAt: new Date() }
  });
  console.log(marker);
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
