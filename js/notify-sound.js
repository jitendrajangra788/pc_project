/** Public-site notification ringtone (keep in sync with lib/notify-sound.js). */

let sharedCtx = null;

function getAudioContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx || sharedCtx.state === "closed") sharedCtx = new Ctx();
  return sharedCtx;
}

export async function unlockNotifySound() {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === "suspended") await ctx.resume();
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
    return ctx.state === "running";
  } catch {
    return false;
  }
}

function tone(ctx, { freq, start, duration, peak = 0.42, type = "sine" }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.025);
  gain.gain.linearRampToValueAtTime(peak * 0.55, start + duration * 0.45);
  gain.gain.linearRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function patternFor(kind) {
  if (kind === "cancel") {
    return [
      [340, 0.22, 0.08, 0.45, "triangle"],
      [260, 0.28, 0.1, 0.42, "triangle"],
      [200, 0.35, 0, 0.4, "sine"]
    ];
  }
  if (kind === "done") {
    return [
      [523, 0.16, 0.05, 0.42, "sine"],
      [659, 0.16, 0.05, 0.44, "sine"],
      [784, 0.28, 0.12, 0.46, "triangle"],
      [1046, 0.22, 0, 0.4, "sine"]
    ];
  }
  if (kind === "assigned") {
    return [
      [660, 0.18, 0.08, 0.44, "sine"],
      [880, 0.2, 0.1, 0.46, "triangle"],
      [660, 0.18, 0.08, 0.42, "sine"],
      [990, 0.26, 0, 0.44, "sine"]
    ];
  }
  return [
    [880, 0.2, 0.08, 0.48, "sine"],
    [1175, 0.22, 0.14, 0.5, "triangle"],
    [880, 0.2, 0.08, 0.46, "sine"],
    [1175, 0.22, 0.14, 0.48, "triangle"],
    [880, 0.18, 0.06, 0.42, "sine"],
    [1320, 0.28, 0, 0.46, "sine"]
  ];
}

export function playNotifySound(kind = "book") {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const run = () => {
      const now = ctx.currentTime + 0.02;
      let t = now;
      for (const [freq, duration, gap, peak = 0.42, type = "sine"] of patternFor(kind)) {
        tone(ctx, { freq, start: t, duration, peak, type });
        t += duration + gap;
      }
    };
    if (ctx.state === "suspended") ctx.resume().then(run).catch(() => {});
    else run();
  } catch {
    /* ignore */
  }
}

export function notifyLabelForStatus(status) {
  const key = String(status || "").toUpperCase();
  if (key === "CANCELLED") return { title: "Booking cancelled", kind: "cancel" };
  if (key === "DONE") return { title: "Work done", kind: "done" };
  if (key === "ASSIGNED") return { title: "Technician assigned", kind: "assigned" };
  if (key === "CONFIRMED") return { title: "Booking confirmed", kind: "book" };
  if (key === "NEW") return { title: "New booking", kind: "book" };
  return { title: `Status: ${key || "update"}`, kind: "info" };
}
