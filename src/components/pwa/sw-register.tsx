"use client";

import { useEffect } from "react";

/** Service worker'ı kaydeder (yalnızca production derlemesinde; geliştirmede önbellek karışmasın) */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
