import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import PWARegister from "./pwa-register";

const geist = Geist({ subsets: ["latin"] });

const siteUrl = "https://ogrenciservisi.online";
const title = "Online Öğrenci Servisi | Servis Takip ve Yönetim Sistemi";
const description =
  "Okul servis firmaları, şoförler ve veliler için gerçek zamanlı servis takibi, anlık bildirimler ve ödeme yönetimi sunan online öğrenci servis takip sistemi.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | Online Öğrenci Servisi",
  },
  description,
  keywords: [
    "öğrenci servisi",
    "okul servisi takip",
    "servis takip uygulaması",
    "okul servisi programı",
    "veli bildirim uygulaması",
    "servis firması yazılımı",
    "şoför takip uygulaması",
    "okul servisi yönetim sistemi",
  ],
  applicationName: "Öğrenci Servis",
  appleWebApp: {
    capable: true,
    title: "Öğrenci Servis",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "LmRP83baC51o_jtgxcg3CQm_yCq2-RlRUw_yRi3mp8o",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: siteUrl,
    siteName: "Online Öğrenci Servisi",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${geist.className} h-full`}>
      <body className="min-h-full bg-gray-50">
        <PWARegister />
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
