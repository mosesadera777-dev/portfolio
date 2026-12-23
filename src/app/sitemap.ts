import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** Sitemaps need absolute addresses, so this stays empty until NEXT_PUBLIC_SITE_URL is set. */
export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_URL ? [{ url: `${SITE_URL}/` }] : [];
}
