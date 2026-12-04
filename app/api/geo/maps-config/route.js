import { getGoogleMapsApiKey } from "@/lib/google-maps";

export async function GET() {
  const key = getGoogleMapsApiKey();
  if (!key) {
    return Response.json(
      { ok: false, error: "Google Maps API key is not configured." },
      { status: 503 }
    );
  }
  return Response.json({
    ok: true,
    // Maps JavaScript API keys are designed to be used in the browser.
    // Restrict this key by HTTP referrer (skypc.in / localhost) in Google Cloud Console.
    key
  });
}
