"use client";

function Icon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.9",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    width: 18,
    height: 18
  };
  if (name === "view") {
    return (
      <svg {...common}>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  if (name === "edit") {
    return (
      <svg {...common}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    );
  }
  if (name === "delete") {
    return (
      <svg {...common}>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v6M14 11v6" />
      </svg>
    );
  }
  if (name === "confirm") {
    return (
      <svg {...common}>
        <path d="M20 6 9 17l-5-5" />
      </svg>
    );
  }
  return null;
}

/**
 * Compact square row actions: View / Edit / Delete (+ optional Confirm).
 */
export default function CmsRowActions({
  onView,
  onEdit,
  onDelete,
  onConfirm,
  viewLabel = "Preview",
  editLabel = "Edit",
  deleteLabel = "Delete",
  confirmLabel = "Confirm",
  showConfirm = false,
  disabled = false
}) {
  return (
    <div className="cms-row-actions" role="group" aria-label="Row actions">
      {onView ? (
        <button type="button" className="cms-row-action" title={viewLabel} aria-label={viewLabel} disabled={disabled} onClick={onView}>
          <Icon name="view" />
        </button>
      ) : null}
      {showConfirm && onConfirm ? (
        <button
          type="button"
          className="cms-row-action is-confirm"
          title={confirmLabel}
          aria-label={confirmLabel}
          disabled={disabled}
          onClick={onConfirm}
        >
          <Icon name="confirm" />
        </button>
      ) : null}
      {onEdit ? (
        <button type="button" className="cms-row-action" title={editLabel} aria-label={editLabel} disabled={disabled} onClick={onEdit}>
          <Icon name="edit" />
        </button>
      ) : null}
      {onDelete ? (
        <button
          type="button"
          className="cms-row-action is-danger"
          title={deleteLabel}
          aria-label={deleteLabel}
          disabled={disabled}
          onClick={onDelete}
        >
          <Icon name="delete" />
        </button>
      ) : null}
    </div>
  );
}
