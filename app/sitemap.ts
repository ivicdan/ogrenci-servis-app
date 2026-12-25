import type { MetadataRoute } from "next";

const siteUrl = "https://ogrenciservisi.online";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteUrl, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/firma/kayit`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/veli/kayit`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/veli/giris`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/firma/giris`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/sofor/giris`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/gizlilik-politikasi`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/hesap-sil`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
