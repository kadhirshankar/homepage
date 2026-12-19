import Link from "next/link";
import { Article, Icon } from "@/components";
import { notes } from "@/content";
export const metadata = { title: "Thoughts" };
export default function Thoughts() {
  return (
    <Article title="Thoughts">
      <p>
        Open questions about software, markets and the things I do away from a
        screen.
      </p>
      {notes.map((note) => (
        <Link className="topic" key={note.slug} href={"/thoughts/" + note.slug}>
          {note.title}
          <Icon name="Sparkle" />
        </Link>
      ))}
    </Article>
  );
}
