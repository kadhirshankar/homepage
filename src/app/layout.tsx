import { siteUrl } from "@/meta";
import type { Metadata, Viewport } from "next";
import { profile, stars } from "@/content";
import { Stage } from "@/space/stage";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#020308",
  viewportFit: "cover",
};
export const metadata: Metadata = {
  title: { default: profile.name, template: "%s · " + profile.name },
  description:
    "Kadhir Shankar’s personal website. Notes on software, markets and life away from a screen.",
  robots: { index: !!siteUrl, follow: !!siteUrl },
  authors: [{ name: profile.name }],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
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
