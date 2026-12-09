import { prisma } from "./prisma";
import { parseJson } from "./cms";

export function serializeOrder(row) {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail || "",
    address: row.address || "",
    status: row.status,
    paymentStatus: row.paymentStatus,
    totalAmount: row.totalAmount || "0",
    items: parseJson(row.itemsJson, []),
    notes: row.notes || "",
    customerId: row.customerId || null,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null
  };
}

function orderNumberFromIndex(index) {
  const stamp = new Date();
  const y = stamp.getFullYear().toString().slice(-2);
  const m = String(stamp.getMonth() + 1).padStart(2, "0");
  return `SKY-${y}${m}-${String(1000 + index)}`;
}

function allowDemoSeed() {
  // Never invent live commerce rows on Vercel / production.
  return process.env.NODE_ENV !== "production" && !process.env.VERCEL;
}

/** List orders; only seed demo rows in local/dev when the table is empty. */
export async function ensureSampleOrders() {
  try {
    const { isCmsDatabaseReady, getPrisma } = await import("./prisma");
    if (!isCmsDatabaseReady() || !getPrisma()) return [];

    const existing = await prisma.order.count();
    if (existing > 0 || !allowDemoSeed()) {
      return prisma.order.findMany({ orderBy: { createdAt: "desc" } });
    }

    const products = await prisma.product.findMany({
      take: 6,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }]
    });
    const customer = await prisma.customer.findFirst();

    const samples = [
      {
        customerName: customer?.name || "Rahul Sharma",
        customerPhone: customer?.phone || "9024683436",
        customerEmail: customer?.email || "rahul@example.com",
        address: customer?.address || "Durgapura, Jaipur",
        status: "NEW",
        paymentStatus: "PENDING",
        notes: "Doorstep delivery preferred after 5 PM",
        pick: [0, 2]
      },
      {
        customerName: "Neha Verma",
        customerPhone: "9694184427",
        customerEmail: "neha@example.com",
        address: "Malviya Nagar, Jaipur",
        status: "CONFIRMED",
        paymentStatus: "PAID",
        notes: "Call before dispatch",
        pick: [1, 4]
      },
      {
        customerName: "Amit Singh",
        customerPhone: "9876543210",
        customerEmail: "",
        address: "Tonk Road, Jaipur",
        status: "PACKED",
        paymentStatus: "PAID",
        notes: "",
        pick: [3]
      },
      {
        customerName: "Priya Jain",
        customerPhone: "9988776655",
        customerEmail: "priya@example.com",
        address: "Vaishali Nagar, Jaipur",
        status: "DELIVERED",
        paymentStatus: "PAID",
        notes: "Delivered with invoice",
        pick: [5, 2]
      }
    ];

    for (let index = 0; index < samples.length; index += 1) {
      const sample = samples[index];
      const chosen = sample.pick
        .map((i) => products[i])
        .filter(Boolean)
        .map((product) => ({
          productId: product.id,
          name: product.name,
          sku: product.sku || "",
          price: product.price || "",
          qty: 1
        }));

      if (!chosen.length && products[0]) {
        chosen.push({
          productId: products[0].id,
          name: products[0].name,
          sku: products[0].sku || "",
          price: products[0].price || "",
          qty: 1
        });
      }

      const totalAmount =
        chosen
          .map((item) => String(item.price || "").replace(/[^\d]/g, ""))
          .filter(Boolean)
          .reduce((sum, value) => sum + Number(value), 0) || 0;

      await prisma.order.create({
        data: {
          orderNumber: orderNumberFromIndex(index + 1),
          customerName: sample.customerName,
          customerPhone: sample.customerPhone,
          customerEmail: sample.customerEmail || null,
          address: sample.address || null,
          status: sample.status,
          paymentStatus: sample.paymentStatus,
          totalAmount: totalAmount ? `₹${totalAmount.toLocaleString("en-IN")}` : "—",
          itemsJson: JSON.stringify(chosen),
          notes: sample.notes || null,
          customerId: customer?.id || null
        }
      });
    }

    return prisma.order.findMany({ orderBy: { createdAt: "desc" } });
  } catch (error) {
    console.error("order ensure failed", error);
    return prisma.order.findMany({ orderBy: { createdAt: "desc" } }).catch(() => []);
  }
}
