"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SubServicesTable({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.name, item.slug, item.service?.name, item.status].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  async function remove(id) {
    if (!window.confirm("Delete this sub service?")) return;
    setBusy(true);
    setError("");
    const response = await fetch(`/api/cms/sub-services?id=${encodeURIComponent(id)}`, { method: "DELETE" });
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
            {filtered.length} sub service{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="cms-table-toolbar-right">
            <input
              type="search"
              placeholder="Search sub services…"
              value={q}
              onChange={(event) => setQ(event.target.value)}
            />
            <Link className="cms-btn cms-btn-primary" href="/admin/sub-services/new">
              + Add Sub Service
            </Link>
          </div>
        </div>
        {error ? <p className="cms-error cms-inline-note">{error}</p> : null}

      <div className="cms-table-wrap cms-table-wrap-flush">
        <table className="cms-table">
          <thead>
            <tr>
              <th>Sub service</th>
              <th>Parent</th>
              <th>Price</th>
              <th>Status</th>
              <th>Order</th>
              <th style={{ textAlign: "right" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="cms-empty">No sub services yet.</div>
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="cms-table-product">
                      {item.imageUrl ? <img className="cms-table-thumb" src={item.imageUrl} alt="" /> : <span className="cms-table-thumb" />}
                      <div>
                        <strong>{item.name}</strong>
                        <span>/{item.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td>{item.service?.name || "—"}</td>
                  <td>{item.price || "—"}</td>
                  <td>
                    <span className={`cms-pill ${item.status === "PUBLISHED" ? "ok" : "warn"}`}>{item.status}</span>
                  </td>
                  <td>{item.sortOrder ?? 0}</td>
                  <td>
                    <div className="cms-table-actions">
                      <Link
                        className="cms-btn cms-btn-ghost"
                        style={{ minHeight: 34, padding: "0 10px" }}
                        href={`/admin/sub-services/${item.id}`}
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
