import type { MetadataRoute } from "next";
import { indexable, siteOrigin } from "@/lib/site";

/** Crawlers see the public museum only in production (BILLY_INDEXING=on); never the workspace. */
export default function robots(): MetadataRoute.Robots {
  if (!indexable()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${siteOrigin()}/sitemap.xml`,
    host: siteOrigin(),
  };
}
