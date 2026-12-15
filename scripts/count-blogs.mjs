import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
const t = await p.blogPost.count();
const pub = await p.blogPost.count({ where: { status: "PUBLISHED" } });
const sample = await p.blogPost.findMany({
  where: { status: "PUBLISHED" },
  orderBy: { publishedAt: "desc" },
  take: 8,
  select: { slug: true, title: true }
});
console.log({ total: t, published: pub, sample });
await p.$disconnect();
