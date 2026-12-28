import { stops } from "../navigation.mjs";

// Each mark matches the silhouette at that point in the journey.
const paths: Record<string, string> = {
  home: "M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z",
  about: "M2 15H22M5 18H19M9 21H15M5 15a7 7 0 1 1 14 0M12 3V1M4 7 2 5M20 7l2-2",
  work: "M5 12a7 7 0 1 1 14 0 7 7 0 1 1-14 0M5 13C-8 24 21 12 23 7Q24 5 17 7",
  research: "M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M5 9q5 0 12-3M5 14q9-1 15-5M7 18q6-1 13-5",
  thoughts: "M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2",
  philosophy: "M12 3a9 9 0 1 0 9 10A7.7 7.7 0 0 1 12 3ZM18 2v6M15 5h6",
  contact: "M2 10 22 2l-8 20-3-9ZM11 13 22 2",
};

export function RouteBar() {
  return (
    <div id="route-bar" aria-label="Jump to a chapter" role="navigation"
      style={{ "--legs": stops.length - 1 } as React.CSSProperties}>
      {stops.map(({ id, label, key }) => (
        <a key={id} href={"#" + id} aria-label={label}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            aria-hidden="true" stroke="currentColor" strokeWidth="1.45"
            strokeLinecap="round" strokeLinejoin="round">
            <path d={paths[key]} />
          </svg>
          <span aria-hidden="true">{label}</span>
        </a>
      ))}
    </div>
  );
}
