import { Glass } from "@/glass";

export default function GlassLab() {
  return (
    <div style={{ position: "relative", zIndex: 3, padding: "110px 5vw" }}>
      <h1 style={{ fontSize: "2rem" }}>Glass samples</h1>
      {(["#fff", "#020308"] as const).map(background => (
        <section key={background} style={{ background, padding: "24px", display: "grid", gap: 20 }}>
          {([1, 2, 3] as const).map(tier =>
            <Glass key={tier} tier={tier} style={{ padding: 20 }}>
              Tier {tier} <span style={{color:"var(--quiet)"}}>Secondary text · 0123456789</span>
            </Glass>
          )}
        </section>
      ))}
    </div>
  );
}
