import { notFound } from "next/navigation";
import { Article } from "@/components";
import { notes } from "@/content";

export function generateStaticParams() {
  return notes.map(({ slug }) => ({ slug }));
}
async function findNote({ params }: PageProps<"/thoughts/[slug]">) {
  const { slug } = await params;
  return notes.find((n) => n.slug === slug) ?? notFound();
}
export async function generateMetadata(props: PageProps<"/thoughts/[slug]">) {
  const note = await findNote(props);
  return { title: note.title, description: note.body[0] };
}
export default async function Thought(props: PageProps<"/thoughts/[slug]">) {
  const note = await findNote(props);
  return (
    <Article title={note.title} note>
      {note.body.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </Article>
  );
}
