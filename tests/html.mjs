import { readFileSync } from "node:fs";

export function page(slug) {
  const route = !slug || slug === "index" ? "" : slug;
  const path =
    process.env.STATIC_EXPORT === "1"
      ? "out/" + (route ? route + "/" : "") + "index.html"
      : ".next/server/app/" + (route || "index") + ".html";
  const html = readFileSync(path, "utf8").split("<script>self.__next_f")[0];
  // Compare internal destinations independent of the host's trailing-slash policy.
  return html.replace(/(<a\b[^>]*? href="\/[^"/#][^"#]*?)\/(?=#|")/g, "$1");
}
