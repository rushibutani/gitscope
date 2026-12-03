import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/constants/thresholds.ts";

/** Only the home page: profile pages are made on demand, from any login. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, changeFrequency: "monthly" }];
}
