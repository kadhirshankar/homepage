import Link from "next/link";
import { Icon } from "@/components";
import { stars } from "@/content";
export const metadata = { title: "Star map" };
export default function Stars() {
  return (
    <section id="chart" className="fresh">
      <Link href="/" className="return">
        <Icon name="X" />
        Close map
      </Link>
      <h1 tabIndex={-1}>Star map</h1>
      <p>Pick a star to open a question I keep coming back to.</p>
      <div className="star-list">
        {stars.map((s) => (
          <Link key={s.href} href={s.href + "#sky"} className="topic">
            {s.label}
            <Icon name="Sparkle" />
          </Link>
        ))}
      </div>
    </section>
  );
}
