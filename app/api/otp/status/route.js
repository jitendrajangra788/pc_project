import { isMsg91Configured } from "@/lib/msg91";

export async function GET() {
  return Response.json({
    ok: true,
    configured: isMsg91Configured()
  });
}
