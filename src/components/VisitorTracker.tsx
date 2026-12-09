"use client";

import { useEffect } from "react";

export default function VisitorTracker() {
  useEffect(() => {
    const key = "swastik_visit_counted_v1";
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(key)) return;

    sessionStorage.setItem(key, "1");
    fetch("/api/visit", { method: "POST" })
      .then((res) => {
        if (!res.ok) {
          sessionStorage.removeItem(key);
        }
      })
      .catch(() => {
        sessionStorage.removeItem(key);
      });
  }, []);

  return null;
}
