import { listPublishedBrands } from "@/lib/brands";

export async function GET() {
  try {
    const items = await listPublishedBrands();
    return Response.json({ ok: true, items });
  } catch (error) {
    console.error("catalog brands failed", error);
    return Response.json({ ok: true, items: [] });
  }
}
