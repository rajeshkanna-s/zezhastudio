import type { Section, SectionType } from "./types";

export type FieldType =
  | "text"
  | "textarea"
  | "image"
  | "url"
  | "select"
  | "toggle"
  | "repeater"
  | "formfields"
  | "module";

export interface ItemField {
  key: string;
  label: string;
  type: "text" | "textarea" | "image" | "select" | "toggle";
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: { value: string; label: string }[];
  placeholder?: string;
  help?: string;
  itemLabel?: string;
  itemFields?: ItemField[];
  max?: number;
}

export interface SectionDef {
  type: SectionType;
  label: string;
  description: string;
  group: "Content" | "Media" | "Social proof" | "Forms & data";
  fields: FieldDef[];
  defaults: () => Record<string, any>;
}

export const ICON_OPTIONS = [
  "sparkles", "heart-pulse", "stethoscope", "shield-check", "clock", "leaf", "award",
  "users", "book-open", "graduation-cap", "home", "key", "building", "car", "wrench",
  "utensils", "coffee", "phone", "mail", "map-pin", "star", "check", "flame", "wallet",
] as const;

const iconSelect = {
  type: "select" as const,
  options: ICON_OPTIONS.map((v) => ({ value: v, label: v })),
};

export const SECTION_DEFS: Record<SectionType, SectionDef> = {
  hero: {
    type: "hero",
    label: "Hero",
    description: "Headline, intro text and call to action with a photo",
    group: "Content",
    fields: [
      { key: "layout", label: "Layout", type: "select", options: [
        { value: "split", label: "Split with photo" },
        { value: "centered", label: "Centered" },
        { value: "overlay", label: "Full photo overlay" },
      ]},
      { key: "eyebrow", label: "Eyebrow", type: "text", placeholder: "Welcome to…" },
      { key: "title", label: "Headline", type: "textarea" },
      { key: "subtitle", label: "Subheadline", type: "textarea" },
      { key: "primaryLabel", label: "Primary button", type: "text" },
      { key: "primaryHref", label: "Primary button link", type: "url", help: "Page slug (e.g. contact) or full URL" },
      { key: "secondaryLabel", label: "Secondary button", type: "text" },
      { key: "secondaryHref", label: "Secondary button link", type: "url" },
      { key: "image", label: "Photo", type: "image" },
    ],
    defaults: () => ({
      layout: "split", eyebrow: "Welcome", title: "A headline that makes people stop scrolling",
      subtitle: "One or two sentences that explain what you do and why it matters.",
      primaryLabel: "Get in touch", primaryHref: "contact", secondaryLabel: "", secondaryHref: "", image: "/stock/restaurant-hero.jpg",
    }),
  },
  features: {
    type: "features",
    label: "Feature cards",
    description: "Services, departments or offerings as a grid of cards",
    group: "Content",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "subtitle", label: "Intro", type: "textarea" },
      { key: "columns", label: "Columns", type: "select", options: [
        { value: "2", label: "2" }, { value: "3", label: "3" }, { value: "4", label: "4" },
      ]},
      { key: "items", label: "Cards", type: "repeater", itemLabel: "Card", itemFields: [
        { key: "icon", label: "Icon", ...iconSelect },
        { key: "title", label: "Title", type: "text" },
        { key: "text", label: "Text", type: "textarea" },
      ]},
    ],
    defaults: () => ({
      eyebrow: "What we do", title: "Built around what you need",
      subtitle: "A short line about how these services help.",
      columns: "3",
      items: [
        { icon: "sparkles", title: "Thoughtful service", text: "Explain one clear benefit in two short lines." },
        { icon: "shield-check", title: "Trusted quality", text: "Explain why customers can rely on you." },
        { icon: "clock", title: "Always on time", text: "Explain how you make things easy." },
      ],
    }),
  },
  split: {
    type: "split",
    label: "Image + text",
    description: "Photo beside a story, with optional bullet points",
    group: "Content",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "body", label: "Body", type: "textarea" },
      { key: "bullets", label: "Bullet points (one per line)", type: "textarea" },
      { key: "image", label: "Photo", type: "image" },
      { key: "flip", label: "Photo on the right", type: "toggle" },
      { key: "ctaLabel", label: "Button label", type: "text" },
      { key: "ctaHref", label: "Button link", type: "url" },
    ],
    defaults: () => ({
      eyebrow: "Our story", title: "Why people choose us",
      body: "Tell the story behind your business in a warm, human paragraph.",
      bullets: "Locally owned and operated\nFriendly, experienced team\nClear pricing",
      image: "/stock/estate-interior.jpg", flip: false, ctaLabel: "", ctaHref: "",
    }),
  },
  stats: {
    type: "stats",
    label: "Stat band",
    description: "Three or four numbers that build confidence",
    group: "Social proof",
    fields: [
      { key: "items", label: "Stats", type: "repeater", itemLabel: "Stat", itemFields: [
        { key: "value", label: "Number", type: "text" },
        { key: "label", label: "Label", type: "text" },
      ]},
    ],
    defaults: () => ({
      items: [
        { value: "12+", label: "Years of experience" },
        { value: "4,800", label: "Happy customers" },
        { value: "24/7", label: "Support available" },
      ],
    }),
  },
  gallery: {
    type: "gallery",
    label: "Photo gallery",
    description: "A grid of photos to show your space, work or food",
    group: "Media",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "subtitle", label: "Intro", type: "textarea" },
      { key: "images", label: "Photos", type: "repeater", itemLabel: "Photo", itemFields: [
        { key: "url", label: "Image", type: "image" },
        { key: "caption", label: "Caption", type: "text" },
      ]},
    ],
    defaults: () => ({
      eyebrow: "Gallery", title: "A look around",
      subtitle: "Real photos help people picture themselves here.",
      images: [
        { url: "/stock/restaurant-hero.jpg", caption: "Our dining room" },
        { url: "/stock/restaurant-food.jpg", caption: "Made fresh daily" },
        { url: "/stock/estate-interior.jpg", caption: "A calm corner" },
      ],
    }),
  },
  list: {
    type: "list",
    label: "Price / menu list",
    description: "Menu items, packages or services with prices",
    group: "Content",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "subtitle", label: "Intro", type: "textarea" },
      { key: "items", label: "Items", type: "repeater", itemLabel: "Item", itemFields: [
        { key: "name", label: "Name", type: "text" },
        { key: "desc", label: "Description", type: "text" },
        { key: "price", label: "Price", type: "text" },
        { key: "tag", label: "Tag (e.g. Popular)", type: "text" },
      ]},
    ],
    defaults: () => ({
      eyebrow: "Menu", title: "Guest favourites",
      subtitle: "",
      items: [
        { name: "House special", desc: "A short description of the dish", price: "₹420", tag: "Popular" },
        { name: "Seasonal plate", desc: "What is in it and why it is good", price: "₹360", tag: "" },
        { name: "Something sweet", desc: "A finish people come back for", price: "₹240", tag: "" },
      ],
    }),
  },
  team: {
    type: "team",
    label: "Team",
    description: "Introduce the people behind the business",
    group: "Social proof",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "subtitle", label: "Intro", type: "textarea" },
      { key: "members", label: "People", type: "repeater", itemLabel: "Person", itemFields: [
        { key: "name", label: "Name", type: "text" },
        { key: "role", label: "Role", type: "text" },
        { key: "text", label: "Short bio", type: "textarea" },
        { key: "image", label: "Photo", type: "image" },
      ]},
    ],
    defaults: () => ({
      eyebrow: "Our team", title: "The people behind the work",
      subtitle: "",
      members: [
        { name: "Dr. Ananya Rao", role: "Chief Consultant", text: "Fifteen years of experience and a calm bedside manner.", image: "" },
        { name: "Rohan Mehta", role: "Operations Lead", text: "Makes sure every visit runs smoothly.", image: "" },
        { name: "Sara Khan", role: "Customer Care", text: "The friendly voice on the other end of the phone.", image: "" },
      ],
    }),
  },
  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    description: "Quotes from happy customers",
    group: "Social proof",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "items", label: "Quotes", type: "repeater", itemLabel: "Quote", itemFields: [
        { key: "quote", label: "Quote", type: "textarea" },
        { key: "name", label: "Name", type: "text" },
        { key: "role", label: "Role or city", type: "text" },
      ]},
    ],
    defaults: () => ({
      eyebrow: "Kind words", title: "What customers say",
      items: [
        { quote: "They made the whole experience feel effortless. I have already recommended them to three friends.", name: "Priya S.", role: "Regular customer" },
        { quote: "Quick, honest and genuinely kind. Exactly what you hope for.", name: "Arjun M.", role: "Bengaluru" },
        { quote: "The attention to detail is on another level. We will be back.", name: "Neha K.", role: "First-time visitor" },
      ],
    }),
  },
  faq: {
    type: "faq",
    label: "FAQ",
    description: "Answer common questions",
    group: "Content",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "items", label: "Questions", type: "repeater", itemLabel: "Question", itemFields: [
        { key: "q", label: "Question", type: "text" },
        { key: "a", label: "Answer", type: "textarea" },
      ]},
    ],
    defaults: () => ({
      eyebrow: "FAQ", title: "Questions, answered",
      items: [
        { q: "What are your timings?", a: "Open every day, including weekends. Call us for holiday hours." },
        { q: "Do I need an appointment?", a: "Walk-ins are welcome, but booking ahead saves you time." },
        { q: "Where are you located?", a: "Find our address and map in the contact section below." },
      ],
    }),
  },
  cta: {
    type: "cta",
    label: "Call to action",
    description: "A bold closing band with a button",
    group: "Content",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "text", label: "Text", type: "textarea" },
      { key: "buttonLabel", label: "Button label", type: "text" },
      { key: "buttonHref", label: "Button link", type: "url" },
    ],
    defaults: () => ({
      title: "Ready when you are",
      text: "Tell us what you need and our team will get back to you the same day.",
      buttonLabel: "Book an appointment", buttonHref: "contact",
    }),
  },
  contact: {
    type: "contact",
    label: "Contact form",
    description: "Enquiry form that lands in your inbox",
    group: "Forms & data",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "text", label: "Intro", type: "textarea" },
      { key: "formName", label: "Form name (shown in inbox)", type: "text" },
      { key: "buttonLabel", label: "Submit button", type: "text" },
      { key: "successText", label: "Thank-you message", type: "textarea" },
      { key: "fields", label: "Form fields", type: "formfields" },
    ],
    defaults: () => ({
      eyebrow: "Contact", title: "Get in touch",
      text: "Fill in the form and we will reply within one working day.",
      formName: "Contact enquiry", buttonLabel: "Send message",
      successText: "Thank you! We have received your message and will be in touch soon.",
      fields: [
        { key: "name", label: "Full name", type: "text", required: true },
        { key: "phone", label: "Phone", type: "tel", required: true },
        { key: "email", label: "Email", type: "email", required: false },
        { key: "message", label: "How can we help?", type: "textarea", required: true },
      ],
    }),
  },
  modules: {
    type: "modules",
    label: "Live data list",
    description: "Show records from one of your modules on the site",
    group: "Forms & data",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "subtitle", label: "Intro", type: "textarea" },
      { key: "moduleId", label: "Module", type: "module" },
      { key: "limit", label: "Maximum items", type: "select", options: [
        { value: "6", label: "6" }, { value: "9", label: "9" }, { value: "12", label: "12" }, { value: "24", label: "24" },
      ]},
    ],
    defaults: () => ({
      eyebrow: "Live listings", title: "Latest from our records",
      subtitle: "Managed from the dashboard and updated instantly.",
      moduleId: "", limit: "6",
    }),
  },
  rich: {
    type: "rich",
    label: "Text block",
    description: "A simple heading and paragraph, great for long text",
    group: "Content",
    fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "body", label: "Text", type: "textarea" },
      { key: "align", label: "Alignment", type: "select", options: [
        { value: "left", label: "Left" }, { value: "center", label: "Center" },
      ]},
    ],
    defaults: () => ({
      eyebrow: "", title: "A clear heading", align: "left",
      body: "Write a short paragraph here. Keep it simple and useful for your visitor.",
    }),
  },
};

export const SECTION_ORDER: SectionType[] = [
  "hero", "features", "split", "stats", "gallery", "list", "team",
  "testimonials", "faq", "cta", "contact", "modules", "rich",
];

export const FORM_FIELD_TYPES = [
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
  { value: "tel", label: "Phone" },
  { value: "date", label: "Date" },
  { value: "number", label: "Number" },
  { value: "textarea", label: "Long text" },
];

let counter = 0;
export function newSectionId(): string {
  counter += 1;
  return `s${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

export function createSection(type: SectionType): Section {
  return { id: newSectionId(), type, props: SECTION_DEFS[type].defaults() };
}

export function normalizeSection(raw: any): Section {
  const type: SectionType = raw?.type in SECTION_DEFS ? raw.type : "rich";
  const def = SECTION_DEFS[type];
  return {
    id: typeof raw?.id === "string" ? raw.id : newSectionId(),
    type,
    variant: ["default", "surface", "ink", "brand"].includes(raw?.variant) ? raw.variant : "default",
    hidden: !!raw?.hidden,
    props: { ...def.defaults(), ...(raw?.props ?? {}) },
  };
}
