import Link from "next/link";
import { Article, Icon, Inspection } from "@/components";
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
      {notes.map(({ slug, title, topic, body }, i) => (
        <div className="record" key={slug}>
          <span className="index-no" aria-hidden="true">0{i + 1}</span>
          <Link className="topic essay" href={"/thoughts/" + slug}>
            <span>
              <small>{topic}</small>
              {title}
            </span>
            <Icon name="ChevronRight" />
          </Link>
          <Inspection id={slug} label="Read opening">
            <p>{body[0]}</p>
            <Link data-permalink="" href={"/thoughts/" + slug}>
              Continue reading <Icon name="ChevronRight" />
            </Link>
          </Inspection>
        </div>
      ))}
    </Article>
  );
}
