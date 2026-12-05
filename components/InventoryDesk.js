"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export default function InventoryDesk({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => setItems(initialItems), [initialItems]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.name, item.sku, item.category?.name, item.brand?.name].join(" ").toLowerCase().includes(needle)
    );
  }, [items, q]);

  const lowStock = items.filter((item) => Number(item.stock) <= 10).length;

  async function updateStock(item, stock) {
    setBusyId(item.id);
    setError("");
    setMessage("");
    const response = await fetch("/api/cms/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...item,
        stock: Number(stock) || 0
      })
    });
    const data = await response.json();
    setBusyId("");
    if (!response.ok) {
      setError(data.error || "Stock update failed");
      return;
    }
    setItems((prev) => prev.map((row) => (row.id === data.item.id ? data.item : row)));
    setMessage(`Updated stock for ${data.item.name}`);
    router.refresh();
  }

  return (
    <div className="cms-blog-desk">
      <div className="cms-stat-row">
        <article className="cms-mini-stat">
          <span>SKUs</span>
          <strong>{items.length}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Units</span>
          <strong>{items.reduce((sum, row) => sum + (Number(row.stock) || 0), 0)}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Low stock (≤10)</span>
          <strong>{lowStock}</strong>
        </article>
        <article className="cms-mini-stat">
          <span>Showing</span>
          <strong>{filtered.length}</strong>
        </article>
      </div>

      <article className="cms-card cms-card-flush">
        <div className="cms-table-toolbar">
          <p className="cms-muted" style={{ margin: 0, fontWeight: 700 }}>
            Stock by product
          </p>
          <div className="cms-table-toolbar-right">
            <input type="search" placeholder="Search inventory…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {message ? <p className="cms-success cms-inline-note">{message}</p> : null}
        {error ? <p className="cms-error cms-inline-note">{error}</p> : null}
        <div className="cms-table-wrap cms-table-wrap-flush">
          <table className="cms-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Stock</th>
                <th style={{ textAlign: "right" }}>Update</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="cms-empty">No inventory rows. Add products first.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.sku || "—"}</td>
                    <td>{item.category?.name || "—"}</td>
                    <td>
                      <span className={`cms-pill ${Number(item.stock) <= 10 ? "warn" : "ok"}`}>{item.stock}</span>
                    </td>
                    <td>
                      <div className="cms-table-actions" style={{ justifyContent: "flex-end" }}>
                        <input
                          type="number"
                          defaultValue={item.stock}
                          style={{ width: 88, minHeight: 34 }}
                          onBlur={(e) => {
                            const next = Number(e.target.value);
                            if (Number.isFinite(next) && next !== Number(item.stock)) updateStock(item, next);
                          }}
                          disabled={busyId === item.id}
                        />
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
