export const brand = {
  legalName: 'PATRON Construction Company Ltd.',
  shortName: 'PATRON',
  tagline: 'Strong Foundation, Strong Future.',
  domain: 'patronconstructiongh.com',
  location: 'Accra, Ghana',
  logoAlt: 'PATRON Construction Company Ltd. logo',
  logos: {
    full: '/images/brand/patron-logo-full.png',
    fullReverse: '/images/brand/patron-logo-full-reverse.png',
    mark: '/images/brand/patron-logo-mark.png',
    markReverse: '/images/brand/patron-logo-mark-reverse.png',
    icon: '/images/brand/patron-icon-512.png',
  },
} as const

export const contact = {
  phoneDisplay: '+233 50 105 5830',
  phoneHref: 'tel:+233501055830',
  whatsappHref:
    'https://wa.me/233501055830?text=Hello%20PATRON%2C%20I%27d%20like%20a%20quote%20for%20a%20project.',
  hours: 'Monday – Saturday, 8:00 am – 5:00 pm',
  location: 'Accra, Ghana',
  officeNote: 'New office coming soon in Dodowa.',
  responseTime: 'within 2 working days',
} as const

export const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
  { label: 'Contact', href: '/contact' },
] as const

/**
 * Full-screen mobile menu (components/site/menu). CONFIRM: labels follow the
 * menu reference design ("About Us", "Our Services"…), which differs from the
 * desktop nav labels above.
 */
export const menuContent = {
  dialogLabel: 'Site menu', // CONFIRM
  openLabel: 'Open menu',
  closeLabel: 'Close menu',
  items: [
    { label: 'Home', href: '/', icon: 'home' },
    { label: 'About Us', href: '/about', icon: 'team' },
    { label: 'Our Services', href: '/services', icon: 'hardhat' },
    { label: 'Our Projects', href: '/projects', icon: 'building' },
    { label: 'Contact Us', href: '/contact', icon: 'envelope' },
  ],
  sloganLines: ['Strong Foundation,', 'Strong Future.'], // brand.tagline, split for the line reveal
  ctaLabel: 'Request a Quote', // CONFIRM
  ctaHref: '/contact',
} as const

export const footerContent = {
  description: 'Residential and commercial construction across Ghana for over 20 years.',
  pagesHeading: 'Pages',
  contactHeading: 'Contact',
  followHeading: 'Follow',
  socialLinks: ['Facebook', 'Instagram', 'LinkedIn'] as const,
  copyright: '© 2026 PATRON Construction Company Ltd. All rights reserved.',
  credit: 'Website by Northstack Collective',
} as const

export const ctaBand = {
  heading: 'Planning a build? Let’s talk.',
  text: 'Tell us about your project and we’ll get back to you with next steps.',
  quoteLabel: 'Get a Quote',
  whatsappLabel: 'WhatsApp Us',
} as const

export const homeContent = {
  hero: {
    eyebrow: 'PATRON Construction Company Ltd.',
    heading: 'Building Ghana’s homes, businesses and institutions for over 20 years.',
    text: 'From hotels in Accra and Kumasi to factories and schools, PATRON delivers residential and commercial projects built to last.',
    primaryLabel: 'Get a Quote',
    secondaryLabel: 'View Our Projects',
    imageSrc: '/images/projects/atiavi-shs-05-foundation-works.jpg',
    imageAlt: 'PATRON site crew setting column reinforcement on a foundation',
  },
  trust: [
    { value: 20, suffix: '+', label: 'Years of experience' },
    { value: 5, suffix: '', label: 'Major projects shown on this site' },
    { value: 3, suffix: '', label: 'Regions: Greater Accra, Ashanti and Volta' },
    { value: 2, suffix: '', label: 'Sectors: Residential and Commercial' },
  ],
  // content.md §3.3: short intro; the full About content lives on /about.
  about: {
    eyebrow: 'About Us',
    heading: 'Built on quality, managed with professionalism.',
    text: 'PATRON Construction Company Ltd. is a construction company committed to delivering quality construction solutions through professionalism, technical excellence and dependable project execution.',
    links: [
      { label: 'About PATRON', href: '/about' },
      { label: 'Meet our management team', href: '/about#management' },
    ],
  },
  services: {
    eyebrow: 'What We Do',
    heading: 'Construction services for every stage of your project.',
    linkLabel: 'See all services',
    // CONFIRM: accessible labels for the mobile services swiper dots.
    pagerLabel: 'Choose services to show',
    pageLabel: 'Services {from} to {to} of {total}',
  },
  featured: {
    eyebrow: 'Our Work',
    heading: 'Projects we’re proud of.',
    linkLabel: 'View all projects',
  },
  // CONFIRM: new copy from docs/REDESIGN-PLAN.md §4.1 ("Foundation to Future"), not yet approved.
  buildSequence: {
    heading: 'From the ground up.', // CONFIRM
    beats: [
      { title: 'Set out.', text: 'We survey the site and set out every line before a single block is laid.' }, // CONFIRM
      { title: 'Foundation.', text: 'Reinforced foundations sized for the soil and the structure above.' }, // CONFIRM
      { title: 'Structure.', text: 'Columns, slabs and walls built course by course under daily supervision.' }, // CONFIRM
      { title: 'Finish.', text: 'A building handed over complete, built to last for decades.' }, // CONFIRM
    ],
    skipLabel: 'Skip', // CONFIRM: plan §4.1 asks for a "Skip" link past the pinned section.
    // CONFIRM: heads-up shown just before the pinned section, and the hint inside it.
    scrollCue: {
      title: 'Scroll to watch it build.',
      text: 'The next section holds in place while you scroll through the four stages of a build.',
      skipLabel: 'Skip this section',
      keepScrolling: 'Keep scrolling',
    },
    // CONFIRM: accessible description of the 3D scene / poster (not visible text).
    sceneLabel: 'Illustration of a building rising in four stages: set out, foundation, structure and a finished gold roof.',
  },
} as const

/** content.md §4A: client-supplied copy (4 Dec 2026), verbatim. */
export const aboutPageContent = {
  heading: 'About PATRON Construction Company Ltd.',
  tagline: brand.tagline,
  intro: [
    'PATRON Construction Company Ltd. is a construction company committed to delivering quality construction solutions through professionalism, technical excellence and dependable project execution.',
    'With a strong foundation in the construction industry, we are dedicated to building lasting relationships with our clients by delivering projects that reflect quality workmanship, reliability, safety and attention to detail.',
    'Our approach is centred on understanding our clients’ needs, maintaining high construction standards and ensuring that every project is managed with professionalism and accountability.',
    'At PATRON Construction Company Ltd., we believe that successful construction goes beyond putting structures together. It is about building trust, creating value and delivering lasting results.',
  ],
  introImage: {
    src: '/images/projects/atiavi-shs-04-reinforcement-crew.jpg',
    alt: 'Three PATRON workers in helmets and vests setting steel reinforcement',
  },
  vision: {
    heading: 'Our Vision',
    text: 'To become a recognised and trusted construction company, distinguished by excellence, innovation, integrity and quality project delivery.',
  },
  mission: {
    heading: 'Our Mission',
    text: 'To deliver dependable construction services through professional management, skilled workmanship and an unwavering commitment to quality, safety and client satisfaction.',
  },
  commitment: {
    heading: 'Our Commitment',
    items: [
      'Quality construction and workmanship.',
      'Professional project management and supervision.',
      'Client satisfaction and reliable service delivery.',
      'Safety, accountability and attention to detail.',
      'Building sustainable and lasting structures.',
    ],
  },
  management: {
    heading: 'Our Management Team',
    intro: 'The people who lead every PATRON project, from planning to handover.',
  },
} as const

export const servicesPageContent = {
  heading: 'Our Services',
  // content.md §4: "General Contracting" is the framing for the page, not a card.
  intro:
    'As a general contractor, PATRON Construction Company Ltd. takes full responsibility for delivering your project, from planning and setting out to construction, supervision and handover. Our services cover residential, commercial, institutional and industrial work, all managed by our own team.',
  siteModel: {
    // CONFIRM: accessible description of the 3D site model / poster (not visible text).
    sceneLabel:
      'Illustration of a building site with a house, a hotel tower, a school block and a factory shed under a tower crane. The service you are reading is highlighted.',
  },
  // content.md §4 "Services closing CTA" (Services page only). The heading is
  // uppercased with CSS; the source text stays sentence case.
  cta: {
    heading: 'Let’s build something exceptional.',
    text: 'Partner with PATRON Construction Company Ltd. for reliable construction solutions, professional project management and quality delivery.',
  },
} as const

export const projectsPageContent = {
  heading: 'Our Projects',
  intro: 'A selection of completed and ongoing projects by PATRON Construction Company Ltd.',
  statusLabel: 'Status',
  categoryLabel: 'Category',
  statusOptions: [
    { value: 'all', label: 'All' },
    { value: 'completed', label: 'Completed' },
    { value: 'ongoing', label: 'Ongoing' },
  ],
  locationLabel: 'Location', // CONFIRM: label for the new location filter (plan §4.3 #3).
  // CONFIRM: new copy from docs/REDESIGN-PLAN.md §4.3 ("Where we've built"), not yet approved.
  map: {
    heading: 'Where we’ve built.', // CONFIRM
    caption: 'Hotels, homes, factories and schools across Greater Accra, Ashanti and Volta.', // CONFIRM
    // CONFIRM: accessible description of the 3D map / poster (not visible text).
    sceneLabel: 'Map of Ghana with a marker at each town where PATRON has built: Accra, Dodowa, Kumasi and Atiavi.',
    countOne: '1 project', // CONFIRM
    countMany: '{count} projects', // CONFIRM
    showLabel: 'Show projects in {place}', // CONFIRM: pin button action
  },
  emptyHeading: 'No projects match these filters.',
  clearLabel: 'Clear filters',
  viewLabel: 'View project',
  detail: {
    breadcrumbRoot: 'Projects',
    aboutHeading: 'About this project',
    factsHeading: 'Project facts',
    ctaLabel: 'Start a similar project',
    moreHeading: 'More projects',
    galleryLabel: 'Project gallery',
    openPhotoLabel: 'Open photo',
    previousLabel: 'Previous photo',
    nextLabel: 'Next photo',
    closeLabel: 'Close gallery',
    currentStageFoundation: 'Current stage: Foundation', // CONFIRM: plan §4.4 #2 label for ongoing projects.
    // CONFIRM: accessible descriptions of the build-status model / poster (not visible text).
    sceneLabelComplete: 'Model of the completed building, turning slowly.',
    sceneLabelFoundation:
      'Model of the building at foundation stage: footings and column reinforcement built, the rest drawn as a blueprint outline.',
  },
} as const

export const contactPageContent = {
  heading: 'Get a Quote',
  intro: 'Tell us about your project. We’ll review it and get back to you within 2 working days.',
  detailsHeading: 'Contact details',
  mapLabel: 'Map showing Accra, Ghana',
  successHeading: 'Thank you. Your request has been sent.',
  successText:
    'Our team will contact you within 2 working days. For anything urgent, call or WhatsApp us on +233 50 105 5830.',
  errorHeading: 'Something went wrong and your request was not sent.',
  errorText: 'Please try again, or call or WhatsApp us on +233 50 105 5830.',
  submitLabel: 'Send Request',
  submittingLabel: 'Sending…',
  sendAnotherLabel: 'Send another request',
  // CONFIRM: new copy for the "Blueprint to build" panel and mobile band (plan §4.5 #2).
  buildStages: ['Foundation', 'Walls', 'Slab', 'Roof'], // CONFIRM
  // CONFIRM: accessible description of the blueprint model / poster (not visible text).
  blueprintLabel: 'A blueprint of a house that builds up as you complete the required fields, finishing with a gold roof.',
  consentLabel: 'I agree to be contacted about my enquiry.',
  fields: {
    name: { label: 'Full name', placeholder: 'e.g. Kwame Mensah' },
    phone: { label: 'Phone number', placeholder: 'e.g. 024 123 4567' },
    email: { label: 'Email address', placeholder: 'e.g. you@example.com' },
    service: { label: 'Service needed', placeholder: 'Select a service', otherLabel: 'Other' },
    location: { label: 'Project location', placeholder: 'e.g. East Legon, Accra' },
    message: {
      label: 'Tell us about your project',
      placeholder: 'Type of building, size, timeline and budget range if known',
    },
  },
  validation: {
    name: 'Please enter your name.',
    phone: 'Please enter a valid Ghana phone number.',
    email: 'Please enter a valid email address.',
    message: 'Please tell us a little about your project (at least 10 characters).',
    consent: 'Please confirm we can contact you.',
  },
} as const

export const notFoundContent = {
  heading: 'Page not found',
  text: 'The page you’re looking for doesn’t exist or has moved.',
  homeLabel: 'Go to Home',
  projectsLabel: 'View Projects',
  contactLabel: 'Contact Us',
} as const

export const seoContent = {
  home: {
    title: 'PATRON Construction Company Ltd. — Building Contractor in Accra, Ghana',
    description:
      'Residential and commercial construction across Ghana for over 20 years. Hotels, apartments, factories and schools. Strong Foundation, Strong Future.',
  },
  about: {
    title: 'About Us — PATRON Construction Company Ltd.',
    description:
      'PATRON Construction Company Ltd.: our vision, mission, commitment and management team. Strong Foundation, Strong Future.',
  },
  services: {
    title: 'Construction Services — PATRON Construction Company Ltd.',
    description:
      'General contracting in Ghana: residential, commercial, institutional and industrial construction, project management, supervision and quality assurance, and renovation.',
  },
  projects: {
    title: 'Our Projects — PATRON Construction Company Ltd.',
    description:
      'Completed and ongoing projects by PATRON, including Miklin Hotel Accra and Kumasi, Valley Fresh Water Dodowa and Atiavi SHS.',
  },
  contact: {
    title: 'Get a Quote — PATRON Construction Company Ltd.',
    description:
      'Request a quote from PATRON Construction Company Ltd. Call or WhatsApp +233 50 105 5830.',
  },
} as const
