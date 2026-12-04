import fs from "fs";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    let k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (!(k in process.env)) process.env[k] = v;
  }
}

loadEnv(".env");
loadEnv(".env.local");

const phone = "9694184427";
const password = "123456";
const prisma = new PrismaClient();

try {
  const passwordHash = await bcrypt.hash(password, 10);
  const customer = await prisma.customer.upsert({
    where: { phone },
    update: {
      passwordHash,
      name: "Local Test"
    },
    create: {
      phone,
      name: "Local Test",
      passwordHash,
      address: "Durgapura, Jaipur",
      pincode: "302018"
    }
  });
  console.log("LOCAL_CUSTOMER_OK", customer.phone, "password", password);
} finally {
  await prisma.$disconnect();
}
