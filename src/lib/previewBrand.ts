import type { DesignStyleKey, TemplateDef } from "./types";
import { resolveDesignStyle } from "./theme";
import { slugify } from "./utils";

export interface PreviewBrandDetails {
  name: string;
  slug: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  location: string;
  categoryLabel: string;
  designStyle: DesignStyleKey;
  established: string;
  rating: string;
}

const NEIGHBOURHOODS = [
  { area: "Indiranagar", city: "Bengaluru", street: "100 Feet Road", pin: "560038", code: "80 4123" },
  { area: "Lavelle Road", city: "Bengaluru", street: "Residency Cross", pin: "560001", code: "80 4290" },
  { area: "Koramangala", city: "Bengaluru", street: "4th Block Avenue", pin: "560034", code: "80 4188" },
  { area: "Jubilee Hills", city: "Hyderabad", street: "Road No. 36", pin: "500033", code: "40 2355" },
  { area: "Bandra West", city: "Mumbai", street: "Pali Hill Promenade", pin: "400050", code: "22 2600" },
  { area: "Defence Colony", city: "New Delhi", street: "Main Market", pin: "110024", code: "11 4162" },
];

const HOURS_BY_CATEGORY: Record<string, string> = {
  hospital: "24×7 Emergency · OPD 8:00 am – 9:00 pm",
  dental: "Mon – Sat · 9:30 am – 8:00 pm",
  physio: "Mon – Sat · 8:00 am – 7:30 pm",
  pharmacy: "Open Daily · 7:30 am – 11:00 pm",
  restaurant: "Tue – Sun · 12:00 pm – 11:30 pm",
  cafe: "Open Daily · 8:00 am – 10:30 pm",
  bakery: "Open Daily · 7:30 am – 9:00 pm",
  hotel: "24×7 Concierge & Check-in",
  spa: "Open Daily · 10:00 am – 9:00 pm",
  salon: "Tue – Sun · 10:00 am – 8:30 pm",
  gym: "Open Daily · 5:30 am – 10:30 pm",
  yoga: "Mon – Sun · 6:00 am – 8:30 pm",
  auto: "Mon – Sun · 9:30 am – 7:30 pm",
  school: "Mon – Fri · 8:00 am – 3:30 pm",
  realestate: "Mon – Sun · 9:30 am – 7:00 pm",
  law: "Mon – Sat · 9:30 am – 6:30 pm",
  accounting: "Mon – Sat · 9:30 am – 6:30 pm",
  consulting: "Mon – Fri · 9:00 am – 6:30 pm",
  architecture: "Mon – Sat · 10:00 am – 6:30 pm",
  interior: "Mon – Sat · 10:00 am – 7:00 pm",
};

function hashText(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

const FLAGSHIP_BRANDS: Record<string, Partial<PreviewBrandDetails>> = {
  "saffron-table": {
    location: "Indiranagar, Bengaluru",
    address: "12, 100 Feet Road, Indiranagar, Bengaluru 560038",
    phone: "+91 80 4123 7788",
    email: "hello@saffrontable.in",
    hours: "Tue – Sun · 12:00 pm – 11:30 pm",
    established: "Est. 2012",
    rating: "4.7/5",
  },
  "midnight-bistro": {
    location: "Church Street, Bengaluru",
    address: "42, Church Street, Shanthala Nagar, Bengaluru 560001",
    phone: "+91 80 4199 8822",
    email: "reservations@midnightbistro.in",
    hours: "Tue – Sun · 6:00 pm – 1:00 am",
    established: "Est. 2016",
    rating: "4.9/5",
  },
  carefirst: {
    location: "Marathahalli, Bengaluru",
    address: "45, Outer Ring Road, Marathahalli, Bengaluru 560037",
    phone: "+91 80 4000 1234",
    email: "care@carefirst.in",
    hours: "24×7 Emergency · OPD 8:00 am – 9:00 pm",
    established: "Est. 2004",
    rating: "4.8/5",
  },
  medicore: {
    location: "Whitefield, Bengaluru",
    address: "18, ITPL Main Road, Whitefield, Bengaluru 560066",
    phone: "+91 80 4210 9000",
    email: "concierge@medicore.in",
    hours: "24×7 Emergency & Critical Care",
    established: "Est. 2009",
    rating: "4.8/5",
  },
};

export function previewBrandFor(tpl: TemplateDef): PreviewBrandDetails {
  const h = hashText(tpl.id);
  const loc = NEIGHBOURHOODS[h % NEIGHBOURHOODS.length];
  const domain = slugify(tpl.name).replace(/-/g, "") || "studio";
  const last4 = String(1040 + (h % 8800)).padStart(4, "0");
  const num = 12 + (h % 84);
  const estYear = 1998 + (h % 21);
  const ratingVal = (4.7 + ((h % 3) * 0.1)).toFixed(1);
  const override = FLAGSHIP_BRANDS[tpl.id] ?? {};
  return {
    name: tpl.name,
    slug: "preview",
    tagline: tpl.tagline,
    phone: `+91 ${loc.code} ${last4}`,
    email: `concierge@${domain}.in`,
    address: `${num}, ${loc.street}, ${loc.area}, ${loc.city} ${loc.pin}`,
    hours: HOURS_BY_CATEGORY[tpl.category] ?? "Mon – Sat · 9:30 am – 7:30 pm",
    location: `${loc.area}, ${loc.city}`,
    categoryLabel: tpl.categoryLabel,
    designStyle: resolveDesignStyle(tpl.theme, tpl.id),
    established: `Est. ${estYear}`,
    rating: `${ratingVal}/5`,
    ...override,
  };
}
