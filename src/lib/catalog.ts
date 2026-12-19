import { ensureContrast, rotateHue } from "./color";
import { STOCK_PHOTO_COUNTS } from "./stockPhotos";
import { SECTION_DEFS } from "./sections";
import type { CategoryDef, DesignStyleKey, Section, SectionType, SectionVariant, TemplateDef, Theme } from "./types";

interface CatalogCategory {
  id: string;
  label: string;
  blurb: string;
  image: string;
  photos?: string[];
  brand: string;
  tagline: string;
  hero: string;
  heroSub: string;
  about: string;
  pageTitle: string;
  pageSlug: string;
  pageIntro: string;
  proRole: string;
  formFieldLabel: string;
  services: Array<[icon: string, title: string, text: string]>;
  bullets: string[];
  stats: Array<[value: string, label: string]>;
  quotes: string[];
  faqs: Array<[q: string, a: string]>;
  items: Array<[name: string, desc: string, price: string, tag?: string]>;
  cta: [title: string, text: string, button: string];
  moduleName: string;
  moduleSingular: string;
}

interface StylePreset {
  key: string;
  suffix: string;
  blurb: string;
  theme: Theme;
  layout: number;
}

function presetTheme(t: Partial<Theme> & Pick<Theme, "primary" | "background" | "surface" | "ink" | "headingFont">): Theme {
  return {
    primaryInk: "#ffffff",
    accent: t.primary,
    muted: "#5b6470",
    bodyFont: "dm",
    radius: "md",
    dark: false,
    ...t,
  };
}

const STYLES: StylePreset[] = [
  {
    key: "classic", suffix: "Classic", blurb: "Warm serif typography with a balanced split hero.", layout: 0,
    theme: presetTheme({ primary: "#1f5f4a", accent: "#c98a2b", background: "#fffdf8", surface: "#f4ecdc", ink: "#1c2a24", muted: "#56615b", headingFont: "fraunces", radius: "lg" }),
  },
  {
    key: "modern", suffix: "Modern", blurb: "Bright blue palette with a centred, confident hero.", layout: 1,
    theme: presetTheme({ primary: "#1b4fd1", accent: "#f08a24", background: "#f8fbff", surface: "#e5effb", ink: "#0f1c2e", muted: "#52606e", headingFont: "space", bodyFont: "dm", radius: "md" }),
  },
  {
    key: "bold", suffix: "Bold", blurb: "High-contrast orange and dark ink for a punchy first impression.", layout: 2,
    theme: presetTheme({ primary: "#c2410c", accent: "#1b1410", background: "#ffffff", surface: "#fff0e6", ink: "#1b1410", muted: "#64564d", headingFont: "manrope", bodyFont: "dm", radius: "sm" }),
  },
  {
    key: "luxe", suffix: "Luxe", blurb: "Gold and cream editorial styling with sharp corners.", layout: 3,
    theme: presetTheme({ primary: "#8a6a2f", accent: "#3b2f1e", background: "#fbf8f3", surface: "#efe6d8", ink: "#1c1917", muted: "#655b50", headingFont: "playfair", bodyFont: "manrope", radius: "none" }),
  },
  {
    key: "fresh", suffix: "Fresh", blurb: "Leafy greens and soft pill corners for an approachable feel.", layout: 4,
    theme: presetTheme({ primary: "#1f7a3d", accent: "#c9871a", background: "#f7fbf5", surface: "#e2f2df", ink: "#14261a", muted: "#53665a", headingFont: "space", bodyFont: "dm", radius: "xl" }),
  },
  {
    key: "editorial", suffix: "Editorial", blurb: "Magazine-style columns with deep red accents.", layout: 5,
    theme: presetTheme({ primary: "#9b2226", accent: "#171717", background: "#faf7f2", surface: "#ece5da", ink: "#171717", muted: "#5c564f", headingFont: "playfair", bodyFont: "dm", radius: "none" }),
  },
  {
    key: "coastal", suffix: "Coastal", blurb: "Calm teal tones with a full-photo overlay hero.", layout: 6,
    theme: presetTheme({ primary: "#0e6f86", accent: "#ea8c2f", background: "#f5fafb", surface: "#dcf0f3", ink: "#0f2730", muted: "#4b656f", headingFont: "fraunces", bodyFont: "dm", radius: "lg" }),
  },
  {
    key: "minimal", suffix: "Minimal", blurb: "Quiet monochrome layout where your content leads.", layout: 7,
    theme: presetTheme({ primary: "#262626", accent: "#b45309", background: "#ffffff", surface: "#f2f2ef", ink: "#151515", muted: "#595959", headingFont: "dm", bodyFont: "dm", radius: "sm" }),
  },
  {
    key: "premier", suffix: "Premier", blurb: "Rich violet and gold with rounded cards and generous spacing.", layout: 8,
    theme: presetTheme({ primary: "#5b21b6", accent: "#b45309", background: "#fdf9ff", surface: "#efe6fb", ink: "#221433", muted: "#5c5069", headingFont: "fraunces", bodyFont: "manrope", radius: "xl" }),
  },
  {
    key: "noir", suffix: "Noir", blurb: "Dark, dramatic night palette with gold highlights.", layout: 9,
    theme: presetTheme({ primary: "#e8b44a", primaryInk: "#1a1304", accent: "#7dd3a8", background: "#101312", surface: "#1c2320", ink: "#f4f1ea", muted: "#b8c1bc", headingFont: "space", bodyFont: "dm", radius: "md", dark: true }),
  },
];

let genCounter = 0;

function sec(type: SectionType, props: Record<string, any> = {}, variant: SectionVariant = "default"): Section {
  genCounter += 1;
  return {
    id: `gen-${genCounter}-${type}`,
    type,
    variant,
    props: { ...SECTION_DEFS[type].defaults(), ...props },
  };
}

interface PhotoPlan {
  hero: string;
  gallery: string[];
  split: string;
  about: string;
  offerings: string;
}

function photoPlan(cat: CatalogCategory, index: number, catIndex: number): PhotoPlan {
  const list = cat.photos && cat.photos.length > 0 ? cat.photos : [cat.image];
  const n = list.length;
  const base = catIndex * 3 + index;
  const at = (off: number) => list[(((base + off) % n) + n) % n];
  return { hero: at(0), gallery: [at(1), at(4), at(7)], split: at(2), about: at(5), offerings: at(8) };
}

const STYLE_HUES = [0, 42, -36, 24, 78, 132, -68, 168, 104, -108];

function categoryTheme(base: Theme, catIndex: number, styleIndex: number): Theme {
  const styleHue = STYLE_HUES[styleIndex % STYLE_HUES.length];
  const shift = ((catIndex * 13) % 60) - 30 + styleHue;
  const accentShift =
    (((catIndex * 17 + styleIndex * 7) % 50) - 25) * 0.8 + STYLE_HUES[(styleIndex + 3) % STYLE_HUES.length] * 0.55;
  const primary = rotateHue(base.primary, shift);
  const surface = base.dark ? rotateHue(base.surface, shift * 0.22) : rotateHue(base.surface, shift * 0.5);
  return {
    ...base,
    primary,
    primaryInk: ensureContrast(base.primaryInk, [primary], 4.5),
    accent: rotateHue(base.accent, accentShift),
    surface,
  };
}

const TEAM_NAMES = [
  "Ananya Rao", "Rohan Mehta", "Sara Khan", "Vikram Iyer", "Meera Nair",
  "Karthik Reddy", "Fatima Sheikh", "Dev Patel", "Ishita Bose", "Arjun Menon",
  "Lakshmi Pillai", "Sameer Joshi", "Nandini Desai", "Imran Qureshi", "Priya Deshmukh",
  "Rahul Verma", "Deepa Krishnan", "Aditya Sharma", "Zoya Mirza", "Suresh Naidu",
  "Kavya Hegde", "Manoj Kulkarni", "Ritu Agarwal", "Farhan Ali",
];

const TEAM_NOTES = [
  "Fifteen years in the field and still meets every customer personally.",
  "Keeps the schedule on time and makes sure every visit runs smoothly.",
  "The friendly voice on the phone who follows up on every request.",
  "Trained the whole team on our quality checklist and checks it daily.",
  "Remembers regulars by name and their preferred time slot.",
  "Handles the busiest mornings calmly and keeps everyone informed.",
  "Joined as an apprentice and now mentors every new team member.",
  "Makes sure each job finishes on time and to the agreed standard.",
];

const QUOTE_VOICES: Array<[name: string, role: string]> = [
  ["Priya S.", "Regular customer"],
  ["Arjun M.", "Bengaluru"],
  ["Neha K.", "First-time visitor"],
  ["Lakshmi N.", "Long-time customer"],
  ["Imran S.", "Satisfied client"],
  ["Deepa R.", "Mysuru"],
  ["Rahul V.", "Repeat customer"],
  ["Sneha P.", "Hyderabad"],
  ["Farhan A.", "Chennai"],
  ["Meera J.", "Neighbour"],
];

function contactFields(cat: CatalogCategory) {
  return [
    { key: "name", label: "Full name", type: "text", required: true },
    { key: "phone", label: "Phone", type: "tel", required: true },
    { key: "email", label: "Email", type: "email", required: false },
    { key: "interest", label: cat.formFieldLabel, type: "text", required: false },
    { key: "message", label: "Message", type: "textarea", required: false },
  ];
}

function contactPageFor(cat: CatalogCategory) {
  return {
    title: "Contact",
    slug: "contact",
    sections: [
      sec("contact", {
        eyebrow: "Get in touch",
        title: `Contact ${cat.brand}`,
        text: `Tell us what you need and when suits you. Our team will confirm by phone or email, usually within one working day.`,
        formName: `${cat.label} enquiry`,
        fields: contactFields(cat),
        buttonLabel: "Send enquiry",
        successText: "Thank you! We have received your message and will be in touch shortly.",
      }),
      sec("faq", {
        eyebrow: "Good to know",
        title: "Before you ask",
        items: [
          { q: "How quickly will you reply?", a: "We answer every enquiry within one working day. For urgent needs, call us directly." },
          { q: "Can I visit in person?", a: "Yes. Our address and opening hours are listed beside the form." },
          { q: "Do you take bookings online?", a: "Send the form and our team will confirm your slot by phone or email." },
        ],
      }, "surface"),
    ],
  };
}

function serviceItems(cat: CatalogCategory) {
  return cat.services.map(([icon, title, text]) => ({ icon, title, text }));
}

function listItems(cat: CatalogCategory) {
  return cat.items.map(([name, desc, price, tag]) => ({ name, desc, price, tag: tag ?? "" }));
}

function faqItems(cat: CatalogCategory) {
  return [
    ...cat.faqs.map(([q, a]) => ({ q, a })),
    { q: "How do I get started?", a: `Send the enquiry form on this site or call ${cat.brand} — we reply within one working day.` },
  ];
}

function statsItems(cat: CatalogCategory) {
  return cat.stats.map(([value, label]) => ({ value, label }));
}

function testimonialItems(cat: CatalogCategory, offset: number) {
  return cat.quotes.map((quote, i) => {
    const [name, role] = QUOTE_VOICES[(i + offset) % QUOTE_VOICES.length];
    return { quote, name, role };
  });
}

function teamMembers(cat: CatalogCategory, catIndex: number, styleIndex: number) {
  const rolePool = [`Founder & ${cat.proRole}`, "Operations Lead", `Senior ${cat.proRole}`, "Customer Care Lead", "Studio Manager"];
  return [0, 1, 2].map((i) => ({
    name: TEAM_NAMES[(catIndex * 3 + styleIndex * 2 + i * 5 + 1) % TEAM_NAMES.length],
    role: rolePool[(catIndex + styleIndex + i) % rolePool.length],
    text: TEAM_NOTES[(catIndex * 2 + styleIndex * 3 + i * 3) % TEAM_NOTES.length],
    image: "",
  }));
}

function galleryImages(cat: CatalogCategory, plan: PhotoPlan, offset: number) {
  const captions = [
    `Welcome to ${cat.brand}`,
    "Behind the scenes",
    "The team at work",
    `${cat.label} in action`,
    "Inside our workspace",
    "A closer look",
    "Ready when you are",
    "Details that matter",
  ];
  return plan.gallery.map((url, i) => ({
    url,
    caption: captions[(offset + i) % captions.length],
  }));
}

type HeroLayout = "split" | "centered" | "overlay" | "banner" | "frame";

function heroSection(cat: CatalogCategory, layout: HeroLayout, page: "home" | "offerings" | "about", plan: PhotoPlan): Section {
  if (page === "home") {
    return sec("hero", {
      layout,
      eyebrow: `${cat.brand} · ${cat.label}`,
      title: cat.hero,
      subtitle: cat.heroSub,
      primaryLabel: cat.cta[2],
      primaryHref: "contact",
      secondaryLabel: `Explore ${cat.pageTitle.toLowerCase()}`,
      secondaryHref: cat.pageSlug,
      image: plan.hero,
    });
  }
  if (page === "offerings") {
    return sec("hero", {
      layout: "centered",
      eyebrow: cat.pageTitle,
      title: `${cat.pageTitle} at ${cat.brand}`,
      subtitle: cat.pageIntro,
      primaryLabel: cat.cta[2],
      primaryHref: "contact",
      secondaryLabel: "",
      secondaryHref: "",
      image: plan.offerings,
    });
  }
  return sec("hero", {
    layout: "centered",
    eyebrow: `About ${cat.brand}`,
    title: cat.tagline,
    subtitle: cat.about,
    primaryLabel: "",
    primaryHref: "",
    secondaryLabel: "",
    secondaryHref: "",
    image: "",
  });
}

const HERO_LAYOUTS: HeroLayout[] = ["split", "centered", "overlay", "banner", "frame"];

function homeSections(cat: CatalogCategory, style: StylePreset, index: number, catIndex: number, plan: PhotoPlan): Section[] {
  const layoutId = (style.layout + catIndex * 3) % 16;
  const layoutHero = HERO_LAYOUTS[(layoutId + catIndex) % HERO_LAYOUTS.length];
  const features = (look: "cards" | "rows" | "numbered" = "cards") =>
    sec("features", {
      eyebrow: cat.pageTitle,
      title: `What ${cat.brand} does best`,
      subtitle: cat.pageIntro,
      columns: (index + catIndex) % 4 === 0 ? "2" : (index + catIndex) % 4 === 1 ? "4" : "3",
      look,
      items: serviceItems(cat),
    });
  const split = (variant: SectionVariant = "default", flip = false) =>
    sec("split", {
      eyebrow: "Why people choose us",
      title: `The ${cat.brand} difference`,
      body: cat.about,
      bullets: cat.bullets.join("\n"),
      image: plan.split,
      flip,
      ctaLabel: `See our ${cat.pageTitle.toLowerCase()}`,
      ctaHref: cat.pageSlug,
    }, variant);
  const stats = (variant: SectionVariant = "brand", look: "band" | "cards" = "band") =>
    sec("stats", { items: statsItems(cat), look }, variant);
  const testimonials = (look: "cards" | "editorial" = "cards") =>
    sec("testimonials", {
      eyebrow: "Kind words",
      title: "What customers say",
      look,
      items: testimonialItems(cat, index + catIndex),
    });
  const cta = (variant: SectionVariant = "ink") =>
    sec("cta", { title: cat.cta[0], text: cat.cta[1], buttonLabel: cat.cta[2], buttonHref: "contact" }, variant);
  const list = (variant: SectionVariant = "default", look: "rows" | "cards" = "rows") =>
    sec("list", {
      eyebrow: "Popular picks",
      title: "At a glance",
      subtitle: cat.pageIntro,
      look,
      items: listItems(cat),
    }, variant);
  const gallery = (look: "grid" | "mosaic" | "strip" = "grid") =>
    sec("gallery", {
      eyebrow: "Gallery",
      title: "A look around",
      subtitle: "A glimpse of our place, people and work.",
      look,
      images: galleryImages(cat, plan, catIndex + index * 2),
    });
  const team = (variant: SectionVariant = "default", look: "list" | "cards" = "list") =>
    sec("team", {
      eyebrow: "Our team",
      title: "The people behind the work",
      subtitle: "",
      look,
      members: teamMembers(cat, catIndex, index),
    }, variant);
  const rich = (variant: SectionVariant = "surface") =>
    sec("rich", {
      eyebrow: "Good to know",
      title: `Why customers trust ${cat.brand}`,
      align: (index + catIndex) % 2 === 0 ? "center" : "left",
      body: `${cat.about} ${cat.bullets.join(". ")}.`,
    }, variant);
  const modules = () =>
    sec("modules", {
      eyebrow: "Live list",
      title: cat.moduleName,
      subtitle: "Managed from the dashboard and updated instantly.",
      moduleId: "",
      limit: "6",
    }, "surface");
  const faq = () => sec("faq", { eyebrow: "FAQ", title: "Questions, answered", items: faqItems(cat) });

  const hero = heroSection(cat, layoutHero, "home", plan);

  switch (layoutId) {
    case 0:
      return [hero, stats("brand"), features("numbered"), split("default", false), testimonials(), cta("ink")];
    case 1:
      return [hero, features("rows"), split("surface", true), stats("brand", "cards"), gallery("mosaic"), cta("default")];
    case 2:
      return [hero, stats("default"), features(), list("surface", "cards"), split("default", false), testimonials("editorial"), cta("brand")];
    case 3:
      return [hero, split("surface", true), stats("brand"), features("numbered"), team("default", "cards"), cta("ink")];
    case 4:
      return [hero, stats("default", "cards"), features(), modules(), split("default", false), cta("brand")];
    case 5:
      return [hero, features("rows"), split("default", true), stats("brand"), rich("surface"), testimonials(), cta("ink")];
    case 6:
      return [hero, stats("brand"), features(), gallery("strip"), split("surface", true), testimonials("editorial"), cta("default")];
    case 7:
      return [hero, split("default", false), features("numbered"), list("surface", "cards"), stats("brand", "cards"), cta("ink")];
    case 8:
      return [hero, stats("default"), features(), team("surface", "cards"), split("default", true), faq(), cta("brand")];
    case 9:
      return [hero, stats("brand"), features("rows"), split("surface", true), modules(), testimonials(), cta("ink")];
    case 10:
      return [hero, features("numbered"), stats("brand", "cards"), gallery("mosaic"), split("default", true), testimonials(), cta("brand")];
    case 11:
      return [hero, split("surface", false), features(), stats("default"), list("default", "cards"), team("default", "cards"), cta("ink")];
    case 12:
      return [hero, stats("brand"), features("rows"), faq(), split("surface", true), testimonials("editorial"), cta("default")];
    case 13:
      return [hero, gallery("strip"), features(), stats("brand", "cards"), split("default", false), testimonials(), cta("brand")];
    case 14:
      return [hero, split("default", true), stats("brand"), features("numbered"), gallery("mosaic"), testimonials(), cta("ink")];
    default:
      return [hero, stats("default", "cards"), features(), split("surface", true), team("surface", "cards"), testimonials("editorial"), cta("ink")];
  }
}

function offeringsSections(cat: CatalogCategory, index: number, catIndex: number, plan: PhotoPlan): Section[] {
  const columns = (index + catIndex) % 3 === 0 ? "2" : (index + catIndex) % 3 === 1 ? "4" : "3";
  return [
    heroSection(cat, "centered", "offerings", plan),
    sec("features", {
      eyebrow: "Our specialities",
      title: `${cat.pageTitle}, explained`,
      subtitle: cat.pageIntro,
      columns,
      look: (["cards", "rows", "numbered"] as const)[(index + catIndex) % 3],
      items: serviceItems(cat),
    }),
    sec("list", {
      eyebrow: "Prices & packages",
      title: "What to expect",
      subtitle: cat.tagline,
      look: (index + catIndex) % 2 === 0 ? "rows" : "cards",
      items: listItems(cat),
    }, (index + catIndex) % 2 === 0 ? "surface" : "default"),
    sec("modules", {
      eyebrow: "Live list",
      title: cat.moduleName,
      subtitle: "Kept up to date from your dashboard.",
      moduleId: "",
      limit: "6",
    }),
    sec("faq", {
      eyebrow: "Good to know",
      title: "Common questions",
      items: faqItems(cat),
    }, "surface"),
    sec("cta", {
      title: cat.cta[0],
      text: cat.cta[1],
      buttonLabel: cat.cta[2],
      buttonHref: "contact",
    }, (index + catIndex) % 2 === 0 ? "brand" : "ink"),
  ];
}

function aboutSections(cat: CatalogCategory, index: number, catIndex: number, plan: PhotoPlan): Section[] {
  const extra =
    (index + catIndex) % 3 === 0
      ? sec("team", {
          eyebrow: "Our team",
          title: "The people behind the work",
          subtitle: "",
          look: "cards",
          members: teamMembers(cat, catIndex, index),
        })
      : (index + catIndex) % 3 === 1
        ? sec("gallery", {
            eyebrow: "Gallery",
            title: "A look around",
            subtitle: "A glimpse of our place, people and work.",
            look: "mosaic",
            images: galleryImages(cat, plan, catIndex + index * 2),
          })
        : sec("rich", {
            eyebrow: "Good to know",
            title: `Why customers trust ${cat.brand}`,
            align: "center",
            body: `${cat.about} ${cat.bullets.join(". ")}.`,
          }, "surface");
  return [
    heroSection(cat, "centered", "about", plan),
    sec("split", {
      eyebrow: "Our story",
      title: `Meet ${cat.brand}`,
      body: cat.about,
      bullets: cat.bullets.join("\n"),
      image: plan.about,
      flip: (index + catIndex) % 2 === 0,
      ctaLabel: cat.cta[2],
      ctaHref: "contact",
    }),
    sec("stats", { items: statsItems(cat), look: "cards" }, "surface"),
    extra,
    sec("cta", {
      title: cat.cta[0],
      text: cat.cta[1],
      buttonLabel: cat.cta[2],
      buttonHref: "contact",
    }, (index + catIndex) % 2 === 0 ? "ink" : "brand"),
  ];
}

function buildTemplate(cat: CatalogCategory, style: StylePreset, index: number, catIndex: number): TemplateDef {
  const plan = photoPlan(cat, index, catIndex);
  return {
    id: `${cat.id}-${style.key}`,
    category: cat.id,
    categoryLabel: cat.label,
    name: `${cat.brand} ${style.suffix}`,
    tagline: cat.tagline,
    description: `A complete ${cat.label.toLowerCase()} site — ${cat.blurb.toLowerCase()}. ${style.blurb}`,
    featuredImage: plan.hero,
    theme: { ...categoryTheme(style.theme, catIndex, index), designStyle: style.key as DesignStyleKey },
    pages: [
      { title: "Home", slug: "home", isHome: true, sections: homeSections(cat, style, index, catIndex, plan) },
      { title: cat.pageTitle, slug: cat.pageSlug, sections: offeringsSections(cat, index, catIndex, plan) },
      { title: "About", slug: "about", sections: aboutSections(cat, index, catIndex, plan) },
      contactPageFor(cat),
    ],
  };
}

export function generateCatalogTemplates(): TemplateDef[] {
  const out: TemplateDef[] = [];
  CATALOG_ENTRIES.forEach((cat, catIndex) => {
    STYLES.forEach((style, index) => out.push(buildTemplate(cat, style, index, catIndex)));
  });
  return out;
}

export interface GeneratedStarterModule {
  name: string;
  singular: string;
  description: string;
  fields: Array<{ key: string; label: string; type: "text" | "textarea" | "number" | "tel" | "email" | "date" | "select" | "checkbox"; required?: boolean }>;
  records: Array<Record<string, string>>;
}

const HAND_WRITTEN_CATEGORY_IDS = new Set(["hospital", "restaurant", "school", "realestate", "auto"]);

export function generatedStarterModules(): Record<string, GeneratedStarterModule> {
  const out: Record<string, GeneratedStarterModule> = {};
  for (const cat of CATALOG_ENTRIES) {
    if (HAND_WRITTEN_CATEGORY_IDS.has(cat.id)) continue;
    out[cat.id] = {
      name: cat.moduleName,
      singular: cat.moduleSingular,
      description: `${cat.moduleName} shown on your ${cat.pageTitle} page`,
      fields: [
        { key: "name", label: `${cat.moduleSingular} name`, type: "text", required: true },
        { key: "description", label: "Description", type: "text" },
        { key: "price", label: "Price", type: "text" },
        { key: "tag", label: "Tag", type: "text" },
      ],
      records: cat.items.map(([name, desc, price, tag]) => ({
        name,
        description: desc,
        price,
        tag: tag ?? "",
      })),
    };
  }
  return out;
}

const CATALOG_ENTRIES: CatalogCategory[] = [];

const CATALOG_GROUP_A: CatalogCategory[] = [
  {
    id: "dental", label: "Dental Clinic", blurb: "Treatments, smile makeovers, bookings",
    image: "/stock/hospital-hero.jpg", brand: "DentaCare",
    tagline: "Gentle dentistry for the whole family",
    hero: "Healthier smiles, without the anxiety.",
    heroSub: "Preventive check-ups, painless root canals and same-day crowns in a calm, modern clinic.",
    about: "DentaCare opened with one goal: make dental visits calm and predictable. Our team explains every step before it happens, and every treatment plan comes with clear, itemised pricing.",
    pageTitle: "Treatments", pageSlug: "treatments", pageIntro: "From routine cleaning to full smile makeovers — all under one roof.",
    proRole: "Principal Dentist", formFieldLabel: "Preferred treatment",
    services: [
      ["heart-pulse", "Check-ups & Cleaning", "Scaling, polishing and a full oral health review in under forty minutes."],
      ["sparkles", "Cosmetic Dentistry", "Veneers, whitening and clear aligners planned with digital previews."],
      ["shield-check", "Root Canal Therapy", "Single-sitting root canals with rotary tools and gentle anaesthesia."],
      ["clock", "Implants & Crowns", "Same-day crowns and titanium implants backed by a five-year warranty."],
    ],
    bullets: ["Same-day emergency appointments", "Sterilisation audited every month", "Transparent, itemised estimates", "Care plans for children and seniors"],
    stats: [["15+", "Years in practice"], ["6,000+", "Smiles cared for"], ["4.9/5", "Patient rating"], ["7 days", "Open every week"]],
    quotes: ["I walked in nervous and walked out smiling. They explained every step.", "Booked online at night and got a slot the next morning.", "My kids actually look forward to their dental check-ups now."],
    faqs: [["Do you treat dental emergencies?", "Yes — call us and we will fit you in the same day for pain, chips or lost fillings."], ["Is treatment painful?", "We use modern numbing techniques and take breaks whenever you need one."]],
    items: [["Consultation & X-ray", "Full examination with digital X-ray", "₹500", "Popular"], ["Scaling & Polishing", "Ultrasonic cleaning and stain removal", "₹1,800", ""], ["Tooth-coloured Filling", "Composite filling matched to your tooth", "₹2,500", ""]],
    cta: ["Ready for a healthier smile?", "Book a check-up online and we will confirm your slot within the hour.", "Book a check-up"],
    moduleName: "Treatments", moduleSingular: "Treatment",
  },
  {
    id: "gym", label: "Gym & Fitness", blurb: "Memberships, trainers, classes",
    image: "/stock/estate-interior.jpg", brand: "IronPulse",
    tagline: "Stronger every single day",
    hero: "Train hard. Feel unstoppable.",
    heroSub: "Modern equipment, certified coaches and 40+ weekly classes under one roof.",
    about: "IronPulse is a full-floor strength and cardio studio built for real routines. Every new member gets a body assessment, a written plan and a coach who checks in weekly.",
    pageTitle: "Memberships", pageSlug: "memberships", pageIntro: "Plans for every goal and every schedule, with no hidden joining fees.",
    proRole: "Head Coach", formFieldLabel: "Goal or plan",
    services: [
      ["heart-pulse", "Personal Training", "One-on-one coaching with monthly progress tracking and form checks."],
      ["users", "Group Classes", "HIIT, spin, strength circuits and yoga every morning and evening."],
      ["award", "Strength Floor", "Olympic racks, free weights and machines for every muscle group."],
      ["leaf", "Nutrition Coaching", "Simple meal plans tailored to your body and your budget."],
    ],
    bullets: ["Certified coaches on the floor at all times", "Open 5 am to 11 pm", "Free body composition scan every month", "No joining fee, cancel anytime"],
    stats: [["40+", "Weekly classes"], ["12", "Certified coaches"], ["2,000+", "Active members"], ["18 hrs", "Open every day"]],
    quotes: ["I lost 12 kg in six months and the coaches never let me slack off.", "The 6 am spin class is the best part of my day.", "Clean equipment, friendly people and no pressure to sign up for extras."],
    faqs: [["Can I try the gym before joining?", "Yes — book a free trial session and tour the floor with a coach."], ["Do you offer women-only hours?", "Yes, the strength floor has dedicated women-only hours every afternoon."]],
    items: [["Monthly Membership", "Full access to gym and classes", "₹1,800/mo", "Popular"], ["Quarterly Plan", "Three months with free assessment", "₹4,800", "Save 11%"], ["Personal Training", "Eight sessions a month with a coach", "₹6,500/mo", "1-on-1"]],
    cta: ["Your first session is on us", "Book a free trial and see how it feels to train with a plan.", "Claim free trial"],
    moduleName: "Membership Plans", moduleSingular: "Plan",
  },
  {
    id: "salon", label: "Hair & Beauty Salon", blurb: "Haircuts, colour, bridal makeup",
    image: "/stock/estate-interior.jpg", brand: "GlowRoom",
    tagline: "Look good, feel like yourself",
    hero: "Style that turns heads.",
    heroSub: "Expert haircuts, balayage, skincare and bridal makeup by senior stylists.",
    about: "GlowRoom is a neighbourhood salon where stylists listen first and cut second. We use ammonia-free colour, sanitised tools and products that suit Indian hair and skin.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Hair, skin, nails and makeup — all by senior stylists who take their time.",
    proRole: "Creative Director", formFieldLabel: "Service you want",
    services: [
      ["sparkles", "Haircut & Styling", "Precision cuts and blow-dry finishes shaped around your face and routine."],
      ["flame", "Colour & Balayage", "Ammonia-free global colour, highlights and root touch-ups."],
      ["star", "Skin & Facials", "Clean-ups, brightening facials and hydrating treatments for every skin type."],
      ["heart-pulse", "Bridal Makeup", "Trial, wedding-day makeup and family styling packages."],
    ],
    bullets: ["Senior stylists for every service", "Ammonia-free colour range", "Sanitised tools for every guest", "Bridal trials available on weekdays"],
    stats: [["10+", "Senior stylists"], ["50k+", "Happy guests"], ["4.8/5", "Google rating"], ["7 days", "Open every week"]],
    quotes: ["The balayage came out exactly like the reference photo I showed them.", "My bridal makeup lasted through a full day of ceremonies and photos.", "Clean, welcoming and never rushed — worth every rupee."],
    faqs: [["Do I need an appointment?", "Walk-ins are welcome for quick services, but an appointment guarantees your preferred stylist."], ["Which brands do you use?", "We use professional ammonia-free colour and sulphate-free hair care ranges."]],
    items: [["Signature Haircut", "Consultation, wash, cut and finish", "₹700", "Popular"], ["Global Colour", "Ammonia-free colour with gloss finish", "₹3,500", ""], ["Bridal Makeup", "Trial plus wedding-day makeup", "₹15,000", "Package"]],
    cta: ["Book your glow-up", "Pick a service and time that suits you — we will confirm on WhatsApp.", "Book appointment"],
    moduleName: "Price List", moduleSingular: "Service",
  },
  {
    id: "spa", label: "Spa & Wellness", blurb: "Massages, therapies, day packages",
    image: "/stock/estate-interior.jpg", brand: "SereneLeaf",
    tagline: "Slow down and breathe",
    hero: "Relaxation, expertly delivered.",
    heroSub: "Therapeutic massages, signature facials and day packages in a quiet, candle-lit spa.",
    about: "SereneLeaf blends traditional Ayurvedic techniques with modern spa therapies. Each visit begins with a short consultation so your therapist can tailor pressure and oils to you.",
    pageTitle: "Therapies", pageSlug: "therapies", pageIntro: "Massage, body treatments and wellness packages designed to reset your week.",
    proRole: "Lead Therapist", formFieldLabel: "Preferred therapy",
    services: [
      ["leaf", "Ayurvedic Massage", "Abhyanga and Shirodhara therapies with warm herbal oils."],
      ["heart-pulse", "Deep Tissue Therapy", "Focused pressure for stiff shoulders, backs and sports recovery."],
      ["sparkles", "Signature Facials", "Brightening and hydrating facials with botanical products."],
      ["star", "Couple Packages", "Private suite sessions with a shared steam and herbal tea ritual."],
    ],
    bullets: ["Private treatment rooms", "Female therapists available", "Certified wellness practitioners", "Herbal tea lounge after every session"],
    stats: [["8", "Private rooms"], ["12", "Signature therapies"], ["60 min", "Average session"], ["4.9/5", "Guest rating"]],
    quotes: ["The deep tissue massage fixed months of desk-job shoulder pain.", "The couple package was the perfect anniversary treat.", "Calm from the moment I stepped in. I slept like a baby that night."],
    faqs: [["Can I choose a female therapist?", "Yes — let us know while booking and we will assign one."], ["Are packages valid for months?", "Our day packages are valid for six months from purchase."]],
    items: [["Relaxation Massage", "60-minute full body with aromatic oils", "₹2,200", "Popular"], ["Deep Tissue Session", "60 minutes focused on problem areas", "₹2,800", ""], ["Day Spa Package", "Massage, facial, steam and lunch", "₹5,500", "Full day"]],
    cta: ["Give yourself a break", "Book a therapy slot and we will have the room ready for you.", "Reserve a session"],
    moduleName: "Therapies", moduleSingular: "Therapy",
  },
  {
    id: "law", label: "Law Firm", blurb: "Property, family, corporate counsel",
    image: "/stock/estate-hero.jpg", brand: "JusticeBridge",
    tagline: "Clear legal advice, on your side",
    hero: "Calm counsel for life's big decisions.",
    heroSub: "Property disputes, family matters and corporate compliance handled with discretion and clarity.",
    about: "JusticeBridge is a boutique law firm serving families and growing businesses. We explain the law in plain language, give honest assessments and keep you updated at every stage.",
    pageTitle: "Practice Areas", pageSlug: "practice-areas", pageIntro: "Focused expertise across property, family, civil and corporate law.",
    proRole: "Managing Partner", formFieldLabel: "Type of legal matter",
    services: [
      ["building", "Property & Real Estate", "Title checks, sale deeds, leases and partition matters."],
      ["users", "Family Law", "Divorce, maintenance, custody and succession planning."],
      ["shield-check", "Civil Litigation", "Recovery suits, injunctions and consumer disputes."],
      ["award", "Corporate Compliance", "Company incorporation, contracts and regulatory filings."],
    ],
    bullets: ["First consultation within 24 hours", "Fixed-fee options for routine matters", "Regular written case updates", "15+ years of courtroom experience"],
    stats: [["15+", "Years at the bar"], ["600+", "Matters handled"], ["24 hrs", "Response time"], ["97%", "Client retention"]],
    quotes: ["They explained my property title issue in ten minutes and resolved it in six weeks.", "Honest advice even when it meant less work for them.", "Clear updates after every hearing. I never had to chase them."],
    faqs: [["Is the first consultation confidential?", "Yes — everything you share is protected by attorney-client privilege."], ["Do you work with clients outside the city?", "Yes, we attend hearings and file documents online for outstation clients."]],
    items: [["Initial Consultation", "30-minute case review and legal opinion", "₹1,500", "First step"], ["Property Title Check", "Ownership search and encumbrance report", "₹8,000", ""], ["Company Incorporation", "End-to-end registration and filings", "₹25,000", "Fixed fee"]],
    cta: ["Talk to an advocate today", "Share a short summary and we will call you within one working day.", "Request consultation"],
    moduleName: "Case Types", moduleSingular: "Matter",
  },
  {
    id: "accounting", label: "Accounting & Tax", blurb: "GST, bookkeeping, ITR filing",
    image: "/stock/estate-interior.jpg", brand: "LedgerLine",
    tagline: "Numbers that work in your favour",
    hero: "Stress-free tax and compliance.",
    heroSub: "GST returns, bookkeeping and income-tax filing for shops, startups and freelancers.",
    about: "LedgerLine is a chartered accountancy practice for small businesses. We take over the paperwork, flag deadlines early and help you claim every deduction you are entitled to.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Compliance and advisory services priced clearly for small businesses.",
    proRole: "Chartered Accountant", formFieldLabel: "Type of engagement",
    services: [
      ["phone", "GST Returns", "Monthly and quarterly filing, reconciliation and notice replies."],
      ["wallet", "Bookkeeping", "Clean books in cloud accounting software with monthly reports."],
      ["check", "Income Tax Filing", "ITR preparation for individuals, professionals and companies."],
      ["award", "Company Registration", "Incorporation, PAN, TAN and startup registrations."],
    ],
    bullets: ["Deadline reminders before every due date", "Fixed monthly retainers", "Secure digital document vault", "Direct access to your accountant"],
    stats: [["12+", "Years of practice"], ["350+", "Business clients"], ["100%", "On-time filing"], ["48 hrs", "Turnaround time"]],
    quotes: ["They found deductions my previous accountant missed entirely.", "GST notices used to keep me awake — not anymore.", "Fixed monthly fee, no surprise bills, super responsive on WhatsApp."],
    faqs: [["Do you work with businesses in other cities?", "Yes — all documents are exchanged securely online and calls are scheduled by appointment."], ["How is your fee structured?", "Small businesses pay a fixed monthly retainer depending on transaction volume."]],
    items: [["GST Return Filing", "Monthly or quarterly return with reconciliation", "₹999/mo", "Popular"], ["Annual Bookkeeping", "Cloud books and financial statements", "₹2,500/mo", ""], ["ITR Filing", "Income-tax return for individuals", "₹1,500", "Season pricing"]],
    cta: ["Get your books in order", "Tell us about your business and we will suggest a simple monthly plan.", "Book a callback"],
    moduleName: "Service Plans", moduleSingular: "Plan",
  },
  {
    id: "consulting", label: "Business Consulting", blurb: "Strategy, growth, operations",
    image: "/stock/estate-interior.jpg", brand: "NorthStar Advisors",
    tagline: "Practical strategy for growing teams",
    hero: "Clarity for your next big move.",
    heroSub: "Market entry, process improvement and growth planning for founder-led businesses.",
    about: "NorthStar Advisors works alongside founders and leadership teams on the decisions that shape the next two years. We bring frameworks, not fluff, and stay through implementation.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Engagements built around outcomes, not slide decks.",
    proRole: "Principal Consultant", formFieldLabel: "Challenge you are facing",
    services: [
      ["sparkles", "Growth Strategy", "Market sizing, pricing and expansion roadmaps grounded in data."],
      ["check", "Process Improvement", "Map bottlenecks, cut waste and automate repetitive work."],
      ["users", "Team & Organisation", "Structures, hiring plans and leadership coaching for scale."],
      ["wallet", "Fundraising Support", "Pitch narrative, financial model and investor data room prep."],
    ],
    bullets: ["Founder-friendly engagements", "Workshops with your team, not just reports", "Clear 90-day action plans", "Weekly progress reviews"],
    stats: [["40+", "Growth projects"], ["8 yrs", "Average client tenure"], ["3.4x", "Median revenue lift"], ["90 days", "To first milestone"]],
    quotes: ["They turned a messy idea into a roadmap our whole team could follow.", "The pricing work paid for the engagement within two months.", "Straightforward advice, no jargon and no endless decks."],
    faqs: [["How long does a typical project run?", "Most engagements run six to twelve weeks, with follow-ups after implementation."], ["Do you work with early-stage startups?", "Yes — we offer a compact strategy sprint for pre-revenue teams."]],
    items: [["Strategy Sprint", "Two-week diagnosis and 90-day plan", "₹45,000", "Starter"], ["Growth Engagement", "Eight-week hands-on advisory", "₹1,20,000", "Popular"], ["Monthly Advisory", "Two leadership sessions a month", "₹25,000/mo", ""]],
    cta: ["Ready to think it through?", "Book a free 30-minute call to see if we are the right fit.", "Book intro call"],
    moduleName: "Engagements", moduleSingular: "Engagement",
  },
  {
    id: "software", label: "IT & Software", blurb: "Custom apps, websites, support",
    image: "/stock/estate-interior.jpg", brand: "CodeCraft Labs",
    tagline: "Software that ships on time",
    hero: "Web and mobile apps, built right.",
    heroSub: "Custom software, e-commerce and ongoing support for businesses that run on technology.",
    about: "CodeCraft Labs is a product engineering studio. We build in short sprints, show working software every week and hand over clean, documented code.",
    pageTitle: "Solutions", pageSlug: "solutions", pageIntro: "From a single landing page to a full operations platform.",
    proRole: "Engineering Lead", formFieldLabel: "Project type",
    services: [
      ["building", "Web Applications", "Dashboards, portals and internal tools built with modern stacks."],
      ["phone", "Mobile Apps", "iOS and Android apps with a shared codebase and native feel."],
      ["wallet", "E-commerce Stores", "Fast storefronts with payments, shipping and inventory sync."],
      ["shield-check", "Support & Maintenance", "Monitored hosting, security patches and a fast response SLA."],
    ],
    bullets: ["Weekly demo of working software", "Fixed-scope estimates before start", "Source code ownership in your name", "Post-launch support included"],
    stats: [["8+", "Years building"], ["120+", "Projects shipped"], ["9", "In-house engineers"], ["7 days", "Support window"]],
    quotes: ["They replaced our spreadsheets with a portal our staff actually enjoy using.", "Weekly demos meant no surprises at the end of the project.", "Clean code and proper documentation — our next team thanked us."],
    faqs: [["How do you estimate projects?", "After a short discovery call we provide a fixed-scope proposal with timeline and milestones."], ["Do you sign NDAs?", "Yes — we sign an NDA before any detailed discussion."]],
    items: [["Business Website", "Five-page responsive site with CMS", "₹35,000", "Popular"], ["Custom Web App", "Scoped sprint-based development", "₹1,50,000+", ""], ["Care Plan", "Hosting, backups and support", "₹4,500/mo", "Ongoing"]],
    cta: ["Have a project in mind?", "Tell us what you want to build and we will send a clear estimate.", "Start a project"],
    moduleName: "Projects", moduleSingular: "Project",
  },
  {
    id: "marketing", label: "Marketing Agency", blurb: "Ads, social, SEO, content",
    image: "/stock/estate-interior.jpg", brand: "BrightReach",
    tagline: "Audiences found. Growth measured.",
    hero: "Marketing that earns attention.",
    heroSub: "Performance campaigns, social content and search growth, reported in numbers you understand.",
    about: "BrightReach is a small senior team of strategists, designers and media buyers. We start with your numbers, agree the targets and report results every week.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Channel strategies designed to work together, measured against clear goals.",
    proRole: "Strategy Director", formFieldLabel: "Goal or channel",
    services: [
      ["sparkles", "Brand & Content", "Identity, messaging and a content calendar your team can run."],
      ["flame", "Paid Advertising", "Meta and Google campaigns managed for leads and sales."],
      ["map-pin", "SEO & Local Search", "Technical fixes, content and map listings that bring walk-ins."],
      ["users", "Social Media", "Instagram and LinkedIn management with monthly reporting."],
    ],
    bullets: ["Dedicated account manager", "Transparent weekly dashboards", "Creative in-house, no delays", "No long lock-in contracts"],
    stats: [["60+", "Brands served"], ["4.2x", "Average return on ad spend"], ["150+", "Campaigns launched"], ["7 days", "Reporting cadence"]],
    quotes: ["Our cost per lead dropped by half within the first two months.", "They actually show the numbers, good or bad, every week.", "Creative that finally looks like our brand."],
    faqs: [["What is the minimum ad budget?", "We can manage campaigns from ₹25,000 a month in ad spend."], ["Do you require long contracts?", "No — we work on rolling monthly retainers with 30 days notice."]],
    items: [["Social Media Management", "12 posts a month plus community replies", "₹18,000/mo", "Popular"], ["Paid Ads Management", "Campaign setup, creative and optimisation", "₹25,000/mo", ""], ["SEO Growth Plan", "Technical audit, content and link building", "₹30,000/mo", ""]],
    cta: ["Let us look at your numbers", "Book a free audit and we will show you the quickest wins.", "Request free audit"],
    moduleName: "Campaigns", moduleSingular: "Campaign",
  },
  {
    id: "photography", label: "Photography Studio", blurb: "Weddings, portraits, product shoots",
    image: "/stock/estate-interior.jpg", brand: "FrameStory",
    tagline: "Moments you will want to revisit",
    hero: "Photos you will frame for decades.",
    heroSub: "Wedding, portrait and product photography with careful lighting and honest retouching.",
    about: "FrameStory is a team of photographers and editors who believe good photos come from patience. We plan every shoot in advance and deliver a curated selection within two weeks.",
    pageTitle: "Packages", pageSlug: "packages", pageIntro: "Shoot packages for weddings, families, brands and special events.",
    proRole: "Lead Photographer", formFieldLabel: "Shoot type",
    services: [
      ["heart-pulse", "Wedding Photography", "Full-day coverage across events with two photographers."],
      ["users", "Portraits & Family", "Studio or outdoor sessions that feel relaxed and natural."],
      ["star", "Product Photography", "E-commerce and catalogue shots on clean sets."],
      ["sparkles", "Event Coverage", "Corporate events, launches and birthdays documented discreetly."],
    ],
    bullets: ["Pre-shoot planning call", "Two-week delivery promise", "High-resolution edited gallery", "Print-ready files included"],
    stats: [["300+", "Weddings shot"], ["10 yrs", "Behind the camera"], ["2 wks", "Delivery time"], ["4.9/5", "Client rating"]],
    quotes: ["They caught moments we did not even know were happening.", "The album is now the centrepiece of our living room.", "Product photos boosted our online conversions noticeably."],
    faqs: [["Do you travel for weddings?", "Yes — travel within India is available; outstation costs are shared in the quote."], ["Can we get raw files?", "We deliver edited high-resolution images; raw files can be discussed for select packages."]],
    items: [["Portrait Session", "60-minute shoot, 15 edited photos", "₹6,500", "Popular"], ["Wedding Day", "Full-day coverage with two photographers", "₹45,000", "Full day"], ["Product Pack", "20 products, 3 angles each", "₹12,000", ""]],
    cta: ["Let us plan your shoot", "Tell us the date and occasion — we will check availability right away.", "Check availability"],
    moduleName: "Packages", moduleSingular: "Package",
  },
  {
    id: "wedding", label: "Wedding Planner", blurb: "Full planning, decor, coordination",
    image: "/stock/estate-interior.jpg", brand: "Aisle & Aura",
    tagline: "Your big day, handled calmly",
    hero: "Plan the wedding, not the stress.",
    heroSub: "End-to-end planning, décor design and day-of coordination for weddings across India.",
    about: "Aisle & Aura plans weddings of every size with a single point of contact. We manage vendors, budgets and timelines so couples can enjoy their own celebrations.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Flexible planning options from consultation to full coordination.",
    proRole: "Lead Planner", formFieldLabel: "Wedding date or venue",
    services: [
      ["heart-pulse", "Full Planning", "Concept, vendors, budget and timeline managed end to end."],
      ["star", "Décor & Design", "Stage, mandap and floral design tailored to your theme."],
      ["check", "Day Coordination", "A dedicated team runs the schedule so families can relax."],
      ["users", "Destination Weddings", "Venue scouting and guest logistics outside your home city."],
    ],
    bullets: ["One planner from start to finish", "Trusted vendor network", "Transparent budget tracker", "Backup plan for every event"],
    stats: [["120+", "Weddings planned"], ["9 yrs", "In the business"], ["40+", "Vendor partners"], ["100%", "On-time schedules"]],
    quotes: ["We danced at our own sangeet because they handled every detail.", "The décor was better than the mood board we gave them.", "Zero arguments within the family — worth every rupee."],
    faqs: [["When should we book a planner?", "Six to nine months before the wedding is ideal, though we take on shorter timelines when available."], ["Can we choose our own photographer?", "Absolutely — we work with your preferred vendors or suggest from our vetted network."]],
    items: [["Planning Consultation", "Two-hour session with budget roadmap", "₹5,000", "Starter"], ["Décor & Design", "Concept, flowers and stage setup", "₹1,50,000", "Popular"], ["Full Wedding Planning", "End-to-end planning and coordination", "On request", "Complete"]],
    cta: ["Let us hear your plans", "Share your dates and vision and we will set up a planning call.", "Book planning call"],
    moduleName: "Packages", moduleSingular: "Package",
  },
  {
    id: "hotel", label: "Hotel & Resort", blurb: "Rooms, dining, bookings",
    image: "/stock/restaurant-hero.jpg", brand: "Casa Meridian",
    tagline: "Comfortable stays, memorable views",
    hero: "A warm welcome, every time.",
    heroSub: "Spacious rooms, an all-day kitchen and attentive service for business and leisure travellers.",
    about: "Casa Meridian is a boutique hotel with 42 rooms, a courtyard restaurant and a rooftop terrace. We focus on the details that make a stay effortless.",
    pageTitle: "Rooms & Rates", pageSlug: "rooms", pageIntro: "Pick a room that fits your trip — all rates include breakfast.",
    proRole: "General Manager", formFieldLabel: "Check-in / check-out dates",
    services: [
      ["home", "Deluxe Rooms", "Queen beds, workspaces and rain showers with city views."],
      ["star", "Suites", "Separate living areas, balconies and premium amenities."],
      ["utensils", "Courtyard Restaurant", "Regional and continental dishes served all day."],
      ["sparkles", "Events & Banquets", "Conference hall and lawn for meetings and celebrations."],
    ],
    bullets: ["Free breakfast with every stay", "24-hour front desk", "Airport pickup on request", "Flexible cancellation up to 48 hours"],
    stats: [["42", "Rooms & suites"], ["4.6/5", "Guest rating"], ["24 hrs", "Front desk"], ["5 min", "From the metro"]],
    quotes: ["Spotless rooms and the friendliest staff we met on our trip.", "The rooftop breakfast was the highlight of our stay.", "They arranged an early check-in without any fuss."],
    faqs: [["What time is check-in?", "Check-in is from 2 pm and check-out is at 11 am. Early check-in depends on availability."], ["Is parking available?", "Yes — complimentary covered parking for hotel guests."]],
    items: [["Deluxe Room", "Queen bed, breakfast included", "₹3,800/night", "Popular"], ["Executive Suite", "Living area, balcony and breakfast", "₹6,500/night", ""], ["Banquet Hall", "Up to 150 guests with catering", "₹35,000/day", "Events"]],
    cta: ["Plan your stay", "Check availability and get our best direct-booking rate.", "Check availability"],
    moduleName: "Rooms & Rates", moduleSingular: "Room",
  },
  {
    id: "travel", label: "Travel Agency", blurb: "Holidays, flights, visas",
    image: "/stock/restaurant-hero.jpg", brand: "WanderTrail",
    tagline: "Trips planned by people who travel",
    hero: "Your next trip, perfectly planned.",
    heroSub: "Curated holidays, flight bookings and visa assistance with 24-hour on-trip support.",
    about: "WanderTrail designs holidays for families, couples and groups. We listen to how you like to travel and build an itinerary with the right pace and honest pricing.",
    pageTitle: "Holidays", pageSlug: "holidays", pageIntro: "Handpicked domestic and international trips with everything arranged.",
    proRole: "Founder & Trip Designer", formFieldLabel: "Destination and travel dates",
    services: [
      ["map-pin", "Domestic Holidays", "Hill stations, beaches and heritage circuits across India."],
      ["map-pin", "International Tours", "Southeast Asia, Dubai, Europe and more with visa help."],
      ["phone", "Flight & Hotel Booking", "Best-fare search and confirmed bookings on one invoice."],
      ["check", "Visa Assistance", "Document checklists, appointments and application support."],
    ],
    bullets: ["Personal trip designer", "24-hour on-trip helpline", "Curated stays and local guides", "No hidden booking charges"],
    stats: [["15+", "Countries covered"], ["8,000+", "Travellers sent"], ["24 hrs", "On-trip support"], ["4.8/5", "Traveller rating"]],
    quotes: ["Our Bali itinerary was paced perfectly for a family with kids.", "When our flight was delayed, they rearranged the transfer before we even landed.", "Honest pricing and no last-minute surprises."],
    faqs: [["Can you customise a package?", "Yes — every itinerary starts from your dates, budget and interests."], ["Do you help with visas?", "We guide you through documents and appointments; embassy fees are paid directly by you."]],
    items: [["Weekend Getaway", "Two nights with stay and sightseeing", "₹8,500/person", "Popular"], ["Kerala Highlights", "Six days with houseboat and meals", "₹24,500/person", ""], ["Bali Escape", "Five nights with private transfers", "₹52,000/person", "International"]],
    cta: ["Where would you like to go?", "Tell us your dates and budget and we will draft an itinerary.", "Plan my trip"],
    moduleName: "Holiday Packages", moduleSingular: "Package",
  },
  {
    id: "events", label: "Event Planner", blurb: "Corporate events, parties, launches",
    image: "/stock/estate-interior.jpg", brand: "Momentum Events",
    tagline: "Events that run on time and look great",
    hero: "Events people remember for the right reasons.",
    heroSub: "Conferences, product launches and private celebrations planned, produced and managed end to end.",
    about: "Momentum Events handles the logistics, design and crew behind your event. From venue booking to the final wrap-up, one team owns every moving part.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Planning and production for corporate and private events of every size.",
    proRole: "Event Director", formFieldLabel: "Event type and date",
    services: [
      ["users", "Corporate Events", "Conferences, offsites and award nights with full production."],
      ["star", "Product Launches", "Stage design, AV and media coverage for memorable reveals."],
      ["flame", "Private Celebrations", "Birthdays, anniversaries and intimate parties styled to theme."],
      ["check", "Venue & Vendors", "Sourcing, negotiation and on-ground coordination."],
    ],
    bullets: ["Detailed run-of-show for every event", "In-house production crew", "Vetted vendor network", "Backup plans for weather and tech"],
    stats: [["250+", "Events delivered"], ["50k+", "Guests hosted"], ["12", "Crew members"], ["98%", "On-time starts"]],
    quotes: ["The annual conference ran like clockwork — our team could actually enjoy it.", "They turned a plain hall into a launch venue that looked straight out of a magazine.", "Calm under pressure and always one step ahead."],
    faqs: [["How early should we plan an event?", "Four to six weeks is comfortable for mid-sized events; larger productions need eight weeks."], ["Do you provide catering?", "Yes — we coordinate menus with trusted caterers or work with your preferred vendor."]],
    items: [["Private Party", "Décor, DJ, catering coordination", "₹40,000", "Popular"], ["Corporate Offsite", "Venue, transport and team activities", "₹1,20,000", ""], ["Product Launch", "Stage, AV, media and guest management", "On request", "Full production"]],
    cta: ["Tell us about your event", "Share the date, guest count and idea — we will send a plan and quote.", "Request a quote"],
    moduleName: "Event Packages", moduleSingular: "Package",
  },
  {
    id: "catering", label: "Catering Services", blurb: "Weddings, parties, corporate lunches",
    image: "/stock/restaurant-food.jpg", brand: "FeastCraft",
    tagline: "Food that brings people together",
    hero: "Catering your guests will talk about.",
    heroSub: "Live counters, traditional thalis and custom menus for weddings, parties and corporate events.",
    about: "FeastCraft is a full-service catering team led by chefs with hotel experience. We plan menus around your guests, source fresh produce daily and arrive early to set up.",
    pageTitle: "Menus", pageSlug: "menus", pageIntro: "Multi-cuisine menus tailored to your event, guest count and budget.",
    proRole: "Head Chef", formFieldLabel: "Event date and guest count",
    services: [
      ["utensils", "Wedding Catering", "Multi-cuisine spreads with live counters and uniformed staff."],
      ["coffee", "Corporate Lunches", "Hygienic office lunches and meeting refreshments delivered on time."],
      ["flame", "Live Counters", "Chaat, pasta, dosa and grill stations cooked fresh before guests."],
      ["star", "Dessert Bars", "Indian sweets, cakes and live jalebi stations."],
    ],
    bullets: ["FSSAI-licensed kitchen", "Tasting session before booking", "Uniformed service staff", "On-time setup guarantee"],
    stats: [["500+", "Events catered"], ["120", "Menu options"], ["25+", "Trained staff"], ["4.9/5", "Client rating"]],
    quotes: ["Our guests are still asking about the live pasta counter.", "The food was hot, plentiful and served with a smile.", "They handled 300 guests without a single complaint."],
    faqs: [["Do you offer tasting sessions?", "Yes — book a tasting for up to four people before confirming your menu."], ["What is the minimum guest count?", "We cater events from 30 guests upwards."]],
    items: [["Traditional Veg Thali", "12 items with two sweets", "₹450/plate", "Popular"], ["Multi-cuisine Buffet", "Starter, mains, live counter and dessert", "₹750/plate", ""], ["Live Counter Add-on", "Chaat, pasta or grill station", "₹12,000", "Per counter"]],
    cta: ["Planning a celebration?", "Share your date and guest count for a tasting and a tailored menu.", "Get a menu quote"],
    moduleName: "Menus", moduleSingular: "Menu",
  },
  {
    id: "bakery", label: "Bakery & Patisserie", blurb: "Cakes, pastries, custom orders",
    image: "/stock/restaurant-food.jpg", brand: "Butter & Bloom",
    tagline: "Fresh from the oven every morning",
    hero: "Cakes worth celebrating with.",
    heroSub: "Eggless cakes, French pastries and custom celebration cakes baked fresh daily.",
    about: "Butter & Bloom is a small-batch bakery using real butter, Belgian chocolate and seasonal fruit. Every custom cake is designed with you over a quick call or message.",
    pageTitle: "Menu", pageSlug: "menu", pageIntro: "Everyday bakes and custom cakes for birthdays, weddings and gifting.",
    proRole: "Head Pastry Chef", formFieldLabel: "Cake or order type",
    services: [
      ["star", "Custom Cakes", "Birthday, anniversary and tiered wedding cakes made to order."],
      ["coffee", "Pastries & Croissants", "Butter croissants, danishes and tarts baked each morning."],
      ["heart-pulse", "Eggless Range", "Eggless versions of every cake, brownie and cookie."],
      ["award", "Corporate Gifting", "Boxed hampers and cookies for offices and festivals."],
    ],
    bullets: ["Eggless options for everything", "Order two days ahead for custom cakes", "Belgian chocolate and real butter", "Same-day pickup for counter bakes"],
    stats: [["2,000+", "Cakes a year"], ["100%", "Eggless available"], ["6 am", "First bake daily"], ["4.9/5", "Customer rating"]],
    quotes: ["The red velvet was moist even three days later.", "They matched the exact theme colours we asked for.", "Our office now orders cookies from them every month."],
    faqs: [["How much notice do custom cakes need?", "Two days for standard designs and a week for tiered or fondant cakes."], ["Do you deliver?", "Yes — delivery is available within the city and charged by distance."]],
    items: [["Celebration Cake", "1 kg eggless, custom message", "₹1,400", "Popular"], ["Box of Croissants", "Six butter croissants, fresh baked", "₹480", ""], ["Wedding Tier Cake", "Three-tier custom design", "₹8,500", "Custom"]],
    cta: ["Craving something sweet?", "Call or message us for today's fresh bakes and custom orders.", "Order a cake"],
    moduleName: "Menu", moduleSingular: "Item",
  },
  {
    id: "cafe", label: "Coffee Shop", blurb: "Specialty coffee, snacks, wifi",
    image: "/stock/restaurant-hero.jpg", brand: "Daily Grind",
    tagline: "Slow coffee, fast wifi",
    hero: "Your favourite corner table is waiting.",
    heroSub: "Single-origin coffee, all-day breakfast and fresh bakes in a bright, relaxed café.",
    about: "Daily Grind is a neighbourhood café roasting small batches of Indian coffee. We serve simple food made fresh and keep the space welcoming for remote workers and friends alike.",
    pageTitle: "Menu", pageSlug: "menu", pageIntro: "Coffee, breakfast and small plates served all day.",
    proRole: "Café Manager", formFieldLabel: "Table size or order",
    services: [
      ["coffee", "Specialty Coffee", "Pour-over, cold brew and espresso from Indian estates."],
      ["utensils", "All-day Breakfast", "Avocado toast, pancakes and eggs served until closing."],
      ["star", "Fresh Bakes", "Cakes, cookies and banana bread made in-house."],
      ["users", "Work-friendly Space", "Fast wifi, plug points and quiet upstairs seating."],
    ],
    bullets: ["Small-batch roasted beans", "Open 8 am to 11 pm", "Free high-speed wifi", "Pet-friendly outdoor seating"],
    stats: [["3", "Roasts in rotation"], ["15 hrs", "Open daily"], ["4.8/5", "Visitor rating"], ["30+", "Seats"]],
    quotes: ["The cold brew alone is worth the detour.", "Friendly baristas who remember your usual order.", "Great place to work for an afternoon without feeling rushed."],
    faqs: [["Do you take table reservations?", "We keep most tables for walk-ins, but call ahead for groups of six or more."], ["Do you sell coffee beans?", "Yes — whole beans and ground packs are available at the counter."]],
    items: [["Filter Coffee", "Single-origin, brewed to order", "₹220", "Popular"], ["Breakfast Platter", "Eggs, toast, greens and coffee", "₹420", ""], ["Cake Slice", "Freshly baked daily special", "₹260", "Fresh"]],
    cta: ["See you at the counter", "Come by for a cup or message us for group bookings.", "Get directions"],
    moduleName: "Menu", moduleSingular: "Item",
  },
  {
    id: "grocery", label: "Grocery Store", blurb: "Daily essentials, home delivery",
    image: "/stock/restaurant-food.jpg", brand: "FreshBasket",
    tagline: "Fresh groceries at your doorstep",
    hero: "Daily essentials, delivered fresh.",
    heroSub: "Fruits, vegetables, staples and household goods — ordered by phone or WhatsApp, delivered same day.",
    about: "FreshBasket has served the neighbourhood for over a decade. We pick produce every morning and deliver within a few hours, with no delivery charge on larger orders.",
    pageTitle: "Departments", pageSlug: "departments", pageIntro: "Everything for the kitchen and home, grouped for quick shopping.",
    proRole: "Store Manager", formFieldLabel: "Grocery list or delivery area",
    services: [
      ["leaf", "Fresh Produce", "Seasonal fruits and vegetables sourced from local farms."],
      ["utensils", "Staples & Spices", "Rice, dal, oils, flours and freshly ground masalas."],
      ["home", "Household Goods", "Cleaning supplies, personal care and everyday essentials."],
      ["clock", "Home Delivery", "Same-day delivery across the neighbourhood on orders above ₹500."],
    ],
    bullets: ["Fresh produce picked daily", "No delivery fee above ₹500", "Order by phone or WhatsApp", "Exchange and return at the counter"],
    stats: [["12+", "Years serving"], ["5,000+", "Households served"], ["3 hrs", "Average delivery"], ["800+", "Products stocked"]],
    quotes: ["The vegetables are always fresh and the delivery is quick.", "Ordering on WhatsApp is so easy for my parents.", "Fair prices and they never push unwanted items."],
    faqs: [["What are your delivery areas?", "We deliver to all colonies within a five-kilometre radius of the store."], ["Can I return fresh produce?", "Yes — report any quality issue on the same day and we will replace or refund."]],
    items: [["Vegetable Basket", "Seven seasonal vegetables, 2 kg total", "₹299", "Fresh"], ["Monthly Essentials Pack", "Rice, dal, oil, flour and spices", "₹1,899", "Popular"], ["Fruit Box", "Seasonal mix, 3 kg", "₹649", ""]],
    cta: ["Need groceries today?", "Send your list on WhatsApp and we will pack and deliver it.", "Order on WhatsApp"],
    moduleName: "Products", moduleSingular: "Product",
  },
  {
    id: "boutique", label: "Clothing Boutique", blurb: "Ethnic wear, tailoring, styling",
    image: "/stock/estate-interior.jpg", brand: "Silk & Thread",
    tagline: "Contemporary style, timeless craft",
    hero: "Clothes made to fit you perfectly.",
    heroSub: "Handpicked ethnic and fusion wear with in-house tailoring and personal styling.",
    about: "Silk & Thread curates fabrics and silhouettes from across India. Every purchase includes fitting support, so your outfit feels made for you.",
    pageTitle: "Collections", pageSlug: "collections", pageIntro: "Curated drops for festive, bridal and everyday wear.",
    proRole: "Founder & Stylist", formFieldLabel: "Occasion or size",
    services: [
      ["sparkles", "Ethnic Wear", "Handloom sarees, lehengas and salwar sets curated by season."],
      ["star", "Bridal Trousseau", "Custom blouses and coordinated family outfits."],
      ["users", "Personal Styling", "One-on-one appointments to plan outfits for events."],
      ["check", "In-house Tailoring", "Alterations and custom stitching with quick turnaround."],
    ],
    bullets: ["Free fitting consultation", "Custom blouse stitching in five days", "Locally sourced handloom fabrics", "Exchange within seven days"],
    stats: [["14+", "Years in fashion"], ["5,000+", "Happy clients"], ["5 days", "Custom stitching"], ["200+", "New styles monthly"]],
    quotes: ["The blouse fit was perfect on the first trial.", "They styled my whole family for the wedding in one visit.", "Beautiful fabrics you will not find in chain stores."],
    faqs: [["Do you stitch custom outfits?", "Yes — bring a reference or choose a design in store and our tailors will measure you."], ["Can I book a styling appointment?", "Yes, appointments are free and available every day except Sundays."]],
    items: [["Designer Saree", "Handloom silk with blouse piece", "₹6,800", "Popular"], ["Festive Kurta Set", "Printed cotton with dupatta", "₹2,900", ""], ["Custom Stitching", "Blouse or dress tailored to measure", "₹1,200", ""]],
    cta: ["Find your next outfit", "Book a styling appointment and we will set aside pieces in your size.", "Book appointment"],
    moduleName: "Collections", moduleSingular: "Style",
  },
  {
    id: "jewellery", label: "Jewellery Store", blurb: "Gold, diamonds, custom designs",
    image: "/stock/estate-interior.jpg", brand: "Aurum House",
    tagline: "Heirlooms for every generation",
    hero: "Jewellery that tells your story.",
    heroSub: "Hallmarked gold, certified diamonds and custom designs crafted by master jewellers.",
    about: "Aurum House is a family-run jewellers with over four decades of trust. Every piece is BIS hallmarked and comes with lifetime cleaning and polishing.",
    pageTitle: "Collections", pageSlug: "collections", pageIntro: "Bridal sets, everyday gold and bespoke designs made in our own workshop.",
    proRole: "Master Jeweller", formFieldLabel: "Design or budget",
    services: [
      ["award", "Bridal Jewellery", "Necklaces, harams and complete sets for the wedding trousseau."],
      ["star", "Diamond Collection", "IGI-certified solitaires and modern diamond jewellery."],
      ["sparkles", "Custom Design", "Bring a sketch or photo and we will craft it in gold."],
      ["shield-check", "Gold Savings Plan", "Monthly savings that convert to jewellery at the end of term."],
    ],
    bullets: ["100% BIS hallmarked gold", "Lifetime free polishing", "Transparent making charges", "Certified diamond buy-back"],
    stats: [["40+", "Years of trust"], ["25k+", "Families served"], ["9", "Master craftsmen"], ["100%", "Hallmarked gold"]],
    quotes: ["They designed our grandmother's necklace pattern from a single photo.", "Fair making charges and no pressure to buy more.", "My exchange will happen only here — that is how much they have earned our trust."],
    faqs: [["Do you make custom designs?", "Yes — share an image or idea and our craftsmen will prepare a CAD design before crafting."], ["Is the gold hallmarked?", "Every gold piece is BIS hallmarked and comes with a certificate."]],
    items: [["Gold Ring", "22K hallmarked, classic design", "From ₹24,000", "Popular"], ["Diamond Pendant", "IGI-certified solitaire", "From ₹38,000", ""], ["Bridal Set", "Necklace, earrings and maang tikka", "On request", "Custom"]],
    cta: ["Plan your visit", "Book an appointment to view bridal collections with a private consultant.", "Book appointment"],
    moduleName: "Collections", moduleSingular: "Design",
  },
  {
    id: "furniture", label: "Furniture Store", blurb: "Sofas, beds, custom woodwork",
    image: "/stock/estate-interior.jpg", brand: "WoodHaven",
    tagline: "Comfort built to last",
    hero: "Furniture that makes a house a home.",
    heroSub: "Solid-wood beds, sofas and dining sets finished to order with a five-year warranty.",
    about: "WoodHaven blends traditional carpentry with modern finishes. Visit our showroom or share a sketch — we build furniture to your exact size and fabric.",
    pageTitle: "Collections", pageSlug: "collections", pageIntro: "Living, bedroom and dining collections, available in custom sizes.",
    proRole: "Design Head", formFieldLabel: "Room or item needed",
    services: [
      ["home", "Living Room", "Sectional sofas, coffee tables and TV units in solid wood."],
      ["star", "Bedroom", "King beds, wardrobes and side tables with soft-close fittings."],
      ["utensils", "Dining & Kitchen", "Dining sets, crockery units and pantry cabinets."],
      ["wrench", "Custom Carpentry", "Made-to-measure furniture tailored to your floor plan."],
    ],
    bullets: ["Five-year warranty on frames", "Free home measurement", "30+ fabric and polish options", "Delivery and installation included"],
    stats: [["18+", "Years crafting"], ["8,000+", "Homes furnished"], ["5 yrs", "Frame warranty"], ["60 days", "Ready for delivery"]],
    quotes: ["The sofa fits our living room like it was built in.", "Great quality wood and they delivered on the promised date.", "Our wardrobe design used every centimetre of space."],
    faqs: [["How long do custom orders take?", "Most custom pieces are ready in three to six weeks depending on size and fabric."], ["Do you deliver outside the city?", "Yes — intercity delivery is available and quoted by location."]],
    items: [["Three-seat Sofa", "Solid teak frame, premium fabric", "₹28,000", "Popular"], ["King Bed with Storage", "Teak finish with hydraulic storage", "₹42,000", ""], ["Dining Set", "Six-seater table with chairs", "₹36,000", ""]],
    cta: ["Furnish your space", "Send room photos and measurements for a free design and quote.", "Get a quote"],
    moduleName: "Collections", moduleSingular: "Item",
  },
  {
    id: "hardware", label: "Hardware & Tools", blurb: "Building supplies, tools, paint",
    image: "/stock/estate-hero.jpg", brand: "BuildStock",
    tagline: "Everything for the job, in one shop",
    hero: "The right tool for every job.",
    heroSub: "Building materials, power tools, paint and plumbing supplies from trusted brands.",
    about: "BuildStock has supplied contractors and home owners for over twenty years. We keep genuine branded stock and offer delivery right to your site.",
    pageTitle: "Products", pageSlug: "products", pageIntro: "Building supplies and hardware for projects big and small.",
    proRole: "Proprietor", formFieldLabel: "Product or quantity needed",
    services: [
      ["wrench", "Power Tools", "Drills, saws, grinders and sanders from leading brands."],
      ["building", "Building Materials", "Cement, TMT bars, pipes and construction hardware."],
      ["sparkles", "Paint & Finishes", "Emulsions, primers, wood finishes and colour matching."],
      ["check", "Plumbing Supplies", "Pipes, taps, valves and bathroom fittings."],
    ],
    bullets: ["Genuine branded stock", "Site delivery within the city", "Bulk pricing for contractors", "Help loading your vehicle"],
    stats: [["20+", "Years supplying"], ["5,000+", "Products stocked"], ["8", "Brand partners"], ["Same day", "Local delivery"]],
    quotes: ["They had the exact pipe fittings I needed when two other shops did not.", "Fair contractor rates and delivery straight to the site.", "The staff know their tools — they saved me from buying the wrong drill."],
    faqs: [["Do you deliver to construction sites?", "Yes — site delivery is available across the city, with free delivery over ₹5,000."], ["Do you accept bulk orders?", "We offer special pricing for contractors and bulk quantities."]],
    items: [["Cordless Drill Kit", "18V drill with two batteries", "₹4,800", "Popular"], ["Wall Primer 20L", "Interior primer, white", "₹2,300", ""], ["Plumbing Pipe Bundle", "10 lengths of 1-inch PVC", "₹1,450", ""]],
    cta: ["Have a material list?", "Send it over and we will check stock and pricing the same day.", "Request a quote"],
    moduleName: "Products", moduleSingular: "Product",
  },
  {
    id: "electronics", label: "Electronics Store", blurb: "TVs, laptops, appliances",
    image: "/stock/auto-interior.jpg", brand: "VoltMart",
    tagline: "Smart technology, honest advice",
    hero: "The latest gadgets, fairly priced.",
    heroSub: "TVs, laptops, appliances and accessories with genuine warranty and easy EMI.",
    about: "VoltMart is an authorised dealer for major electronics brands. We help you choose by budget and use, set up at home and handle warranty service without the runaround.",
    pageTitle: "Products", pageSlug: "products", pageIntro: "Home appliances, entertainment and computing, with easy finance options.",
    proRole: "Store Director", formFieldLabel: "Product you are looking for",
    services: [
      ["star", "Televisions", "4K smart TVs from 32 to 75 inches with installation included."],
      ["phone", "Laptops & Computers", "Home and office laptops, monitors and accessories."],
      ["home", "Home Appliances", "Refrigerators, washing machines, ACs and microwaves."],
      ["phone", "Mobile Accessories", "Chargers, earphones, cases and power banks."],
    ],
    bullets: ["Authorised brand dealer", "0% EMI on select products", "Free home installation", "In-store warranty support"],
    stats: [["10+", "Years serving"], ["25+", "Brand authorised"], ["2,000+", "Products"], ["4.7/5", "Customer rating"]],
    quotes: ["They compared three TVs for my budget without pushing the priciest one.", "Installation was done the same evening.", "The warranty claim was handled in one visit."],
    faqs: [["Do you offer EMI?", "Yes — 0% EMI is available on select cards and through consumer finance partners."], ["Do you install products?", "Free installation is included for TVs, ACs and large appliances within the city."]],
    items: [["43-inch Smart TV", "4K LED with wall mount included", "₹26,990", "Popular"], ["15-inch Laptop", "16 GB RAM, 512 GB SSD", "₹54,990", ""], ["Split AC 1.5 Ton", "5-star inverter with installation", "₹36,490", "Energy saver"]],
    cta: ["Upgrading your home tech?", "Tell us what you need and we will suggest the best fit for your budget.", "Ask for a recommendation"],
    moduleName: "Products", moduleSingular: "Product",
  },
  {
    id: "mobile-repair", label: "Mobile Repair", blurb: "Screen fixes, batteries, unlocks",
    image: "/stock/auto-interior.jpg", brand: "FixPoint",
    tagline: "Fast repairs, genuine parts",
    hero: "Phone broken? We fix it today.",
    heroSub: "Screen replacement, battery swaps and water damage repair with a 90-day warranty.",
    about: "FixPoint repairs all major phone brands from our neighbourhood workshop. Most fixes are done while you wait, with genuine or OEM-grade parts and a clear price upfront.",
    pageTitle: "Repairs", pageSlug: "repairs", pageIntro: "Common repairs, transparent pricing and quick turnaround.",
    proRole: "Lead Technician", formFieldLabel: "Phone model and issue",
    services: [
      ["phone", "Screen Replacement", "Cracked or blank displays replaced with quality parts."],
      ["clock", "Battery Service", "Battery health checks and same-day battery replacement."],
      ["wrench", "Charging Port Repair", "Port cleaning, replacement and charging board fixes."],
      ["shield-check", "Water Damage", "Board-level cleaning and component repair."],
    ],
    bullets: ["90-day warranty on repairs", "Most repairs done in 60 minutes", "Free diagnostics", "Data safe repair process"],
    stats: [["10,000+", "Phones repaired"], ["60 min", "Average turnaround"], ["90 days", "Repair warranty"], ["4.8/5", "Customer rating"]],
    quotes: ["My screen was replaced in under an hour while I waited.", "They diagnosed the charging issue for free and did not upsell.", "Water-damaged phone came back with all my photos intact."],
    faqs: [["Will I lose my data?", "Most hardware repairs keep your data intact. For board-level work we advise a backup first."], ["Do you use original parts?", "We use genuine parts where available and clearly graded OEM parts otherwise."]],
    items: [["Screen Replacement", "Model-dependent, includes fitting", "From ₹1,800", "Popular"], ["Battery Replacement", "With battery health test", "From ₹1,200", ""], ["Charging Port Fix", "Cleaning or port replacement", "From ₹900", ""]],
    cta: ["Tell us what is wrong", "Send your phone model and issue — we will give a quick estimate.", "Get a repair quote"],
    moduleName: "Repairs", moduleSingular: "Repair",
  },
  {
    id: "plumbing", label: "Plumbing Services", blurb: "Leaks, fittings, bathroom installs",
    image: "/stock/estate-hero.jpg", brand: "FlowPro",
    tagline: "On time, every call",
    hero: "Leaks fixed right, the first time.",
    heroSub: "Emergency plumbing, bathroom installations and pipe repairs by licensed plumbers.",
    about: "FlowPro is a licensed plumbing team serving homes and small businesses. We arrive on time, protect your floors, quote before starting and clean up afterwards.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Repairs, installations and maintenance plans for homes and offices.",
    proRole: "Licensed Plumber", formFieldLabel: "Plumbing issue",
    services: [
      ["wrench", "Leak Repair", "Hidden leak detection, tap and pipe repairs with minimal cutting."],
      ["home", "Bathroom Fitting", "Complete bathroom plumbing for renovations and new builds."],
      ["clock", "Emergency Call-outs", "Burst pipes and blocked drains attended within two hours."],
      ["shield-check", "Annual Maintenance", "Scheduled checks on tanks, pumps and drainage."],
    ],
    bullets: ["Licensed and insured plumbers", "Fixed quote before work starts", "Floor protection and cleanup", "Two-hour emergency response"],
    stats: [["15+", "Years of service"], ["6,000+", "Jobs completed"], ["2 hrs", "Emergency response"], ["1 yr", "Workmanship warranty"]],
    quotes: ["They found a leak two other plumbers had missed.", "Came on a Sunday evening and fixed the burst pipe within the hour.", "Clean work and the quote matched the final bill exactly."],
    faqs: [["Do you charge a visit fee?", "There is a small diagnostic fee that is adjusted against the repair cost."], ["Do you handle large installations?", "Yes — bathroom and kitchen plumbing projects are scheduled after a free site visit."]],
    items: [["Tap or Leak Repair", "Including visit and minor parts", "₹500", "Popular"], ["Blocked Drain Clearing", "Manual or machine clearing", "₹1,200", ""], ["Bathroom Plumbing Install", "Complete fitting for one bathroom", "₹18,000", "Project"]],
    cta: ["Plumbing trouble?", "Call us or send the details and we will schedule a visit.", "Book a plumber"],
    moduleName: "Services", moduleSingular: "Service",
  },
];

const CATALOG_GROUP_B: CatalogCategory[] = [
  {
    id: "electrical", label: "Electrical Services", blurb: "Wiring, repairs, inverter installs",
    image: "/stock/estate-hero.jpg", brand: "BrightWire",
    tagline: "Safe wiring, certified electricians",
    hero: "Power problems, solved safely.",
    heroSub: "Licensed electricians for home wiring, fault finding, inverter setup and lighting.",
    about: "BrightWire is a team of licensed electricians who treat safety as the first priority. Every job starts with a proper inspection and ends with a tested, labelled switchboard.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Repairs, upgrades and installations for homes, shops and offices.",
    proRole: "Licensed Electrician", formFieldLabel: "Electrical issue",
    services: [
      ["wrench", "Fault Finding", "Short circuits, tripping breakers and dead sockets traced and fixed."],
      ["home", "Home Wiring & Rewiring", "New points, concealed wiring and old wiring upgrades."],
      ["star", "Lighting & Fans", "LED fittings, chandeliers, ceiling fans and smart switches."],
      ["shield-check", "Inverter & UPS Setup", "Battery, inverter installation and backup load balancing."],
    ],
    bullets: ["Licensed and insured electricians", "Safety test after every job", "Genuine branded switches and cables", "Emergency service available"],
    stats: [["12+", "Years of service"], ["8,000+", "Jobs completed"], ["90 days", "Workmanship warranty"], ["24/7", "Emergency line"]],
    quotes: ["They traced a tripping breaker to a hidden fault in twenty minutes.", "Neat wiring and they labelled the whole switchboard for us.", "Installed our inverter and tested every backup point before leaving."],
    faqs: [["Do you provide materials?", "We can supply branded materials or work with what you have purchased."], ["Is there a warranty?", "All workmanship is covered for 90 days and materials carry manufacturer warranty."]],
    items: [["Switchboard Repair", "Fault finding and component replacement", "₹450", "Popular"], ["New Power Point", "Surface or concealed point with fitting", "₹650", "Per point"], ["Inverter Installation", "Mounting, wiring and load test", "₹2,500", ""]],
    cta: ["Need an electrician today?", "Describe the problem and we will send a licensed electrician at your preferred time.", "Book an electrician"],
    moduleName: "Services", moduleSingular: "Service",
  },
  {
    id: "cleaning", label: "Cleaning Services", blurb: "Deep cleaning, offices, sofa care",
    image: "/stock/estate-hero.jpg", brand: "SparkNest",
    tagline: "A cleaner space, without the effort",
    hero: "Walk into a spotless home.",
    heroSub: "Deep cleaning, regular home care and office cleaning by trained, background-checked teams.",
    about: "SparkNest sends trained crews with their own machines and eco-friendly supplies. We follow a room-by-room checklist and do a final walkthrough with you before leaving.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "One-time deep cleans and regular plans for homes and offices.",
    proRole: "Operations Manager", formFieldLabel: "Type of cleaning needed",
    services: [
      ["sparkles", "Deep Home Cleaning", "Kitchen degreasing, bathroom scrubbing, floor and window cleaning."],
      ["home", "Regular Home Care", "Weekly or daily cleaning with the same trusted team."],
      ["building", "Office Cleaning", "After-hours cleaning for offices, clinics and showrooms."],
      ["leaf", "Sofa & Carpet Care", "Shampooing and dry cleaning for upholstery and rugs."],
    ],
    bullets: ["Background-verified staff", "Own machines and supplies", "Checklist walkthrough with you", "Eco-friendly cleaning products"],
    stats: [["4.8/5", "Customer rating"], ["3,000+", "Homes cleaned"], ["50+", "Trained staff"], ["8 hrs", "Standard deep clean"]],
    quotes: ["My kitchen finally looks like the day we moved in.", "The team was punctual, polite and thorough.", "Regular cleaning gave us back our weekends."],
    faqs: [["Do I need to provide supplies?", "No — our teams bring all machines, cloths and cleaning products."], ["How long does a deep clean take?", "A two-bedroom home usually takes six to eight hours with a two-person team."]],
    items: [["1BHK Deep Clean", "Full home deep cleaning", "₹2,500", "Popular"], ["2BHK Deep Clean", "Full home deep cleaning", "₹3,800", ""], ["Sofa Shampooing", "Five-seater fabric sofa", "₹1,400", ""]],
    cta: ["Book a clean today", "Tell us your home size and preferred date for a confirmed slot.", "Book cleaning"],
    moduleName: "Cleaning Plans", moduleSingular: "Plan",
  },
  {
    id: "pest-control", label: "Pest Control", blurb: "Termites, cockroaches, mosquito control",
    image: "/stock/estate-hero.jpg", brand: "GuardHome Pest",
    tagline: "Pests out, families safe",
    hero: "A pest-free home, guaranteed.",
    heroSub: "Odourless, child-safe treatments for cockroaches, termites, mosquitoes and rodents.",
    about: "GuardHome Pest uses approved, low-toxicity treatments and trained technicians. We inspect first, treat the source and follow up to make sure the problem stays gone.",
    pageTitle: "Treatments", pageSlug: "treatments", pageIntro: "Targeted treatments for every common household and commercial pest.",
    proRole: "Senior Technician", formFieldLabel: "Pest problem",
    services: [
      ["shield-check", "Cockroach & Ant Gel", "Odourless gel treatment for kitchens and cabinets."],
      ["building", "Termite Control", "Drill-and-fill and wood treatment with long-term warranty."],
      ["leaf", "Mosquito Fogging", "Outdoor fogging and indoor spray for breeding spots."],
      ["home", "Rodent Management", "Entry sealing plus safe bait stations."],
    ],
    bullets: ["Child and pet-safe treatments", "Free inspection before quote", "Warranty with free re-treatment", "No strong chemical smell"],
    stats: [["10+", "Years in pest control"], ["12,000+", "Homes protected"], ["6 months", "Typical warranty"], ["0", "Harmful odours"]],
    quotes: ["The cockroach problem was gone within a week and never returned.", "They explained every chemical they used and it was completely safe for our toddler.", "Termite treatment came with a proper written warranty."],
    faqs: [["Do we need to leave the house during treatment?", "For most gel treatments no; for fogging we ask you to stay out for two hours."], ["Is the treatment safe for children and pets?", "Yes — we use approved low-toxicity products that are safe once dry."]],
    items: [["Cockroach Gel Treatment", "Two-bedroom home, one-month follow-up", "₹1,200", "Popular"], ["Termite Treatment", "Drill-and-fill with three-year warranty", "₹8,500", "Warranty"], ["Mosquito Fogging", "Outdoor and indoor treatment", "₹1,500", ""]],
    cta: ["Spotted a pest problem?", "Book a free inspection and get a clear, fixed-price treatment plan.", "Book free inspection"],
    moduleName: "Treatments", moduleSingular: "Treatment",
  },
  {
    id: "landscaping", label: "Landscaping & Garden", blurb: "Garden design, lawns, maintenance",
    image: "/stock/estate-hero.jpg", brand: "GreenAcre",
    tagline: "Outdoor spaces that breathe",
    hero: "Gardens designed to grow with you.",
    heroSub: "Landscape design, lawn installation and monthly garden care for homes and campuses.",
    about: "GreenAcre designs, builds and maintains gardens with native plants that thrive in local soil. We plan irrigation, lighting and seating so your outdoor space works in every season.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Design, installation and care for lawns, terraces and courtyards.",
    proRole: "Landscape Designer", formFieldLabel: "Outdoor space size",
    services: [
      ["leaf", "Garden Design", "3D concepts, plant selection and layout planning."],
      ["home", "Lawn Installation", "Soil preparation, turf laying and drip irrigation."],
      ["star", "Terrace Gardens", "Lightweight planters, pergolas and vertical greens."],
      ["clock", "Garden Maintenance", "Monthly pruning, fertilising and pest care."],
    ],
    bullets: ["Native, low-water plants", "3D design before we build", "Drip irrigation included", "Monthly maintenance plans"],
    stats: [["10+", "Years of gardens"], ["400+", "Projects completed"], ["80%", "Water saved with drip"], ["4.8/5", "Client rating"]],
    quotes: ["Our bare terrace is now our favourite evening spot.", "They chose plants that survive our hot summers without constant watering.", "The maintenance team keeps the lawn looking like a park."],
    faqs: [["Do you maintain gardens you did not design?", "Yes — we start with a one-time cleanup and then offer a monthly plan."], ["How long does a garden project take?", "Small terrace gardens take about a week; full lawns take two to four weeks."]],
    items: [["Terrace Garden Setup", "Planters, plants and drip irrigation", "₹35,000", "Popular"], ["Lawn Installation", "Turf, soil and irrigation per 1,000 sq ft", "₹22,000", ""], ["Monthly Maintenance", "Two visits a month", "₹2,500/mo", "Care plan"]],
    cta: ["Ready to green your space?", "Share a few photos and we will suggest a design and budget.", "Book site visit"],
    moduleName: "Services", moduleSingular: "Service",
  },
  {
    id: "interior", label: "Interior Design", blurb: "Homes, offices, turnkey interiors",
    image: "/stock/estate-interior.jpg", brand: "Studio Nook",
    tagline: "Interiors that feel like you",
    hero: "Spaces that fit your life.",
    heroSub: "Residential and office interiors designed, built and furnished as a single turnkey project.",
    about: "Studio Nook designs interiors around how you actually live and work. We handle drawings, materials, execution and styling, with clear timelines and weekly updates.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "From a single room refresh to full turnkey interiors.",
    proRole: "Principal Designer", formFieldLabel: "Space type and area",
    services: [
      ["home", "Full Home Interiors", "Layout, carpentry, lighting and décor planned together."],
      ["building", "Office Interiors", "Workspaces designed for focus, collaboration and growth."],
      ["sparkles", "Modular Kitchens", "Ergonomic layouts with durable materials and fittings."],
      ["star", "Styling & Décor", "Furniture, soft furnishings, art and plant styling."],
    ],
    bullets: ["3D renders before execution", "Fixed project timelines", "Trusted carpentry partners", "40-day handover on most homes"],
    stats: [["9+", "Years designing"], ["300+", "Spaces delivered"], ["40 days", "Typical handover"], ["4.9/5", "Client rating"]],
    quotes: ["They made our 2BHK feel twice as big.", "Weekly photos and updates meant we could travel during setup.", "The kitchen is beautiful and genuinely practical to cook in."],
    faqs: [["Do you take on single rooms?", "Yes — single-room design and wardrobe projects are welcome."], ["What is included in turnkey?", "Design, materials, carpentry, painting, lighting and final styling, with a single budget."]],
    items: [["Design Consultation", "Two-hour session with layout ideas", "₹5,000", "Starter"], ["2BHK Interior Package", "Design, carpentry and painting", "₹6,50,000", "Popular"], ["Modular Kitchen", "Design, cabinets and countertop", "₹2,20,000", "Turnkey"]],
    cta: ["Start with a floor plan", "Share your floor plan or photos for a free initial consultation.", "Book consultation"],
    moduleName: "Projects", moduleSingular: "Project",
  },
  {
    id: "architecture", label: "Architecture Studio", blurb: "Homes, commercial, approvals",
    image: "/stock/estate-hero.jpg", brand: "Line & Stone",
    tagline: "Buildings shaped by light and purpose",
    hero: "Designs that stand the test of time.",
    heroSub: "Architectural design, structural drawings and municipal approvals for homes and commercial projects.",
    about: "Line & Stone is an architecture studio that balances beauty with buildability. We work closely with engineers and contractors to keep drawings practical and on budget.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Design, documentation and approvals from concept to completion.",
    proRole: "Principal Architect", formFieldLabel: "Plot size and location",
    services: [
      ["building", "Residential Architecture", "Independent homes, villas and apartment projects."],
      ["home", "Commercial Design", "Offices, retail spaces and mixed-use buildings."],
      ["check", "Approvals & Drawings", "Municipal sanction drawings and structural coordination."],
      ["star", "3D Visualisation", "Walkthroughs and renders to see before you build."],
    ],
    bullets: ["Licensed architects on staff", "Coordination with structural engineers", "Transparent stage-wise fees", "Site visits during construction"],
    stats: [["14+", "Years designing"], ["220+", "Projects built"], ["100%", "Approval success"], ["12", "Design awards"]],
    quotes: ["The house gets natural light all day and stays cool without heavy AC use.", "Drawings were ready for the contractor without a single revision.", "They saved us money by suggesting a simpler staircase layout."],
    faqs: [["Do you handle municipal approvals?", "Yes — we prepare and submit sanction drawings and follow up with the authority."], ["Can you work with our contractor?", "Yes, we coordinate drawings and site supervision with your chosen contractor."]],
    items: [["Concept Design", "Site study, sketches and basic layout", "₹25,000", "Starter"], ["Full Architectural Design", "Drawings, 3D views and approvals", "₹80/sq ft", "Popular"], ["3D Walkthrough", "Interior and exterior renders", "₹18,000", ""]],
    cta: ["Have a plot or project?", "Send the plot dimensions and we will share a design approach.", "Book a design call"],
    moduleName: "Projects", moduleSingular: "Project",
  },
  {
    id: "construction", label: "Construction Company", blurb: "Turnkey homes, renovations, civil works",
    image: "/stock/estate-hero.jpg", brand: "StrongBuild",
    tagline: "Built strong, handed over on time",
    hero: "From foundation to final finish.",
    heroSub: "Turnkey home construction, renovations and civil works with fixed quotes and weekly updates.",
    about: "StrongBuild has completed residential and commercial projects for over two decades. We use quality materials, agree the specification upfront and keep the site safe and clean.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "New builds, renovations and civil contracts with transparent quotations.",
    proRole: "Project Director", formFieldLabel: "Project type and location",
    services: [
      ["building", "Home Construction", "Turnkey construction from foundation to finishing."],
      ["home", "Renovation & Remodelling", "Structural changes, kitchen and bathroom upgrades."],
      ["wrench", "Civil Works", "Compound walls, drives, drainage and small structures."],
      ["check", "Project Management", "Material checks, scheduling and quality audits."],
    ],
    bullets: ["Fixed material specification sheet", "Weekly progress photos", "Trained site supervisors", "One-year defect liability"],
    stats: [["22+", "Years building"], ["500+", "Projects delivered"], ["98%", "On-time handover"], ["1 yr", "Defect liability"]],
    quotes: ["They finished our home two weeks early and within the agreed budget.", "Weekly photos gave us peace of mind while we were abroad.", "The site was clean every evening and the supervisors were responsive."],
    faqs: [["How do you price a project?", "After a site visit we provide a detailed itemised estimate based on a material specification sheet."], ["Do you handle approvals?", "We coordinate with your architect and handle labour and material execution."]],
    items: [["Home Construction", "Turnkey build per square foot", "₹1,850/sq ft", "Turnkey"], ["Home Renovation", "Per room, including finishing", "From ₹1,50,000", "Popular"], ["Compound Wall", "Masonry wall with plaster", "₹1,100/running ft", ""]],
    cta: ["Planning to build or renovate?", "Book a free site visit and we will prepare an itemised estimate.", "Book site visit"],
    moduleName: "Projects", moduleSingular: "Project",
  },
  {
    id: "moving", label: "Packers & Movers", blurb: "Home shifting, office relocation, transport",
    image: "/stock/auto-hero.jpg", brand: "SafeMove",
    tagline: "Packed with care, moved on time",
    hero: "Moving day, without the chaos.",
    heroSub: "Door-to-door home shifting and office relocation with packing, transport and unpacking.",
    about: "SafeMove handles local and interstate moves with trained packers and GPS-tracked vehicles. We wrap everything properly and offer transit insurance for peace of mind.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Packing, loading, transport and setup for every kind of move.",
    proRole: "Operations Head", formFieldLabel: "Moving from and to",
    services: [
      ["home", "Home Shifting", "Full packing, loading, transport and unpacking."],
      ["building", "Office Relocation", "After-hours moves with labelled crates for every desk."],
      ["car", "Vehicle Transport", "Enclosed carriers for cars and bikes."],
      ["shield-check", "Storage & Insurance", "Short-term storage and transit insurance options."],
    ],
    bullets: ["GPS-tracked vehicles", "Multilayer protective packing", "Trained packing crew", "Transit insurance available"],
    stats: [["10+", "Years moving"], ["15,000+", "Moves completed"], ["98%", "Damage-free delivery"], ["All India", "Coverage"]],
    quotes: ["Nothing broke, not even the glassware.", "The crew arrived on time and finished faster than we expected.", "The office move happened over a weekend and we opened on Monday as usual."],
    faqs: [["Do you pack fragile items?", "Yes — glass, ceramics and electronics are wrapped with bubble wrap and foam padding."], ["Can I track the move?", "Yes, you receive the driver's contact and a tracking link for the vehicle."]],
    items: [["Local Home Move", "1BHK within the city", "₹6,500", "Popular"], ["Interstate Shifting", "Per kilometre, packed and transported", "₹38/km", ""], ["Office Relocation", "Up to 20 workstations", "₹18,000", "Business"]],
    cta: ["Plan your move", "Share your locations and household size for a quick, fixed quote.", "Get a moving quote"],
    moduleName: "Moving Packages", moduleSingular: "Package",
  },
  {
    id: "courier", label: "Courier & Delivery", blurb: "Same-day delivery, parcel pickup",
    image: "/stock/auto-hero.jpg", brand: "SwiftDrop",
    tagline: "Doorstep pickup, same-day delivery",
    hero: "Your parcel, there today.",
    heroSub: "Same-day intracity delivery and next-day courier with live tracking and proof of delivery.",
    about: "SwiftDrop is a local courier team for shops, offices and families. Book a pickup by phone or online, and we deliver with tracking and confirmation photos.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Fast, reliable delivery options for documents, parcels and food-grade goods.",
    proRole: "Dispatch Manager", formFieldLabel: "Pickup and delivery pincodes",
    services: [
      ["clock", "Same-day Delivery", "Pickup within two hours and delivery the same day."],
      ["building", "Business Courier", "Scheduled daily pickups for online shops and offices."],
      ["shield-check", "Insured Parcels", "Cover for high-value documents and goods."],
      ["map-pin", "Live Tracking", "Shared tracking link and photo proof on delivery."],
    ],
    bullets: ["Pickup within two hours", "Photo proof of delivery", "Cash-on-delivery collection", "Bulk discounts for businesses"],
    stats: [["8+", "Years in delivery"], ["500+", "Daily deliveries"], ["2 hrs", "Pickup window"], ["99%", "On-time rate"]],
    quotes: ["Booked at 11 am and my document reached across the city by 2 pm.", "Their WhatsApp updates make tracking effortless.", "As an online seller, their daily pickup has been a lifesaver."],
    faqs: [["What items are not allowed?", "Cash, jewellery, hazardous materials and live animals are not accepted."], ["How do I track my parcel?", "You receive a tracking link by SMS and WhatsApp as soon as the pickup is scanned."]],
    items: [["Same-day Intracity", "Up to 5 km, document or small parcel", "₹80", "Popular"], ["Next-day Courier", "City to city, per parcel", "₹150", ""], ["Business Monthly Plan", "Daily pickup, up to 60 parcels", "₹4,500/mo", "Business"]],
    cta: ["Send a parcel today", "Tell us the pickup and drop locations and we will schedule a rider.", "Book a pickup"],
    moduleName: "Delivery Plans", moduleSingular: "Plan",
  },
  {
    id: "logistics", label: "Logistics & Freight", blurb: "Trucking, warehousing, supply chain",
    image: "/stock/auto-hero.jpg", brand: "RouteOne",
    tagline: "Freight moved with precision",
    hero: "Your goods, on the move on time.",
    heroSub: "Road freight, warehousing and last-mile distribution for manufacturers and distributors.",
    about: "RouteOne coordinates trucks, warehouses and deliveries under one roof. Our tracking dashboard shows exactly where every consignment is, with proactive updates.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Transport and storage solutions matched to your volumes and routes.",
    proRole: "Operations Director", formFieldLabel: "Route and cargo details",
    services: [
      ["car", "Full Truckload", "Dedicated vehicles for bulk consignments across India."],
      ["car", "Part Load", "Shared truck space for smaller shipments at lower cost."],
      ["building", "Warehousing", "Secure storage with inventory management and dispatch."],
      ["map-pin", "Last-mile Distribution", "Scheduled delivery vans for retail and e-commerce."],
    ],
    bullets: ["GPS tracking on every truck", "Transit insurance included", "Dedicated account manager", "Monthly performance reports"],
    stats: [["12+", "Years in logistics"], ["150+", "Trucks on network"], ["2,000+", "Consignments monthly"], ["99.2%", "Safe delivery rate"]],
    quotes: ["They cut our delivery delays by half within a quarter.", "The tracking dashboard is far better than calling drivers for updates.", "Warehouse staff handle our stock carefully and reports always match."],
    faqs: [["Do you provide transit insurance?", "Basic transit insurance is included; higher cover is available for an additional premium."], ["Which regions do you serve?", "We cover all major cities and most district towns across India."]],
    items: [["Full Truckload", "32-ft truck, pan-India", "₹48/km", "Freight"], ["Part Load Booking", "Per pallet, shared truck", "₹4,500", "Popular"], ["Warehouse Space", "Pallet storage with handling", "₹850/pallet/mo", ""]],
    cta: ["Move freight with confidence", "Share your route and cargo details for a same-day quote.", "Request a freight quote"],
    moduleName: "Freight Services", moduleSingular: "Service",
  },
  {
    id: "taxi", label: "Taxi & Car Rental", blurb: "Airport cabs, outstation, self-drive",
    image: "/stock/auto-hero.jpg", brand: "CityCab Pro",
    tagline: "Clean cars, courteous drivers",
    hero: "Wherever you need to go, on time.",
    heroSub: "Airport transfers, outstation taxis, hourly rentals and self-drive cars with transparent fares.",
    about: "CityCab Pro runs a maintained fleet with verified drivers. Fares are shown before you book, with no surge surprises and a 24-hour booking desk.",
    pageTitle: "Fares & Packages", pageSlug: "fares", pageIntro: "Fixed fares and flexible packages for every kind of trip.",
    proRole: "Fleet Manager", formFieldLabel: "Trip type and date",
    services: [
      ["car", "Airport Transfers", "Meet-and-greet pickups with flight tracking."],
      ["map-pin", "Outstation Trips", "Round-trip cabs with experienced highway drivers."],
      ["clock", "Hourly Rental", "Car and driver for meetings, shopping or events."],
      ["key", "Self-drive Rental", "Well-maintained cars rented by the day."],
    ],
    bullets: ["Verified, trained drivers", "Fixed fares shown upfront", "Sanitised cars before every trip", "24-hour booking helpline"],
    stats: [["50+", "Cars in fleet"], ["4.8/5", "Rider rating"], ["2 hrs", "Advance booking"], ["24/7", "Booking desk"]],
    quotes: ["My driver waited through a two-hour flight delay without extra charges.", "Clean car, safe driving and a fare that matched the app exactly.", "Booked an outstation cab at short notice and it arrived early."],
    faqs: [["Are tolls and parking included?", "Tolls, parking and state permits are billed at actuals unless mentioned in the package."], ["Can I cancel a booking?", "Free cancellation is available up to two hours before pickup."]],
    items: [["Airport Drop", "Sedan up to 15 km", "₹650", "Popular"], ["Outstation Round Trip", "Sedan with driver, per km", "₹13/km", ""], ["8-hour Rental", "Sedan with driver, 80 km included", "₹2,400", "Day hire"]],
    cta: ["Book a ride in minutes", "Tell us your pickup time and destination — we will confirm the car and fare.", "Book a cab"],
    moduleName: "Fleet & Fares", moduleSingular: "Vehicle",
  },
  {
    id: "driving-school", label: "Driving School", blurb: "Car lessons, licence help, refresher",
    image: "/stock/auto-hero.jpg", brand: "SteerRight",
    tagline: "Confident drivers, safer roads",
    hero: "Learn to drive, calmly and confidently.",
    heroSub: "Certified instructors, dual-control cars and complete licence assistance for beginners and refreshers.",
    about: "SteerRight teaches driving on real roads from day one, with patient instructors and a structured syllabus. We handle licence paperwork and schedule practice slots around your routine.",
    pageTitle: "Courses", pageSlug: "courses", pageIntro: "Beginner, refresher and licence-assistance courses in automatic and manual cars.",
    proRole: "Chief Instructor", formFieldLabel: "Course and preferred timing",
    services: [
      ["car", "Beginner Car Course", "Twelve sessions covering controls, traffic and parking."],
      ["check", "Licence Assistance", "Learner's licence, tests and RTO paperwork support."],
      ["clock", "Refresher Sessions", "Short courses for returning drivers and nervous drivers."],
      ["shield-check", "Defensive Driving", "Highway and night driving modules for new licence holders."],
    ],
    bullets: ["Dual-control training cars", "Certified and patient instructors", "Flexible morning and evening slots", "RTO test day support"],
    stats: [["15+", "Years teaching"], ["6,000+", "Learners trained"], ["92%", "First-time pass rate"], ["7 days", "Practice available"]],
    quotes: ["My instructor never raised his voice and I passed on my first attempt.", "Booked evening slots around my job and the car was always clean.", "The refresher course got me driving on the highway with confidence."],
    faqs: [["Do you help with the learner's licence?", "Yes — we guide you through the online test and issue support."], ["Are cars automatic or manual?", "We train on both; choose your preferred transmission when booking."]],
    items: [["Beginner Course", "12 sessions of 45 minutes", "₹9,500", "Popular"], ["Licence Assistance", "Test preparation and RTO support", "₹2,500", ""], ["Refresher Course", "Four sessions for returning drivers", "₹3,800", ""]],
    cta: ["Ready to take the wheel?", "Choose a course and timing and we will schedule your first lesson.", "Book a lesson"],
    moduleName: "Courses", moduleSingular: "Course",
  },
  {
    id: "coaching", label: "Tuition & Coaching", blurb: "Board exams, JEE, NEET, spoken English",
    image: "/stock/school-hero.jpg", brand: "BrightMinds",
    tagline: "Focused teaching for real results",
    hero: "Better marks start with better teaching.",
    heroSub: "Small-batch coaching for board exams, JEE, NEET and spoken English, taught by experienced faculty.",
    about: "BrightMinds keeps batches small so every student gets attention. Teachers track weekly progress, share test reports with parents and run doubt-clearing sessions every weekend.",
    pageTitle: "Programmes", pageSlug: "programmes", pageIntro: "Exam-focused batches with tests, doubt sessions and parent updates.",
    proRole: "Academic Director", formFieldLabel: "Class and subject",
    services: [
      ["book-open", "Board Exam Coaching", "Class 9 to 12 coaching for CBSE, ICSE and state boards."],
      ["award", "JEE & NEET Foundation", "Concept-first batches with weekly practice tests."],
      ["users", "Spoken English", "Confidence and communication classes for students and adults."],
      ["check", "Doubt Clearing", "Weekend doubt sessions and personal mentor calls."],
    ],
    bullets: ["Maximum 15 students per batch", "Weekly tests with detailed analysis", "Parent-teacher meetings every month", "Printed study material included"],
    stats: [["12+", "Years teaching"], ["4,500+", "Students coached"], ["15", "Max batch size"], ["88%", "Scored above 80%"]],
    quotes: ["My daughter's maths score jumped from 62 to 91 in one term.", "Small batches meant the teacher knew exactly where I was stuck.", "The weekly test analysis helped me focus on the right chapters."],
    faqs: [["Do you offer demo classes?", "Yes — every new student gets two free demo classes before joining."], ["Are classes offline or online?", "We run classroom batches and live online batches for outstation students."]],
    items: [["Class 10 Board Batch", "Three subjects, six days a week", "₹18,000/term", "Popular"], ["JEE Foundation", "Two-year integrated programme", "₹45,000/yr", ""], ["Spoken English", "Twelve-week evening batch", "₹6,500", ""]],
    cta: ["Book a free demo class", "Choose a batch and we will hold a seat for the next demo session.", "Book demo class"],
    moduleName: "Programmes", moduleSingular: "Programme",
  },
  {
    id: "preschool", label: "Preschool & Daycare", blurb: "Play-based learning, daycare, admissions",
    image: "/stock/school-hero.jpg", brand: "LittleSprouts",
    tagline: "Where little ones feel at home",
    hero: "A happy start to learning.",
    heroSub: "Play-based preschool and safe daycare for children aged 1.5 to 6 years.",
    about: "LittleSprouts is a preschool with bright classrooms, trained teachers and secure campus. We balance play, stories and early skills while keeping parents updated daily.",
    pageTitle: "Programmes", pageSlug: "programmes", pageIntro: "Age-appropriate programmes that make children curious and confident.",
    proRole: "Centre Head", formFieldLabel: "Child's age",
    services: [
      ["heart-pulse", "Playgroup", "Gentle separation, sensory play and social time for toddlers."],
      ["sparkles", "Nursery & KG", "Early literacy, numeracy and creative activities."],
      ["clock", "Extended Daycare", "Safe care from 8 am to 7 pm with meals and nap time."],
      ["star", "Activity Clubs", "Music, art and story clubs in the afternoons."],
    ],
    bullets: ["CCTV-monitored classrooms", "Trained early-years teachers", "Daily photo updates for parents", "Nutritious snacks included"],
    stats: [["10+", "Years caring"], ["2,000+", "Little learners"], ["1:8", "Teacher-child ratio"], ["8am–7pm", "Daycare hours"]],
    quotes: ["My son runs to class every morning and that says everything.", "The daily photos and updates help me feel connected while at work.", "Teachers are patient, warm and genuinely attentive."],
    faqs: [["What is the teacher-child ratio?", "We keep a 1:8 ratio in nursery and 1:6 for playgroup."], ["Do you provide meals?", "Healthy snacks and lunch are included in the daycare plan."]],
    items: [["Playgroup", "Half-day programme, ages 1.5–2.5", "₹4,500/mo", "Popular"], ["Nursery & KG", "Full-day academic programme", "₹6,800/mo", ""], ["Extended Daycare", "Evening care with snack and nap", "₹3,500/mo", "Add-on"]],
    cta: ["Come see our classrooms", "Book a campus tour and meet the teachers before you decide.", "Schedule a tour"],
    moduleName: "Programmes", moduleSingular: "Programme",
  },
  {
    id: "college", label: "College & Institute", blurb: "Degrees, diplomas, admissions",
    image: "/stock/school-campus.jpg", brand: "Crestwood Institute",
    tagline: "Knowledge that opens doors",
    hero: "Build a career on a strong foundation.",
    heroSub: "Undergraduate and diploma programmes with industry-trained faculty and placement support.",
    about: "Crestwood Institute combines academic rigour with hands-on labs and internships. Our placement cell connects students with local and national employers from the final year.",
    pageTitle: "Courses", pageSlug: "courses", pageIntro: "Programmes designed with employers and taught by practising faculty.",
    proRole: "Principal", formFieldLabel: "Course of interest",
    services: [
      ["graduation-cap", "Undergraduate Degrees", "B.Com, BBA and BCA programmes affiliated to the university."],
      ["book-open", "Diplomas", "One-year diplomas in accounting, design and computing."],
      ["award", "Placement Cell", "Interview training, internships and employer drives."],
      ["users", "Campus Life", "Clubs, sports and cultural festivals through the year."],
    ],
    bullets: ["Affiliated and accredited programmes", "Industry internships in final year", "Scholarships for merit students", "Active alumni network"],
    stats: [["25+", "Years of legacy"], ["6", "Programmes offered"], ["90%", "Placement rate"], ["40+", "Recruiting partners"]],
    quotes: ["The internship in my final year turned into a full-time job offer.", "Faculty who have worked in industry make every class practical.", "The library and labs are open late during exams, which helped a lot."],
    faqs: [["What documents are needed for admission?", "Class 12 marksheet, transfer certificate, ID proof and passport photos are required."], ["Do you offer scholarships?", "Merit scholarships are available for students scoring above 90% in Class 12."]],
    items: [["BBA Degree", "Three-year full-time programme", "₹45,000/yr", "Popular"], ["BCA Degree", "Three-year computing programme", "₹52,000/yr", ""], ["Diploma in Accounting", "One-year evening programme", "₹24,000", "Diploma"]],
    cta: ["Admissions are open", "Download the brochure or visit the campus for a counselling session.", "Apply now"],
    moduleName: "Courses", moduleSingular: "Course",
  },
  {
    id: "library", label: "Library & Bookstore", blurb: "Memberships, book sales, study spaces",
    image: "/stock/school-campus.jpg", brand: "Leaf & Page",
    tagline: "A quiet place for curious minds",
    hero: "Find your next great read.",
    heroSub: "Borrowing memberships, a curated bookstore and quiet study spaces in the heart of the city.",
    about: "Leaf & Page is a community library and independent bookstore. We curate fiction, non-fiction and children's books, and host author evenings every month.",
    pageTitle: "Memberships", pageSlug: "memberships", pageIntro: "Borrowing plans, study desk passes and book club memberships.",
    proRole: "Founder", formFieldLabel: "Membership or book request",
    services: [
      ["book-open", "Lending Library", "Fiction, non-fiction and regional language collections."],
      ["star", "Bookstore", "Curated new releases, classics and children's books."],
      ["clock", "Study Spaces", "Quiet reading rooms and affordable day passes."],
      ["users", "Book Clubs", "Monthly discussions and author meetups."],
    ],
    bullets: ["10,000+ titles in collection", "Quiet air-conditioned reading room", "Special orders for any book", "Book clubs for adults and kids"],
    stats: [["10,000+", "Books on shelf"], ["1,200+", "Members"], ["10+", "Years open"], ["7 days", "Open weekly"]],
    quotes: ["The children's section keeps my daughter busy for hours.", "They ordered a rare title for me within a week.", "Such a calm place to read and work in the middle of the city."],
    faqs: [["How many books can I borrow at a time?", "Standard members can borrow three books for two weeks, renewable once."], ["Can I order a book not in stock?", "Yes — we special-order almost any title within a week to ten days."]],
    items: [["Monthly Membership", "Three books at a time", "₹500/mo", "Popular"], ["Annual Membership", "Three books, no fines on late returns", "₹4,800/yr", "Save 20%"], ["Study Day Pass", "Full-day desk with wifi", "₹150/day", ""]],
    cta: ["Visit us this week", "Drop by to browse or message us to join the library or reserve a title.", "Join the library"],
    moduleName: "Memberships", moduleSingular: "Membership",
  },
  {
    id: "pet-care", label: "Pet Care & Grooming", blurb: "Grooming, boarding, supplies",
    image: "/stock/hospital-team.jpg", brand: "PawSpa",
    tagline: "Happy pets, relaxed owners",
    hero: "Care your pet looks forward to.",
    heroSub: "Grooming, boarding and daily care by certified pet handlers who love what they do.",
    about: "PawSpa is a pet care centre with trained groomers and a calm, cage-free space. We keep owners updated with photos and follow each pet's routine and preferences.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Grooming, boarding and wellness services for dogs and cats.",
    proRole: "Head Groomer", formFieldLabel: "Pet breed and service",
    services: [
      ["sparkles", "Grooming", "Bath, trim, nail clipping and coat care by breed."],
      ["home", "Boarding", "Overnight stays with playtime and daily photo updates."],
      ["heart-pulse", "Wellness Check-ups", "Basic health checks and vaccination reminders."],
      ["clock", "Day Care", "Hourly and full-day care while you are at work."],
    ],
    bullets: ["Certified pet handlers", "Cage-free play areas", "Photo updates during stays", "Veterinarian on call"],
    stats: [["8+", "Years in pet care"], ["3,000+", "Happy pets"], ["24 hrs", "Boarding supervision"], ["4.9/5", "Owner rating"]],
    quotes: ["My anxious rescue dog actually wags his tail at drop-off now.", "The grooming was gentle and the cut looked adorable.", "Daily photos while I was travelling gave me complete peace of mind."],
    faqs: [["What vaccinations are required for boarding?", "Pets need current rabies and core vaccinations, plus a recent health check."], ["How many pets stay together?", "Play groups are matched by size and temperament and always supervised."]],
    items: [["Full Grooming", "Bath, trim, nails and de-shedding", "₹1,200", "Popular"], ["Overnight Boarding", "Per night with meals and play", "₹900/night", ""], ["Day Care", "Full day with playtime", "₹450/day", ""]],
    cta: ["Treat your pet today", "Book a grooming slot or a boarding stay — we will confirm by phone.", "Book pet care"],
    moduleName: "Pet Services", moduleSingular: "Service",
  },
  {
    id: "veterinary", label: "Veterinary Clinic", blurb: "Check-ups, vaccinations, surgery",
    image: "/stock/hospital-hero.jpg", brand: "VetNest",
    tagline: "Compassionate care for every pet",
    hero: "Healthy pets, happy families.",
    heroSub: "Vaccinations, diagnostics, surgery and 24-hour emergency care for dogs, cats and small pets.",
    about: "VetNest is a full-service veterinary clinic with an in-house lab and pharmacy. We explain diagnoses clearly and treat your pet the way we would treat our own.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "Preventive care, diagnostics and treatment for companion animals.",
    proRole: "Chief Veterinarian", formFieldLabel: "Pet type and concern",
    services: [
      ["heart-pulse", "Health Check-ups", "Routine examinations and vaccination schedules."],
      ["shield-check", "Vaccination & Deworming", "Puppy and kitten schedules with reminder alerts."],
      ["clock", "Emergency Care", "24-hour emergency support and critical care."],
      ["sparkles", "Surgery & Dental", "Spay, neuter, dental cleaning and soft-tissue surgery."],
    ],
    bullets: ["In-house lab and pharmacy", "24-hour emergency line", "Digital vaccine records", "Gentle, low-stress handling"],
    stats: [["14+", "Years practising"], ["10,000+", "Pets treated"], ["24 hrs", "Emergency care"], ["4.9/5", "Owner rating"]],
    quotes: ["They handled my cat with so much patience and explained everything.", "The emergency team met us at 2 am and saved our puppy.", "Clear advice without unnecessary tests or bills."],
    faqs: [["Do you offer home visits?", "Yes — home visits are available for vaccinations and senior pets within the city."], ["What should I bring to the first visit?", "Bring any previous vaccination records and a note of current symptoms."]],
    items: [["General Consultation", "Full health examination", "₹500", "Popular"], ["Vaccination Package", "Core vaccines with booster plan", "₹1,800", ""], ["Surgery Consultation", "Pre-surgical assessment and estimate", "₹700", ""]],
    cta: ["Your pet deserves the best care", "Book a consultation or call our emergency line if it is urgent.", "Book a visit"],
    moduleName: "Services", moduleSingular: "Service",
  },
  {
    id: "pharmacy", label: "Pharmacy", blurb: "Medicines, home delivery, prescriptions",
    image: "/stock/hospital-hero.jpg", brand: "CarePoint Pharmacy",
    tagline: "Medicines you can trust",
    hero: "Your prescription, ready when you need it.",
    heroSub: "Prescription medicines, wellness products and free home delivery with WhatsApp refills.",
    about: "CarePoint Pharmacy stocks genuine medicines and keeps detailed records for every family. Send a photo of your prescription and we will have it ready for pickup or delivery.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "From daily medicines to health devices, with a pharmacist who knows you.",
    proRole: "Registered Pharmacist", formFieldLabel: "Medicine or prescription",
    services: [
      ["shield-check", "Prescription Dispensing", "Careful checking and dosage guidance on every prescription."],
      ["clock", "Home Delivery", "Free delivery within five kilometres."],
      ["heart-pulse", "Health Monitoring", "Blood pressure, sugar checks and wellness products."],
      ["phone", "Refill Reminders", "WhatsApp alerts before your monthly refills are due."],
    ],
    bullets: ["Registered pharmacists on duty", "Free local home delivery", "Genuine, temperature-checked stock", "Insurance claim receipts"],
    stats: [["10+", "Years serving"], ["15,000+", "Families served"], ["5 km", "Free delivery radius"], ["7 days", "Open weekly"]],
    quotes: ["They recognised my monthly prescription and now remind me before it runs out.", "Delivered my father's medicines in under an hour during heavy rain.", "Always genuine stock and clear bills for insurance."],
    faqs: [["Can I order without a prescription?", "Prescription medicines require a valid prescription; over-the-counter items can be ordered freely."], ["Do you deliver?", "Yes — free home delivery is available within five kilometres of the shop."]],
    items: [["Prescription Refill", "Monthly medicines packed and delivered", "MRP", "Popular"], ["Blood Pressure Check", "In-store monitoring and record", "Free", ""], ["Wellness Pack", "Vitamins and immunity essentials", "₹699", ""]],
    cta: ["Send your prescription", "WhatsApp a photo and we will confirm availability and delivery time.", "Order medicines"],
    moduleName: "Health Services", moduleSingular: "Service",
  },
  {
    id: "physio", label: "Physiotherapy", blurb: "Rehab, pain relief, sports recovery",
    image: "/stock/hospital-hero.jpg", brand: "MoveWell Physio",
    tagline: "Move better, live pain-free",
    hero: "Recover safely and get back to life.",
    heroSub: "Personalised physiotherapy for back pain, post-surgery rehab and sports injuries.",
    about: "MoveWell Physio starts every plan with a full movement assessment. Your therapist adjusts the programme at each session and gives home exercises you can actually follow.",
    pageTitle: "Services", pageSlug: "services", pageIntro: "One-on-one therapy for pain relief, mobility and performance.",
    proRole: "Lead Physiotherapist", formFieldLabel: "Pain area or condition",
    services: [
      ["heart-pulse", "Back & Neck Pain", "Manual therapy, posture correction and strengthening plans."],
      ["clock", "Post-surgery Rehab", "Structured recovery programmes after joint and spine surgery."],
      ["award", "Sports Physio", "Injury assessment, taping and return-to-sport training."],
      ["users", "Home Visits", "Therapy sessions at home for seniors and post-operative patients."],
    ],
    bullets: ["One-on-one 45-minute sessions", "Written home exercise plan", "Progress measured every two weeks", "Home visits available"],
    stats: [["12+", "Years of practice"], ["8,000+", "Patients treated"], ["45 min", "Per session"], ["4.9/5", "Patient rating"]],
    quotes: ["After six weeks my sciatica pain was completely gone.", "They rebuilt my knee strength step by step after surgery.", "The home exercise plan was simple enough that I actually kept it up."],
    faqs: [["Do I need a doctor's referral?", "No referral is needed for assessment and treatment, though we coordinate with your doctor when relevant."], ["How many sessions will I need?", "Most conditions improve within four to eight sessions; your therapist will set clear milestones."]],
    items: [["Initial Assessment", "Full movement assessment and plan", "₹900", "First visit"], ["Follow-up Session", "45 minutes of hands-on therapy", "₹700", "Popular"], ["Home Visit Session", "45 minutes at your home", "₹1,200", ""]],
    cta: ["Start your recovery", "Book an assessment and we will build a plan around your goals.", "Book assessment"],
    moduleName: "Therapy Services", moduleSingular: "Service",
  },
  {
    id: "yoga", label: "Yoga Studio", blurb: "Classes, private sessions, teacher training",
    image: "/stock/estate-interior.jpg", brand: "StillPoint Yoga",
    tagline: "Breathe, move, belong",
    hero: "A practice for every body.",
    heroSub: "Small-group classes, private sessions and teacher training in a calm, welcoming studio.",
    about: "StillPoint Yoga keeps classes small so teachers can offer personal adjustments. We teach classical hatha and vinyasa along with breathwork and meditation.",
    pageTitle: "Classes", pageSlug: "classes", pageIntro: "Morning and evening classes for beginners, regulars and teachers-in-training.",
    proRole: "Founder & Senior Teacher", formFieldLabel: "Class or goal",
    services: [
      ["leaf", "Hatha & Vinyasa", "Daily group classes with options for every level."],
      ["heart-pulse", "Therapeutic Yoga", "Gentle sequences for back pain, stress and seniors."],
      ["star", "Private Sessions", "One-on-one practice tailored to your body and goals."],
      ["award", "Teacher Training", "Certified 200-hour yoga teacher training programme."],
    ],
    bullets: ["Maximum 12 students per class", "Certified experienced teachers", "Mats and props provided", "First class free for new students"],
    stats: [["10+", "Years teaching"], ["1,500+", "Students"], ["12", "Max class size"], ["25+", "Weekly classes"]],
    quotes: ["The small classes mean the teacher actually corrects your posture.", "My blood pressure and sleep improved within two months.", "Therapeutic yoga gave me my lower back back."],
    faqs: [["I am completely new to yoga. Which class should I join?", "Start with the beginner hatha class — the teacher will guide you through every pose."], ["Do I need my own mat?", "Mats and props are provided, though you are welcome to bring your own."]],
    items: [["Monthly Unlimited", "All group classes", "₹3,200/mo", "Popular"], ["Drop-in Class", "Single group class", "₹400", ""], ["Private Session", "60-minute one-on-one", "₹1,800", ""]],
    cta: ["Try your first class free", "Book a spot in a beginner class and we will save a mat for you.", "Book free class"],
    moduleName: "Classes", moduleSingular: "Class",
  },
  {
    id: "music-dance", label: "Music & Dance School", blurb: "Instrument lessons, dance classes, exams",
    image: "/stock/school-campus.jpg", brand: "Beat & Step",
    tagline: "Find your rhythm, find your voice",
    hero: "Learn the art you have always loved.",
    heroSub: "Instrument, vocal and dance classes for children and adults, with exam preparation and annual shows.",
    about: "Beat & Step is a neighbourhood academy with soundproof practice rooms and qualified gurus. Students learn at their own pace and perform at our annual showcase.",
    pageTitle: "Classes", pageSlug: "classes", pageIntro: "Group and private classes across instruments, vocals and dance styles.",
    proRole: "Academy Director", formFieldLabel: "Art form and student age",
    services: [
      ["star", "Music Instruments", "Guitar, keyboard, tabla and drums with certified tutors."],
      ["users", "Vocal Music", "Hindustani and Carnatic classical, light music and playback."],
      ["flame", "Dance Styles", "Bharatanatyam, hip-hop, contemporary and Bollywood."],
      ["award", "Exam Preparation", "Grade exams and stage performance coaching."],
    ],
    bullets: ["Soundproof practice rooms", "Qualified gurus and teachers", "Annual showcase performance", "Flexible weekday and weekend slots"],
    stats: [["12+", "Years teaching"], ["2,500+", "Students trained"], ["15", "Expert teachers"], ["1", "Annual showcase"]],
    quotes: ["My daughter performed confidently at the annual show after one year of classes.", "The guitar teacher makes every lesson fun even for an adult beginner.", "Exam coaching was thorough and well organised."],
    faqs: [["Do you provide instruments?", "Instruments are available in class; we also advise on buying your first one."], ["Can adults join?", "Yes — we run dedicated adult batches for music and dance."]],
    items: [["Instrument Class", "Two classes a week, 45 minutes each", "₹2,800/mo", "Popular"], ["Dance Class", "Group batch, two classes a week", "₹2,200/mo", ""], ["Private Lesson", "One-on-one 60 minutes", "₹1,000/session", ""]],
    cta: ["Book a trial class", "Tell us the art form and age and we will arrange a free trial.", "Book trial class"],
    moduleName: "Classes", moduleSingular: "Class",
  },
  {
    id: "arts", label: "Arts & Craft Studio", blurb: "Pottery, painting, workshops, kits",
    image: "/stock/school-campus.jpg", brand: "Clay & Colour",
    tagline: "Make something with your hands",
    hero: "Create something you are proud of.",
    heroSub: "Pottery wheel sessions, painting workshops and craft classes for kids and adults.",
    about: "Clay & Colour is an open studio where beginners and artists work side by side. All materials and tools are included, and you take your finished pieces home.",
    pageTitle: "Classes", pageSlug: "classes", pageIntro: "Weekend workshops and weekly batches in ceramics, painting and crafts.",
    proRole: "Studio Artist", formFieldLabel: "Workshop or art form",
    services: [
      ["sparkles", "Pottery & Ceramics", "Wheel throwing, hand-building and glazing sessions."],
      ["star", "Painting & Drawing", "Watercolour, acrylic and sketching classes."],
      ["users", "Kids Craft", "Creative craft batches for children aged 5 to 14."],
      ["award", "Private Events", "Birthday craft parties and corporate workshops."],
    ],
    bullets: ["All materials included", "Small groups with personal guidance", "Take your creations home", "Kiln firing included in pottery"],
    stats: [["8+", "Years creating"], ["3,000+", "Workshop guests"], ["12", "Max seats per batch"], ["2 wks", "Pottery firing time"]],
    quotes: ["I had never touched a potter's wheel and made a bowl I actually use.", "Such a relaxing weekend evening with friends.", "My son's birthday craft party was the easiest party I have ever hosted."],
    faqs: [["Do I need experience to attend?", "No — every workshop is beginner-friendly with step-by-step guidance."], ["When can I collect pottery pieces?", "Fired and glazed pieces are ready for pickup in about two weeks."]],
    items: [["Pottery Trial Session", "Two hours on the wheel, one piece", "₹1,200", "Popular"], ["Weekend Painting Workshop", "Two hours with all materials", "₹900", ""], ["Kids Craft Batch", "Four weekend sessions", "₹2,400", "Kids"]],
    cta: ["Try a workshop this weekend", "Pick a session and we will reserve your seat and materials.", "Book a workshop"],
    moduleName: "Workshops", moduleSingular: "Workshop",
  },
  {
    id: "ngo", label: "NGO & Nonprofit", blurb: "Donations, volunteers, programmes",
    image: "/stock/school-campus.jpg", brand: "OpenHands Trust",
    tagline: "Small actions, lasting change",
    hero: "Together, we change lives.",
    heroSub: "Education, nutrition and skills programmes for under-served communities, powered by volunteers and donors.",
    about: "OpenHands Trust runs after-school classes, monthly nutrition drives and skill workshops in partnership with local schools. Every rupee is accounted for in our annual transparency report.",
    pageTitle: "Programmes", pageSlug: "programmes", pageIntro: "Three focused programmes with measurable outcomes and open reporting.",
    proRole: "Trustee & Director", formFieldLabel: "How you would like to help",
    services: [
      ["book-open", "Education Support", "After-school classes and school supplies for children."],
      ["utensils", "Nutrition Drives", "Monthly grocery kits and community kitchens."],
      ["users", "Skill Workshops", "Tailoring, computing and spoken English for youth."],
      ["heart-pulse", "Volunteer Network", "Weekend teaching and event support opportunities."],
    ],
    bullets: ["Registered charitable trust", "Monthly public impact reports", "80G tax exemption on donations", "Volunteer orientation every month"],
    stats: [["1,200+", "Children supported"], ["18", "Partner schools"], ["75p", "Of every rupee to programmes"], ["10+", "Years of service"]],
    quotes: ["Seeing the children read their first full storybook is unforgettable.", "Their transparency reports are detailed and honest.", "Volunteering here gave my weekends real purpose."],
    faqs: [["How can I donate?", "You can donate online through the form or bank transfer — every donation gets a receipt."], ["Can I volunteer on weekends?", "Yes — weekend teaching and event support roles welcome new volunteers every month."]],
    items: [["School Supply Kit", "Books, bag and stationery for one child", "₹850", "Popular"], ["Monthly Grocery Kit", "Dry ration for a family of four", "₹1,200", ""], ["Youth Skill Workshop", "Sponsor one student's course", "₹3,500", "Sponsor"]],
    cta: ["Be part of the change", "Donate, volunteer or partner with us — every contribution counts.", "Support our work"],
    moduleName: "Programmes", moduleSingular: "Programme",
  },
  {
    id: "insurance", label: "Insurance Agency", blurb: "Health, motor, life, business cover",
    image: "/stock/estate-interior.jpg", brand: "SureCover",
    tagline: "The right cover, explained simply",
    hero: "Insurance that actually protects you.",
    heroSub: "Health, motor, life and business insurance compared across top insurers, with claim-time support.",
    about: "SureCover is an independent insurance advisory. We compare plans from leading insurers, explain exclusions clearly and stand by you when it is time to claim.",
    pageTitle: "Products", pageSlug: "products", pageIntro: "Cover options for individuals, families and businesses at every stage.",
    proRole: "Principal Advisor", formFieldLabel: "Insurance type needed",
    services: [
      ["heart-pulse", "Health Insurance", "Family floater and senior citizen plans with cashless networks."],
      ["car", "Motor Insurance", "Comprehensive and third-party cover for cars and two-wheelers."],
      ["shield-check", "Life & Term Cover", "Term plans and savings products matched to your goals."],
      ["building", "Business Insurance", "Shop, office, fire and liability cover for small businesses."],
    ],
    bullets: ["Independent comparison across insurers", "Claim paperwork support", "Annual policy review", "No hidden charges"],
    stats: [["10+", "Years advising"], ["4,000+", "Families covered"], ["98%", "Claims settled"], ["24 hrs", "Support response"]],
    quotes: ["They found a family plan that covered my parents without a waiting period issue.", "When I had an accident claim, they handled all the paperwork.", "Honest advice — they told me to drop a policy I did not need."],
    faqs: [["Do you charge a fee?", "Advisory is free — we are compensated by the insurer when you buy through us."], ["Do you help with claims?", "Yes — our team guides you through documentation and follows up with the insurer."]],
    items: [["Family Health Cover", "₹5 lakh floater for two adults, two kids", "₹14,500/yr", "Popular"], ["Car Insurance", "Comprehensive with zero-depreciation add-on", "₹9,800/yr", ""], ["Term Life Plan", "₹1 crore cover up to age 60", "₹11,000/yr", ""]],
    cta: ["Review your cover today", "Send us your current policies for a free, no-obligation review.", "Request a review"],
    moduleName: "Insurance Products", moduleSingular: "Product",
  },
];

const CATALOG_GROUP_C: CatalogCategory[] = [
  {
    id: "hospital", label: "Hospital & Clinic", blurb: "Doctors, departments, appointments",
    image: "/stock/hospital-hero.jpg", brand: "WellSpring Hospital",
    tagline: "Expert care, close to home",
    hero: "Care you can count on, around the clock.",
    heroSub: "Multi-speciality outpatient care, diagnostics and 24-hour emergency services under one roof.",
    about: "WellSpring Hospital brings experienced consultants and modern diagnostics together in a calm, patient-first campus. Every department coordinates so you get one clear treatment plan.",
    pageTitle: "Departments", pageSlug: "departments", pageIntro: "Specialities covering everyday health, chronic care and emergencies.",
    proRole: "Medical Director", formFieldLabel: "Department or concern",
    services: [
      ["heart-pulse", "Cardiology", "Heart checks, ECG, echo and long-term cardiac care."],
      ["stethoscope", "General Medicine", "Fever, infections and chronic condition management."],
      ["clock", "24-hour Emergency", "Triage, trauma care and ambulance support at any hour."],
      ["shield-check", "Diagnostics & Lab", "Blood tests, imaging and reports delivered online."],
    ],
    bullets: ["24-hour emergency and ambulance", "Online appointment booking", "Reports available on WhatsApp", "Cashless insurance desk"],
    stats: [["25+", "Consultants"], ["24 hrs", "Emergency care"], ["50,000+", "Patients treated"], ["4.8/5", "Patient rating"]],
    quotes: ["The emergency team attended to my father within minutes of arrival.", "Reports came on WhatsApp the same evening and the doctor explained them clearly.", "Clean wards and nurses who genuinely check in on you."],
    faqs: [["Do you accept insurance?", "Yes — our insurance desk supports cashless claims with major providers."], ["Can I book an appointment online?", "Yes — choose a department and doctor, and we will confirm your slot."]],
    items: [["General Consultation", "Outpatient consultation with a physician", "₹600", "Popular"], ["Full Health Check-up", "Blood panel, ECG and physician review", "₹3,500", "Package"], ["Specialist Consultation", "Cardiology, ortho or other speciality", "₹900", ""]],
    cta: ["Book an appointment", "Choose a department and time and we will confirm your visit.", "Book appointment"],
    moduleName: "Departments", moduleSingular: "Department",
  },
  {
    id: "restaurant", label: "Restaurant & Cafe", blurb: "Menus, reservations, stories",
    image: "/stock/restaurant-hero.jpg", brand: "Copper Spoon",
    tagline: "Seasonal plates, warm hospitality",
    hero: "A table worth lingering over.",
    heroSub: "Regional favourites, wood-fired grills and fresh seasonal specials served in a warm dining room.",
    about: "Copper Spoon cooks honest food with ingredients sourced from local farms. Our menu changes with the season, and the kitchen is happy to adjust dishes for allergies.",
    pageTitle: "Menu", pageSlug: "menu", pageIntro: "Starters, mains and desserts built around the season's best produce.",
    proRole: "Head Chef", formFieldLabel: "Reservation details",
    services: [
      ["utensils", "Seasonal Mains", "Wood-fired grills, slow curries and farmer-sourced vegetables."],
      ["flame", "Tandoor & Grills", "Charcoal-grilled kebabs and flatbreads baked to order."],
      ["star", "Desserts", "House desserts including signature chocolate tart and seasonal sorbets."],
      ["users", "Private Dining", "Curated set menus for celebrations of 10 to 40 guests."],
    ],
    bullets: ["Farm-fresh seasonal produce", "Vegetarian and vegan options", "Private dining room", "Reservations recommended on weekends"],
    stats: [["12+", "Years serving"], ["4.7/5", "Guest rating"], ["40", "Seats indoors"], ["Weekly", "New specials"]],
    quotes: ["Every dish tasted like someone actually thought about it.", "The chocolate tart alone is worth the drive across town.", "Warm service and a kitchen that happily adjusted a dish for my allergy."],
    faqs: [["Do you take reservations?", "Yes — book online or call us, especially for weekend dinner service."], ["Do you have vegetarian options?", "Over half the menu is vegetarian, with several vegan dishes clearly marked."]],
    items: [["Seasonal Tasting Plate", "Chef's choice of three small plates", "₹650", "Popular"], ["Wood-fired Grill", "Chargrilled mains with seasonal sides", "₹780", ""], ["Shared Dessert", "Three desserts to share", "₹540", ""]],
    cta: ["Reserve your table", "Tell us the date and party size and we will confirm your reservation.", "Book a table"],
    moduleName: "Menu", moduleSingular: "Dish",
  },
  {
    id: "school", label: "School & Academy", blurb: "Programmes, admissions, campus life",
    image: "/stock/school-hero.jpg", brand: "Northfield School",
    tagline: "Curious minds, confident futures",
    hero: "Learning that sparks something lasting.",
    heroSub: "A balanced curriculum with strong academics, sports, arts and character education from pre-primary to senior school.",
    about: "Northfield School teaches in small classes with mentors who know every student. Our curriculum balances academic rigour with sport, music, debate and community service.",
    pageTitle: "Programmes", pageSlug: "programmes", pageIntro: "Age-appropriate programmes from early years through senior secondary.",
    proRole: "Principal", formFieldLabel: "Grade and academic year",
    services: [
      ["book-open", "Primary Years", "Foundational literacy, numeracy and curiosity-led projects."],
      ["graduation-cap", "Middle & Senior", "CBSE curriculum with STEM labs and humanities electives."],
      ["star", "Sports & Arts", "Athletics, music, dance and visual arts daily."],
      ["users", "Counselling & Support", "Learning support and college guidance for senior students."],
    ],
    bullets: ["1:15 teacher-student ratio", "STEM and language labs", "Transport across the city", "Scholarships for merit"],
    stats: [["2,000+", "Students"], ["1:15", "Teacher ratio"], ["25+", "Clubs and teams"], ["30+", "Years educating"]],
    quotes: ["My daughter's confidence on stage grew beyond anything we expected.", "Teachers keep in touch with real detail, not just report cards.", "The sports programme is taken as seriously as the academics."],
    faqs: [["When do admissions open?", "Admissions for the new academic year open in November and close by February."], ["Is transport available?", "Yes — school buses cover most neighbourhoods in the city."]],
    items: [["Primary Years", "Grades 1 to 5", "₹65,000/yr", "Admissions"], ["Middle School", "Grades 6 to 8", "₹78,000/yr", ""], ["Senior Secondary", "Grades 9 to 12, science and commerce", "₹95,000/yr", "Popular"]],
    cta: ["Visit the campus", "Book a campus tour and admissions counselling session.", "Book campus tour"],
    moduleName: "Programmes", moduleSingular: "Programme",
  },
  {
    id: "realestate", label: "Real Estate", blurb: "Listings, projects, site visits",
    image: "/stock/estate-hero.jpg", brand: "Keystone Realty",
    tagline: "Homes matched to how you live",
    hero: "Find a home that fits your life.",
    heroSub: "Verified apartments, villas and plots with honest guidance from search to registration.",
    about: "Keystone Realty works with vetted builders and individual owners. We shortlist properties that match your budget and needs, and support you through site visits, negotiation and paperwork.",
    pageTitle: "Listings", pageSlug: "listings", pageIntro: "Handpicked residential and commercial properties with transparent details.",
    proRole: "Founder & Broker", formFieldLabel: "Budget and preferred area",
    services: [
      ["home", "Residential Sales", "Apartments, villas and independent homes with verified documents."],
      ["key", "Rentals & Leasing", "Long-term rentals for families and professionals."],
      ["building", "Commercial Spaces", "Shops, offices and warehouses in high-footfall locations."],
      ["check", "Legal & Loan Support", "Title verification, registration and home-loan coordination."],
    ],
    bullets: ["Verified listings only", "Free legal document check", "Home-loan assistance", "Honest advice on pricing"],
    stats: [["10+", "Years in realty"], ["1,500+", "Deals closed"], ["100%", "Verified listings"], ["4.8/5", "Client rating"]],
    quotes: ["They showed us only properties that matched our budget and we closed in two weeks.", "The title check saved us from a problem property.", "Patient, honest and never pushy."],
    faqs: [["Do you charge buyers a fee?", "Our fee is transparent and agreed in writing before any deal is finalised."], ["Can you arrange site visits on weekends?", "Yes — weekend site visits are our busiest slots; book a day in advance."]],
    items: [["2BHK Apartment", "900 sq ft, gated community", "₹62 Lakh", "Popular"], ["3BHK Apartment", "1,400 sq ft, clubhouse access", "₹98 Lakh", ""], ["Commercial Shop", "450 sq ft on main road", "₹40,000/mo", "Rent"]],
    cta: ["Tell us what you are looking for", "Share your budget and preferred areas and we will shortlist homes for you.", "Request shortlist"],
    moduleName: "Listings", moduleSingular: "Listing",
  },
  {
    id: "auto", label: "Automobile Showroom", blurb: "Models, test drives, service",
    image: "/stock/auto-hero.jpg", brand: "Torque Motors",
    tagline: "Drive away with confidence",
    hero: "Your next car is ready for a test drive.",
    heroSub: "New sedans, SUVs and electric models with transparent pricing, finance options and service support.",
    about: "Torque Motors is an authorised dealership with a modern showroom and workshop. We help you compare models, arrange finance and keep your vehicle serviced with genuine parts.",
    pageTitle: "Models", pageSlug: "models", pageIntro: "Current lineup with prices, features and on-road estimates.",
    proRole: "Sales Director", formFieldLabel: "Model of interest",
    services: [
      ["car", "New Car Sales", "Sedans, SUVs and EVs with clear on-road pricing."],
      ["key", "Test Drives", "Book a home or showroom test drive at your convenience."],
      ["wallet", "Finance & Exchange", "Loan assistance and fair value for your old car."],
      ["wrench", "Service & Parts", "Authorised workshop with genuine parts and pick-up service."],
    ],
    bullets: ["Authorised dealership", "Transparent on-road pricing", "Home test drives available", "Genuine parts and trained technicians"],
    stats: [["15+", "Years selling"], ["8,000+", "Cars delivered"], ["4.8/5", "Customer rating"], ["12", "Service bays"]],
    quotes: ["No hidden charges — the on-road price matched the quotation exactly.", "They picked up my car for service and returned it washed.", "The test drive at home made the decision easy for my family."],
    faqs: [["Can I exchange my old car?", "Yes — we offer instant valuation and handle the transfer paperwork."], ["How long does delivery take?", "In-stock models are delivered within a week of booking and loan approval."]],
    items: [["City Sedan SX", "Petrol, automatic, 6 airbags", "₹11.9 Lakh", "Popular"], ["Highway SUV X", "Diesel, 7-seater, 4x4 option", "₹19.5 Lakh", ""], ["Urban EV Lite", "Electric, 400 km range", "₹14.8 Lakh", "Electric"]],
    cta: ["Book a test drive", "Choose a model and time and we will bring it to your door.", "Book test drive"],
    moduleName: "Models", moduleSingular: "Model",
  },
];

CATALOG_ENTRIES.push(...CATALOG_GROUP_A, ...CATALOG_GROUP_B, ...CATALOG_GROUP_C);

for (const cat of CATALOG_ENTRIES) {
  const count = Math.min(10, Math.max(3, STOCK_PHOTO_COUNTS[cat.id] ?? 3));
  cat.photos = Array.from({ length: count }, (_, n) => `/stock/${cat.id}-${n + 1}.jpg`);
  cat.image = cat.photos[0];
}

export const CATALOG_CATEGORIES: CategoryDef[] = CATALOG_ENTRIES.filter((c) => !HAND_WRITTEN_CATEGORY_IDS.has(c.id)).map((c) => ({
  id: c.id,
  label: c.label,
  blurb: c.blurb,
  image: c.image,
}));
