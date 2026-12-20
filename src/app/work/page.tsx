import Link from "next/link";
import { Article, Icon } from "@/components";
import { projects } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/work",
  "Work",
  "Selected work in banking, escrow, wearable data and interactive graphics by Kadhir Shankar.",
);

export default function Work() {
  return (
    <Article title="Work">
      {projects.map(({ slug, name, summary }) => (
        <Link key={slug} href={"/work/" + slug} className="topic project">
          <span>
            {name}
            <small>{summary}</small>
          </span>
          <Icon name="ChevronRight" />
        </Link>
      ))}
    </Article>
  );
}
