import { Article } from "@/components";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function Missing() {
  return (
    <Article title="Page not found">
      <p>This page may have moved. Try the links above or return home.</p>
    </Article>
  );
}
