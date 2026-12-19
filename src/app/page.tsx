import Link from "next/link";
import { profile } from "@/content";
import { Icon } from "@/components";
export default function Home() {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <div className="hero">
      <h1 tabIndex={-1}>
        <span>{first}</span> <span>{rest.join(" ")}</span>
      </h1>
      <Link id="trace" href="/stars" className="glass">
        <Icon name="Orbit" />
        Explore the stars
      </Link>
    </div>
  );
}
