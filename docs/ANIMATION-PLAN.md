# PATRON animation plan: public pages (draft)

Status: **draft for approval**. Items marked **Done** are already built; everything else is proposed.

This extends `REDESIGN-PLAN.md` §5. Where the two disagree, this plan wins for scroll-driven slides: §5 capped translate at 16px, but the new two-way slides travel 4rem (desktop) and 2.5rem (mobile), as you asked.

## 1. The idea

A construction site has direction: materials come in from one side, work moves along a line, and the finished thing stands still. The pages should feel the same:

- **Text comes in from the left** (the reading edge), **imagery and objects from the right**.
- **Neighbouring sections mirror each other**, so the page zig-zags as you scroll, like courses of a wall.
- **Lists alternate** (left, right, left…) or stagger along one direction, never both in the same list.
- **Anything that slides in also slides out**, to the opposite side, so scrolling feels like the page is passing by rather than loading.
- **Headlines and numbers do not slide.** They rise, wipe or count, so the main message is never in motion when someone tries to read it.

## 2. Motion vocabulary

| Name | What it does | Component | Status |
| --- | --- | --- | --- |
| **Slide-through L** | In from the left at 40% visible; out to the right as it leaves; resets when off-screen | `<SlideThrough from="left">` | **Done** |
| **Slide-through R** | Mirror of the above | `<SlideThrough from="right">` | **Done** |
| **Rise** | Fade + 8px up, once | `<Reveal variant="rise">` | Done (step 3) |
| **Wipe** | Clip-path wipe up or from the left, once (images, headings) | `<Reveal variant="clip" / "clip-left">` | Done (step 3) |
| **Draw** | Line work strokes itself in | `<Reveal variant="draw">` | Done (step 3) |
| **Cross-fade** | Photo changes every 3 s, random order, slow settle | `<RotatingImage>` | **Done** |
| **Count** | Numbers count up once | `<CountUp>` | Done |
| **Scrub** | Tied to scroll position (3D build, progress bar) | `useScrollProgress` | Done (Home) |
| **Swipe** | Horizontal scroll-snap with pagination dots (mobile) | `.snap-scroller` + `<ScrollDots>` | **Done** (Home services) |

**Timing**
- Slides: 700ms opacity and 800ms translate, `--ease-standard`, 80–120ms stagger, at most 6 items.
- Distance: 4rem on desktop, 2.5rem below 768px.
- Exit: no delay, so leaving never lags.

## 3. Page by page

L = slide-through from the left, R = from the right.

### Home

| # | Section / element | Motion | Status |
| --- | --- | --- | --- |
| 1 | Hero heading lines | Clip rise, line by line (60ms) | Done |
| 1 | Hero text + buttons | Rise after the heading | Done |
| 2 | Trust strip figures | Count; the four cells alternate **L, R, L, R** | Count done; slides proposed |
| 3 | "Scroll to watch it build" heads-up | Track dot loops down; band is static | **Done** |
| 3 | Build sequence | Scrubbed 3D + beat text; "Keep scrolling" fades once scrubbing starts | **Done** |
| 4 | About photo | Wipe from left on enter, then cross-fade every 3 s | **Done** |
| 4 | About heading + paragraphs | Heading rises; paragraphs **R** (photo is on the left, so text answers from the right) | Proposed |
| 4 | Values (Quality / Safety / Reliability) | **L**, 120ms stagger; out to the right | **Done** |
| 5 | Leadership cards | Alternate **L, R, L, R**; gold top bar draws across after the card lands | Proposed |
| 6 | Services heading + "See all" | Heading **L**, button **R** | Proposed |
| 6 | Service tiles | Pictograms draw (done). Desktop: rows alternate, row 1 **L**, row 2 **R**. Mobile: swiper, 2 per view, dots | Swiper **done**; row slides proposed |
| 7 | Featured projects | Image wipes up (done); card text **L**; the cards alternate **L, R** | Proposed |
| 8 | CTA band | Line work draws (done); heading **L**, buttons **R** | Proposed |

### Services

| # | Element | Motion | Status |
| --- | --- | --- | --- |
| 1 | Page header | Title clip-rise, grid drifts (done); intro **L** | Partly done |
| 2 | 3D site model | Sticky (desktop) / pinned band (mobile); switches building per service | Done |
| 3 | Service blocks | Pictogram draws (done). Number "01–06" **R**, text block **L**, so each block opens like a hoarding panel | Proposed |
| 4 | CTA band | As on Home | Proposed |

### Projects

| # | Element | Motion | Status |
| --- | --- | --- | --- |
| 1 | Page header | As Services | Partly done |
| 2 | Ghana map | Pins drop in with a short stagger (CSS, after the poster); hover card unchanged | Proposed |
| 3 | Filter tabs | Gold underline slides between tabs (done); the tab row **L** on enter | Partly done |
| 4 | Project grid | FLIP on filter change (done). On enter, cards by column: column 1 **L**, column 2 rise, column 3 **R** (mobile: all **L**, 80ms stagger) | Proposed |

### Project detail

| # | Element | Motion | Status |
| --- | --- | --- | --- |
| 1 | Header photo | Slow settle (scale 1.04 → 1) on load | Proposed |
| 2 | Build-status model | Builds to its stage, then turntable | Done |
| 2 | Facts card | **R** (the model is on the left) | Proposed |
| 3 | Gallery | Main photo wipes from the left; thumbnails stagger **R** | Proposed |
| 3 | "About this project" text | **R** | Proposed |
| 4 | More projects | As the Projects grid | Proposed |

### Contact

| # | Element | Motion | Status |
| --- | --- | --- | --- |
| 1 | Header | As Services | Partly done |
| 2 | Form fields | Rise in field order (60ms); the form never slides out, because people type in it | Proposed |
| 2 | Blueprint / build band | Builds as fields become valid; orbit on success | Done |
| 3 | Contact rows | **R**, 80ms stagger | Proposed |
| 3 | Hoarding badge + map | Badge **R**; map wipes from the right | Proposed |

### 404

The crane loop is done. The copy column could take **L** and the crane **R** on load. Proposed.

### Global

| Element | Motion | Status |
| --- | --- | --- |
| Header | Background and shadow on scroll | Done |
| Footer columns | Rise, staggered left to right, once only (no slide-out at the page end) | Proposed |
| WhatsApp button | Scales in after 1 s; a single ring pulse, never looping | Proposed |

## 4. Rules

1. **Reduced motion** (`prefers-reduced-motion: reduce`): every element shows its final state.
   - No slides, cross-fade or pinning.
   - The 3D scenes show their posters.
   - The hidden states only exist inside the motion media query, so this needs no extra code per element.
2. **No JS**: same as reduced motion (hidden states also require `scripting: enabled`).
3. **Transform and opacity only.**
   - Never animate layout, width or top/left on scroll.
   - The parent of a slide clips horizontal overflow (`overflow-x-clip`), so nothing causes sideways scroll.
4. **Two-way only for short items** (cards, values, rows). Long text blocks, forms and anything people interact with slide in once and stay.
5. **One moving thing per glance.** Never start more than six items in a stagger. Never run a slide while a pinned scrub is active.
6. **Mobile:**
   - shorter distance (2.5rem);
   - lists that alternate on desktop all come from the left on mobile;
   - swipers replace grids where two cards fit side by side.
7. **Performance:** CSS transitions driven by IntersectionObserver. No scroll listeners except the existing scrub. No new dependencies.

## 5. Suggested build order

1. **Home:** About text R, Leadership, Services rows, Featured, CTA. (Highest traffic, and it reuses `SlideThrough` directly.)
2. **Projects:** grid columns, map pins.
3. **Services:** block number/text split.
4. **Project detail:** facts, gallery, text.
5. **Contact:** rows, badge, map. Form rise only.
6. **Global:** footer, WhatsApp button.

## 6. Questions for you

- Should headlines also slide, or stay with the rise/wipe (recommended: stay)?
- Two-way slides everywhere, or only on Home (recommended: Home and Projects; once-only elsewhere)?
- Should the About photo carousel also run on Services or Projects headers?
