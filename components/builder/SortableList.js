"use client";

import { useRef, useState } from "react";

function reorder(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export default function SortableList({
  items,
  getId,
  onReorder,
  renderItem,
  className = "",
  handleLabel = "Drag to reorder",
  showButtons = true
}) {
  const itemRefs = useRef(new Map());
  const drag = useRef(null);
  const [activeId, setActiveId] = useState(null);
  const [overIndex, setOverIndex] = useState(-1);
  const [ghost, setGhost] = useState(null);

  function clearListeners(state) {
    if (!state) return;
    window.removeEventListener("mousemove", state.onMove);
    window.removeEventListener("mouseup", state.onUp);
    window.removeEventListener("pointermove", state.onMove);
    window.removeEventListener("pointerup", state.onUp);
    window.removeEventListener("pointercancel", state.onUp);
  }

  function finishDrag(toIndex) {
    const state = drag.current;
    if (!state) return;
    const from = state.from;
    const to = typeof toIndex === "number" ? toIndex : state.over;
    clearListeners(state);
    drag.current = null;
    setActiveId(null);
    setGhost(null);
    setOverIndex(-1);
    document.body.classList.remove("hb-dragging");
    if (to !== from && to >= 0) onReorder(reorder(items, from, to));
  }

  function startDrag(event, index, id, label) {
    if (event.button != null && event.button !== 0) return;
    if (drag.current) return;
    event.preventDefault();
    event.stopPropagation();

    const row = itemRefs.current.get(index);
    const rect = row?.getBoundingClientRect();

    const onMove = (moveEvent) => {
      const current = drag.current;
      if (!current) return;
      moveEvent.preventDefault?.();

      const clientX = moveEvent.clientX;
      const clientY = moveEvent.clientY;
      setGhost({
        x: current.originX + (clientX - current.startX),
        y: current.originY + (clientY - current.startY),
        width: current.width,
        height: current.height,
        label: current.label
      });

      let bestIndex = current.from;
      let bestDist = Number.POSITIVE_INFINITY;
      itemRefs.current.forEach((node, rowIndex) => {
        if (!node) return;
        const box = node.getBoundingClientRect();
        const mid = box.top + box.height / 2;
        const dist = Math.abs(clientY - mid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIndex = rowIndex;
        }
      });

      current.over = bestIndex;
      setOverIndex(bestIndex);
    };

    const onUp = () => {
      const current = drag.current;
      finishDrag(current ? current.over : index);
    };

    drag.current = {
      from: index,
      over: index,
      id,
      label,
      startX: event.clientX,
      startY: event.clientY,
      originX: rect ? rect.left : event.clientX,
      originY: rect ? rect.top : event.clientY,
      width: rect ? rect.width : 240,
      height: rect ? rect.height : 48,
      onMove,
      onUp
    };

    setActiveId(id);
    setOverIndex(index);
    setGhost({
      x: rect ? rect.left : event.clientX,
      y: rect ? rect.top : event.clientY,
      width: rect ? rect.width : 240,
      height: rect ? rect.height : 48,
      label
    });
    document.body.classList.add("hb-dragging");

    window.addEventListener("mousemove", onMove, { passive: false });
    window.addEventListener("mouseup", onUp);
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function moveByButtons(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    onReorder(reorder(items, index, target));
  }

  return (
    <>
      <ul className={`hb-sortable ${className}`.trim()}>
        {items.map((item, index) => {
          const id = getId(item, index);
          const label =
            item?.title ||
            item?.heading ||
            item?.kicker ||
            item?.question ||
            item?.name ||
            `Item ${index + 1}`;
          return (
            <li
              key={id}
              ref={(node) => {
                if (node) itemRefs.current.set(index, node);
                else itemRefs.current.delete(index);
              }}
              className={[
                "hb-sortable-item",
                activeId === id ? "is-dragging" : "",
                overIndex === index && activeId && activeId !== id ? "is-over" : ""
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="hb-drag-tools">
                <div
                  className="hb-drag-handle"
                  role="button"
                  tabIndex={0}
                  title={handleLabel}
                  aria-label={handleLabel}
                  onPointerDown={(event) => startDrag(event, index, id, String(label))}
                >
                  <span />
                  <span />
                  <span />
                  <em>Drag</em>
                </div>
                {showButtons ? (
                  <div className="hb-move-btns">
                    <button
                      type="button"
                      className="hb-move-btn"
                      disabled={index === 0}
                      title="Move up"
                      onClick={() => moveByButtons(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="hb-move-btn"
                      disabled={index === items.length - 1}
                      title="Move down"
                      onClick={() => moveByButtons(index, 1)}
                    >
                      ↓
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="hb-sortable-body">{renderItem(item, index)}</div>
            </li>
          );
        })}
      </ul>

      {ghost ? (
        <div
          className="hb-drag-ghost"
          style={{
            transform: `translate(${ghost.x}px, ${ghost.y}px)`,
            width: Math.max(ghost.width, 200),
            minHeight: Math.max(ghost.height, 44)
          }}
        >
          <strong>{ghost.label}</strong>
          <span>Release to drop</span>
        </div>
      ) : null}
    </>
  );
}
