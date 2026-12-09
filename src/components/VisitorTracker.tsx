"use client";

import { useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function VisitorTracker() {
  useEffect(() => {
    const key = "swastik_visit_counted_v1";
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(key)) return;

    sessionStorage.setItem(key, "1");
    supabase.rpc("increment_site_visits").then(({ error }) => {
      if (error) {
        sessionStorage.removeItem(key);
      }
    });
  }, []);

  return null;
}
