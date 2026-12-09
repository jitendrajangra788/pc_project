const THEME_KEY = "skypc-theme-v2";

/** Dark mode is disabled site-wide — always light. */
export function getThemePref() {
  return "light";
}

export function resolveTheme() {
  return "light";
}

export function applyTheme() {
  const root = document.documentElement;
  root.setAttribute("data-theme", "light");
  root.setAttribute("data-theme-pref", "light");
  root.style.colorScheme = "light";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", "#0b2144");
  try {
    localStorage.setItem(THEME_KEY, "light");
  } catch (error) {
    /* ignore */
  }
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => btn.remove());
  return { pref: "light", theme: "light" };
}

export function cycleTheme() {
  return applyTheme();
}

export function themeLabel() {
  return "Light";
}

export function ensureThemeToggle(actionsEl) {
  if (!actionsEl || typeof document === "undefined") return null;
  actionsEl.querySelectorAll("[data-theme-toggle], .theme-toggle").forEach((btn) => btn.remove());
  applyTheme();
  return null;
}

export function wireThemeSystem() {
  applyTheme();
}

/** Inline boot snippet — keep in sync with applyTheme defaults. */
export const THEME_BOOT_SCRIPT =
  "(function(){try{var k='skypc-theme-v2';localStorage.setItem(k,'light');var r=document.documentElement;r.setAttribute('data-theme','light');r.setAttribute('data-theme-pref','light');r.style.colorScheme='light';}catch(e){}})();";
