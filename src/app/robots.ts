import type { MetadataRoute } from "next";
import { envSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const url = envSiteUrl();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: url ? `${url}/sitemap.xml` : undefined,
    host: url,
  };
}
