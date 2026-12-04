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
              <img src="/images/logo.png" alt="" />
              <span>
                <strong>SKYPC</strong>
                <small>Admin</small>
              </span>
            </div>
            <div className="cms-login-copy">
              <p className="cms-login-eyebrow">Partner desk</p>
              <h1>Loading sign-in…</h1>
            </div>
          </aside>
          <div className="cms-login-panel">
            <div className="cms-login-card">
              <h1>Welcome back</h1>
              <p className="cms-login-lead">Preparing the login form…</p>
            </div>
          </div>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
