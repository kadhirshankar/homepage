import Link from "next/link";
import { profile } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/",
  profile.name,
  "Software, AI and economics at Ohio State. Selected engineering work and notes on technology, markets and everyday life.",
);

export default function Home() {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <>
      <div className="hero">
        <h1 tabIndex={-1}>
          <span>{first}</span> <span>{rest.join(" ")}</span>
        </h1>
      </div>
      <Link id="trace" href="/stars">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          aria-hidden="true"
        >
          <path d="m4 16 5-10 7 7 5-9M9 6l2 14 5-7" opacity=".65" />
          {[
            [4, 16],
            [9, 6],
            [16, 13],
            [21, 4],
            [11, 20],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="1.6" fill="#020308" />
          ))}
        </svg>
        Star map
      </Link>
    </>
  );
}
