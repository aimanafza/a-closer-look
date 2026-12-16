import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted (SIL OFL, see src/fonts). Playfair Display stands in for Roxborough CF
// until a license is bought: swap the files here (design.md section 3).
const playfair = localFont({
  variable: "--font-playfair",
  display: "swap",
  src: [
    { path: "../fonts/playfair-display-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/playfair-display-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
});

const onest = localFont({
  variable: "--font-onest",
  display: "swap",
  src: [
    { path: "../fonts/onest-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/onest-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/onest-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: {
    default: "A Closer Look",
    template: "%s · A Closer Look",
  },
  description:
    "One artwork a day, looked at closely. A three-minute art history lesson grounded in scholarship.",
};

export const viewport: Viewport = {
  themeColor: "#FBFAF8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${playfair.variable} ${onest.variable}`}>
      <body>{children}</body>
    </html>
  );
}
