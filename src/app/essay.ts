import localFont from "next/font/local";

// Imported by long-form routes only. Keep the opening font budget unchanged.
export const essay = localFont({
  src: "./fonts/newsreader.woff2",
  weight: "200 800",
  display: "swap",
  variable: "--essay",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});
