import { listEnabledRedirectMap } from "@/lib/seo-automation";

export const revalidate = 60;

export async function GET() {
  let map = {};
  try {
    map = await Promise.race([
      listEnabledRedirectMap(),
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error("redirect-map timeout")), 2500);
      })
    ]);
  } catch {
    map = {};
  }
  return Response.json(
    { map },
    {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600"
      }
    }
  );
}
