# Saad Ali · portfolio

Interactive software and AI portfolio. The app runs locally without an account, server database, API key or remote fonts. Public indexing is off.

## Run on Windows

Use Node.js 24 and npm 11. From this folder in PowerShell run

```powershell
npm.cmd ci
npm.cmd run dev -- -H 127.0.0.1
```

Open [the local site](http://127.0.0.1:3000). For production, stop development and run

```powershell
npm.cmd run build
npm.cmd run start -- -H 127.0.0.1
```

## Verify

```powershell
npx.cmd playwright install chromium firefox webkit
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
```

Playwright starts its own production server on loopback port 3219. Keep that port free. Tests write ignored local captures under `evidence/` and failures in `test-results/`. See [progress](docs/STATUS.md) for the run record. Browser installation requires network access. Screenshots of the particle effects depend on GPU and device scale.

## Routes and input

- `/` opens Silver & Ember. Click, tap, Enter or Space turns the wave into a black hole and back again. Dark mode uses silver grains and light mode uses graphite ribbons. Both keep the copper filaments. Home and About follow the system motion preference.
- `/#projects` connects native scroll to the project wheel. Use the arrows, arrow keys while focused, or Index. Phones, tablets and short windows use a horizontal snap gallery. Swipe, use the arrow keys or tap a segment of the centered progress line. Reduced motion uses a static list.
- `/projects/vend3d`, `/projects/floodguard` and `/projects/smartaid` are standalone case studies. Browser Back restores the originating selection.
- `/playground` opens `double-vortex`, `living-fabric` and `ink-bloom` under that path. At 1024px and below, swipe, tap the progress line or use left and right arrow keys to browse previews. Each canvas has instructions, pause and reset. Focus the art to use keyboard input.
- `/about` has the approved résumé and contact actions. On phones and tablets, Links expands horizontally beneath the biography. Tap again or press Escape to close.

## Editing

Order project records in `src/content.ts`. Give each a unique URL slug, role, scope, links and locally owned cover. Keep drafts unpublished. Add matching process, results, limits and captioned media to `src/cases.ts`. Prebuild tests check public records and files. Keep illustration credits separate from product captures. Never add private media, secrets or personal data from drafts.

Replace `public/resume/Saad-Ali-Resume.pdf` only with a reviewed public PDF. Check selectable text, links, contact details and metadata first. Update contact destinations and tests together. Do not copy the editable source into public files.

## Rendering

The hero uses one Fiber scene with an orthographic camera, a single points draw and a clockwise half-turn controller and a shader-controlled blend. Its Canvas fallback samples the same geometry. On first visibility a web worker generates the particle buffers while the browser loads the WebGL scene. If workers are blocked, the same calculation runs locally on the main thread. On phones and tablets, the grain count follows the projected wave area. Adjust the draw range in `src/graphics/grainCount.ts` and timing thresholds in `src/graphics/quality.ts`. After sustained slow frames the renderer trims the draw range, waits through a cooldown, then drops DPR to 1. Initial DPR caps are 1.5 on desktop and 2 on phones. The studies and knot use Canvas 2D. Motion preferences, viewport visibility and page visibility determine animation activity.

## Art and evidence

- Original seeded math, shader and Canvas studies in `src/graphics` and `src/components`. The supplied layout references guided the composition. They are outside the repository.
- Three original AI-generated portfolio cover illustrations in `public/art`. The river is conceptual artwork. No coordinates or model outputs are derived from the illustration.
- [Vend3D catalog and options](https://github.com/Saad-0003/Vend3D/tree/7a40096ce367d8289cc43e0dbafbe0c640618a93/.shots) and [live mug editor](https://vend3d.netlify.app/products/luna-glazed-mug?color=signal). The checkout is simulated.
- [FloodGuard screens](https://github.com/Saad-0003/FloodGuard/tree/21f14c37808805a0569a02214cd3eb39c490c7e1/docs/screenshots) retain Leaflet and OpenStreetMap attribution. The repository reports evaluation scores for historical classification.
- [SmartAid](https://github.com/Saad-0003/Smart-Aid) provides the engineering, contributor and test details. No hosted app link is claimed.
- Outfit variable Latin from Fontsource, distributed under the [SIL Open Font License](src/app/OFL.txt). Lucide icons via lucide-react.

## Optional Vercel release

Deploy from `saad-portfolio`, including the lockfile, `public/` and all source files. Use `npm ci` with dev dependencies available during the build. The prebuild checks use Vitest and the build uses Tailwind and TypeScript. Use `npm run build` with the default Next.js output. A self-hosted Node server runs `npm start`. The site expects the domain root and the Next.js image optimizer.

For search indexing, use a bare origin such as `https://your-domain.example` for `SITE_URL`. Missing or invalid settings leave indexing off. These settings are read at build time. A noindex directive does not restrict access to a public deployment.

Get explicit owner approval before creating a remote, publishing or deploying. Select the Next.js preset with this directory as root, npm, Node 24 and the default build output. Keep previews private. Only after approval, set `SITE_URL` to the HTTPS site origin and `INDEX_SITE=true` in the production environment. Leave both unset on previews. Rebuild and verify canonical URLs, sitemap, robots, the PDF, social destinations and all direct links on the approved origin.
