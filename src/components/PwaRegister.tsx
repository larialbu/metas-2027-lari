"use client";

import { useEffect } from "react";

/** Registers the PWA service worker on supported browsers. */
export function PwaRegister() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Ignore registration errors in restricted contexts
    });
  }, []);

  return null;
}
