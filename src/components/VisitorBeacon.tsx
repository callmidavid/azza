"use client";

import { useEffect } from "react";

function getOrCreateVisitorId(): string {
  try {
    const existing = sessionStorage.getItem("azza_vid");
    if (existing) return existing;
    const created = crypto.randomUUID();
    sessionStorage.setItem("azza_vid", created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}

export function VisitorBeacon() {
  useEffect(() => {
    const visitorId = getOrCreateVisitorId();
    let active = true;

    async function ping() {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/v1/stats/ping", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visitorId }),
        });
        if (!res.ok || !active) return;
        const stats = await res.json();
        window.dispatchEvent(new CustomEvent("azza:stats", { detail: stats }));
      } catch {
        // Ignore transient network errors
      }
    }

    void ping();
    const interval = setInterval(() => {
      void ping();
    }, 90_000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return null;
}
