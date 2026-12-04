# PATRON Construction Company Ltd. — Website Content (Demo v0)

> **Rules for the builder (v0):**
> - Use the copy in this file **verbatim**. Do not add, rewrite or invent headlines, figures, services, projects, names, testimonials, awards or client logos.
> - Lines or values marked `[CONFIRM]` are draft content for the demo. **Render the text but never render the `[CONFIRM]` marker itself.**
> - Image paths starting with `/images/` are real files in `public/images/`. Entries marked `STOCK:` have no real photo yet: use a v0 placeholder image generated from the quoted description (`/placeholder.svg?height=H&width=W&query=...`). Never present a stock image as a real PATRON photo in alt text; use the alt text given here.
> - Nothing in this file is a testimonial. Do not create testimonials.

---

## 1. Brand

| Item | Value |
| --- | --- |
| Legal name | PATRON Construction Company Ltd. |
| Short name | PATRON |
| Tagline (site copy) | Strong Foundation, Strong Future. |
| Domain | patronconstructiongh.com |
| Based in | Accra, Ghana |
| Primary colour | Navy Blue `#172B4D` — Authority · Trust · Professionalism |
| Accent colour | Premium Gold `#C9A13B` — Excellence · Achievement · Legacy |
| Base colour | Pure White `#FFFFFF` — Clarity · Simplicity · Modernity |

**Logo files**

| File | Use |
| --- | --- |
| `/images/brand/patron-logo-full.png` | Full logo (navy + gold) on white or light backgrounds |
| `/images/brand/patron-logo-full-reverse.png` | Full logo (white + gold) on navy or dark photo backgrounds |
| `/images/brand/patron-logo-mark.png` | "P" building mark only, on light backgrounds (compact header, favicon source) |
| `/images/brand/patron-logo-mark-reverse.png` | "P" building mark only, on navy backgrounds |
| `/images/brand/patron-icon-512.png` | Square icon (favicon / apple-touch-icon) |

Logo alt text: `PATRON Construction Company Ltd. logo`

Do not redraw, recolour, stretch or recreate the logo in SVG/CSS. Use the PNG files as supplied.

---

## 2. Global elements

### Header navigation

- Home → `/`
- About → `/about`
- Services → `/services`
- Projects → `/projects`
- Contact → `/contact`
- Button: **Get a Quote** → `/contact`
- Phone link (desktop header): **+233 50 105 5830** → `tel:+233501055830` `[CONFIRM]`

### Floating WhatsApp button (mobile)

- Label (screen-reader): `Chat with PATRON on WhatsApp`
- Link: `https://wa.me/233501055830?text=Hello%20PATRON%2C%20I%27d%20like%20a%20quote%20for%20a%20project.` `[CONFIRM]`

### Footer

- Logo: `/images/brand/patron-logo-full-reverse.png`
- Line under logo: **Strong Foundation, Strong Future.**
- Short text: Residential and commercial construction across Ghana for over 20 years.
- Column "Pages": Home, About, Services, Projects, Contact
- Column "Contact":
  - Phone: +233 50 105 5830 `[CONFIRM]`
  - WhatsApp: +233 50 105 5830 `[CONFIRM]`
  - Location: Accra, Ghana
  - Hours: Monday – Saturday, 8:00 am – 5:00 pm `[CONFIRM]`
- Column "Follow": Facebook, Instagram, LinkedIn `[CONFIRM — links not supplied; render as icons linking to #]`
- Bottom line: © 2026 PATRON Construction Company Ltd. All rights reserved.
- Bottom-right: Website by Northstack Collective

### Quote call-to-action band (end of every page)

- Heading: **Planning a build? Let's talk.**
- Text: Tell us about your project and we'll get back to you with next steps.
- Buttons: **Get a Quote** → `/contact` · **WhatsApp Us** → WhatsApp link above

---

## 3. Home page (`/`)

### 3.1 Hero

- Eyebrow: PATRON Construction Company Ltd.
- H1: **Building Ghana's homes, businesses and institutions for over 20 years.**
- Sub-text: From hotels in Accra and Kumasi to factories and schools, PATRON delivers residential and commercial projects built to last.
- Primary button: **Get a Quote** → `/contact`
- Secondary button: **View Our Projects** → `/projects`
- Background image: `/images/projects/atiavi-shs-05-foundation-works.jpg` with a navy overlay (`#172B4D` at ~70–80%) so text passes contrast.
- Hero image alt: `PATRON site crew setting column reinforcement on a foundation`

### 3.2 Trust strip

| Figure | Label |
| --- | --- |
| 20+ | Years of experience |
| 5 | Major projects shown on this site `[CONFIRM — replace with total projects completed]` |
| 3 | Regions: Greater Accra, Ashanti and Volta `[CONFIRM]` |
| 2 | Sectors: Residential and Commercial |

### 3.3 About intro (short; full content lives on `/about`)

- Eyebrow: About Us
- H2: **Built on quality, managed with professionalism.**
- Paragraph: PATRON Construction Company Ltd. is a construction company committed to delivering quality construction solutions through professionalism, technical excellence and dependable project execution.
- Link: **About PATRON** → `/about` · Link: **Meet our management team** → `/about#management`

### 3.4 (removed)

The Leadership block moves to the About page (section 4A.6). Home shows no team section.

### 3.5 Services overview

- Eyebrow: What We Do
- H2: **Construction services for every stage of your project.**
- Show the 6 services from section 4 as compact cards (icon + title + one-line summary).
- Link: **See all services** → `/services`

### 3.6 Featured projects

- Eyebrow: Our Work
- H2: **Projects we're proud of.**
- Show the 5 projects from section 5 in this order: Atiavi SHS (Ongoing), Miklin Hotel Accra, Miklin Hotel Kumasi, Valley Fresh Water Factory, Apartments Opposite the Embassy of Japan.
- Link: **View all projects** → `/projects`

### 3.7 Closing CTA band

Use the Quote call-to-action band from section 2.

---

## 4A. About page (`/about`)

Client-supplied copy (4 Dec 2026). Use verbatim.

### 4A.1 Header

- H1: **About PATRON Construction Company Ltd.**
- Tagline under H1: **Strong Foundation, Strong Future.**

### 4A.2 Introduction

- PATRON Construction Company Ltd. is a construction company committed to delivering quality construction solutions through professionalism, technical excellence and dependable project execution.
- With a strong foundation in the construction industry, we are dedicated to building lasting relationships with our clients by delivering projects that reflect quality workmanship, reliability, safety and attention to detail.
- Our approach is centred on understanding our clients' needs, maintaining high construction standards and ensuring that every project is managed with professionalism and accountability.
- At PATRON Construction Company Ltd., we believe that successful construction goes beyond putting structures together. It is about building trust, creating value and delivering lasting results.

### 4A.3 Our Vision

To become a recognised and trusted construction company, distinguished by excellence, innovation, integrity and quality project delivery.

### 4A.4 Our Mission

To deliver dependable construction services through professional management, skilled workmanship and an unwavering commitment to quality, safety and client satisfaction.

### 4A.5 Our Commitment

- Quality construction and workmanship.
- Professional project management and supervision.
- Client satisfaction and reliable service delivery.
- Safety, accountability and attention to detail.
- Building sustainable and lasting structures.

### 4A.6 Our Management Team (anchor `#management`)

- H2: **Our Management Team**
- Intro: The people who lead every PATRON project, from planning to handover.
- Photos: **not supplied yet. Render a reserved portrait frame (4:5) per person** with a navy background, the logo mark at low opacity and the initials. Each photo field is `null` in the data, so a real photo can drop in later without any layout change.

| Order | Name | Title | Responsibilities `[CONFIRM]` | Photo |
| --- | --- | --- | --- | --- |
| 1 | Patron `[CONFIRM full name]` | Founder & Chief Executive Officer | Leads the company's direction and client relationships, and serves as main contractor on every project. | `null` (initials "P") |
| 2 | Peter Aziku | Project Manager | Plans and coordinates projects from mobilisation to handover, managing schedules, resources and site teams. | `null` (initials "PA") |
| 3 | Anthony Aziku | Project Supervisor | Supervises daily site work, workmanship and safety to make sure every stage is built to standard. | `null` (initials "AA") |
| 4 | John Aziku | Accountant & Secretary | Manages company finances, project accounts, records and correspondence. | `null` (initials "JA") |

Layout: 4 columns on desktop, 2 on tablet, 1 on mobile. The CEO card may be larger (feature card) on desktop.

### 4A.7 Closing CTA

Use the Quote call-to-action band from section 2.

---

## 4. Services page (`/services`)

- H1: **Our Services**
- Intro: As a general contractor, PATRON Construction Company Ltd. takes full responsibility for delivering your project, from planning and setting out to construction, supervision and handover. Our services cover residential, commercial, institutional and industrial work, all managed by our own team.

Six services (client-approved categories; #5 merges "Construction Supervision & Quality Assurance"). "Civil Engineering & Infrastructure" and "Building Design & Consultancy" are **not shown** until the client confirms PATRON offers them.

| # | Title | Summary | Description | Icon (custom, step 2 set) |
| --- | --- | --- | --- | --- |
| 1 | Residential Construction | Private homes and apartment buildings, built to last. | We construct private residences and multi-unit apartment buildings from foundation to finishing. Every stage, from setting out and reinforced foundations to structure, roofing and finishes, is carried out to approved drawings and specifications under close supervision. The result is a durable, well-finished home delivered with care and accountability. | house |
| 2 | Commercial Construction | Hotels, offices and business premises delivered to a professional standard. | We deliver commercial buildings, including hotels, office blocks and retail premises, where quality, durability and presentation matter to your business. Our team plans and sequences the work to protect timelines, coordinates materials and specialist trades, and maintains the finish quality your clients and guests expect. | hotel tower |
| 3 | Institutional Buildings | Schools and public facilities that meet public-sector requirements. | We construct education and public facilities, including classroom blocks, dining halls and kitchens, for public and private institutions. We work to the specifications and documentation requirements of government-funded projects, including GETFund, with disciplined site management, quality checks and accountable reporting at every stage. | school block |
| 4 | Industrial Buildings | Factories and production facilities built around your operations. | We build factories, warehouses and production facilities designed around how your operation works. Structural integrity, floor loads, layout and access are planned from the outset, so the finished building supports efficient, safe and reliable production. | factory |
| 5 | Project Management, Supervision & Quality Assurance | One accountable team from planning to handover. | Our project manager and site supervisors plan, coordinate and inspect the work to keep every project on schedule, within scope and to standard. We check materials and workmanship at each stage, enforce site safety, and keep clients informed with clear progress updates through to handover. | clipboard + grid |
| 6 | Renovation & Extensions | Upgrades, refurbishments and extensions to existing buildings. | We renovate, refurbish and extend existing residential, commercial and institutional buildings. Each job starts with an assessment of the existing structure, followed by work planned to integrate new construction safely and to minimise disruption to occupants and operations. | extension |

Service images: keep the existing demo images until real photos exist.

### Services closing CTA (Services page only)

- Heading: **Let's build something exceptional.** (styled in uppercase via CSS; source text stays sentence case)
- Text: Partner with PATRON Construction Company Ltd. for reliable construction solutions, professional project management and quality delivery.
- Buttons: **Get a Quote** → `/contact` · **WhatsApp Us** → WhatsApp link

### Pending client confirmation (do not render)

- 7. Civil Engineering & Infrastructure: requires confirmation of in-house or partner engineering capability.
- 8. Building Design & Consultancy: requires confirmation of in-house or partner architects/designers.

## 5. Projects

### 5.1 Projects page (`/projects`)

- H1: **Our Projects**
- Intro: A selection of completed and ongoing projects by PATRON Construction Company Ltd.
- Filters: Status — **All**, **Completed**, **Ongoing**. Category — **All**, **Commercial**, **Industrial**, **Residential**, **Institutional**.
- Empty filter result: **No projects match these filters.** Button: **Clear filters**
- Card shows: cover image, category, status badge, title, location, year (or "Ongoing").
- Order: ongoing first, then completed.

### 5.2 Categories (seed data, admin-managed)

| Name | Slug |
| --- | --- |
| Commercial | commercial |
| Industrial | industrial |
| Residential | residential |
| Institutional | institutional |

### 5.3 Project data

#### Project 1

- Title: **Atiavi Senior High School Dining Hall & Kitchen**
- Slug: `atiavi-shs-dining-hall-kitchen`
- Status: Ongoing
- Category: Institutional
- Location: Atiavi, Volta Region `[CONFIRM region]`
- Year: Ongoing
- Client / funder: Ghana Education Trust Fund (GETFund)
- Featured: yes (order 1)
- Summary: A new dining hall and kitchen for Atiavi Senior High School, funded by GETFund and currently under construction.
- Description:
  - PATRON is building a new dining hall and kitchen for Atiavi Senior High School under the Ghana Education Trust Fund (GETFund).
  - Work is currently at foundation stage. Our crew has set out the site, prepared materials and is fixing the column reinforcement ahead of concreting.
  - Our crew works in helmets and high-visibility vests, in line with our commitment to safety.
- Cover: `/images/projects/atiavi-shs-03-column-reinforcement.jpg`
- Gallery (in order):
  1. `/images/projects/atiavi-shs-03-column-reinforcement.jpg` — alt: `Workers fixing column reinforcement cages at the Atiavi SHS site`
  2. `/images/projects/atiavi-shs-04-reinforcement-crew.jpg` — alt: `Three PATRON workers in helmets and vests setting steel reinforcement`
  3. `/images/projects/atiavi-shs-05-foundation-works.jpg` — alt: `Foundation works with reinforcement cages along the excavated slope`
  4. `/images/projects/atiavi-shs-01-materials-on-site.jpg` — alt: `Cement bags and a concrete mixer ready on the Atiavi SHS site`
  5. `/images/projects/atiavi-shs-02-site-setting-out.jpg` — alt: `Site setting out with concrete blocks stacked on the Atiavi SHS site`

#### Project 2

- Title: **Miklin Hotel, Accra**
- Slug: `miklin-hotel-accra`
- Status: Completed
- Category: Commercial
- Location: Accra, Greater Accra Region
- Year: `[CONFIRM]` — show "Completed"
- Featured: yes (order 2)
- Summary: Construction of the Miklin Hotel in Accra, delivered by PATRON.
- Description:
  - PATRON built the Miklin Hotel in Accra, a hospitality project delivered to a standard fit for guests.
  - `[CONFIRM — add scope: number of floors/rooms, completion year]`
- Cover + gallery: `STOCK:` 3 images, query "modern hotel building exterior Accra Ghana", "hotel lobby interior", "hotel building at dusk". Alt text: `Hotel building (demo image)`.

#### Project 3

- Title: **Miklin Hotel, Kumasi**
- Slug: `miklin-hotel-kumasi`
- Status: Completed
- Category: Commercial
- Location: Kumasi, Ashanti Region
- Year: `[CONFIRM]` — show "Completed"
- Featured: yes (order 3)
- Summary: Construction of the Miklin Hotel in Kumasi, delivered by PATRON.
- Description:
  - PATRON built the Miklin Hotel in Kumasi, our second project for the Miklin brand.
  - `[CONFIRM — add scope: number of floors/rooms, completion year]`
- Cover + gallery: `STOCK:` 3 images, query "hotel building exterior Kumasi Ghana", "hotel facade with balconies", "hotel entrance". Alt text: `Hotel building (demo image)`.

#### Project 4

- Title: **Valley Fresh Water Factory, Dodowa**
- Slug: `valley-fresh-water-dodowa`
- Status: Completed
- Category: Industrial
- Location: Dodowa, Greater Accra Region
- Year: `[CONFIRM]` — show "Completed"
- Featured: yes (order 4)
- Summary: Construction of the Valley Fresh Water production facility in Dodowa.
- Description:
  - PATRON built the production facility for Valley Fresh Water company in Dodowa.
  - `[CONFIRM — add scope and completion year]`
- Cover + gallery: `STOCK:` 3 images, query "water bottling factory building Ghana", "industrial warehouse exterior", "factory production hall". Alt text: `Factory building (demo image)`.

#### Project 5

- Title: **Apartments Opposite the Embassy of Japan, Accra**
- Slug: `apartments-japan-embassy-accra`
- Status: Completed
- Category: Residential
- Location: Accra, Greater Accra Region `[CONFIRM area]`
- Year: `[CONFIRM]` — show "Completed"
- Featured: yes (order 5)
- Summary: A residential apartment building in Accra, located opposite the Embassy of Japan.
- Description:
  - PATRON built this apartment building in Accra, directly opposite the Embassy of Japan.
  - `[CONFIRM — add number of units/floors and completion year]`
- Cover + gallery: `STOCK:` 3 images, query "modern apartment building Accra", "apartment balcony facade", "residential building courtyard". Alt text: `Apartment building (demo image)`.

### 5.4 Project detail page (`/projects/[slug]`)

- Breadcrumb: Projects / {Title}
- Status badge, category, title (H1), location, year or "Ongoing", client/funder if present
- Gallery with lightbox
- "About this project" → description paragraphs
- Facts panel: Status · Category · Location · Year · Client/Funder
- Button: **Start a similar project** → `/contact`
- "More projects": 3 other projects

---

## 6. Contact page (`/contact`)

- H1: **Get a Quote**
- Intro: Tell us about your project. We'll review it and get back to you within 2 working days. `[CONFIRM response time]`

### Contact details panel

- Phone: +233 50 105 5830 `[CONFIRM]`
- WhatsApp: +233 50 105 5830 `[CONFIRM]`
- Location: Accra, Ghana
- Note: New office coming soon in Dodowa.
- Hours: Monday – Saturday, 8:00 am – 5:00 pm `[CONFIRM]`
- Map: static map image or embed centred on Accra, Ghana `[CONFIRM exact address]`

### Form

| Field | Label | Type | Required | Placeholder / options |
| --- | --- | --- | --- | --- |
| name | Full name | text | yes | e.g. Kwame Mensah |
| phone | Phone number | tel | yes | e.g. 024 123 4567 |
| email | Email address | email | no | e.g. you@example.com |
| service | Service needed | select | no | the 6 services from section 4 + "Other" |
| location | Project location | text | no | e.g. East Legon, Accra |
| message | Tell us about your project | textarea | yes | Type of building, size, timeline and budget range if known |
| consent | I agree to be contacted about my enquiry. | checkbox | yes | — |

- Submit button: **Send Request** · while sending: **Sending…**
- Success title: **Thank you. Your request has been sent.**
- Success text: Our team will contact you within 2 working days. For anything urgent, call or WhatsApp us on +233 50 105 5830. `[CONFIRM]`
- Error text: **Something went wrong and your request was not sent.** Please try again, or call or WhatsApp us on +233 50 105 5830.
- Validation messages:
  - Name: Please enter your name.
  - Phone: Please enter a valid Ghana phone number.
  - Email: Please enter a valid email address.
  - Message: Please tell us a little about your project (at least 10 characters).
  - Consent: Please confirm we can contact you.

---

## 7. 404 page

- H1: **Page not found**
- Text: The page you're looking for doesn't exist or has moved.
- Buttons: **Go to Home** → `/` · **View Projects** → `/projects` · **Contact Us** → `/contact`

---

## 8. Admin demo (`/admin`) — mock data only

- Page title: **PATRON Admin**
- Demo notice banner (admin only): **Demo mode — changes are not saved.**

### Login (`/admin/login`)

- H1: **Sign in to manage projects**
- Fields: Email, Password · Button: **Sign in** · Link: **Forgot password?**
- Demo: any email and password signs in.

### Sidebar

- Projects · Categories · Featured on Home · View website · Sign out

### Projects list

- H1: **Projects** · Button: **Add project**
- Columns: Cover, Title, Category, Status, Published, Featured, Last updated
- Rows: the 5 projects from section 5 (all Published)
- Empty state: **No projects yet.** Button: **Add your first project**

### Add / edit project form

- Fields: Title, Slug (auto), Summary (max 200 characters), Description, Location, Status (Completed / Ongoing), Year completed (hidden when Ongoing), Category, Client / funder (optional), Cover image, Gallery (up to 20 photos, drag to reorder, alt text per photo), Published (toggle), Featured on Home (toggle)
- Helper text under Gallery: Add up to 20 photos. Photos from your phone are fine; they are resized automatically.
- Buttons: **Save project** · **Cancel** · **Delete project**
- Delete confirm: **Delete this project?** This removes the project and all its photos. This cannot be undone. · **Delete** · **Cancel**
- Unsaved changes: **You have unsaved changes.** Leave without saving?

### Categories

- H1: **Categories** · Button: **Add category**
- Rows: Commercial (2 projects), Industrial (1), Residential (1), Institutional (1)
- Delete blocked message: **This category is used by {n} project(s).** Move those projects to another category first.

### Featured on Home

- H1: **Featured on Home**
- Text: Choose up to 6 projects to show on the Home page and drag to set their order.
- List: the 5 featured projects in the order from section 3.6
- Limit message: **You can feature up to 6 projects.**

---

## 9. SEO metadata

| Page | Title | Meta description |
| --- | --- | --- |
| Home | PATRON Construction Company Ltd. — Building Contractor in Accra, Ghana | Residential and commercial construction across Ghana for over 20 years. Hotels, apartments, factories and schools. Strong Foundation, Strong Future. |
| About | About Us — PATRON Construction Company Ltd. | PATRON Construction Company Ltd.: our vision, mission, commitment and management team. Strong Foundation, Strong Future. |
| Services | Construction Services — PATRON Construction Company Ltd. | General contracting in Ghana: residential, commercial, institutional and industrial construction, project management, supervision and quality assurance, and renovation. |
| Projects | Our Projects — PATRON Construction Company Ltd. | Completed and ongoing projects by PATRON, including Miklin Hotel Accra and Kumasi, Valley Fresh Water Dodowa and Atiavi SHS. |
| Project | {Title} — PATRON Construction Company Ltd. | {Summary} |
| Contact | Get a Quote — PATRON Construction Company Ltd. | Request a quote from PATRON Construction Company Ltd. Call or WhatsApp +233 50 105 5830. |

---

## 10. Image manifest

| File | Source | Used on |
| --- | --- | --- |
| `/images/brand/patron-logo-full.png` | Client (approved logo B) | Light backgrounds, admin login |
| `/images/brand/patron-logo-full-reverse.png` | Derived from logo B | Footer, hero on navy |
| `/images/brand/patron-logo-mark.png` | Derived from logo B | Header (scrolled/compact) |
| `/images/brand/patron-logo-mark-reverse.png` | Derived from logo B | Admin sidebar |
| `/images/brand/patron-icon-512.png` | Derived from logo B | Favicon / app icon |
| `/images/projects/atiavi-shs-01-materials-on-site.jpg` | Client photo | Atiavi gallery |
| `/images/projects/atiavi-shs-02-site-setting-out.jpg` | Client photo | Atiavi gallery |
| `/images/projects/atiavi-shs-03-column-reinforcement.jpg` | Client photo | Atiavi cover + gallery |
| `/images/projects/atiavi-shs-04-reinforcement-crew.jpg` | Client photo | Atiavi gallery |
| `/images/projects/atiavi-shs-05-foundation-works.jpg` | Client photo | Home hero, Atiavi gallery |
| All `STOCK:` entries | v0 placeholder | Demo only — replace with real photos |
