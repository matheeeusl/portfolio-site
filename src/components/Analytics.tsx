"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// The Visit id the server gave this page load. Kept in memory only, never in
// a cookie or storage (ADR 0001): a reload starts a new Visit.
let visitId: string | null = null;

async function sendPageView(path: string): Promise<void> {
  const body = visitId
    ? { path, visitId }
    : {
        path,
        ref: new URLSearchParams(window.location.search).get("ref"),
        referrer: document.referrer || null,
      };
  const response = await fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 201) {
    const data: unknown = await response.json();
    if (typeof data === "object" && data !== null && "visitId" in data) {
      visitId = typeof data.visitId === "string" ? data.visitId : null;
    }
  } else if (response.status === 400) {
    // The server no longer accepts this Visit (a tab open for a day): start anew.
    visitId = null;
  }
}

// Page Views go out one at a time, so a quick route change waits for the
// first view's Visit id instead of starting a second Visit.
let queue: Promise<void> = Promise.resolve();

/** Records a Page View on every route change (ADR 0001: anonymous). */
export const Analytics = () => {
  const pathname = usePathname();

  useEffect(() => {
    // Failures are silent: recording must never affect the page.
    queue = queue.then(() => sendPageView(pathname)).catch(() => {});
  }, [pathname]);

  return null;
};
