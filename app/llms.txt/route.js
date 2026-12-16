import { buildLlmsTxt } from "@/lib/llms-txt";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600"
    }
  });
}
