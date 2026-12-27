/**
 * Public site origin: used for canonical, sitemap and share URLs. NEXT_PUBLIC_SITE_URL overrides it
 * (e.g. for a preview deploy); local development uses localhost.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://devmanjeet.in"
    : "http://localhost:3000");
