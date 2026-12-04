import type { Metadata, Viewport } from "next";
import { Lora, Open_Sans, Poppins } from "next/font/google";
import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import { getSettings, relativeUrl, SITE_URL } from "@/lib/ghost";
import { gpusUrl, heroData, locationLine, socialLinks } from "@/lib/siteData";

// The template loads these three families from Google Fonts with @import; next/font downloads
// them at build time and serves them from /_next/static (no third-party request, no layout shift).
const openSans = Open_Sans({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-opensans", display: "swap" });
const lora = Lora({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-lora", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-poppins", display: "swap" });

export function generateMetadata(): Metadata {
  const s = getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: s.meta_title || s.title,
    description: s.meta_description || s.description,
    icons: s.icon ? { icon: s.icon } : { icon: "/favicon.ico" },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const s = getSettings();
  const gpus = { label: "GPUs", url: gpusUrl, hint: "gpuprops: any property of any GPU, in seconds" };
  const navlinks = [...s.navigation.map((n) => ({ title: n.label, url: relativeUrl(n.url) })), { title: gpus.label, url: gpus.url, hint: gpus.hint }];
  const social = [...socialLinks];
  if (s.twitter) social.push({ label: "X", url: `https://x.com/${s.twitter.replace(/^@/, "")}`, icon: "twitter-x" });
  const footerLinks = [
    ...s.secondary_navigation.map((n) => ({ label: n.label, url: relativeUrl(n.url) })),
    { label: "GPU props", url: gpusUrl, hint: gpus.hint },
  ];

  return (
    <html lang={s.locale || "en"} className={`${openSans.variable} ${lora.variable} ${poppins.variable}`}>
      <head>
        {/* Ghost's brand colour (Settings > Design > Brand), used by button and callout cards. */}
        <style>{`:root{--ghost-accent-color:${s.accent_color || "#15171A"};}`}</style>
      </head>
      <body className="bg-themecolor font-opensans text-black overflow-x-hidden">
        {/* Header */}
        <Header logo={s.title} navlinks={navlinks} socialMediaLinks={social} />

        <div className="container mx-auto px-8 lg:px-10 xl:px-14 mt-14 lg:mt-20">
          {children}

          {/* Footer */}
          <Footer name={s.title} copyWriteText={`${heroData.tagline}. ${locationLine}`} links={footerLinks} />
        </div>

        {/* Cursors */}
        <Cursor />
      </body>
    </html>
  );
}
