import Link from "next/link";
import { Article, Icon } from "@/components";
import { notes } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/thoughts",
  "Thoughts",
  "Notes on software, markets and life away from a screen.",
);

export default function Thoughts() {
  return (
    <Article title="Thoughts">
      {notes.map(({ slug, title, topic }) => (
        <Link className="topic essay" key={slug} href={"/thoughts/" + slug}>
          <span>
            <small>{topic}</small>
            {title}
          </span>
          <Icon name="ChevronRight" />
        </Link>
      ))}
    </Article>
  );
}
