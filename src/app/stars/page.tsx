import Link from "next/link";
import { Icon } from "@/components";
import { stars } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/stars",
  "Star map",
  "Explore three pieces of writing by Kadhir Shankar, each linked to a star.",
);

export default function Stars() {
  return (
    <section id="chart" className="fresh">
      <Link href="/" className="return">
        <Icon name="X" />
        Close map
      </Link>
      <h1 tabIndex={-1}>Star map</h1>
      <div className="star-list">
        {stars.map((s, index) => (
          <Link key={s.href} href={s.href + "#sky"} className="topic">
            <span className="index-no" aria-hidden="true">0{index + 1}</span>
            {s.label}
            <Icon name="Sparkle" />
          </Link>
        ))}
      </div>
    </section>
  );
}
