# Homepage

Kadhir Shankar's personal site. Built with Next.js, TypeScript and Canvas.

## Run locally

Use the Node and npm versions already installed for this project. From the checkout, run

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3200
```

Open [the local site](http://127.0.0.1:3200). The first visit shows the name, planets and three stars. The header takes visitors directly to a section. The scene uses local fonts and images. Sound starts off.

## Edit the site

Start with [src/content.ts](src/content.ts). Change the introduction, work entries and links under `profile`. The first link appears in the header, and additional links appear on About. The work list stays on its own page.

To add a thought, insert an object in `entries`. Order in the array controls the archive order. For example,

```ts
{
  slug: "second-looks",
  title: "What changes on a second look?",
  body: ["Start with a specific observation.", "Add a second paragraph."],
  draft: true,
},
```

Remove `draft: true` to include the note at `/thoughts/second-looks`. Drafts remain in the source repository. Keep sensitive information out of source control.

Three featured notes each own one star. To promote another note, move the entire `star` property from the previous note to the new one, then update its short label. Keep slugs unchanged so shared links keep working. The build checks for duplicate slugs, missing text and unassigned or duplicate star slots. A note without a star still appears in the archive and uses the red planet as its backdrop.

## Navigation

| URL | View |
| --- | --- |
| `/` | Wide sky |
| `/about` | Sunrise |
| `/work` | Rings |
| `/thoughts` | Red planet |
| `/stars` | Constellation |
| `/thoughts/[slug]` | An individual note |

Select a planet or use the header to fly to a section. The three bright stars open notes. Press **T** for Telescope and use 0–4 to choose a view. Drag the red planet at 1× to spin it. Zoom via the wheel, pinch or the + and − buttons. Drag to pan, press R to reset and H to hide the controls. Escape restores hidden controls or leaves Telescope. Paused and reduced-motion visits go straight to the destination.

On the way in, a [portal](src/space/portal.mjs) opens around the selected world or star. Its light, particles and optional sound follow the camera. Returning to the wide sky, opening a direct link and fine zoom adjustments skip the effect.

The page layout keeps a single scene alive across visits. [Stage](src/space/stage.tsx) selects the view for a route. [Runtime](src/space/runtime.mjs) manages input, asset loading, sound and cleanup. [Scene](src/space/scene.mjs) draws the worlds. [Flight](src/space/flight.mjs) sets their positions, scale and camera paths. [Telescope](src/space/telescope.mjs) handles camera input. Small screens use the lighter textures. A static background and regular page links remain available with JavaScript disabled, data saving enabled or missing textures.

## Validate

```sh
npm run lint
npm run build
npx tsc --noEmit
npm test
```

Tests read the production HTML, so build first. For a production preview, run `npm run start -- --hostname 127.0.0.1 --port 3200` after stopping the development server.

Before release, review the writing, work disclosures and contact details. Check keyboard navigation, reduced motion, a real phone in both orientations, Safari and Firefox. Verify the static fallback and check cold-load performance on a mobile connection. Indexing is disabled in [layout.tsx](src/app/layout.tsx) during review. Keep previews access-controlled. Remove that setting when the content is approved for a public domain.

## Credits

DM Sans is bundled under the [SIL Open Font License](public/fonts/OFL.txt). The [icon license](public/Lucide.txt) covers the Lucide symbols in the site.
