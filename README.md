# Homepage

![Kadhir Shankar against a sky of stars, an ocean world, a ringed giant and a sun](public/space/share.jpg)

My personal site, built with Next.js, TypeScript and Canvas. I wanted someone looking for my work to get there in one click. If you have a little more time, try the telescope and explore the sky.

## Development

Use Node.js 24 or later and npm. The tests import TypeScript modules directly.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3200
```

Open [the local site](http://127.0.0.1:3200). Run `npm run check` for lint, production build, type checking and tests. The tests inspect the generated HTML, so build before running `npm test` by itself.

## Structure

- [Content](src/content.ts) holds my bio, projects and essays. Each entry has a permanent URL and readable HTML. The [escrow demo](src/app/work/%5Bslug%5D/closing.ts) runs locally using simulated balances.
- [Camera](src/space/journey.mjs) maps native scrolling to a reversible path. The [chapter bar](src/space/route-bar.tsx) and the camera follow the same positions, including when text wraps or a window changes size.
- [Renderer](src/space/scene.mjs) keeps one canvas across routes. It starts with small textures and loads detail on approach. A static image and regular links work if the canvas is unavailable.
- [Sphere projection](src/space/sphere.mjs) maps textures onto curved surfaces. Clouds drift beneath a fixed ring shadow. [Solar prominences](src/space/corona.mjs) follow bundles of moving arcs above the sun.
- [Weather](src/space/weather.mjs) models the aurora, moon orbits and ice fragments. The [star field](src/space/sky.mjs) uses the same clock, which stops while paused or offscreen.

## Navigation

Select a planet to visit a section or a bright star to read an essay. Direct links, paused motion and reduced motion skip the flight. Audio starts muted.

- Press **T** for [Telescope](src/space/telescope.mjs) and **0–5** to choose a view.
- Pinch, scroll or use **+** and **−** to zoom. Drag to pan or use **Shift** with the arrow keys. At 1×, drag the ringed planet or the sun to turn it, or press **Shift** with the left or right arrow.
- Press **R** to reset the camera, **H** to hide the controls or **Escape** to return.

## Release

GitHub Pages uses the [publish workflow](.github/workflows/pages.yml). It builds a static copy for `/homepage/` and runs the full test suite before publishing. Choose GitHub Actions as the Pages source and run **Publish portfolio** once on `main`. Subsequent pushes to `main` publish automatically while Pages is enabled.

For a Next.js server, run `npm run check` then `npm start`. For a static host, run `STATIC_EXPORT=1 npm run check` and serve `out/` from the domain root. Serve each directory’s own `index.html` and keep the Next.js route files alongside it. Check a direct visit to `/work/groundtruth/` after deployment.

On Vercel, import the repository root as a Next.js project with `main` as the production branch. The production build uses the assigned domain for canonical links, the sitemap and social previews. Override it with `SITE_URL` to choose a specific HTTPS origin. Keep `STATIC_EXPORT` unset on Vercel.

On other hosts, set `SITE_URL` only for the public build. Preview builds request no indexing and have an empty sitemap. Restrict private access at the host.

## Credits

DM Sans is bundled under the [SIL Open Font License](public/fonts/OFL.txt). The [icon license](public/Lucide.txt) covers the Lucide symbols.

## Interaction

Use **Cmd/Ctrl + K** or the search button to find a page, jump to a chapter,
copy a link or change a scene setting. Type a project name, tool or essay topic.
Arrow keys move through matches, Enter selects and Escape closes the picker.

The opening heading stays selectable in all three name modes. The particle
layer follows the rendered text after fonts settle. Motion off keeps the
plain heading. Philosophy uses the journey camera to lens a local crop of
the sky. The orbit and light calculations are artistic approximations.
