import { Article } from "@/components";
import { profile } from "@/content";
export const metadata = { title: "Work" };
export default function Work() {
  return (
    <Article title="Work">
      {profile.work.map(({ name, text }, i) => (
        <details name="work" key={name} open={i === 0}>
          <summary>{name}</summary>
          <p>{text}</p>
        </details>
      ))}
    </Article>
  );
}
