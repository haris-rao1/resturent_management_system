"use client";

import { useEffect } from "react";

export default function ClientBodyCleanup() {
  useEffect(() => {
    try {
      // Remove known injected attribute that can cause hydration mismatch
      if (typeof document !== "undefined" && document?.body) {
        document.body.removeAttribute("data-smart-converter-loaded");
      }
    } catch (err) {
      // ignore
    }
  }, []);

  return null;
}
