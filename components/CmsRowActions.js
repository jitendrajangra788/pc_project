"use client";

import Link from "next/link";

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

function ActionButton({
  as = "button",
  href,
  target,
  rel,
  className,
  title,
  disabled,
  onClick,
  children
}) {
  if (as === "link" && href) {
    return (
      <Link className={className} href={href} title={title} aria-label={title} onClick={onClick}>
        {children}
      </Link>
    );
  }
  if (as === "a" && href) {
    return (
      <a
        className={className}
        href={href}
        target={target}
        rel={rel || (target === "_blank" ? "noreferrer" : undefined)}
        title={title}
        aria-label={title}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={className} title={title} aria-label={title} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

/**
 * Compact square row actions: View / Edit / Delete (+ optional Confirm).
 * Matches the admin ACTIONS column (eye / pencil / red trash).
 */
export default function CmsRowActions({
  onView,
  viewHref,
  viewTarget,
  onEdit,
  editHref,
  onDelete,
  onConfirm,
  viewLabel = "View",
  editLabel = "Edit",
  deleteLabel = "Delete",
  confirmLabel = "Confirm",
  showConfirm = false,
  disabled = false,
  children
}) {
  const showView = Boolean(onView || viewHref);
  const showEdit = Boolean(onEdit || editHref);

  return (
    <div className="cms-row-actions" role="group" aria-label="Row actions">
      {showView ? (
        <ActionButton
          as={viewHref ? (viewTarget === "_blank" ? "a" : "link") : "button"}
          href={viewHref}
          target={viewTarget}
          className="cms-row-action"
          title={viewLabel}
          disabled={disabled}
          onClick={onView}
        >
          <Icon name="view" />
        </ActionButton>
      ) : null}
      {showConfirm && onConfirm ? (
        <ActionButton className="cms-row-action is-confirm" title={confirmLabel} disabled={disabled} onClick={onConfirm}>
          <Icon name="confirm" />
        </ActionButton>
      ) : null}
      {showEdit ? (
        <ActionButton
          as={editHref ? "link" : "button"}
          href={editHref}
          className="cms-row-action"
          title={editLabel}
          disabled={disabled}
          onClick={onEdit}
        >
          <Icon name="edit" />
        </ActionButton>
      ) : null}
      {onDelete ? (
        <ActionButton className="cms-row-action is-danger" title={deleteLabel} disabled={disabled} onClick={onDelete}>
          <Icon name="delete" />
        </ActionButton>
      ) : null}
      {children}
    </div>
  );
}
