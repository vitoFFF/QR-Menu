import type { Metadata } from "next";
import { Playfair_Display, Outfit } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "700", "900"]
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600"]
});

export const metadata: Metadata = {
  title: "QR Menu - Luxury Experience",
  description: "A premium, sophisticated restaurant menu web app.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`scroll-smooth ${playfair.variable} ${outfit.variable}`}>
      <head>
        {/* PWA: Add manifest link here: <link rel="manifest" href="/manifest.json" /> */}
        <meta name="theme-color" content="#fafaf9" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className="font-sans bg-[#fafaf9] antialiased text-[#1c1917] min-h-screen">
        <main className="max-w-md mx-auto min-h-screen bg-white shadow-xl shadow-stone-200/50 border-x border-stone-100">
          {children}
        </main>
      </body>
    </html>
  );
}
