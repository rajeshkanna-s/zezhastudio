import { CATALOG_CATEGORIES } from "./catalog";

export type FontKey = "fraunces" | "playfair" | "space" | "dm" | "manrope";

export const FONTS: Record<FontKey, { label: string; stack: string; kind: "serif" | "sans" }> = {
  fraunces: { label: "Fraunces", stack: "'Fraunces Variable', Georgia, 'Times New Roman', serif", kind: "serif" },
  playfair: { label: "Playfair Display", stack: "'Playfair Display Variable', Georgia, serif", kind: "serif" },
  space: { label: "Space Grotesk", stack: "'Space Grotesk Variable', 'Segoe UI', system-ui, sans-serif", kind: "sans" },
  dm: { label: "DM Sans", stack: "'DM Sans Variable', 'Segoe UI', system-ui, sans-serif", kind: "sans" },
  manrope: { label: "Manrope", stack: "'Manrope Variable', 'Segoe UI', system-ui, sans-serif", kind: "sans" },
};

export type RadiusKey = "none" | "sm" | "md" | "lg" | "xl";

export const RADII: Record<RadiusKey, { label: string; value: string }> = {
  none: { label: "Sharp", value: "0px" },
  sm: { label: "Subtle", value: "6px" },
  md: { label: "Soft", value: "12px" },
  lg: { label: "Rounded", value: "20px" },
  xl: { label: "Pill", value: "32px" },
};

export type DesignStyleKey =
  | "classic"
  | "modern"
  | "bold"
  | "luxe"
  | "fresh"
  | "editorial"
  | "coastal"
  | "minimal"
  | "premier"
  | "noir";

export const DESIGN_STYLES: Record<DesignStyleKey, { label: string; header: "atelier" | "masthead" | "glass" | "statement" | "hairline"; footer: "monumental" | "obsidian" | "editorial" | "coastal" }> = {
  classic: { label: "Classic Atelier", header: "hairline", footer: "editorial" },
  modern: { label: "Modern Glass", header: "glass", footer: "obsidian" },
  bold: { label: "Bold Statement", header: "statement", footer: "obsidian" },
  luxe: { label: "Signature Luxe", header: "atelier", footer: "monumental" },
  fresh: { label: "Fresh Botanical", header: "statement", footer: "coastal" },
  editorial: { label: "Editorial Press", header: "masthead", footer: "monumental" },
  coastal: { label: "Coastal Resort", header: "glass", footer: "coastal" },
  minimal: { label: "Quiet Minimal", header: "hairline", footer: "editorial" },
  premier: { label: "Premier Estate", header: "atelier", footer: "obsidian" },
  noir: { label: "Noir Prestige", header: "atelier", footer: "monumental" },
};

export interface Theme {
  primary: string;
  primaryInk: string;
  accent: string;
  background: string;
  surface: string;
  ink: string;
  muted: string;
  headingFont: FontKey;
  bodyFont: FontKey;
  radius: RadiusKey;
  dark: boolean;
  designStyle?: DesignStyleKey;
}

export type SectionType =
  | "hero"
  | "features"
  | "split"
  | "stats"
  | "gallery"
  | "list"
  | "team"
  | "testimonials"
  | "faq"
  | "cta"
  | "contact"
  | "modules"
  | "rich";

export type SectionVariant = "default" | "surface" | "ink" | "brand";

export interface Section {
  id: string;
  type: SectionType;
  variant?: SectionVariant;
  hidden?: boolean;
  props: Record<string, any>;
}

export interface TemplatePage {
  title: string;
  slug: string;
  isHome?: boolean;
  sections: Section[];
}

export interface TemplateDef {
  id: string;
  category: string;
  categoryLabel: string;
  name: string;
  tagline: string;
  description: string;
  theme: Theme;
  pages: TemplatePage[];
  featuredImage: string;
}

export interface CategoryDef {
  id: string;
  label: string;
  blurb: string;
  image: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: "hospital", label: "Hospital & Clinic", blurb: "Doctors, departments, appointments", image: "/stock/hospital-hero.jpg" },
  { id: "restaurant", label: "Restaurant & Cafe", blurb: "Menus, reservations, stories", image: "/stock/restaurant-hero.jpg" },
  { id: "school", label: "School & Academy", blurb: "Programmes, admissions, campus life", image: "/stock/school-hero.jpg" },
  { id: "realestate", label: "Real Estate", blurb: "Listings, projects, site visits", image: "/stock/estate-hero.jpg" },
  { id: "auto", label: "Automobile Showroom", blurb: "Models, test drives, service", image: "/stock/auto-hero.jpg" },
  ...CATALOG_CATEGORIES,
];

export interface TenantRow {
  id: number;
  owner_id: number;
  name: string;
  slug: string;
  category: string;
  template_id: string;
  tagline: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  theme: string;
  status: string;
  created_at: string;
}

export interface PageRow {
  id: number;
  tenant_id: number;
  title: string;
  slug: string;
  is_home: number;
  sort: number;
  sections: string;
  updated_at: string;
}

export interface PublicationRow {
  id: number;
  tenant_id: number;
  version: number;
  note: string | null;
  snapshot: string;
  created_at: string;
}

export interface SiteSnapshot {
  theme: Theme;
  pages: Array<{ title: string; slug: string; isHome: boolean; sort: number; sections: Section[] }>;
}

export interface EnquiryRow {
  id: number;
  tenant_id: number;
  form_name: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  data: string;
  page_slug: string | null;
  status: "new" | "contacted" | "closed";
  created_at: string;
}

export interface ModuleRow {
  id: number;
  tenant_id: number;
  name: string;
  singular: string | null;
  description: string | null;
  created_at: string;
}

export interface ModuleFieldRow {
  id: number;
  module_id: number;
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "tel" | "email" | "date" | "select" | "checkbox";
  required: number;
  options: string | null;
  sort: number;
}

export interface WorkflowRow {
  id: number;
  tenant_id: number;
  name: string;
  trigger_type: "form_submitted" | "record_created";
  action_type: "notify" | "webhook" | "auto_close_enquiry";
  config: string;
  enabled: number;
  created_at: string;
}

export interface WorkflowRunRow {
  id: number;
  tenant_id: number;
  workflow_id: number | null;
  workflow_name: string | null;
  status: "success" | "failed" | "skipped";
  detail: string | null;
  created_at: string;
}
