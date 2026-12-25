import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        "/gizlilik-politikasi",
        "/hesap-sil",
        "/veli/giris",
        "/veli/kayit",
        "/firma/giris",
        "/firma/kayit",
        "/sofor/giris",
      ],
      disallow: ["/api", "/firma", "/sofor", "/veli", "/superadmin"],
    },
    sitemap: "https://ogrenciservisi.online/sitemap.xml",
  };
}
