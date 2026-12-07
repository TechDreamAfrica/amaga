import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://ghanacreativeai.org").replace(/\/$/, "");
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/contribute`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/agreement`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/withdraw`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];
}
