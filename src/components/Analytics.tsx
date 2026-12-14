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

async function sendClick(target: string): Promise<void> {
  // No Visit (a bot, a cap, or the first Page View failed): nothing to add it to.
  if (visitId === null) return;
  const response = await fetch("/api/analytics/click", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitId, target }),
    keepalive: true,
  });
  // The server no longer accepts this Visit: the next Page View starts anew.
  if (response.status === 400) visitId = null;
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

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // auxclick also fires for the right button; only the middle one opens a link.
      if (event.type === "auxclick" && event.button !== 1) return;
      const element = event.target instanceof Element ? event.target.closest("[data-click-target]") : null;
      const target = element?.getAttribute("data-click-target");
      if (!target) return;
      queue = queue.then(() => sendClick(target)).catch(() => {});
    };
    document.addEventListener("click", onClick);
    document.addEventListener("auxclick", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("auxclick", onClick);
    };
  }, []);

  return null;
};
