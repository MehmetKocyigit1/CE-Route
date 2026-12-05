/** Tema seçimi bu cihazda saklanır (localStorage). "sistem" = cihazın açık/koyu ayarı. */
export const THEMES = ["sistem", "acik", "koyu"] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_KEY = "ce-route-tema";

/** Sayfa çizilmeden önce çalışır, böylece yanlış renkte bir an görünmez */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="acik"||t==="koyu")document.documentElement.dataset.theme=t}catch(e){}`;

export function applyTheme(t: Theme) {
  try {
    if (t === "sistem") {
      localStorage.removeItem(THEME_KEY);
      delete document.documentElement.dataset.theme;
    } else {
      localStorage.setItem(THEME_KEY, t);
      document.documentElement.dataset.theme = t;
    }
  } catch {}
  window.dispatchEvent(new Event(THEME_EVENT));
}

const THEME_EVENT = "ce-route-tema";

/** Tema değişimini dinler (aynı sekmede ve başka sekmelerde) */
export function subscribeTheme(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(THEME_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function readTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "acik" || t === "koyu" ? t : "sistem";
  } catch {
    return "sistem";
  }
}
