import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date();
  return [
    "",
    "/about",
    "/services",
    "/portfolio",
    "/academy",
    "/contact",
    ...services.map(({ slug }) => `/services/${slug}`),
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: updated,
  }));
}
