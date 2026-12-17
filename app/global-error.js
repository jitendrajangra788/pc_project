"use client";

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui,sans-serif", background: "#f4f7fb", color: "#0b2144" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
          <div style={{ maxWidth: 420, textAlign: "center" }}>
            <h1 style={{ fontSize: "1.35rem", margin: "0 0 8px" }}>SKYPC failed to load</h1>
            <p style={{ color: "#5b6b7c", margin: "0 0 16px" }}>
              A temporary client error occurred. Refresh to load the latest version.
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  reset();
                } catch {
                  window.location.reload();
                }
              }}
              style={{
                border: 0,
                borderRadius: 999,
                padding: "10px 18px",
                background: "#125bd4",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Refresh page
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
