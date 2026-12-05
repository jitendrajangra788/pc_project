"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ServicesTable({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.name, item.slug, item.shortDescription, item.status, item.category?.name]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [items, q]);

  async function remove(id) {
    if (!window.confirm("Delete this service?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/services?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setItems((prev) => prev.filter((row) => row.id !== id));
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            {filtered.length} service{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input
              type="search"
              placeholder="Search services…"
              value={q}
              onChange={(event) => setQ(event.target.value)}
            />
            <Link className="cms-btn cms-btn-primary" href="/admin/services/new">
              + Add Service
            </Link>
          </div>
        </div>
        {error ? <p className="cms-error cms-inline-note">{error}</p> : null}

      <div className="cms-table-wrap cms-table-wrap-flush">
        <table className="cms-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th>Homepage</th>
              <th>Order</th>
              <th style={{ textAlign: "right" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <div className="cms-empty">No services found.</div>
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="cms-table-product">
                      {item.imageUrl || item.iconUrl ? (
                        <img
                          className="cms-table-thumb"
                          src={item.imageUrl || item.iconUrl}
                          alt=""
                        />
                      ) : (
                        <span className="cms-table-thumb" />
                      )}
                      <div>
                        <strong>{item.name}</strong>
                        <span>/{item.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td>{item.category?.name || "—"}</td>
                  <td>{item.startingPrice || "—"}</td>
                  <td>
                    <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <span className={`cms-pill ${item.showOnHomepage !== false ? "ok" : "muted"}`}>
                      {item.showOnHomepage !== false ? "Yes" : "No"}
                    </span>
                  </td>
                  <td>{item.sortOrder ?? 0}</td>
                  <td>
                    <div className="cms-table-actions">
                      <Link
                        className="cms-btn cms-btn-ghost"
                        style={{ minHeight: 34, padding: "0 10px" }}
                        href={`/admin/services/${item.id}`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="cms-btn cms-btn-danger"
                        style={{ minHeight: 34, padding: "0 10px" }}
                        disabled={busy}
                        onClick={() => remove(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </article>
    </div>
  );
}
