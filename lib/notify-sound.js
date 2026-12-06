/** Short UI beep for booking / admin notifications (client-only). */
export function playNotifySound(kind = "info") {
  if (typeof window === "undefined") return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const tones =
      kind === "cancel"
        ? [220, 180]
        : kind === "done"
          ? [520, 660]
          : kind === "assigned"
            ? [440, 520]
            : [380, 480];
    tones.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02 + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18 + index * 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + index * 0.08);
      osc.stop(now + 0.22 + index * 0.1);
    });
    window.setTimeout(() => {
      try {
        ctx.close();
      } catch {
        /* ignore */
      }
    }, 600);
  } catch {
    /* ignore autoplay / audio errors */
  }
}

export function notifyLabelForStatus(status) {
  const key = String(status || "").toUpperCase();
  if (key === "CANCELLED") return { title: "Order cancelled", kind: "cancel" };
  if (key === "DONE") return { title: "Work done", kind: "done" };
  if (key === "ASSIGNED") return { title: "Technician assigned", kind: "assigned" };
  if (key === "NEW") return { title: "New booking", kind: "info" };
  return { title: `Status: ${key || "update"}`, kind: "info" };
}
