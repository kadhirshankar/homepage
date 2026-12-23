# Homepage

Kadhir Shankar’s personal site, built with Next.js, TypeScript and Canvas. Scroll through the chapters, use the header or select a world in the opening sky. A visitor can open a case study or essay directly, with or without JavaScript.

## Development

Use Node.js 24 or later and npm. The tests import TypeScript modules directly.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3200
```

Open [the local site](http://127.0.0.1:3200). Run `npm run check` for lint, production build, type checking and tests. The tests inspect the generated HTML, so build before running `npm test` by itself.

## Content

Edit [src/content.ts](src/content.ts) for the profile, work and essays. The research note and reflection live in their respective route files. Keep published slugs stable so existing links continue to work.

| Route              | Content                                            |
| ------------------ | -------------------------------------------------- |
| `/`                | Opening, chapter previews and contact links        |
| `/about`           | Introduction, email and profile links              |
| `/work`            | Case studies in the order defined by `projects`    |
| `/work/[slug]`     | Project details, related links and next case study |
| `/research`        | Space research and evidence                        |
| `/philosophy`      | Personal reflection                                |
| `/thoughts`        | Published entries in reading order                 |
| `/thoughts/[slug]` | Individual essay                                   |
| `/stars`           | Three featured essays                              |

The first profile link also appears in the header. Each work entry needs a slug, name, summary, tools and body paragraphs. The [GroundTruth simulation](src/app/work/%5Bslug%5D/closing.ts) models approvals, release, hold and refund locally. It has no wallet or network connection.

Set `draft: true` to leave a thought out of the built pages. To feature a different essay, move a `star` property and update its label. Each of the three slots belongs to exactly one published entry. Drafts are visible in the source repository.

## Scene

A single [stage](src/space/stage.tsx) persists across routes. [Runtime](src/space/runtime.mjs) loads the [opening textures](src/space/textures.mjs), then fetches a higher-resolution image for the selected object. [Scene](src/space/scene.mjs) draws the worlds. [Flight](src/space/flight.mjs) controls the camera and [portal](src/space/portal.mjs). A poster and regular links remain available when the canvas cannot start.

[Destinations](src/space/destinations.mjs) defines the chapter order and links. The [camera path](src/space/journey.mjs) follows native scroll position. [Ambient stars](src/space/sky.mjs) share the scene clock, which stops while paused or offscreen.

[Sphere projection](src/space/sphere.mjs) keeps the sun fixed while the cloud belts and lava flows rotate. The ring plane determines the bend of the belts, the shadow and the shape of the hit target. [Weather](src/space/weather.mjs) uses the same clock for the aurora, storms and orbiting moons.

Select a planet to visit a section or a bright star to read an essay. Direct links, paused motion and reduced motion skip the flight. Audio starts muted.

- Press **T** for [Telescope](src/space/telescope.mjs) and **0–5** to choose a view.
- Pinch, scroll or use **+** and **−** to zoom. Drag to pan or use **Shift** with the arrow keys. At 1×, drag the ringed or volcanic planet to turn it, or press **Shift** with the left or right arrow.
- Press **R** to reset the camera, **H** to hide the controls or **Escape** to return.

## Release

For a Next.js server, run `npm run check` then `npm start`. For a static host, run `STATIC_EXPORT=1 npm run check` and serve `out/` from the domain root. Serve each directory’s own `index.html` and keep the Next.js route files alongside it. Check a direct visit to `/work/groundtruth/` after deployment.

On Vercel, import the repository root as a Next.js project with `main` as the production branch. The production build uses the assigned domain for canonical links, the sitemap and social previews. Override it with `SITE_URL` to choose a specific HTTPS origin. Keep `STATIC_EXPORT` unset on Vercel.

On other hosts, set `SITE_URL` only for the public build. Preview builds request no indexing and have an empty sitemap. Restrict private access at the host.

Before publishing, review the writing, work disclosures and contact links. Check a phone in both orientations, Safari, keyboard navigation, reduced motion and a cold load on a mobile connection.

## Credits

DM Sans is bundled under the [SIL Open Font License](public/fonts/OFL.txt). The [icon license](public/Lucide.txt) covers the Lucide symbols.
