import type { MetadataRoute } from "next";

const baseUrl = "https://www.osservatorioinfortuni.it";

const anteprima = process.env.RESTYLING_NOINDEX === "1";

export default function robots(): MetadataRoute.Robots {
  if (anteprima) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
