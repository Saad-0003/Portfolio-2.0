# Portfolio progress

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

## Decisions to retain

- Name alone at upper left. Fresh visits start in dark mode unless a theme was saved. A click or keyboard activation reverses the wave.
- Keep the wave, project wheel, three-column Playground and About composition aligned with the four approved views. Use the other three references for the experiments alone.
- Feature Vend3D, FloodGuard AI and SmartAid in order. No remote, indexing or launch without approval.
- Plan for /, /#projects, /projects/{vend3d,floodguard,smartaid}, /playground, /playground/{double-vortex,living-fabric,ink-bloom} and /about.
- Test 1586×992, 1440×900, 1280×720, 768×1024, 390×844 and 360×800. Evidence lives in ignored evidence/.
- Start with npm and Next 16 on Node 24, then Motion, theme, Lucide, Sonner and testing libraries. Add Three.js with Fiber for the wave and GSAP with ScrollTrigger for gallery travel.

## Open questions and owner replies

24 Dec 2026 · Three projects confirmed. Smart-Aid README confirms team roles. Origin pending.

## Resume point

Check git status and git log first. Start locally with npm run dev at http://localhost:3000.
