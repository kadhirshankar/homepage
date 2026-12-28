import { base } from "../paths.mjs";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { profile, stars } from "@/content";
import { siteUrl } from "@/meta";
import { Stage } from "@/space/stage";
import "./globals.css";
import "./journey.css";
import "./glass.css";

const dmSans = localFont({
  src: [
    { path: "./fonts/dm-sans.woff2", weight: "400" },
    { path: "./fonts/dm-sans-bold.woff2", weight: "700" },
  ],
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

export const viewport: Viewport = {
  themeColor: "#020308",
  viewportFit: "cover",
};
export const metadata: Metadata = {
  title: { default: profile.name, template: "%s · " + profile.name },
  description:
    "Kadhir Shankar’s personal website. Notes on software, markets and life away from a screen.",
  robots: { index: !!siteUrl, follow: !!siteUrl },
  referrer: "same-origin",
  authors: [{ name: profile.name }],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={dmSans.className}>
      <body
        style={{
          "--wide": `url("${base}/space/wide.webp")`,
          "--portrait": `url("${base}/space/portrait.webp")`,
          "--thumbs": `url("${base}/space/thumbs.webp")`,
        } as React.CSSProperties}
      >
        <Stage
          name={profile.name}
          initials={profile.initials}
          links={profile.links.slice(0, 1)}
          stars={stars}
        >
          {children}
        </Stage>
      </body>
    </html>
  );
}
