import { readCustomerSession } from "@/lib/customer-session";

export async function GET() {
  const session = await readCustomerSession();
  if (!session) {
    return Response.json(
      { ok: true, customer: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  // Fast path: trust the signed httpOnly cookie. Avoid a Neon round-trip on every
  // header/account hydrate — profile/bookings already refresh richer fields.
  return Response.json(
    {
      ok: true,
      customer: {
        id: session.id,
        phone: session.phone,
        name: session.name || "",
        address: "",
        pincode: ""
      }
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
