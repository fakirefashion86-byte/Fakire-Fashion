import type { Metadata } from "next";
import { Geist_Mono, Great_Vibes, Jost, Playfair_Display } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
// Ads disabled for now — re-enable by uncommenting this import, the
// AdsBender <Script> and <AdZones /> below.
// import AdZones from "@/components/AdZones";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Fakire Fashion — Ethnic Wear & Custom Tailoring",
  description: "Shop ethnic wear and order custom-stitched outfits from Fakire Fashion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jost.variable} ${geistMono.variable} ${playfair.variable} ${greatVibes.variable} h-full antialiased`}
    >
      <head>
        {/* AdsBender site probe. Plain <script> so it is in the server HTML; it is separate from the disabled ad zones below. */}
        <script async src="https://tag.adsbender.com/assets/site_probe.js" data-publisher="96c53157-671d-43d6-b0e1-075fe330f53f" />
      </head>
      <body className="min-h-full flex flex-col overflow-x-hidden">
        {/* Ads disabled for now:
        <Script async src="https://tag.adsbender.com/assets/publisher_tag.js" strategy="afterInteractive" />
        */}
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
        <Header />
        <main className="flex-1">
          {children}
        </main>
        {/* Ads disabled for now: <AdZones /> */}
        <Footer />
      </body>
    </html>
  );
}
