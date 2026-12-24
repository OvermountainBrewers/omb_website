import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Big_Shoulders, Inter } from "next/font/google";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Overmountain Brewers is a homebrew club in Abingdon, Virginia. We make beer, wine, mead and cider, and we teach each other how.";

export const metadata: Metadata = {
  metadataBase: new URL("https://overmountainbrewers.com"),
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/en-US",
    },
  },
  title: "Overmountain Brewers | Homebrew club in Abingdon, Virginia",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Overmountain Brewers",
    title: "Overmountain Brewers | Homebrew club in Abingdon, Virginia",
    description: DESCRIPTION,
    locale: "en_US",
  },
};

// Text: Inter, as the variable the Tailwind `font-sans` stack reads.
const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

// Headings: Big Shoulders, a condensed grotesque drawn for city signage, read
// by `font-display`. Variable, so every heading weight comes from one file;
// its optical-size axis tightens the big sizes. Why this face: site/DESIGN.md.
const fontDisplay = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-display",
  axes: ["opsz"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={cn(
          "flex min-h-svh flex-col bg-background font-sans antialiased",
          fontSans.variable,
          fontDisplay.variable,
        )}
      >
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
