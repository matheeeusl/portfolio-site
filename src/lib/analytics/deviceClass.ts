export type DeviceClass = "mobile" | "tablet" | "desktop";

/** The Device Class of a browser, from its user agent. */
export function deviceClass(userAgent: string): DeviceClass {
  if (/iPad|Tablet/i.test(userAgent)) return "tablet";
  if (/Mobi/.test(userAgent)) return "mobile";
  if (/Android/.test(userAgent)) return "tablet";
  return "desktop";
}
