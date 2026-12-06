"use client";

/**
 * Shared admin status row — matches Services editor:
 * Status select + optional checkbox cards (Active / Homepage / …).
 */
export default function CmsStatusRow({
  status = "DRAFT",
  onStatusChange,
  options = [
    { value: "DRAFT", label: "DRAFT" },
    { value: "PUBLISHED", label: "PUBLISHED" },
    { value: "ARCHIVED", label: "ARCHIVED" }
  ],
  flags = []
}) {
  return (
    <div className="cms-status-row">
      <label className="cms-field cms-status-select">
        Status
        <select value={status || options[0]?.value || "DRAFT"} onChange={(e) => onStatusChange?.(e.target.value)}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
      {flags.map((flag) => (
        <label key={flag.key} className="cms-check-row">
          <input
            type="checkbox"
            checked={Boolean(flag.checked)}
            onChange={(e) => flag.onChange?.(e.target.checked)}
          />
          <span>{flag.label}</span>
        </label>
      ))}
    </div>
  );
}
