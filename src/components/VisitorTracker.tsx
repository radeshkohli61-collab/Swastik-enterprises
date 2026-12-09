"use client";

import { useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function VisitorTracker() {
  useEffect(() => {
    const trackedKey = "swastik_visit_tracked";
    if (sessionStorage.getItem(trackedKey)) return;

    sessionStorage.setItem(trackedKey, "true");
    supabase.rpc("increment_site_visits").then(({ error }) => {
      if (error) {
        console.error("Failed to record visit:", error.message);
      }
    });
  }, []);

  return null;
}
