import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://zach-store.vercel.app"),
  title: {
    default: "ZACH | American Darkwear",
    template: "%s | ZACH",
  },
  description:
    "ZACH is a dark American-inspired clothing label built for people who don't follow the crowd. Heavyweight textures, sharp silhouettes, quiet confidence.",
  keywords: [
    "ZACH",
    "darkwear",
    "streetwear",
    "American darkwear",
    "gothic fashion",
    "oversized tees",
    "hoodies",
  ],
  openGraph: {
    title: "ZACH | American Darkwear",
    description:
      "American-inspired darkwear for people who don't follow the crowd.",
    url: "https://zach-store.vercel.app",
    siteName: "ZACH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZACH | American Darkwear",
    description:
      "American-inspired darkwear for people who don't follow the crowd.",
  },
};

export const viewport: Viewport = {
  themeColor: "#070707",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#070707]">
        {children}
      </body>
    </html>
  );
}
