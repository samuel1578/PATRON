# PATRON redesign: progress log

## Status: steps 1–11 complete

All eleven steps in `docs/REDESIGN-PLAN.md` §6 are done and ticked. `pnpm tsc --noEmit` and `pnpm build` both pass (16 routes).

**What changed, in short**
- **Icons:** a PATRON icon set and six isometric service pictograms replace lucide everywhere.
- **Motion:** CSS reveals and stroke-draws, a FLIP for the projects filter, and GSAP (lazy) only for the Home build sequence. Everything respects reduced motion.
- **3D:** one plain three.js runtime (R3F/drei dropped to fit the budget). Each page has at most one lazy, gated canvas with an SVG poster fallback:
  - Home: the building build sequence;
  - Services: the site model;
  - Projects: the Ghana map with pins and a location filter;
  - Project detail: the model built to its stage, then a turntable;
  - Contact: a blueprint that builds as the form fills.
- **404:** a crane lowering the missing block.
- **Admin:** small motion polish.

**Numbers:**
- The lazy three + scene chunk is 140.6 KB gz (budget 160).
- Every scene is under 10 draw calls and 50k triangles (max 30.4k).
- Initial JS is about 235 KB gz on the public routes, except /contact at 310 KB (open item 1).

**What needs you:** the open items and the manual checklist at the end of the Step 11 section. In particular: approve the `// CONFIRM` copy, run Lighthouse on the deployed build, test on real phones, and add real photos.

The folder is not a git repository, so no per-step commits were made.

---

## Step 1: Cleanup and guardrails (done in an earlier session)

- `next.config.mjs`: removed `typescript.ignoreBuildErrors`; image optimisation on (AVIF/WebP). SVG placeholders opt out per image.
- Removed `cn`, `next-themes`; `shadcn` moved to devDependencies; unused v0 assets deleted.
- Warm stone tokens restored in `app/globals.css` (background white, `--stone: #f5f3ef`, warm secondary/border/input).

## Step 2: Icon system

**Files**
- New `components/icons/icon-base.tsx`: shared `<svg>` wrapper. 1.5px stroke, square caps, mitred joins, `currentColor`, decorative by default (`aria-hidden`), `title` prop gives `role="img"` + accessible name.
- New `components/icons/ui-icons.tsx`: Menu, Close, ChevronLeft/Right/Up/Down, Check, ArrowUp/Down, Phone, WhatsApp, MapPin, Clock, External, Logout, Trash, Star, Tag, Folder, plus toast status icons (Success, Info, Warning, Error, Spinner).
- New `components/icons/iso.ts`: isometric projection + fit-to-grid helper (procedural, no assets).
- New `components/icons/service-pictograms.tsx`: six isometric line pictograms (house, hotel tower, school block, factory shed, clipboard with schedule grid, house + dashed extension). 48-unit grid, `vector-effect: non-scaling-stroke` so the stroke stays 1.5px at any size; each edge is its own `<path>` for later stroke-draw animation.
- New `components/icons/index.ts` barrel.
- `components/site/service-icon.tsx`: lucide map deleted; now maps content keys to pictograms.
- lucide replaced in 15 files: `components/admin/{admin-shell,featured-manager,project-form}.tsx`, `components/site/{contact-details,mobile-nav,project-card,project-gallery,site-footer,site-header,whatsapp-button}.tsx`, `components/ui/{checkbox,dialog,select,sheet,sonner}.tsx`. (The plan said 16; 15 files imported lucide, including `service-icon.tsx`, which was rewritten.)
- `lucide-react` uninstalled.

**Decisions made on your behalf**
- The content keys in `lib/content/types.ts` (`'Home' | 'Building2' | …`) were left unchanged so that `lib/content/*` is untouched. `service-icon.tsx` maps them to semantic pictogram names. Renaming the keys is a safe follow-up if you want it.
- The WhatsApp glyph is a speech bubble with a handset in the PATRON line style, not WhatsApp's trademark artwork.
- `components.json` still has `"iconLibrary": "lucide"`. It only affects future `shadcn add` runs (generated components would import lucide again); left as is.

**Verified**: rendered every icon and pictogram once in a throwaway page (deleted) at 140px, 48px, 28px and 20px; `pnpm tsc --noEmit` and `pnpm build` pass.

## Step 3: Motion foundation

**Licence check (gsap.com/licensing, read 3 Dec 2026):** GSAP is under the Webflow "Standard No Charge" License (effective 30 Apr 2025, last modified 30 May 2025). The FAQ says commercial use is covered at no cost, and all plugins (ScrollTrigger included) are on public npm. The only prohibited use is inside no-code visual animation builders that compete with Webflow. A construction company's marketing site is not that, so **gsap + ScrollTrigger is used** (gsap 3.15.1). The licence can be amended by Webflow; re-check before launch.

**Files**
- `package.json`: + `gsap@^3.15.1`.
- New `lib/motion/tokens.ts`: ease, durations, stagger (60/80ms, max 6 items), max distance, `staggerDelay()`.
- New `lib/motion/gsap.ts`: one place to register ScrollTrigger + CustomEase (`patron-standard` = `cubic-bezier(0.22, 1, 0.36, 1)`); no smooth-scroll.
- New `lib/motion/use-reduced-motion.ts`: `useSyncExternalStore` on the media query. The server snapshot is "reduced", so SSR HTML always shows final states/posters.
- New `lib/motion/use-device-capability.ts`: plan §2 gating: reduced motion, `saveData`, `deviceMemory ≤ 2`, `hardwareConcurrency ≤ 2`, no WebGL2 → `limited`. `pending` during SSR/hydration.
- New `lib/motion/use-scroll-progress.ts`: one ScrollTrigger → ref (0→1) + optional callback for uniforms; killed on unmount; reduced motion → progress 1, no pin.
- New `lib/motion/use-in-view-once.ts`: IntersectionObserver one-shot (for lazy mounting).
- `components/site/reveal.tsx` rewritten: `variant: 'rise' | 'clip' | 'clip-left'`, `delay`, `threshold`. Uses data attributes, no per-frame state.
- `app/globals.css`: motion tokens as CSS vars (`--duration-*`, `--stagger-*`, `--ease-standard`, also a Tailwind `ease-standard` utility). Old `.reveal` classes replaced; hidden start states apply only under `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`, so no-JS and reduced-motion users always see content. The existing global reduced-motion kill switch is kept.

**Decisions**
- Reveals stay CSS transitions + IntersectionObserver (cheap, no GSAP on pages that only need reveals). GSAP is reserved for scroll-scrubbed sequences, as plan §2 says.
- `rise` uses 8px (plan §4.2 asks for 8px; within the 16px max).
- `CountUp` untouched (plan: "keep").

**Measured** (initial JS, gzip sum of chunks referenced in prerendered HTML; script-based, Next 16 no longer prints sizes): `/` 230.8 KB, `/services` 230.3 KB, `/projects` 233.8 KB, project detail 231.9 KB, admin 239–250 KB. GSAP is not yet imported by any page.

## Step 4: 3D foundation

**Files**
- `package.json`: + `three@^0.187.0`, devDependency `@types/three`. (`@react-three/fiber` and `@react-three/drei` were installed, measured, and removed; see decisions.)
- New `components/three/types.ts`: three-free contract between the eager shell and lazy scenes (`MountScene`, `SceneHandle`, `ProgressRef`).
- New `components/three/runtime.ts`: `defineScene(factory)` → one WebGLRenderer (`antialias: false`, alpha, dpr [1, 1.5]), Accra lighting (warm low west key + navy hemisphere ambient), render loop only while active, renders only when progress changed or the scene asks, DPR governor (drops to 1 below 45 fps, max 3 flips), ResizeObserver, full disposal + `forceContextLoss` on unmount, context-lost → poster.
- New `components/three/scene-shell.tsx`: gating via `useDeviceCapability` → poster first (SSR) → load on in-view (200px margin) + `requestIdleCallback` → pause off-screen / hidden tab → dispose on unmount. Exposes `data-scene-state` (`pending | waiting | loading | running | paused | failed | limited:<reason>`) for QA.
- New `components/three/materials.ts`: shared materials (blueprint lines light/dark, gold survey line, concrete, block, steel, gold, glass, laterite ground) + unit box geometry; procedural only.
- New `components/three/primitives/`: `beats.ts` (four beats + shared types, three-free), `build-instances.ts` (instanced boxes that grow/drop/pop by progress windows; one draw call), `rebar-cage.ts`, `column.ts` (+ pad footing), `slab.ts`, `block-wall.ts` (bonded courses, rectangular openings), `line-set.ts` (segments drawing in by progress), `roof-geometry.ts` + `roof-gold.ts` (gable / low-gable / flat parapet; lands last, in gold), `building-geometry.ts` (typology generator: house | apartment | hotel | school | factory; pure data + `buildingBudget()`), `building.ts` (assembles it, 6–7 draw calls).
- New dev sandbox `app/dev/three/{page.tsx,three-sandbox.tsx,sandbox-scene.ts}`: `robots: noindex, nofollow, nocache`; not linked; the site has no sitemap, so nothing to exclude. Deep links `?t=hotel&p=0.6&ghost=1&tone=dark`. Shows a computed budget table and live renderer stats. **Delete in step 11.**

**Decisions made on your behalf**
- **Dropped @react-three/fiber (and drei); three.js is driven imperatively.** Measured lazy chunk: R3F `<Canvas>` + drei = **240.9 KB gz**; R3F with a hand-made root and selective `extend()` = **191.7 KB gz**; plain three.js runtime = **140.9 KB gz** (budget 160). R3F's bundled React reconciler (~50 KB gz) made the budget unreachable, and the plan's own reason for R3F was "small bundles". Everything else in plan §2 is kept: one canvas per page, a shared progress ref (never React state), gating, posters, disposal. Scenes are `defineScene((ctx) => ({ update(progress), dispose() }))`.
- Loading uses a dynamic `import()` inside `SceneShell` (via a `load` prop) instead of `next/dynamic` components; same effect (separate lazy chunk, client-only, mounted on in-view + idle), and the shell can own the canvas.
- `components/three/canvas-root.tsx` from the plan's tree became `runtime.ts` (no React needed inside the canvas).
- No real-time shadows (an extra render pass would double draw calls); the "long soft shadows" of the lighting model are left for posters/gradients.
- Quality tiers: `low` on screens ≤ 767px or ≤ 4 cores (bigger blocks, no stirrups), roughly ⅓ of the instances.

**Measured**
- Lazy 3D chunk (three + runtime + primitives): **140.9 KB gz**. Not in any route's initial JS (`/dev/three` initial 231.9 KB, same as other routes).
- Budget per typology (computed by `buildingBudget`, confirmed live in Chromium: school 11,192 and hotel ≈ 30.4k triangles):

| typology | draw calls | triangles high / low |
| --- | --- | --- |
| house | 6 (+1 ghost) | 7,964 / 3,020 |
| apartment | 6 (+1) | 19,616 / 6,368 |
| hotel | 6 (+1) | 30,404 / 12,644 |
| school | 6 (+1) | 11,192 / 3,896 |
| factory | 6 (+1) | 17,624 / 5,888 |

All under < 10 draw calls and < 50k triangles.

**Note for testing:** headless Edge with SwiftShader throttles rAF and stalls on sync WebGL calls on this machine, which gave false "blank canvas" results. Playwright's Chromium (browser-automation skill) renders correctly.

## Step 5: Home

**Files**
- `components/site/hero.tsx`: rebuilt per §4.1 #1. Full-bleed photo (priority, slow settle), navy gradient bottom-left, expanded H1 split into line spans with a staggered rise, gold setting-out line with pegs drawn under the heading. CSS-only, so no JS is needed for the hero.
- `components/site/trust-strip.tsx`: navy band; the baseline and ticks draw in (`Reveal variant="draw"`) with a stagger; the count-up is kept.
- New `components/site/build-sequence.tsx`: "Foundation to Future". A sticky 100svh stage in a 200svh (mobile) / 250svh (desktop) section; GSAP ScrollTrigger scrubs a progress ref; the beat list and progress line are updated through DOM attributes (no React state); a Skip link jumps to `#about`. Under reduced motion: no sticky, natural height, all beats at full opacity, poster only.
- New `components/three/scenes/home-build-sequence.ts`: apartment block, dark tone. The camera goes from overhead (set out) to a ¾ hero angle at the finish; distance is fitted to the bounding radius and the live fov/aspect so the whole block with its gold parapet is in frame on any panel shape. Scroll input is damped.
- New `components/three/posters/home-build-poster.tsx`: four isometric SVG stages (server-rendered; also the reduced-motion / low-end view).
- `components/site/about-section.tsx`: asymmetric 5/7 grid; the photo bleeds off the left edge and wipes in; value icons are new PATRON line icons (plumb line, helmet, key).
- `components/site/leadership-section.tsx`: navy plates, gold rule, expanded monograms.
- `components/site/services-overview.tsx`: a hairline grid of six tiles; isometric pictograms draw in on enter and redraw on hover/focus; each tile links to `/services#<id>`.
- `components/site/project-card.tsx`: no lift on hover; the image wipes in and does a slow 1.04 zoom; the Ongoing badge pulses once.
- `components/site/featured-projects.tsx`, `components/site/cta-band.tsx`: expanded headings; the CTA band gets a drawn elevation in faint line work.
- `components/site/section-eyebrow.tsx`: deleted (no longer used).
- `app/globals.css`: hero keyframes, build-sequence beat states, `pulse-once`, `redraw-on-hover`. Clip reveals now clip the wrapper's children, not the wrapper itself: a fully clipped target never intersects, so its reveal never fired.
- `lib/motion/use-scroll-progress.ts`: GSAP is imported lazily inside the effect.
- `lib/content/site.ts`: `homeContent.buildSequence` (heading, four beats, Skip label, scene label), all `// CONFIRM`.

**Decisions made on your behalf**
- The pinned section uses CSS `position: sticky` plus a ScrollTrigger scrub, not GSAP `pin`. There's no pin-spacer or layout jump, and reduced motion just drops the sticky.
- GSAP is a lazy chunk, loaded only when a scrubbed section mounts. It stays out of the initial JS.
- Typology for the home scene: apartment (the most generic multi-storey block).
- Section eyebrows ("About Us", "What We Do", "Our Work") are no longer shown; the expanded headings carry the hierarchy. The strings stay in `lib/content/site.ts`.
- The CTA band and project card changes also apply on the other pages that use them (/services, /projects, detail).
- Service tiles link to `/services#<service id>`; the anchors are added in step 6.

**CONFIRM copy:** "From the ground up.", the four beat texts, "Skip", and the scene's accessible label.

**Measured**
- Home initial JS: **234.4 KB gz** (+2.5 KB vs step 4; the small GSAP loader is the only GSAP code in initial JS, 3.6 KB).
- Lazy: three + home scene **142.6 KB gz**; GSAP + ScrollTrigger **46.3 KB gz**.
- Home scene: 6 draw calls; 19,616 triangles (high) / 6,368 (low).
- Visual check in Chromium at 1280×800: beats switch at 10 / 55 / 100 %, the scene runs, the finish frame shows the whole block and gold parapet, and the About and card photos wipe in. The only console error is the expected `/_vercel/insights` 404 on a local build.

**Open:** the Miklin cards still show `placeholder.svg` covers (no photos in content).

## Step 6: Services

**Files**
- New `components/three/scenes/services-site-model.ts`: one blueprint plot with four massing models (house, hotel tower, school block + kitchen, factory shed + office), a tower crane and a survey grid. The active service's model rises from wireframe to solid concrete and its edges turn gold. The camera blends between per-service framings fitted to the panel aspect. Project Management sweeps a gold survey line, picks out every outline and swings the crane. Renovation & Extensions slides an extension onto the house. Changes glide (time-damped).
- New `components/three/scenes/services-site-model-data.ts` (three-free): one stop per service (by `service.id`) with focus, framing and crane heading; `siteProgress(id)`.
- New `components/three/posters/services-site-poster.tsx`: the same plot as an isometric SVG (first paint, reduced-motion and low-end view).
- New `components/site/services-site-model.tsx`: the sticky scene panel on the left (md+) and six service blocks on the right (`id` = service id, so `/services#<id>` from the home tiles lands on the block). Each block holds an isometric pictogram that draws in, a numbered rule that turns gold when active, the title, summary and description (rise reveal).
- `components/site/page-header.tsx` (all inner pages): expanded H1 rising out of a clip; blueprint grid drifting slowly.
- `components/site/cta-band.tsx`: optional `lead` line; /services passes "Have a project in one of these sectors?".
- `app/(site)/services/page.tsx`: uses the new section. `components/site/service-rows.tsx` deleted.
- `lib/content/site.ts`: `servicesPageContent.siteModel.sceneLabel` and `servicesPageContent.ctaLead`, both `// CONFIRM`.

**Decisions made on your behalf**
- **Mobile has no WebGL on /services.** Plan §4.2 asks for "a 16:9 band above each service", which would mean six canvases and break the one-canvas rule. Each block's isometric pictogram is the per-service poster instead. The scene panel is `display: none` below 768px, so it never loads there.
- The active service comes from an IntersectionObserver (the block crossing the middle of the viewport) writing the progress ref. The scene damps toward it, so the page needs no GSAP.
- Stock images: no longer rendered. The `image` fields in `lib/content/services.ts` are left in place, since content is only added to, never deleted (stop rule).
- The optional process strip (§4.2 #4) is skipped: it would repeat the Home build sequence.
- Blueprint drift uses a transform on an oversized layer instead of animating `background-position` (compositor-only, no repaints). The page header change applies to every inner page.
- The crane gets its own light-steel material: the shared dark steel disappeared against navy.

**CONFIRM copy:** "Have a project in one of these sectors?" and the site model's accessible label.

**Measured**
- /services initial JS **235.1 KB gz** (home 234.8, projects 235.6).
- Lazy: three + site model **140.6 KB gz** (the services route loads no GSAP).
- Site model: **8 draw calls** (plot, survey grid, massing solids [instanced], massing edges, extension solid, extension edges, crane [instanced], sweep line) and **~180 triangles**.
- Visual check in Chromium at 1280×800 and 390×844: every service activates its model; the mobile view shows pictograms only (scene panel never mounts). With reduced motion: `limited:reduced-motion`, 0 canvases, poster shown, no sticky.

## Step 7: Projects

**Files**
- New `lib/geo/ghana-outline.ts`: Ghana outline from **Natural Earth 1:50m admin-0** (public domain), downloaded and simplified offline (213 → 200 points, Visvalingam–Whyatt, 0.001°). Imported only by the server poster and the lazy scene, so no client bundle carries it.
- New `lib/geo/ghana.ts` (three-free): bounds, equirectangular projection (longitude scaled by cos 8°), the map frame and `framePercent()` for pins, town coordinates, `placeIdOf(location)`. **Atiavi is `// CONFIRM`** (best estimate 5.79° N, 0.84° E, on the Keta lagoon coast west of Anloga).
- New `lib/geo/project-sites.ts`: groups projects by town in a fixed order shared by the scene and the pins.
- New `components/three/scenes/projects-ghana-map.ts`: extruded navy Ghana on a 1° blueprint graticule with a white coastline/border hairline. A gold column at each town, height = number of projects; Atiavi (ongoing only) gets a rebar cage. On enter it tilts from a flat blueprint (top-down) to 35° while the columns rise in sequence (2.6 s, time-based). It reports column tops as screen anchors.
- New `components/three/posters/projects-map-poster.tsx`: flat SVG map in the same frame as the pins.
- New `components/site/projects-map.tsx`: "Where we've built." section with the map, a legend (Completed / Ongoing, existing labels) and DOM pins. Pins are buttons with town labels and a hover/focus card (town, count, project titles); a click filters the grid by `?location=` and scrolls to it.
- `components/three/types.ts`, `runtime.ts`, `scene-shell.tsx`: new optional `onAnchors` channel (screen positions for DOM overlays, DOM writes only; reset to `[]` when the poster comes back).
- `components/site/projects-browser.tsx`: location filter synced with the map (URL param `location`). The filters are restyled as drawing-sheet tabs with a gold underline that slides in. URL updates use `history.replaceState`, which Next keeps in sync with `useSearchParams` (no server round trip). FLIP grid animation (WAAPI, transform/opacity, staggered entries; skipped under reduced motion).
- `app/(site)/projects/page.tsx`: compact header; the Suspense fallback (the static HTML, since the browser reads search params) now renders the map poster and pins above the skeleton grid, so the map is in the first paint.
- `components/site/page-header.tsx`: `compact` prop.
- `lib/content/site.ts`: `projectsPageContent.locationLabel` and `projectsPageContent.map.*` (heading, caption, scene label, count strings, pin action), all `// CONFIRM`.

**Decisions made on your behalf**
- **No region hairlines.** Natural Earth admin-1 for Ghana means a ~40 MB file at 1:10m (1:50m admin-1 doesn't cover Ghana). A 1° graticule gives the blueprint feel instead.
- **Pins are DOM buttons that track the 3D columns**, not raycast hits on the canvas. They give keyboard focus, hover cards and screen-reader names for free, and they work the same on the poster. Because they are visible and focusable, the plan's visually hidden list would only duplicate them, so it is not added. The new location tabs are another path.
- The FLIP animation is hand-written (about 40 lines) rather than GSAP Flip or view transitions: no new dependency, nothing loaded on this route.
- Skeletons now show only in the initial Suspense fallback. Filtering is instant on the client, so a skeleton swap would only interrupt the FLIP animation.
- The Japanese Embassy apartments share the Accra pin (no more precise area is known; plan §7 open item).
- Map materials are scene-owned: the shared gold looked muddy in the low side light, so the columns get a light emissive; the rebar is light steel against the navy land.

**CONFIRM copy:** "Where we've built.", the caption, "Location", "1 project" / "{count} projects", "Show projects in {place}", the map's accessible label; Atiavi coordinates.

**Measured**
- /projects initial JS **239.4 KB gz** (+3.8 KB: map section, pins, FLIP).
- Lazy: three + map scene **140.6 KB gz**.
- Map scene: **5 draw calls** (graticule, land, outline, columns [instanced], rebar [instanced]), **~900 triangles** (extruded outline ≈ 800).
- Visual check in Chromium at 1280×800 and 390×844: tilt and columns render; the Kumasi hover card shows; clicking the pin sets `?location=kumasi` and filters to 1 card; "All" brings back 5 (FLIP). With reduced motion: poster with pins, 0 canvases.

## Step 8: Project detail

**Files**
- New `components/three/scenes/project-progress-data.ts` (three-free): category → typology (commercial → hotel, industrial → factory, residential → apartment, institutional → school); status → stage (ongoing → foundation); the progress each stage stops at.
- New `components/three/scenes/project-progress.ts`: `mountProject(typology, stage)`. The building builds up to its stage over ~3 s when the panel comes into view, then turns slowly (turntable; the loop pauses off-screen). Ongoing projects keep the ghost wireframe for the unbuilt rest.
- New `components/three/posters/project-progress-poster.tsx`: isometric poster per typology and stage, drawn from the same typology specs (complete: block with gold roof; foundation: column grid, pads and starter bars, rest dashed).
- New `components/site/project-header.tsx`: full-bleed cover (slow settle, LCP image), navy gradient, breadcrumb, status badge, expanded title rising out of a clip, location with the pin icon, summary.
- New `components/site/project-build-status.tsx`: the model on a navy blueprint panel with a stage chip ("Current stage: Foundation" / "Completed").
- New `components/site/project-title-block.tsx`: facts as a drawing title block (heavy outer border, ruled 2-column grid, practice name row, CTA in the foot).
- `components/site/project-gallery.tsx`: the first photo is no longer `priority` (the cover is the LCP); the lightbox cross-fades between photos and gains a thumbnail strip that slides the active photo to the centre; dialog width fixed (the base `sm:max-w-sm` was overriding it).
- `components/three/primitives/building-geometry.ts`: `typologySpec()` export for posters.
- `app/(site)/projects/[slug]/page.tsx`: header → build status + title block (stone band) → gallery + about → more projects (cards already clip-reveal) → CTA.
- `lib/content/site.ts`: `detail.currentStageFoundation`, `detail.sceneLabelComplete`, `detail.sceneLabelFoundation`, all `// CONFIRM`.

**Decisions made on your behalf**
- The model builds to its stage on enter and then turns, for completed and ongoing projects alike. The turn is slow (0.12 rad/s) and stops off-screen.
- Ongoing = foundation stage, stopped where pads and column cages are up and the slab is not yet poured. This matches the Atiavi description ("fixing the column reinforcement ahead of concreting"). It is derived from status, so any future ongoing project also shows foundation until a stage field exists in content.
- The fact labels (Location, Status, Year, Category, Client) stay as they were in the page; the practice name row reuses `brand.legalName`.

**CONFIRM copy:** "Current stage: Foundation" and the two accessible scene labels.

**Measured**
- Detail routes initial JS **235.7 KB gz** (+2.5 KB).
- Lazy: three + progress scene **140.6 KB gz**.
- Scenes: the building budgets from step 4 (6 draw calls, +1 with the ghost): hotel 30,404, factory 17,624, apartment 19,616, school 11,192 triangles (high).
- Visual check in Chromium at 1280×800 and 390×844: Atiavi (school, foundation + ghost), Miklin Accra (hotel, complete, gold parapet), Valley Fresh (factory, gold low gable). Lightbox and thumbnail strip OK.

## Step 9: Contact

**Files**
- New `components/three/scenes/contact-blueprint-data.ts` (three-free): four stages and their build progress; the `ContactSignal` type.
- New `components/three/scenes/contact-blueprint.ts`: `mountContact(signal)`. A house as a blueprint wireframe (ghost) that builds (damped) as the progress ref rises: 0 valid fields = setting-out, then foundation → walls → slab → gold roof. On success the camera orbits once (3.2 s) and settles; nothing moves backwards on an error.
- New `components/three/posters/contact-blueprint-poster.tsx`: the same house as an isometric SVG whose parts fill in by stage, driven by a `data-stage` attribute through CSS (`.bp-*` in `app/globals.css`), so the poster stays server-rendered.
- New `components/site/contact-workspace.tsx`: form beside the panel (desktop, `lg+`). `onStage` → progress ref + `data-stage`; `onSuccess` → the scene's signal. No React state drives the model.
- `components/site/contact-form.tsx`: `useWatch` on the four required fields, each checked against its own rule in `quoteSchema.shape`. The valid count (0–4) is reported via `onStage`, and success via `onSuccess`. New mobile/tablet `BuildBand` above the submit button: four SVG segments that fill as fields become valid, gold for the roof, `aria-hidden`.
- `components/site/contact-details.tsx`: rows with the PATRON icons in navy tiles and 64px-tall tap targets. The Dodowa office note is a site-hoarding badge (gold/navy hazard rail). The placeholder map is replaced.
- New `components/site/contact-map.tsx`: static SVG map of Accra–Dodowa: navy sea, a gridded land mass cut by the Natural Earth coastline, a schematic dashed road, a gold pin on Accra, a hollow marker for Dodowa. `role="img"` with the existing map label.
- `app/(site)/contact/page.tsx`: compact header, the workspace with details + map in the aside.
- `lib/content/site.ts`: `contactPageContent.buildStages` (Foundation / Walls / Slab / Roof) and `blueprintLabel`, both `// CONFIRM`.

**Decisions made on your behalf**
- **Stages count valid fields** (0–4) instead of tying each stage to one field. People fill forms in any order, and the model should still only grow, foundation first.
- The 3D panel shows only at `lg` (1024px+), where it can sit beside the form; below that the SVG band is the indicator (plan: "mobile: a slim progress band", widened to tablets).
- The success orbit is triggered by a mutable signal object the scene reads each frame, rather than overloading the progress value.
- The road on the map is drawn as a schematic, not to survey. The town names come from existing content.

**CONFIRM copy:** the band labels "Foundation", "Walls", "Slab", "Roof" and the panel's accessible label.

**Measured**
- /contact initial JS **311.9 KB gz** (measured from the live HTML, since the page is dynamic because of `?fail=1`). Most of it is the form stack that was already there (react-hook-form, Zod, base-ui Select/Checkbox); see open items.
- Lazy: three + contact scene **140.6 KB gz** (shared three chunk).
- Contact scene: house 6 draw calls + ghost = 7; 7,964 triangles (high) / 3,020 (low).
- Visual check in Chromium at 1280×900 and 390×844: stage 0 → 2 → 4 builds the model (gold roof at 4); success orbit and panel; mobile band fills (2/4); 0 canvases on mobile; map and hoarding badge render.

**Open:** /contact is the heaviest route. Candidates: swap `zod` for `zod/mini`, or validate with a small hand-written checker on the client and keep Zod on the server action; lazy-load the Select.

## Step 10: 404 and admin polish

**Files**
- New `components/site/crane-illustration.tsx`: SVG tower crane (lattice mast and jib, counter-jib, trolley) over a bonded block wall with one block missing in the top course (dashed outline). The gold block on the hook lowers towards the gap and rises again, slowly and forever, and never quite seats. The rope and block move as one group, with the rope clipped at the jib. CSS only (`crane-lower`, 7 s, alternate); under reduced motion the block hangs static over the gap.
- `app/not-found.tsx`: two-column layout (copy left, crane right; stacked on mobile), expanded heading. Copy unchanged.
- `components/admin/projects-table.tsx`: rows enter with a short fade/4px rise, 40ms stagger capped at 6 rows (`admin-row-enter`).
- `components/admin/featured-manager.tsx`: reorder feedback. The moved row flashes a gold tint and left rule once it lands (WAAPI; skipped under reduced motion).
- `components/ui/sonner.tsx`: toasts get square corners and a gold left rule.
- `app/globals.css`: `crane-load`, `crane-lower`, `admin-row-enter`.

**Decisions made on your behalf**
- Featured order is changed with arrow buttons (there is no drag and drop in the admin), so "drag-reorder feedback" applies to the arrow moves.
- Admin icons were already replaced in step 2; no 3D in admin.

**Measured**
- No route JS change worth noting; the 404 is CSS + SVG only (0 canvases).
- Visual check in Chromium: 404 at 1280×800 (block mid-loop, then near the gap) and 360px with reduced motion (static, stacked layout, no overflow).

## Step 11: QA pass (static)

This was a static pass: code review plus build measurements. Lighthouse, real devices and screen readers are in the manual checklist below.

**Files**
- Deleted `app/dev/` (the 3D sandbox route) and `components/ui/separator.tsx` (unused).
- Dead code removed: `buildingBudget` / `BuildingBudget` / `BOX_TRIANGLES` (building-geometry.ts) and `BEAT_COMPLETE` (beats.ts and its re-export).
- `components/icons/service-pictograms.tsx`, `components/site/cta-band.tsx`: **icon fix** (the fragmented service icons you reported). Chromium miscomputes the dashes for paths that combine `pathLength="1"` with `vector-effect: non-scaling-stroke`, so drawn lines showed as fragments. Drawn paths no longer use `non-scaling-stroke`; the pictograms use `strokeWidth={1}` on their 48-unit grid instead. Checked visually on Home, Services and the CTA band. (This replaces the step 2 note about non-scaling strokes.)
- `components/site/count-up.tsx`: writes the number into React's own text node per frame instead of calling `setState` per frame (plan §5).
- 320px fixes:
  - `components/site/hero.tsx`: H1 `clamp(2rem,10.5vw,2.5rem)` below md.
  - `components/site/trust-strip.tsx`: figures `2.75rem` on the smallest screens.
  - `app/globals.css`: `.font-expanded` gets `overflow-wrap: break-word`, plus a narrower stretch (112.5%) under 360px.
  - `components/site/projects-map.tsx`: hover cards align left/right by pin position, `max-w-[70vw]`, and the section clips horizontal overflow.
  - `components/site/contact-form.tsx`: BuildBand labels are smaller with tighter tracking below `sm`.
- `components/site/projects-browser.tsx`: filter tabs raised from 40px to 44px (`h-11`), with a gold focus ring.

**Budgets (clean production build)**

| | Measured | Budget |
| --- | --- | --- |
| three + scene chunk (lazy, shared by all scenes) | 140.6 KB gz | ≤ 160 KB |
| GSAP + ScrollTrigger (lazy, Home only) | 46.3 KB gz | (not in the scene budget) |
| Home buildings | 6 draw calls (+1 ghost); max 30,404 triangles (hotel) | < 10, < 50k |
| Services site model | 8 draw calls, ~180 triangles | < 10, < 50k |
| Projects Ghana map | 5 draw calls, ~900 triangles | < 10, < 50k |
| Contact blueprint | 7 draw calls, 7,964 triangles | < 10, < 50k |

Initial JS per route (gz):

| Route | Initial JS |
| --- | --- |
| / | 235.3 KB |
| /services | 235.6 KB |
| /projects | 239.7 KB |
| /projects/[slug] | 235.9 KB |
| /contact (live HTML) | 310.0 KB |
| 404 | 231.1 KB |
| admin | 241–259 KB |

The 3.6 KB "gsap" chunk in the initial load is the dynamic-import loader in `lib/motion/gsap.ts` (it mentions ScrollTrigger by name), not GSAP itself.

**Reviewed, no change needed**
- **Low-end gating** (`use-device-capability`): matches §2. No canvas when any of these is true: reduced motion, Save-Data, `deviceMemory ≤ 2`, `hardwareConcurrency ≤ 2`, or no WebGL2. Every scene has an SVG poster and loads lazily on visibility; context loss falls back to the poster. Each page has at most one canvas.
- **Reduced motion**:
  - All CSS keyframes live inside `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`, and a global kill switch covers the rest.
  - JS motion checks the preference first: FLIP, gallery scroll, featured flash, scroll progress, count-up, build sequence (no pinning, all beats shown).
- **Keyboard / ARIA**:
  - Skip-to-content link in the site layout; a Skip link past the pinned build sequence.
  - Map pins are real buttons with `aria-pressed`, full labels, 44px hit areas and focus rings.
  - The gallery thumbnails, lightbox, previous/next and close are labelled buttons (base-ui dialog traps focus).
  - Scenes are `role="img"` with a label; decorative SVG is `aria-hidden`.
  - Contact rows are links with 64px targets; form status uses `aria-live`.
  - No click handlers on non-interactive elements.
- **Icons/deps**:
  - No `lucide-react` imports remain.
  - Every dependency in package.json is imported (GSAP only through `lib/motion/gsap.ts`; shadcn through the CSS import).

**Open items (whole run)**
1. **/contact is 310 KB initial JS**, about 75 KB over the other routes: react-hook-form, Zod and base-ui Select. Options: `zod/mini`, client-side hand validation with Zod kept on the server action, or a lazy-loaded Select.
2. **All `// CONFIRM` copy** in `lib/content/site.ts` needs your approval.
3. **Atiavi coordinates** `[0.84, 5.79]` are approximate (CONFIRM). The Japanese Embassy apartments pin uses the Accra point.
4. **Placeholder images** (`placeholder.svg` stock for Miklin and others) still need real photos.
5. `components.json` still says `"iconLibrary": "lucide"`; a future `shadcn add` would bring lucide imports back. Change it or replace the icons after each add.
6. `@vercel/analytics`: keep or remove (decision left to you).
7. Spinners rely on the global reduced-motion kill switch rather than a per-component check.
8. `tsconfig.tsbuildinfo` is a build artefact; ignore it once the folder becomes a git repo.

**Manual checks still needed** (not possible in this unattended run)
- [ ] Lighthouse mobile ≥ 90 (Performance, Accessibility, Best Practices, SEO) on Home, Projects and Contact, on the deployed build.
- [ ] Real devices: an iPhone (Safari), a mid-range Android (Chrome), and a low-end Android to confirm the poster fallback.
- [ ] Scroll the Home build sequence on a phone and a trackpad; check that pinning feels right and the Skip link works.
- [ ] Screen readers: VoiceOver (iOS/macOS) and NVDA (Windows) on the map pins, the filters, the gallery lightbox and the contact form errors and success.
- [ ] Keyboard-only run through every page, including the admin.
- [ ] OS reduced-motion on: every page shows final states and posters, with no pinning.
- [ ] 320px in a real browser (the review here was done in code).
- [ ] Visual polish pass with the real photos in place.
- [ ] Approve the CONFIRM copy and the Atiavi coordinates.

## Follow-up: GlowText (brand glow highlight)

**Files**
- New `lib/glow-highlight.ts`:
  - `BRAND_HIGHLIGHTS` (from `brand.legalName`, with and without the final full stop);
  - `createHighlightPattern` (dedupe, longest first, regex-escape, one capture group, `gi`);
  - `splitHighlights` (exact, case-insensitive membership).
- New `components/site/glow-text.tsx`: `<GlowText text highlights? surface? className?>`. A server component: no hooks, no client JS, plain parts are bare text nodes.
- `app/globals.css`:
  - new `--gold-deep: #8a6a1a`;
  - `.glow-text`: gold, 1.25em (two Tailwind steps above base), weight 600, body font, `line-height: 1` so paragraph spacing stays even, two-layer gold halo of 8px at 30% and 18px at 12%.
- Pilot, wherever "PATRON Construction Company Ltd." is visible text: About paragraph (Home), the /projects header intro, the footer copyright, and the project-detail facts card.

**Decisions**
- `surface="dark"` uses the brand gold. `surface="light"` uses `--gold-deep`, because plain gold on white is about 2.3:1 contrast and fails WCAG; the deep gold is 5:1 on white.
- No fade-in: the source spec used Framer Motion, which is not a dependency here; the glow is static, so reduced motion needs nothing.
- Metadata titles and logo alt text are not visible copy and are left plain.

## Follow-up: Services site model, finished buildings and mobile pinning

**Files**
- New `components/three/scenes/services-site-buildings.ts`: four finished buildings, each with its own look:
  - **house:** cream walls, terracotta hip roof, veranda, black polytank;
  - **hotel:** stone podium with a glazed lobby, white tower with blue glass ribbons and fins, gold parapets;
  - **school:** ochre walls with a maroon dado, blue louvres, green roofs, veranda, kitchen chimney;
  - **factory:** steel cladding with a blue band, roller doors, blue tanks, office block, truck.

  Plus the renovation extension and seven low-poly trees. Everything is merged into one mesh with per-vertex colour and a `buildingId` attribute.
- `components/three/scenes/services-site-model.ts`:
  - each building rises out of its blueprint outline through a vertex-shader uniform (`uRise[buildingId]`), and the extension slides via `uExtension`;
  - Project Management now raises the whole site;
  - the crane is site yellow, with a cab and a hook.

  Draw calls went from 8 to 7.
- `components/site/services-site-model.tsx`: the one canvas is now also shown on mobile, as a band pinned under the header (42svh, gold rule). Services scroll beneath it, and the selection line moves to 70% of the viewport so it sits in the visible text. Reduced motion still gets no pinning and only the poster.

**Measured**
- three + scenes chunk **142.6 KB gz** (was 140.6; budget 160).
- Mobile (390×844):
  - the band stays at top 64px, 352px tall;
  - one canvas, running, and all six services switch the model as you scroll;
  - no horizontal overflow.

## Follow-up: mobile motion pass (Home) + animation plan

**Files**
- `components/site/build-sequence.tsx`: a heads-up band just before the pinned section: an animated scroll track, "Scroll to watch it build." with a one-line explanation, and a "Skip this section" link. Inside the pinned stage, a gold "Keep scrolling ↓" hint sits next to Skip and fades once scrubbing starts. Hidden under reduced motion (nothing pins then).
- New `components/site/rotating-image.tsx`: cross-fades through images every 3 s in random order, with a slow 1.06 → 1 settle. The first image is fixed, so there is no hydration mismatch. Pauses off-screen and in hidden tabs; static under reduced motion. Only the visible image has alt text.
- `components/site/about-section.tsx`: the photo uses it, with every real site photo from published projects (placeholder SVGs excluded) and the crew photo first. The values use `SlideThrough`, and the section clips horizontal overflow.
- New `components/site/slide-through.tsx` + CSS: two-way slide. In from the left at 40% visible, out to the right as it leaves, and reset off-screen, so it always re-enters from the same side. 4rem on desktop, 2.5rem on mobile; final state without JS or with reduced motion.
- `components/site/services-overview.tsx` + new `components/site/scroll-dots.tsx`: below `sm`, the tiles are a CSS scroll-snap swiper, each page one column of 2 stacked tiles (1 × 2), with pagination dots (44px targets, `aria-current`, labelled "Services 1 to 2 of 6").
- `lib/content/site.ts`: `buildSequence.scrollCue.*` and `services.pagerLabel` / `pageLabel` (all `// CONFIRM`).
- New `docs/ANIMATION-PLAN.md`: draft motion plan for every public page (directions, vocabulary, rules, build order).

**Measured / checked** (390×844, Chromium)
- The cue renders before the section; "Keep scrolling" is visible at the pin and hidden after 300px.
- The About image changed twice in 6.6 s.
- The values slide in staggered and reset on exit.
- Dot 2 scrolls the swiper to tiles 3–4 and becomes current.
- No horizontal overflow.


## Step 12: client content revamp (4 Dec 2026)

Spec: STEP-12-CONTENT-REVAMP (build sheet + decisions table). Copy source: `docs/content.md` (updated 4 Dec 2026), now committed to the repo.

**Files**
- New `app/(site)/about/page.tsx`: navy `PageHeader` with the gold tagline → intro (4 paragraphs, first as a lead; Atiavi crew photo with a clip reveal, 4:5 on mobile, 3:4 on desktop) → Vision & Mission navy band (gold hairline over each label) → Our Commitment on stone → Our Management Team (`id="management"`) → global CTA band. Metadata from content.md §9.
- New `components/site/about-intro.tsx`: Home's short About intro (one-line H2, lead paragraph, links to `/about` and `/about#management` with gold underlines that draw on hover and focus).
- New `components/site/commitment-wall.tsx`: the 5 commitments as courses of a block wall in running bond, laying in bottom-up (80 ms stagger) under a gold coping line. Mortar sits on each course, so nothing shows before the blocks arrive. Static under reduced motion.
- New `components/site/team-card.tsx`: 4:5 portrait frame (photo, or the placeholder: navy fill, logo mark at ~8% opacity, gold initials in Archivo expanded, thin gold frame line, `aria-hidden`), then name (`h3`), title and responsibilities. Future photo alt: "Portrait of {name}, {title}". Grid is 4 / 2 / 1 columns; the CEO card spans 2 columns on desktop only.
- New `lib/content/team.ts`: `TeamMember` type and the 4 members from content.md §4A.6, all with `photo: null`.
- New `app/sitemap.ts`: the 5 public pages plus published project pages.
- `lib/content/site.ts`:
  - added `aboutPageContent` and the Services-only `servicesPageContent.cta`;
  - About added to `nav`, the mobile menu and the footer "Pages" column;
  - Home `about` reshaped to the short intro;
  - removed the Home `values` and leadership content;
  - slogan changed to the comma form.
- `lib/content/services.ts`: titles, summaries and descriptions from content.md §4 verbatim; #5 renamed; icon keys unchanged. Services 7–8 are listed in a `// PENDING CLIENT CONFIRMATION` comment, not built. The contact form options come from `serviceNames`, so they update with it.
- `components/three/scenes/services-site-model.ts`: for #5, gold corner brackets on every building pulse once after the survey sweep and crane turn. `update` returns true while the pulse runs and renders one more frame when it ends, so no faint bracket stays on screen.
- `components/site/page-header.tsx`: optional `tagline` prop (gold, Archivo expanded).
- `components/site/cta-band.tsx`: optional content override, used only on `/services`. Uppercase is applied with CSS, not in the copy.
- `components/site/reveal.tsx` and `app/globals.css`: new `courses` reveal variant and `.link-draw` underline; the slide-through CSS is removed.
- `app/(site)/page.tsx`, `app/(site)/services/page.tsx`, `app/layout.tsx`: wired to the new components, content and slogan.
- **Removed (left unused by this step):**
  - components: `about-section.tsx`, `leadership-section.tsx`, `rotating-image.tsx`, `slide-through.tsx`;
  - icon exports: `PlumbLineIcon`, `HelmetIcon`, `KeyIcon`;
  - images: `public/icons/quality.png`, `reliable.png`, `safety.png`.

**Decisions**
- Copy is verbatim from content.md. `[CONFIRM]` lines carry a `// CONFIRM` comment in the source; the marker is never rendered (checked against the built HTML).
- No WebGL on `/about`: motion is clip reveals, the block-wall courses and the card image reveals only.
- Placeholder frames and real photos share the same fixed 4:5 box, so a photo drops in with no layout shift.
- "General Contracting" is the Services intro framing, not a card. Civil Engineering & Infrastructure and Building Design & Consultancy are not built.

**Checked**
- `pnpm tsc --noEmit` and `pnpm build` pass; all 18 routes generated, `/about` static.
- `grep -ri "Strong Foundation. Strong Future"` finds nothing outside the historical docs, including in `public/` and the built pages.
- The built `/about` has `id="management"`, no `<canvas>` and no `[CONFIRM]` text.

**/about First Load JS:** about **214 KB gz** (12 JS chunks, 219,121 bytes gzipped). Home is 218 KB and Services 218 KB on the same measure. Next 16 no longer prints First Load JS in the build output, so this was measured by gzipping every `/_next/static/chunks/*.js` file the prerendered `about.html` loads.

**Open items**
- [ ] CEO's full name (currently "Patron") and all 4 management responsibilities lines (`// CONFIRM`).
- [ ] Management photos: drop each into `photo` in `lib/content/team.ts` with the alt pattern above.
- [ ] Services 7–8 (Civil Engineering & Infrastructure, Building Design & Consultancy): build only if the client confirms PATRON offers them.
- [ ] Remaining `// CONFIRM` copy in `lib/content/site.ts` and `services.ts`.
- [ ] Not yet checked in a browser: no-CLS and layout at 320 / 768 / 1440 px, nav active state on `/about`, the `#management` anchor from Home and the footer, the sticky Services layout with the longer copy, and the #5 pulse.
