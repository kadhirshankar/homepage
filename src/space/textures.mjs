// The opening frame should never wait for close-up or portal assets.
export function openingTextures(compact, light = compact) {
  return {
    nebula: compact ? "sky/portrait" : "sky/nebula",
    rust: "sky/rust",
    moon: light ? "mobile/moon" : "moon",
    gas: "sky/gas",
    horizon: "sky/horizon",
    flare: "sky/flare",
  };
}
