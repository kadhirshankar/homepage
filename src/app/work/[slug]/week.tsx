const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const steps = [8100, 9100, null, 7900, 9700, 11400, 10200];
const total = steps.reduce<number>((sum, value) => sum + (value ?? 0), 0);
const readings = steps.filter((value) => value !== null).length;
const mean = (count: number) => Math.round(total / count).toLocaleString("en-US");

export function Week() {
  return (
    <figure className="week">
      <figcaption>
        <strong>Daily steps</strong>
        <span>Illustrative data</span>
      </figcaption>
      <div
        className="week-bars"
        role="img"
        aria-label={days.map((day, i) => day + " " + (steps[i] ?? "no reading")).join(", ")}
      >
        {steps.map((value, i) => (
          <div key={days[i]}>
            {value === null ? (
              <span>—</span>
            ) : (
              <span className="bar" style={{ height: (value / 12000) * 100 + "%" }} />
            )}
            <small>{days[i]}</small>
          </div>
        ))}
      </div>
      <p>
        The {readings} recorded days average <strong>{mean(readings)} steps</strong>.
        Counting Wednesday’s missing reading as zero would bring that down to{" "}
        {mean(steps.length)}.
      </p>
    </figure>
  );
}
