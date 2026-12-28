import { notFound } from "next/navigation";
import { Article, NextPage } from "@/components";
import { notes } from "@/content";
import { essay } from "@/app/essay";
import { pageMeta } from "@/meta";

export function generateStaticParams() {
  return notes.map(({ slug }) => ({ slug }));
}
async function findNote({ params }: PageProps<"/thoughts/[slug]">) {
  const { slug } = await params;
  return notes.find((n) => n.slug === slug) ?? notFound();
}
export async function generateMetadata(props: PageProps<"/thoughts/[slug]">) {
  const note = await findNote(props);
  return pageMeta("/thoughts/" + note.slug, note.title, note.body[0]);
}
export default async function Thought(props: PageProps<"/thoughts/[slug]">) {
  const note = await findNote(props);
  const next = notes[(notes.indexOf(note) + 1) % notes.length];
  return (
    <Article essayFont={essay.variable} title={note.title} section="Thoughts" label={note.topic}>
      {note.body.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {notes.length > 1 && (
        <NextPage label={next.title} href={"/thoughts/" + next.slug} />
      )}
    </Article>
  );
}
