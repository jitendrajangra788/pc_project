import { getRobotsTxt } from "@/lib/seo-automation";

export const dynamic = "force-dynamic";

export async function GET() {
  const body = await getRobotsTxt();
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=300"
    }
  });
}
