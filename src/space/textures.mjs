// The opening frame should never wait for close-up or portal assets.
export function openingTextures(compact, light = compact) {
  return {
    nebula: compact ? "sky/portrait" : "sky/nebula",
    disk: "sky/disk",
    rust: "sky/rust",
    moon: light ? "mobile/moon" : "moon",
    gas: "sky/gas",
    rings: "sky/rings",
    ice: "sky/ice",
    horizon: "sky/horizon",
    flare: "sky/flare",
  };
}

// Retry just the missing layer using a different local rendition.
// If both files fail, the stage keeps its static poster and regular links.
export async function loadSky(layers, load) {
  const entries = await Promise.all(
    Object.entries(layers).map(async ([name, path]) => {
      try {
        return [name, await load(path)];
      } catch {
        const backup = path === "mobile/moon" ? "moon" : "mobile/" + name;
        return [name, await load(backup)];
      }
    }),
  );
  return Object.fromEntries(entries);
}

export function textureBudget(device) {
  const light = device.deviceMemory <= 2 || device.hardwareConcurrency <= 2;
  return { light, dpr: Math.min(light ? 1 : 2, device.dpr || 1) };
}
