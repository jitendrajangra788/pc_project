"use client";

export default function Error({ error, reset }) {
  return (
    <main style={{ minHeight: "60vh", display: "grid", placeItems: "center", padding: 24, fontFamily: "system-ui,sans-serif" }}>
      <div style={{ maxWidth: 420, textAlign: "center" }}>
        <h1 style={{ fontSize: "1.35rem", margin: "0 0 8px" }}>Something went wrong</h1>
        <p style={{ color: "#5b6b7c", margin: "0 0 16px" }}>
          {error?.digest ? `Error ${error.digest}. ` : ""}
          Please refresh — a new deploy may have updated the site.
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
  );
}
