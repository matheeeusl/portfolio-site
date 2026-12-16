---
status: accepted
---

# Anonymous-only analytics

Page Views and Clicks are anonymous counts: we never read or store the visitor's IP, we reduce the user agent to a device class (mobile, tablet, desktop) and throw the rest away, we keep only a Source (the `?ref=` value, else the referrer's host; a referrer on our own domain is reduced to the name of the Site it was on, never its path), and we set no cookie or identifier for visitors. Under LGPD Art. 12 anonymized data is not personal data, so the site needs no consent banner or privacy notice. We give up unique visitors, countries and browser stats in exchange; for a portfolio with few views, being able to say exactly what was collected matters more than counting heads.

To see where people click once they arrive (e.g. from LinkedIn), Page Views and Clicks are grouped into a Visit by a random id that lives only in the page's memory: it is never put in a cookie or storage, so a reload is a new Visit and nothing links two Visits to one person. Each Visit is stored as rows, so floods are bounded by a per-IP rate limit at Vercel's edge (the IP never reaches our code) and a daily cap on recording, not by the data shape.

Because nothing collected is personal, we record even when the browser sends Do Not Track or Global Privacy Control. That is deliberate, not an oversight.

## Considered Options

- **Raw IP**: personal data; would need a notice, a retention rule, likely consent and a deletion process. Rejected.
- **IP read in memory only** (country lookup, rate limiting): minimal processing, but adds a GeoIP dependency or a host-specific header for little value. Rejected for now.
- **Anonymous visitor id in localStorage or a cookie**: counts people across days, but is a persistent identifier that ANPD guidance treats as needing consent, so a banner. Rejected.
- **Hash of IP + user agent with a salt rotated daily** (Plausible's approach): unique visitors per day, nothing across days; the salt is discarded so the hash is generally treated as anonymized. Rejected *for now*, not on principle: **this is the planned path if views grow and unique visitors start to matter.** Adopting it costs only the history not collected before it; it would supersede the "no IP read" part of this ADR.

## Consequences

- A reload counts as another Page View; the dashboard shows views, never people.
- Raw user agents already stored before this decision should be dropped when the schema changes.
