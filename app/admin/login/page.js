import { Suspense } from "react";
import AdminLoginForm from "@/components/AdminLoginForm";
import "@/css/cms-admin.css";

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
            <div className="cms-login-brand-mark">
              <img src="/images/logo.jpg" alt="" />
              <span>
                <strong>SKYPC</strong>
                <small>Partner desk</small>
              </span>
            </div>
            <div className="cms-login-copy">
              <p className="cms-kicker" style={{ color: "rgba(255,255,255,0.7)", margin: 0 }}>
                Content & bookings
              </p>
              <h1>Loading sign-in…</h1>
            </div>
          </aside>
          <div className="cms-login-panel">
            <div className="cms-login-card">
              <h1>Welcome back</h1>
              <p>Preparing the login form…</p>
            </div>
          </div>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
