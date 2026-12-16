import Link from "next/link";

export const metadata = {
  title: "Page not found | SKYPC",
  robots: { index: false, follow: true }
};

export default function NotFound() {
  return (
    <main style={{ minHeight: "60vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
      <div>
        <p style={{ color: "#125bd4", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>SKYPC</p>
        <h1 style={{ margin: "8px 0", fontFamily: "Outfit, Manrope, sans-serif" }}>Page not found</h1>
        <p style={{ color: "#66768c" }}>This page is not available. Go back to the homepage.</p>
        <p style={{ marginTop: 18 }}>
          <Link href="/" style={{ color: "#125bd4", fontWeight: 800 }}>
            Open homepage
          </Link>
        </p>
      </div>
    </main>
  );
}
