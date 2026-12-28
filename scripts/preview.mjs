// Build a review copy with embedded textures. The real static export and
// its Next.js router are used for deployment, never this standalone file.
import { pages } from "../src/navigation.mjs";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const { build } = createRequire(import.meta.url)("esbuild");
const read = file => readFileSync(file, "utf8");
const data = (file, type) => "data:" + type + ";base64," + readFileSync(file, "base64");
const routes = [...pages.map(page => page.href.slice(1)),
  "work/[slug]", "thoughts/[slug]"];
const imports = routes.map((route, i) =>
  'import Page' + i + ' from "@/app/' + (route ? route + "/" : "") + 'page";').join("\n");
const map = routes.map((route, i) => JSON.stringify("/" + route) + ": Page" + i).join(",");
const entry = `
  import { createRoot } from "react-dom/client";
  import { Stage } from "@/space/stage";
  import { profile, stars } from "@/content";
  ${imports}
  const pages = { ${map} };
  const root = createRoot(document.getElementById("app"));
  function display() {
    const path = here();
    const [, section, slug] = path.split("/");
    const Page = pages[path] || pages["/" + section + "/[slug]"] || pages["/"];
    root.render(
      <Stage name={profile.name} initials={profile.initials} links={profile.links.slice(0,1)} stars={stars}>
        <Page key={path} params={{slug}} />
      </Stage>
    );
  }
  addEventListener("hashchange", display);
  display();
`;
const shims = {
  "next/link": `export default function Link({prefetch, href, ...props}) {
    return <a {...props} href={href.startsWith("/") ? "#" + href : href}/>;
  }`,
  "next/navigation": `const router = { push(url) { location.hash = url; } };
    export const useRouter = () => router, usePathname = () => here();
    export function notFound() { location.hash = "/"; }`,
  "@/app/essay": 'export const essay = {variable:"essay-font"}',
  "@/meta": "export function pageMeta(){return {}}",
};

const bundled = await build({
  stdin: {contents:entry, loader:"tsx", resolveDir:process.cwd()},
  tsconfig: "tsconfig.json", write:false, bundle:true, minify:true,
  jsx:"automatic", target:"es2020", platform:"browser", format:"iife",
  define: {"process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_BASE_PATH": '""'},
  plugins: [{
    name:"portable",
    setup(api) {
      api.onResolve({filter:/^(next\/(navigation|link)|@\/(meta|app\/essay))$/},
        args => ({path:args.path, namespace:"shim"}));
      api.onLoad({filter:/.*/, namespace:"shim"}, args =>
        ({contents:shims[args.path], loader:"tsx", resolveDir:process.cwd()}));
      api.onLoad({filter:/\/src\/.*\.(tsx|mjs)$/}, ({path}) => {
        let source = read(path);
        if (path.includes("[slug]")) source = source.replace(/\b(async|await) /g, "");
        source = source.replaceAll("/icons.svg#", "#")
          .replace('base + url + ".webp"', 'textures[url + ".webp"]')
          .replaceAll("route(location.pathname)", "here()")
          .replace('route($("#read").pathname)', '$("#read").hash.slice(1)')
          .replace('$("read").href = base + "/"', '$("read").href = "#/"')
          .replaceAll('location.hash === "#sky"', 'fragment() === "sky"')
          .replaceAll("location.hash.slice(1)", "fragment()")
          .replace('location.hash === "#evidence"', 'fragment() === "evidence"')
          .replace("const url = new URL(href);", "const url = publishedLink(href);");
        return {contents:source, loader:path.endsWith(".tsx") ? "tsx" : "js"};
      });
    }
  }],
});

const textures = {};
for (const file of readdirSync("public/space", {recursive:true})) {
  if (file.endsWith(".webp"))
    textures["/space/" + file] = data("public/space/" + file, "image/webp");
}
const fonts = ["", "-bold"].map((suffix, i) => {
  const src = data("src/app/fonts/dm-sans" + suffix + ".woff2", "font/woff2");
  return "@font-face{font-family:dm;font-weight:" + (i ? 700 : 400) + ";src:url("+src+")}";
}).join("");
const sprite = read("public/icons.svg").replace("<svg ", '<svg style="display:none" ');
const code = bundled.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const css = read("src/app/globals.css") + read("src/app/journey.css") + read("src/app/glass.css");
const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Kadhir Shankar</title><style>${fonts}@font-face{font-family:Newsreader;src:url(${data("src/app/fonts/newsreader.woff2","font/woff2")});font-weight:200 800;font-display:swap}.essay-font{--essay:Newsreader,serif}html{font-family:dm,Arial,sans-serif}${css}</style>
<body>${sprite}<div id="app" style="display:contents"></div><script>
const textures = ${JSON.stringify(textures)};
for(const key of ["wide","portrait","thumbs"]) document.body.style.setProperty("--"+key,"url("+textures["/space/"+key+".webp"]+")");
// Never send a reviewer's local file path to the clipboard.
function publishedLink(href) {
  const [,route,hash] = href.split("#");
  const url = new URL("https://kadhirshankar.github.io/homepage/");
  if (route && route.startsWith("/")) url.pathname = "/homepage" + route.replace(/\\/+$/, "") + "/";
  url.hash = hash || "";
  return url;
}
function here() { return location.hash.startsWith("#/") ? location.hash.slice(1).split("#")[0] : "/"; }
function fragment() { return location.hash.split("#")[2] || ""; }
${code}
</script></body></html>`;
mkdirSync("build", {recursive:true});
writeFileSync("build/Horizon.html", html);
console.log("Preview bytes", Buffer.byteLength(html));
