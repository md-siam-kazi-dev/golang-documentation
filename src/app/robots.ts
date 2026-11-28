import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Raw Markdown sources under /doc mirror the rendered docs — keep them
      // (and the other non-page assets there) out of the index. They also
      // carry an X-Robots-Tag: noindex header (see next.config.ts); this
      // disallow stops crawlers from fetching them at all.
      disallow: "/doc/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
