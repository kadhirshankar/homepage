import { readFileSync } from "node:fs";

export function page(slug) {
  const route = !slug || slug === "index" ? "" : slug;
  const path =
    process.env.STATIC_EXPORT === "1"
      ? "out/" + (route ? route + "/" : "") + "index.html"
      : ".next/server/app/" + (route || "index") + ".html";
  const html = readFileSync(path, "utf8").split("<script>self.__next_f")[0];
  // Compare internal destinations independent of the host's trailing-slash policy.
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const local = html.replace(/(?:href|src)="\/[^"]*/g, (attr) => {
    if (!attr.startsWith(base + "/", attr.indexOf('"') + 1))
      throw Error("Outside the deployment path: " + attr);
    return attr.replace(base, "");
  });
  return local.replace(/(<a\b[^>]*? href="\/[^"/#][^"#]*?)\/(?=#|")/g, "$1");
}
