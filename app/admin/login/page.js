import { Suspense } from "react";
import AdminLoginForm from "@/components/AdminLoginForm";

export const metadata = {
  title: "Admin login | SKYPC CMS",
  robots: { index: false, follow: false }
};

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="cms-login">
          <aside className="cms-login-visual" aria-hidden="true">
            <p className="cms-kicker" style={{ color: "rgba(255,255,255,0.7)" }}>
              SKYPC partner desk
            </p>
            <h1>Loading…</h1>
          </aside>
          <div className="cms-login-panel">
            <div className="cms-login-card">Loading sign-in…</div>
          </div>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
