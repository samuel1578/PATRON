# PATRON website: redesign plan (v0 demo → state of the art)

Owner: Northstack Collective · Created 3 Dec 2026 · Applies to the v0 export in this repo.

How to use this file: work **one step at a time** (section 6). Each step is small enough for one Claude Code session. `lib/content/*` and `content.md` stay the source of truth for copy. Do not invent copy. New copy below is marked `[CONFIRM]`.

---

## 1. Treatment

- **Logline:** Every PATRON building starts as a strong foundation and rises into a strong future.
- **Audience + job:** Ghanaian property owners, businesses, schools and institutions (often government-funded) who need a contractor they can trust. One action: **request a quote**, by form, call or WhatsApp.
- **The world:** red laterite soil, rebar cages, concrete blocks, cement bags, timber formwork, green helmets, orange hi-vis vests, setting-out lines, survey grids, blueprints. Navy = drawings and authority. Gold = the roofline in the logo and the finished result.
- **Signature motif:** *Foundation → Structure → Finish.* Every 3D scene shows something being built from the ground up. Wireframe/blueprint (navy + white lines) turns into solid form, and the last element always lands in gold, echoing the logo's gold roof and "P" swoosh.
- **Lighting model:** late-afternoon Accra sun. Warm key light from the low west, cool navy ambient, long soft shadows. Apply it to 3D scenes, image overlays and gradients alike.
- **Kill list for this site:** the current split hero (text left, photo right, offset gold border), gold uppercase eyebrows above every heading, fade-up on every block, identical cards, stock-photo service rows, lucide icons, glassmorphism, invented stats or testimonials.

## 2. Global decisions

| Area | Decision | Why |
| --- | --- | --- |
| 3D stack | `three` + `@react-three/fiber` (v9, React 19) + only `@react-three/drei` helpers actually used (`AdaptiveDpr`, `PerformanceMonitor`, `Line` if needed) | Declarative scenes, small bundles, works with the App Router |
| Canvas count | **Max one WebGL canvas per page**, lazy-mounted, disposed on route change | Multiple canvases multiply GPU contexts and memory. Mid-range Android in Ghana is the target device. |
| Motion | GSAP + ScrollTrigger for scroll-scrubbed sequences that also drive 3D uniforms. CSS for micro-interactions. No Lenis or smooth-scroll hijacking. | One timeline drives both the DOM and WebGL. Verify the current GSAP licence before installing. |
| Loading | `next/dynamic(() => import(...), { ssr: false })`, mounted on in-view + `requestIdleCallback`. An SVG poster renders first and is the permanent fallback. | LCP stays HTML text or a photo, never canvas |
| Gating | Poster only when `prefers-reduced-motion`, `navigator.connection.saveData`, `deviceMemory ≤ 2`, `hardwareConcurrency ≤ 2`, or no WebGL2 | Slow 3G/4G and low-end phones |
| Budgets per scene | ≤ 160 KB gzip lazy chunk, < 10 draw calls (instancing), < 50k triangles, dpr `[1, 1.5]`, `antialias: false`, frameloop paused off-screen or when the tab is hidden | Lighthouse mobile ≥ 90 |
| Geometry | Procedural only (boxes, extrusions, instanced rebar/blocks). No GLTF, HDR or textures in v1. | Size + control |
| Icons | **Remove `lucide-react` entirely.** Custom `components/icons/*` in one style: 24px grid, 1.5px stroke, square caps, construction-drawing feel. Service pictograms are bespoke isometric line drawings. | Owner request. Lucide reads as generic. |
| Fonts | Keep Archivo (display) + Inter (body). Use Archivo's width axis for expanded display sizes. | Matches the logo's wide wordmark |
| Colour | Restore warm stone `#F5F3EF` (v0 used a cool grey). Background white/stone, not `#f2f4f7`. Gold ≤ 10% of any viewport. | Matches the brand spec; warmer and more premium |

### Shared 3D architecture (build once in step 2)

```
components/three/
  scene-shell.tsx        // client: gating, IntersectionObserver, poster ↔ canvas swap, dispose
  canvas-root.tsx        // <Canvas> defaults: dpr, gl flags, frameloop control, AdaptiveDpr
  materials.ts           // blueprint line material, concrete, steel (rebar), gold, glass; shared, created once
  primitives/
    rebar-cage.tsx       // instanced bars + stirrups
    block-wall.tsx       // instanced blocks, build-in by uProgress
    slab.tsx, column.tsx, roof-gold.tsx
    building.tsx         // typology generator: house | apartment | hotel | school | factory
  scenes/
    home-build-sequence.tsx
    services-site-model.tsx
    projects-ghana-map.tsx
    project-progress.tsx
    contact-blueprint.tsx
  posters/*.svg          // static fallbacks, same composition as the scene
lib/motion/
  use-scroll-progress.ts // GSAP ScrollTrigger → ref value (no React state per frame)
  use-reduced-motion.ts
  use-device-capability.ts
```

Rules: animation is driven by refs/uniforms in `useFrame`, never React state per frame. One shared `uProgress` (0→1) per scene. Every scene works at progress = 1 as a still image.

---

## 3. Audit: what v0 delivered

Type-check passes (`tsc --noEmit`). `next build` was not verified here (Google Fonts fetch blocked in the sandbox); run it locally.

| Area | Status | Notes |
| --- | --- | --- |
| Routes | Done | `/`, `/services`, `/projects`, `/projects/[slug]`, `/contact`, 404, full `/admin` mock |
| Content modules | Done | `lib/content/{site,services,projects,types}.ts` follow content.md |
| Brand assets | Done | Logos and Atiavi photos in `public/images` |
| Header / mobile nav / footer | Done, plain | Uses lucide icons |
| WhatsApp button | Done | Uses lucide `MessageCircle` (wrong glyph for WhatsApp) |
| Hero | Done, **generic** | Split layout + offset gold frame. No motion. On the kill list. |
| Trust strip | Done | Count-up works. Bordered grid is plain. |
| About + values | Done, plain | Only place `Reveal` is used |
| Leadership | Done | Initials avatars |
| Services overview (home) | Done, **generic** | List rows + lucide icons |
| Services page | Done, **weak** | Alternating rows of stock placeholder images + lucide icons |
| Featured projects | Done | Bento grid; 4 of 5 covers are stock placeholders |
| Projects browser | Done | Filters in URL, empty state, skeleton fallback |
| Project detail | Done | Gallery + lightbox (lucide chevrons/X), facts panel, related |
| Contact | Done | RHF + zod, server action, `?fail=1`, honeypot, success/error states |
| Admin mock | Done | Login gate, projects CRUD, categories, featured; lucide icons throughout |
| Motion | **Mostly missing** | One `Reveal` component used once; count-up only |
| 3D | **None** | |
| Icons | lucide in 16 files, incl. `components/ui/{checkbox,dialog,sheet,select,sonner}.tsx` | |
| Config | **Risky** | `next.config.mjs` has `typescript.ignoreBuildErrors: true` and `images.unoptimized: true` |
| Dependencies | **Cleanup needed** | `cn` (stray npm package; `lib/utils.ts` already provides `cn`), `next-themes` (unused, light-only site), `@vercel/analytics` (decide), `shadcn` listed as a runtime dependency (CLI only) |
| Repo hygiene | Fix | `tsconfig.tsbuildinfo` is committed. Placeholder assets in `public/` (`placeholder-*`, `icon.svg`, `icon-*-32x32.png`) are unused or v0 defaults. |
| Colour tokens | Off-spec | `--stone: #e2e7ee` and `--background: #f2f4f7` are cool greys; the spec says warm stone `#F5F3EF` |

---

## 4. Page plans: sections to add or replace

Notation: **[3D]** = the page's single WebGL scene · **[M]** = motion (DOM/GSAP/CSS) · **[NEW COPY]** = text to add to `lib/content/site.ts`, marked `[CONFIRM]`.

### 4.1 Home `/`

Story: Hook (who we are) → Proof in numbers → How we build (signature) → Who we are → What we build → Proof in projects → Resolution.

| # | Section | Status | Plan |
| --- | --- | --- | --- |
| 1 | Hero | Replace | Full-bleed photo `atiavi-shs-05` (LCP, `priority`) with navy gradient from the bottom-left. Oversized H1 (Archivo expanded, about 8× body size), deliberate line breaks. **[M]** H1 lines rise in on load with a clip mask, 60ms stagger. The photo has a slow 1.06→1 scale settle over 1.8s. A thin gold "setting-out line" draws across the bottom edge. Primary CTA "Get a Quote", secondary "View Our Projects". No 3D here, to protect LCP. |
| 2 | Trust strip | Restyle | Large numerals on navy with survey-grid ticks between items. **[M]** count-up (keep) + tick marks draw in. |
| 3 | **Foundation to Future** (signature) | **New** | **[3D] `home-build-sequence`:** a pinned section (≤ 150vh, skippable, with a "Skip" link to the next section). Scroll scrubs `uProgress` 0→1 through 4 beats. (1) Blueprint: setting-out grid lines draw on the ground plane. (2) Foundation: trenches cut, rebar cages rise in instanced steel. (3) Structure: columns fill with concrete, slabs stack, block walls lay in course by course. (4) Finish: the gold roofline lands and the camera eases into a ¾ hero angle. The DOM text panel changes per beat (below). Mobile: shorter pin (100vh), lower instance counts. Fallback: an SVG poster showing all four stages as a strip. |
| 4 | About + values | Restyle | Asymmetric editorial layout: tall crew photo (`atiavi-shs-04`) bleeding off the left edge, text column on the right. Values become three short statements with custom line icons (Quality = plumb-line, Safety = helmet, Reliability = handover keys). **[M]** photo clip-path wipe on enter. Text is not animated. |
| 5 | Leadership | Restyle | Horizontal "site board" style: name plates like hoarding signage (navy plate, gold rule). Initials monograms in Archivo expanded. **[M]** none. Static and calm, on purpose. |
| 6 | What we build | Replace list | Six service tiles, each with a bespoke **isometric SVG pictogram** (house, hotel tower, school block, factory shed, clipboard-and-grid, extension). **[M]** pictograms draw their strokes (`stroke-dashoffset`) on hover/focus and on enter, staggered once. |
| 7 | Featured projects | Restyle | Keep the bento. The Atiavi (real photos) card is the large tile. **[M]** image reveal by clip-path on enter; a hover ken-burns of 1.04 scale, no card lift. The gold "Ongoing" badge pulses once on enter. |
| 8 | CTA band | Restyle | Navy band with a faint blueprint elevation drawing behind the heading. **[M]** the elevation lines draw in when the band enters. |

**[NEW COPY] Foundation to Future** `[CONFIRM]`:
- Heading: **From the ground up.**
- Beat 1 — *Set out.* We survey the site and set out every line before a single block is laid.
- Beat 2 — *Foundation.* Reinforced foundations sized for the soil and the structure above.
- Beat 3 — *Structure.* Columns, slabs and walls built course by course under daily supervision.
- Beat 4 — *Finish.* A building handed over complete, built to last for decades.

### 4.2 Services `/services`

| # | Section | Status | Plan |
| --- | --- | --- | --- |
| 1 | Page header | Replace | Navy header with a large H1 and the intro. **[M]** H1 clip rise; a blueprint grid scrolls slowly (CSS `background-position`, reduced-motion safe). |
| 2 | **Site model** (signature) | **New** | **[3D] `services-site-model`:** one blueprint plot holding four massing models: house, hotel tower, school block (dining hall + kitchen), factory shed. A tower crane stands over them, plus survey grid lines for "Project Management". The scene sits sticky on the left (desktop) while the six service blocks scroll on the right. The active service lights its model: wireframe → solid concrete with a gold edge, and the camera dollies to it. "Renovation & Extensions" slides an extension volume onto the house. "Project Management" sweeps a gold survey line across the whole plot and turns the crane. Mobile: the scene becomes a 16:9 band above each service, without the sticky behaviour. Fallback: per-service SVG isometric posters. |
| 3 | Service blocks | Replace rows | Remove the stock-image rows. Each service is a text block (title, summary, description) + its SVG pictogram. **[M]** text unmasks on enter (opacity + 8px translate only, once). |
| 4 | Process strip | New (optional) | Reuse the 4 beats from Home as a compact horizontal timeline with SVG icons. **[M]** connecting line draws on scroll. Skip it if it feels repetitive after the Home build. |
| 5 | CTA band | Keep | Contextual line: "Have a project in one of these sectors?" `[CONFIRM]` |

### 4.3 Projects `/projects`

| # | Section | Status | Plan |
| --- | --- | --- | --- |
| 1 | Page header | Restyle | Shorter header; the map is the hero of this page. |
| 2 | **Where we've built** (signature) | **New** | **[3D] `projects-ghana-map`:** a low-poly extruded outline of Ghana (simplified Natural Earth admin-0 polygon, public domain, pre-processed to ~200 points and stored as a TS constant; no runtime fetch). Navy land, white region hairlines, a gold column rising at each project location: Accra (Miklin Accra, Japanese Embassy apartments), Kumasi, Dodowa, Atiavi (coordinates `[CONFIRM]`). Column height = number of projects there. Ongoing projects show as rebar-only columns that slowly "build". **[M]** on enter, the map tilts from flat (blueprint) to 35° and the columns rise in sequence. Hover/focus on a column → tooltip card. Click → filters the grid to that location (URL param `location`). Accessible equivalent: a visually hidden list of locations with buttons. Fallback: an SVG map poster with pins. |
| 3 | Filter bar | Restyle | Keep the logic. Status segmented control + category chips restyled as drawing-sheet tabs. Add a location filter that syncs with the map. **[M]** the active-tab underline slides (CSS). |
| 4 | Projects grid | Restyle | Real-photo cards first. Stock cards get a subtle "Demo image" corner tag (demo build only). **[M]** FLIP layout animation when filters change (GSAP Flip or CSS view transitions where supported), skeletons on transition, image clip reveal on enter. |
| 5 | CTA band | Keep | |

**[NEW COPY]** `[CONFIRM]`: Heading **Where we've built.** · Caption: *Hotels, homes, factories and schools across Greater Accra, Ashanti and Volta.*

### 4.4 Project detail `/projects/[slug]`

| # | Section | Status | Plan |
| --- | --- | --- | --- |
| 1 | Header | Replace | Full-bleed cover image with a navy gradient, title, location, status badge, breadcrumb. **[M]** title clip rise; cover scale settle. |
| 2 | **Build status** (signature) | **New** | **[3D] `project-progress`:** reuse `building.tsx` with the project's typology (hotel / factory / apartment / school, mapped from category + slug). Completed → fully built model with the gold roof, slowly rotating on a turntable. Ongoing (Atiavi) → model shown at its real stage (foundation + rebar cages, the rest as blueprint wireframe), with a label "Current stage: Foundation" `[CONFIRM]`. The model sits beside the facts panel. Fallback: SVG poster per typology/stage. |
| 3 | Gallery | Restyle | Keep the lightbox logic. Replace lucide chevrons/X with custom icons. **[M]** thumbnails strip slides; cross-fade between images; swipe already supported. |
| 4 | About this project + facts | Restyle | Facts panel styled as a drawing title block (bordered grid, like the corner of an architectural sheet). |
| 5 | More projects | Keep | **[M]** clip reveal on enter. |

### 4.5 Contact `/contact`

| # | Section | Status | Plan |
| --- | --- | --- | --- |
| 1 | Header | Restyle | Short header: **Get a Quote** + intro. |
| 2 | Form + **Blueprint to build** (signature) | **New** | **[3D] `contact-blueprint`:** a small panel beside the form (desktop) showing a blueprint wireframe house. As required fields become valid, the model builds: name → foundation, phone → walls, message → slab, consent → gold roof. On success, the camera orbits once and the model settles complete; the success panel appears. On error, the model stays as is (no negative animation). Progress is driven by `react-hook-form`'s `watch` → a ref → uniform. Mobile: a slim progress band above the submit button (SVG, no WebGL). Fallback: an SVG blueprint that fills in by stage. |
| 3 | Contact details | Restyle | Phone / WhatsApp / location / hours with custom icons. Big tap targets (≥ 44px). "New office coming soon in Dodowa" as a small site-hoarding badge. |
| 4 | Map | Replace placeholder | A static styled SVG map of Accra–Dodowa with a gold pin (no third-party embed in the demo). |

### 4.6 Not found (404)

- SVG + CSS only, no WebGL: a tower crane lowering a missing block into a gap in a wall, looping gently. Reduced motion → static. Copy unchanged.

### 4.7 Admin

- No 3D. Replace every lucide icon with the custom set. Subtle motion only: table row enter, toast, drag-reorder feedback.

---

## 5. Motion system (all pages)

| Token | Value |
| --- | --- |
| Ease (standard) | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Durations | micro 150ms · UI 250ms · reveal 600ms · hero 900–1200ms |
| Stagger | 60ms (lines), 80ms (items), max 6 items |
| Distance | ≤ 16px translate; clip-path reveals preferred over fades |

Rules: motion reveals information or shows building (the brand idea). It never decorates. No fade-up on every section; pick per section as specified above. All scroll motion through one `ScrollTrigger` instance per section, killed on unmount. `prefers-reduced-motion` → final state immediately, 3D posters only, no pinning.

---

## 6. Step-by-step build order (one Claude Code session each)

- [x] **1. Cleanup and guardrails:** remove `ignoreBuildErrors`; decide on `images.unoptimized`; remove `cn`, `next-themes` and unused placeholder assets; move `shadcn` to devDependencies; gitignore `tsconfig.tsbuildinfo`; restore warm stone tokens; confirm `next build` passes.
- [x] **2. Icon system:** create `components/icons/*` (UI set: menu, close, chevrons, check, arrow-up/down, phone, WhatsApp, map-pin, clock, external, logout, trash, star, tag, folder; plus 6 isometric service pictograms). Replace lucide in all 16 files, including `components/ui/*`. Uninstall `lucide-react`. Delete `service-icon.tsx`'s lucide map.
- [x] **3. Motion foundation:** install GSAP (verify licence), add `lib/motion/*` hooks and motion tokens, rewrite `Reveal` to support clip/rise variants, and add the reduced-motion handling.
- [x] **4. 3D foundation:** install `three`, `@react-three/fiber`, minimal `drei`; build `scene-shell`, `canvas-root`, `materials`, the primitives and `building.tsx`, with a `/dev/three` sandbox page (noindex, removed before launch).
- [x] **5. Home:** hero rebuild → Foundation to Future scene + pinned section → restyle the remaining sections per 4.1.
- [x] **6. Services:** site-model scene + sticky layout → service blocks → remove stock images.
- [x] **7. Projects:** Ghana map (pre-process GeoJSON offline, commit as a TS constant) → location filter → FLIP grid.
- [x] **8. Project detail:** progress scene → header → title-block facts.
- [x] **9. Contact:** blueprint scene wired to form validity → mobile progress band → SVG map.
- [x] **10. 404 + admin polish.**
- [x] **11. QA pass:** Lighthouse mobile ≥ 90 on Home, Projects, Contact; scene budgets (draw calls, triangles, chunk size); reduced motion; low-end gating; keyboard and screen-reader pass; 320px width.
- [x] **12. Client content revamp (4 Dec 2026):** new `/about` route (About Us + `#management`) with no WebGL; Home About + Leadership replaced by a short About intro; 6 services take the strengthened copy from `docs/content.md` and #5 becomes "Project Management, Supervision & Quality Assurance" (with an inspection pulse in the site-model scene); Services-only closing CTA; slogan becomes "Strong Foundation, Strong Future." everywhere; About added to the nav, mobile menu, footer and `sitemap.ts`. See docs/PROGRESS.md step 12.

## 7. Open items

- [x] GSAP licence/terms: verify current terms before step 3. (Free for commercial sites under the Standard License; see docs/PROGRESS.md step 3.)
- [ ] Atiavi coordinates and region; Japanese Embassy apartments area. Needed for the map.
- [ ] New copy marked `[CONFIRM]` in section 4.
- [ ] Real photos for Miklin Accra/Kumasi, Valley Fresh and the apartments. Stock images are demo-only.
- [ ] `@vercel/analytics`: keep or remove (privacy notice needed if kept).
