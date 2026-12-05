const THEME_KEY = "skypc-theme-v2";
const PREFS = ["light", "dark", "auto"];

export function getThemePref() {
  try {
    const raw = String(localStorage.getItem(THEME_KEY) || "light").toLowerCase();
    return PREFS.includes(raw) ? raw : "light";
  } catch (error) {
    return "light";
  }
}

export function resolveTheme(pref = getThemePref()) {
  if (pref === "light" || pref === "dark") return pref;
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch (error) {
    return "light";
  }
}

export function applyTheme(pref) {
  const nextPref = PREFS.includes(pref) ? pref : getThemePref();
  const theme = resolveTheme(nextPref);
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.setAttribute("data-theme-pref", nextPref);
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0a101c" : "#0b2144");
  try {
    localStorage.setItem(THEME_KEY, nextPref);
  } catch (error) {
    /* ignore */
  }
  try {
    window.dispatchEvent(new CustomEvent("skypc-theme", { detail: { pref: nextPref, theme } }));
  } catch (error) {
    /* ignore */
  }
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => syncThemeToggleButton(btn, nextPref, theme));
  return { pref: nextPref, theme };
}

export function cycleTheme() {
  const order = PREFS;
  const cur = getThemePref();
  const idx = Math.max(0, order.indexOf(cur));
  return applyTheme(order[(idx + 1) % order.length]);
}

export function themeLabel(pref = getThemePref()) {
  if (pref === "dark") return "Dark";
  if (pref === "light") return "Light";
  return "Auto";
}

function syncThemeToggleButton(btn, pref, theme) {
  if (!btn) return;
  const resolved = theme || resolveTheme(pref);
  const label = themeLabel(pref);
  btn.dataset.themePref = pref;
  btn.dataset.themeResolved = resolved;
  btn.setAttribute("aria-label", "Theme: " + label + ". Click to change.");
  btn.setAttribute("title", "Theme: " + label);
  const text = btn.querySelector("[data-theme-label]");
  if (text) text.textContent = label;
}

const THEME_BTN_HTML =
  '<button class="theme-toggle" type="button" data-theme-toggle aria-label="Theme">' +
    '<span class="theme-toggle-ico" aria-hidden="true">' +
      '<svg class="theme-ico theme-ico-auto" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18" fill="currentColor" opacity=".35"/></svg>' +
      '<svg class="theme-ico theme-ico-light" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
      '<svg class="theme-ico theme-ico-dark" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z"/></svg>' +
    "</span>" +
    '<span class="theme-toggle-label" data-theme-label>Light</span>' +
  "</button>";

export function ensureThemeToggle(actionsEl) {
  if (!actionsEl || typeof document === "undefined") return null;
  let btn = actionsEl.querySelector("[data-theme-toggle]");
  if (!btn) {
    actionsEl.insertAdjacentHTML("afterbegin", THEME_BTN_HTML);
    btn = actionsEl.querySelector("[data-theme-toggle]");
  }
  if (btn && btn.dataset.themeWired !== "1") {
    btn.dataset.themeWired = "1";
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      cycleTheme();
    });
  }
  const { pref, theme } = applyTheme(getThemePref());
  syncThemeToggleButton(btn, pref, theme);
  return btn;
}

let mediaWired = false;

export function wireThemeSystem() {
  applyTheme(getThemePref());
  if (mediaWired || typeof window === "undefined") return;
  mediaWired = true;
  try {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (getThemePref() === "auto") applyTheme("auto");
    };
    if (typeof mq.addEventListener === "function") mq.addEventListener("change", onChange);
    else if (typeof mq.addListener === "function") mq.addListener(onChange);
  } catch (error) {
    /* ignore */
  }
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_KEY) applyTheme(getThemePref());
  });
}

/** Inline boot snippet — keep in sync with applyTheme defaults. */
export const THEME_BOOT_SCRIPT =
  "(function(){try{var k='skypc-theme-v2';var p=localStorage.getItem(k)||'light';if(p!=='light'&&p!=='dark'&&p!=='auto')p='light';var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=p==='dark'||(p==='auto'&&d)?'dark':'light';var r=document.documentElement;r.setAttribute('data-theme',t);r.setAttribute('data-theme-pref',p);r.style.colorScheme=t;}catch(e){}})();";
