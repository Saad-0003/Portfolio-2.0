# Portfolio progress

## Experiments-2.0

The blue dot stays small over the hero artwork. It opens into a ring over controls, including all six Ivory Pocket buttons. The photo window shows the displayed frame's blue caption from `photos/details.json`. Vend3D, FloodGuard AI and SmartAid use their original yellow, blue and pink project notes. The first click still pins a preview, and the second opens the project.

Lint, typecheck, production build and 18 unit tests passed. All 21 cursor and gallery checks passed across Chromium, Firefox and WebKit. The console suite passed 23 of 24 checks after reruns. The WebKit button and audio test timed out on release and later on playback. A separate check confirmed button release and four tick requests plus two shutter requests. WebKit playback remains unverified.

Local motion samples under `.impeccable/review/motion/` show Vend3D and the Design System filter in both directions. These samples cover a 1000 × 760 viewport and do not measure real-device latency. The label follows the pointer and can cover part of the hovered name. Reduced motion keeps the native pointer and a static project note.

## About Section

The About route presents Saad’s 3D web and applied AI work, project contributions, university roles, education and contact links. Ivory Pocket reads up to four photos prepared by the npm development and build scripts. See [photo setup](../photos/README.md). The console shows the mountain portrait first and the woodland portrait second. The mountain portrait opens at 1.25x and the woodland portrait at 1.6x. The white signpost beside Saad was removed from the second photo. All three display modes share the same crop. The console never substitutes project artwork.

The About header blurs and fades scrolling content across the viewport. The yellow plastic console straightens on hover and has six controls. Left and right change photos manually. Plus and minus adjust zoom. The D-pad ticks. All six buttons use a 24ms tap pulse and a 45ms return. A selects the default 74 × 60 animated monochrome halftone. B switches to a 22 × 18 color grid with visible cell edges and stepped shading. The down button has a fixed backing so its joint stays dark during presses. Pressing the selected button again restores the original image. Both effects use the same shutter sound and switch without text overlays. Only SA / MEMORY remains on the bezel. Pixel motion pauses offscreen, in hidden tabs and with reduced motion enabled.

The contact address is plain text with a separate mail link. Through 1024px the shared footer shows Pakistan · GMT+5. Above 1024px it shows a live 12-hour clock with seconds in Asia/Karachi.

Lint, type checking, 18 unit tests, the production build and 18 targeted Chromium checks passed. Coverage includes both themes at 320–1440 px, the header during scrolling, mobile accessibility, emulated touch, keyboard input, button release timing and audio, the 1024px footer breakpoint, manual navigation, pixel motion and suspension, broken images and midnight rollover. Desktop and emulated phone previews verified both portraits in order, navigation wraparound and both effects. See `evidence/phone-plain0.png`, `evidence/phone-plain1.png` and `evidence/full-zoom1-4.png`. Firefox, WebKit and physical devices were not tested in this pass.

## Experiments — Theme toggle feedback

Section links keep the selected pill in place until activation. The theme button contains its own highlight that fades in place on hover, keyboard focus or a brief tap.

The theme highlight now shares the selected link’s 2px vertical inset while preserving the full button target. Chromium measured 2px above and below both highlights on About at 390px and 1440px. The production build and four focused Chromium tests passed. See `evidence/theme-inset-dark.png`. Touch was emulated.

Lint, typecheck, 15 unit tests, the production build and six focused Chromium checks passed. Across 158 frames switching themes from About, both highlights stayed centered on their controls. Checked keyboard activation, emulated touch with reduced motion, route changes, hash jumps and spacing from 320px to 1440px. See `evidence/theme-local-dark.png` and `evidence/theme-local-light.png`. Physical touchscreens were not tested.

## Experiments — Phone orbit and light-theme contrast

Through 540px the upper copper strand follows the far side of the disk. Light mode uses deeper charcoal folds on Home and About. Painting the two sides of the knot separately removes a fine white gap at the crossing.

Build, lint, typecheck, 15 unit tests and five focused Chromium checks passed. Reviewed emulated widths from 360px to 1366px, including 540px and 541px. Dark disk captures matched the previous version at 768px and 1366px under identical reduced-motion settings. See `evidence/edge-540-hole.png`, `evidence/edge-360-fabric.png` and `evidence/edge-360-about.png`. Physical phones were not tested.

## Experiments — Silver & Ember

The home wave folds into an inclined black hole on activation. Fine copper lines follow the silver grains and wrap around the About knot. Light mode uses graphite ribbons, and portrait layouts have their own framing.

Production build, lint, typecheck, 15 unit tests and 15 focused Chromium checks passed, including a separate rerun with the clock paused for the pointer screenshots. Checks covered theme changes, keyboard and touch activation, reduced motion, WebGL fallback and axe. Phone-sized WebKit and Firefox smoke checks passed. See `evidence/phone-wave.png`, `evidence/phone-well.png` and `evidence/phone-portrait.png`. Touch was emulated and Chromium used software rendering. Physical device performance remains unverified.

## Experiments — interactive colors, navigation feedback and tab identity

The three interactive studies share the preview colors and backdrops. The navigation pill previews the pointed or focused control without changing the current route. The homepage tab reads “Saad Ali” and the favicon uses a white SA monogram on black.

Production build, lint, typecheck, 14 unit tests and 9 focused Chromium checks passed. These covered canvas colors in both themes, pointer and keyboard input, pause, reset, touch, reduced motion, pill placement, navigation and axe. Inspected desktop and phone captures and the favicon at 16px. Touch was emulated. Physical devices and other browser engines remain unverified for this change.

## Experiments — project navigation and Playground

Projects and case studies hide their footers through 1024px. Both return links show an accent arrow and the lower link follows all content on phones. The navbar uses layered shadows in both themes. Playground pairs wide, colored previews with gesture cues and custom line drawings. Visible previews settle after 4.8 seconds. The full studies retain their original rendering.

Lint, TypeScript, 14 unit tests and the production build passed. Chromium covered the footer breakpoint, both project return paths, selected filters, the compact header, keyboard and touch input, motion preferences and axe in both themes. The first pass exposed a caption naming mismatch and a short-screen overlap. All 10 targeted checks passed after the fixes. See `evidence/playground-chromium.png`, `evidence/compact-Playground.png` and `evidence/studies-tablet-chromium.png`. Touch was emulated. Physical devices, Firefox and WebKit were not checked for this change.

| Phase | Status | Checks and evidence |
| --- | --- | --- |
| 0 Baseline | Tested | Lint, strict types and production build passed. Windows worker needed execution outside sandbox. Read all kit files, inspected seven references, five screenshots and one-page PDF. Fresh main, no remote. |
| 1 Shell | Tested | Lint, types, unit, build and Chromium passed. 360px theme and focus check in evidence/shell-chromium.png. Preview npm run dev. |
| 2 Wave | Tested | Lint, types, build, two unit tests and Chromium idle, pointer and scroll passed. Compared fixed-time evidence/wave.png and wave-phone.png. Software rendering. |
| 3 Neural graph | Tested | Lint, types, build, Vitest and Chromium keyboard, touch, drag, rapid clicks, focus and theme checks passed. See evidence/midpoint.png, neural.png and morph.webm. Context recovery test in Phase 8. |
| 4 Gallery | Tested | Build, types, lint, 8 unit tests and Chromium wheel, Index, keyboard, mobile and reduced paths passed. Compared evidence/gallery-chromium.png and index.png. Three illustrated covers. |
| 5 Case studies | Tested | Lint, types, 9 units, build and 4 Chromium flows passed including history, direct return, clipboard and true 404s. Demo titles HTTP 200. Captured live mug editor. See evidence/{vend3d,floodguard,smartaid}.png. |
| 6 Playground | Tested | Build, lint, types and nine units passed. Chromium compared paused frames before and after pointer and keyboard input and tested reset, exit and resume. Inspected evidence/playground.png and three study slug captures. |
| 7 About | Tested | Contact and manual fallback tests passed with exact PDF bytes, lint, types, build and units. Compared evidence/about.png and about-phone.png. GitHub HTTP 200. LinkedIn blocked automated access with 999. |
| 8 Performance | Tested | Lint, types, 10 unit and 8 Chromium browser tests passed. Axe on ten views in both themes, no-WebGL, context loss, reload, seven viewport sizes and five visit cycles. See evidence/performance.json. Median software frame intervals 43.9 ms desktop and 16.6 ms at 390px. Desktop below target. Preview noindex. |
| 9 Release candidate | Planned | |

## Gravity and interaction refactor

The gravity well supersedes the Phase 3 network. The idle wave uses the same sampler and horizontal margins. A shared clockwise phase drives entry and exit. Hover disperses individual grains. The hero leaves with the page, with no separate scroll path. Home and About run automatically while visible and respect the system motion setting. Playback controls remain in Playground.

- Production build, lint, strict types and 13 unit tests passed. The unit tests cover five full controller cycles, interruptions, the eye and portrait sizing.
- Chromium, Firefox and WebKit passed the activation, touch, moving pill, navigation and Playground checks. The fixed-time localized scatter test runs in Chromium only.
- Chromium passed the two-theme axe audit, deep links, gallery controls, keyboard and touch, reduced motion, WebGL fallback and context recovery. Captures include `evidence/morph.webm`, `evidence/partial-scroll.png`, `evidence/reduced-gravity.png` and `evidence/gravity-mobile.png`.
- Headless Chromium with software WebGL recorded median frame intervals of 23.6 ms at 1586 x 992 and 16.9 ms at 390 x 844. The desktop run did not sustain 60 fps. Mobile sizes and touch were emulated.
- The local Ink Bloom comparison used a 1228 x 500 Canvas 2D surface with a forced readback, five warmup frames and 25 measured draws. With three added plumes the median was 263.6 ms before and 5.5 ms after. These are draw times, not end-to-end display latency.

## Artwork review

- SmartAid now uses navy concept artwork informed by the app's Flutter palette and SOS screen. The project gallery and case study share the same image. See `evidence/smartaid-gallery-chromium.png` and `evidence/smartaid-chromium.png`.
- The wave and gravity well use a short history of pointer strokes. Grains part and settle while the eye stays fixed. Projects remains accessible through the header and ordinary scrolling. Light mode uses neutral graphite particles.
- Double Vortex has layered spiral streams and two draggable centers. Living Fabric shades a deforming surface using its depth and normals. Ink Bloom keeps its previous rendering.
- The review capture is `evidence/interaction-review.webm`. Lint, TypeScript, the production build, 14 unit tests and the two-theme Chromium accessibility audit passed. Phone coverage uses emulation.

## Responsive gallery review

The navigation indicator now moves only on the horizontal axis within the fixed capsule. At 1024 CSS pixels and below or in short windows, the project gallery uses native horizontal scroll snapping. The desktop wheel, compact Index and reduced-motion vertical list remain available. The About page retains the stacked portrait on narrow screens and uses a single email link.

- The production build, lint, TypeScript and 14 unit tests passed. Chromium, Firefox and WebKit passed the navbar bounds, keyboard, rotation and contact checks. Native swipe and history restoration were exercised using Chromium touch emulation.
- The Chromium axe scans reported no violations on the tested desktop views or the phone gallery in either theme. See `evidence/projects-phone.png`, `evidence/projects-swipe.png` and `evidence/projects-tablet.png`. Physical-device frame rates have not been measured.

## Responsive Playground and About review

At 1024 CSS pixels and below, Playground shares the Projects scroll snapping, keyboard navigation, counter and chevrons. Only the centered visible preview plays. Reduced motion keeps the previews still and makes button navigation instant. The About portrait sits above the biography, followed by a collapsed Links button that reveals the same four contact destinations.

- Lint, strict TypeScript, 14 unit tests and the production build passed. The targeted Playwright run covered `rail`, `studies`, `mobile`, `contact` and `responsive`. Across Chromium, Firefox and WebKit, 39 passed and 6 Chromium-only cases were skipped on the other engines.
- Checked both themes, short screens, the 1024/1025 boundary, rotation, arrow keys, focus, both return paths, reduced motion and the experiment controls. Chromium touch emulation covered horizontal swipes, vertical scrolling over a preview and drawer taps. Physical devices and their frame rates remain unverified.
- Chromium axe found no violations in either theme on desktop or phone Playground and About, including both drawer states. The desktop preview also passed idle, hover and focus checks and retained the Projects wheel. Local captures include `evidence/studies-phone-chromium.png`, `evidence/studies-tablet-chromium.png`, `evidence/studies-844-chromium.png`, `evidence/about-phone-chromium.png`, `evidence/links-phone-chromium.png` and `evidence/links-tablet-chromium.png`.
- The approved history through `96aa4ec` was pushed to `Saad-0003/Portfolio-2.0` on `refactor/portfolio-gravity`. The responsive gallery and original drawer were committed locally as `6dced74`.

## Home and horizontal Links review

The hero retains the location and copyright. Projects keeps only its centered view switch. The new phone and tablet Links button opens sideways into one row and closes on another tap or Escape. The desktop About layout and portrait are unchanged.

- The mobile wave and well now use a shared particle count based on the projected wave area. Fixed-time 1586 × 992 desktop captures matched byte for byte. Compare `evidence/hero-before-390-3-wave.png` and `evidence/hero-after-390-3-wave.png`. Additional captures include `evidence/hero-after-768-1-wave.png`, `evidence/gallery-chromium.png`, `evidence/links-tray-touch.png` and `evidence/links-tablet-chromium.png`.
- Lint, strict types, 16 unit tests and the production build passed. Across Chromium, Firefox and WebKit, 39 browser checks passed and 12 Chromium-only checks were skipped on other engines. Coverage included widths from 320 to 1024, keyboard focus, touch, reduced motion, gravity transitions and the desktop gallery. A separate Chromium check verified the Canvas fallback round trip.
- Chromium axe found no violations in either theme on desktop Home, Projects and About or phone Playground and About. Touch was emulated. Physical-device rendering and frame rates remain unverified.

## Phone contacts and navigation review

The previous footer, tray and grain changes were committed locally as `381e8b4`. The About tray now shows Email, GitHub and Résumé through 560px. Wider layouts retain LinkedIn. The navigation indicator slides by moving its two edges together, preserving circular ends and a 2px inset inside the border.

- Lint, TypeScript, 16 unit tests and the production build passed. Chromium, Firefox and WebKit passed 20 targeted browser checks, with four Chromium-only cases skipped in the other engines. Chromium axe reported no violations on the tested mobile views in either theme.
- Chromium touch emulation at 3× device scale verified the contact lists at 320, 375, 425 and 768px and alignment across all three navigation links. See `evidence/about-phone-tray.png` and `evidence/about-pill-3x.png`. Physical devices were not tested.

## Responsive About layout review

The navigation and contact changes were committed locally as `5660e96`. The About page now keeps just the introductory sentence through 560px and gives the portrait more room on taller phones. The full biography remains on tablets and desktops. Both footer labels are hidden through 1024px on About only.

- Lint, strict TypeScript, the production build and 16 unit tests passed. Chromium, Firefox and WebKit passed 11 targeted checks, with four Chromium-only cases skipped on other engines. The phone axe checks passed in both themes.
- Captures include `evidence/about-layout-320.png`, `evidence/about-layout-375.png`, `evidence/about-layout-425.png` and `evidence/about-layout-768.png`. Phone and tablet widths were emulated.

## Deployment readiness · 24 Dec 2026

- Kept the existing design, particle counts, interaction controls and animation timing. The hero now waits for visibility, generates geometry in a worker and loads the WebGL scene concurrently. Worker failure falls back to the same seeded calculation. Project covers no longer trigger full scroll recalculations. Double Vortex reuses its strand geometry.
- A Chromium touch release occasionally stopped 95px before the next project without firing `scrollend`. The reel now checks centering after touch release and 180ms without scrolling. Native motion continues uninterrupted. The regression case reproduces the release offset with native snap disabled.
- Node 24.15.0, npm 11.12.1 on Windows. Lint, typecheck, 17 unit tests, production build and an offline Linux x64 lockfile dry run passed. Vitest and Playwright needed worker privileges outside the Windows sandbox. The dry run did not install packages or execute a Linux build.
- Checked all nine canonical links against a local build with `SITE_URL=https://portfolio.example` and `INDEX_SITE=true`. Verified that the default build omits canonicals, emits noindex and blocks crawling. Verified the résumé response, content-type protection and referrer policy locally. No deployment or remote writes.
- In two local Chromium samples per mode at 1586×992, the longest observed main-thread task was 113–116ms with the worker and 246–259ms with it blocked. The first WebGL frame was ready at about 1.1s in both modes. Results vary with machine load. The browser checks use emulated viewports and software WebGL. Physical phones and live hosting remain untested.

- Browser results across the initial run and targeted reruns cover 37 passing Chromium checks and 48 passing Firefox/WebKit checks. The latter skipped 26 Chromium-specific checks. Both Chromium axe scans passed. The copy-link test now uses the button's accessible name. Chromium sometimes consumed a tap after an abrupt emulated fling without issuing a click. The native swipe test now decelerates before release. That test and the interrupted snap regression both passed four consecutive runs.
- Two Chromium samples measured median frame intervals of 16.6–16.7ms at 390px and 35.1–40ms at 1586px. Both reported zero layout shift. These measurements do not guarantee 60fps on desktop. See `evidence/performance.json` for the latest sample.

## Mobile artwork and galleries · Improvements

- Increased the resolution and contrast of phone particles, fitted the wave to narrow viewports and curved the inner streams around the gravity well. The mobile portrait now uses a denser field. The existing frame-time safeguards remain active.
- Centered the slide numbers and progress line in both responsive galleries. Swipe, keyboard commands and taps on the line select slides. Removed the Playground footer across all sizes and individual studies. Living Fabric now uses diffuse shading, woven texture and a stitched edge.
- Production build, lint, typecheck and 17 unit tests passed. The final targeted Playwright run passed 47 checks across Chromium, Firefox and WebKit. Ten Chromium-only checks were skipped on the other two engines. Mobile axe checks passed in both themes. Reviewed the 3× phone captures under `evidence/phone-*.png` as well as desktop and landscape views. Mobile results are emulated. No physical device measurements.

## Compact header and hero footer · Improvements

- Preserved vertical scrolling and the Projects link. At widths through 1024px the hero labels fade over 72px of travel, finishing 16px before the compact header. Reduced motion uses an immediate visibility change. The phone header retains the name at the top of Home and uses a Home icon beside the pill elsewhere. Tablet layouts keep the full name. Desktop behavior is unchanged.
- Build, lint, typecheck and 17 unit tests passed. Chromium, Firefox and WebKit passed 43 targeted browser checks, with eight engine-specific skips. Covered shortened viewports, rotation, direct links, keyboard and touch navigation, mobile accessibility in both themes and restoring desktop width. Screenshots include `evidence/overlap-430.png` and `evidence/compact-Projects.png`. Viewports were emulated. Physical browser toolbar transitions were not tested.

## Desktop footer, gallery controls and About motion · Improvements

- The hero labels now clear the header at every width. Both responsive galleries use a centered 112–138px line with three tap targets at least 44px square.
- About rotates around a tilted axis at 4 degrees per second. The portrait shares the Home pointer trail and draws the grains in one reusable buffer. It pauses offscreen and stays still with reduced motion. See `evidence/knot-wake.png` and `evidence/knot-settled.png` at matching angles.
- Production build, lint, typecheck and 19 unit tests passed. Chromium, Firefox and WebKit passed 36 targeted checks with 12 engine-specific skips. These covered widths from 320px to 1920px, keyboard navigation and motion preferences. Chromium also checked scatter locality, touch and mobile accessibility in both themes.
- Headless Chromium recorded median animation frame intervals of 16.6–16.8 ms at 1440×900 and 390×844, sampling 60 frames each with and without pointer movement. Mobile viewports were emulated. Physical device performance remains unmeasured.

## Front-facing About motion · Improvements

- Replaced the full revolution with a 12-second loop at the original tilt and roll limits. The two movements peak a quarter-cycle apart. The same projection is used at every width. Reviewed the four poses in `evidence/knot-settled.png` and `evidence/knot-quarter-1.png` through `knot-quarter-3.png`.
- Production build, lint, typecheck, 19 unit tests and five targeted browser checks passed. Chromium, Firefox and WebKit covered motion and reduced motion. Chromium also checked scatter locality and phone artwork, with four skips on the other engines.
- Headless Chromium averaged 59.9–60.1 canvas draws per second at 390×844, 768×1024, 1440×900 and 1920×1080. Each sample covered 120 intervals, once idle and once during pointer motion. Physical device performance was not measured.

## Decisions to retain

- Name alone at upper left. Fresh visits start in dark mode unless a theme was saved. Each activation turns the grains clockwise, alternating between the wave and one silver gravity well.
- Keep the wave, project wheel, three-column Playground and About composition aligned with the four approved views. Use the other three references for the experiments alone.
- Feature Vend3D, FloodGuard AI and SmartAid in order. No further remote writes, indexing or launch without approval.
- Plan for /, /#projects, /projects/{vend3d,floodguard,smartaid}, /playground, /playground/{double-vortex,living-fabric,ink-bloom} and /about.
- Test 1586×992, 1440×900, 1280×720, 768×1024, 390×844 and 360×800. Evidence lives in ignored evidence/.
- Start with npm and Next 16 on Node 24, then Motion, theme, Lucide, Sonner and testing libraries. Add Three.js with Fiber for the wave and GSAP with ScrollTrigger for gallery travel.

## Experiments · Projects

The filterable project list opens floating previews with a curved line. Click a name to pin it, then open the card or click the same name again. Below 720px the vertical deck uses native scrolling and side buttons. The generated illustrations are concept art for the cards only. The original hero and case-study artwork remain in place.

Local checks passed for lint, strict types, 14 unit tests and the production build. The focused Playwright run passed 35 checks across Chromium, Firefox and WebKit with four Chromium-only checks skipped on the other engines. Tested with browser emulation, including touch and both themes. No physical devices or deployment. Local evidence is in evidence/experiment-final.log, evidence/experiment-1440-0.png, evidence/experiment-768-1.png and evidence/experiment-430-2.png.

### Equal previews and project colors

All desktop cards share the wide layout. The detail pages use the project palettes and place direct links below the summary. Screenshots and concept covers stay out of the reading pages. SmartAid links to its repository because no hosted app was confirmed.

Lint, typecheck, build and 14 unit tests passed. The focused browser suite passed 16 tests with two skips for the Chromium-only accessibility scan. Local responsive checks covered all three projects at nine widths from 320px through 1920px using browser emulation. See evidence/color-qa.log, evidence/equal-1440-1.png, evidence/tone-vend3d375.png, evidence/description-floodguard768.png and evidence/description-smartaid390.png.

### Returning to project cards

Both Back to projects links restore the matching desktop preview or scroll the mobile deck to the matching card. Keyboard focus follows the selection. The final URL stays at `/#projects`.

Lint, typecheck, the production build and 14 unit tests passed. All 24 focused browser tests passed in Chromium, Firefox and WebKit, including both links and reopening FloodGuard AI and SmartAid. Mobile checks used a 390 × 844 touch viewport in Playwright. No physical device testing. See evidence/return4-qa.log, evidence/return-1366.png and evidence/return-390.png.

### Returning with selected categories

Both Back to projects links restore the selected categories alongside the open card. This uses tab session storage and leaves project URLs unchanged. Browser Back still uses history state.

Lint, typecheck, 14 unit tests and the production build passed. The 27 focused Playwright checks passed in Chromium, Firefox and WebKit, covering a single filter, multiple filters, reload and clearing the selection. See evidence/category-final.log. Additional checks covered Firefox keyboard navigation, tablet touch, the fixed translucent navigation on compact project pages and both project footer labels from 390px to 1920px. Responsive checks used browser emulation.

## Open questions and owner replies

24 Dec 2026 · Three projects confirmed. Smart-Aid README confirms team roles. Origin pending.

## Resume point

Check git status and git log first. Start locally with npm run dev at http://localhost:3000.
