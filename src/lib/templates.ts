import { generateCatalogTemplates, generatedStarterModules } from "./catalog";
import { SECTION_DEFS } from "./sections";
import type { Section, SectionType, SectionVariant, TemplateDef, Theme } from "./types";

let counter = 0;

function S(type: SectionType, props: Record<string, any> = {}, variant: SectionVariant = "default"): Section {
  counter += 1;
  return {
    id: `tpl-${counter}-${type}`,
    type,
    variant,
    props: { ...SECTION_DEFS[type].defaults(), ...props },
  };
}

function theme(t: Partial<Theme> & Pick<Theme, "primary" | "background" | "surface" | "ink" | "headingFont">): Theme {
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

const contactFields = (extra: Array<{ key: string; label: string; type: string; required?: boolean }>) => [
  { key: "name", label: "Full name", type: "text", required: true },
  { key: "phone", label: "Phone", type: "tel", required: true },
  { key: "email", label: "Email", type: "email", required: false },
  ...extra,
  { key: "message", label: "Message", type: "textarea", required: false },
];

const CONTACT_FAQ = [
  { q: "How quickly will you reply?", a: "We answer every enquiry within one working day. For urgent needs, call us directly." },
  { q: "Can I visit in person?", a: "Yes. Our address and opening hours are listed beside the form." },
  { q: "Do you take bookings online?", a: "Send the form and our team will confirm your slot by phone or email." },
];

function contactPage(opts: { title: string; text: string; formName: string; fields: any[]; buttonLabel: string; successText: string }) {
  return {
    title: "Contact",
    slug: "contact",
    sections: [
      S("contact", {
        eyebrow: "Get in touch",
        title: opts.title,
        text: opts.text,
        formName: opts.formName,
        fields: opts.fields,
        buttonLabel: opts.buttonLabel,
        successText: opts.successText,
      }),
      S("faq", { eyebrow: "Good to know", title: "Before you ask", items: CONTACT_FAQ }, "surface"),
    ],
  };
}

function hospitalTemplates(): TemplateDef[] {
  const departments = [
    { icon: "heart-pulse", title: "Cardiology", text: "Heart screenings, angiography and post-operative rehabilitation." },
    { icon: "stethoscope", title: "General Medicine", text: "Everyday illness, diabetes and blood pressure management." },
    { icon: "users", title: "Paediatrics", text: "Vaccinations, growth check-ups and gentle care for children." },
    { icon: "shield-check", title: "Orthopaedics", text: "Joint replacement, sports injuries and physiotherapy." },
    { icon: "clock", title: "24×7 Emergency", text: "A trained trauma team and nine ambulances ready round the clock." },
    { icon: "leaf", title: "Preventive Health", text: "Full-body health packages and annual wellness plans." },
  ];

  const carefirst: TemplateDef = {
    id: "carefirst",
    category: "hospital",
    categoryLabel: "Hospital & Clinic",
    name: "CareFirst Hospital",
    tagline: "Multispeciality care with a human touch",
    description: "A calm, trustworthy site for hospitals and clinics — departments, doctors, appointments.",
    featuredImage: "/stock/hospital-hero.jpg",
    theme: theme({ primary: "#0b7772", accent: "#e8a52c", background: "#ffffff", surface: "#eef7f5", ink: "#11211f", muted: "#566b67", headingFont: "fraunces", radius: "lg", designStyle: "classic" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "split", eyebrow: "CareFirst Hospital · Since 2004",
            title: "Expert care, close to home.",
            subtitle: "24×7 emergency care, 30+ specialists and modern diagnostics — all under one roof in Bengaluru.",
            primaryLabel: "Book an appointment", primaryHref: "contact",
            secondaryLabel: "Explore departments", secondaryHref: "departments",
            image: "/stock/hospital-hero.jpg",
          }),
          S("stats", { items: [
            { value: "24/7", label: "Emergency & ambulance" },
            { value: "30+", label: "Specialist doctors" },
            { value: "50k+", label: "Patients cared for" },
            { value: "12", label: "Departments" },
          ] }, "brand"),
          S("features", {
            eyebrow: "Departments", title: "Care for every stage of life",
            subtitle: "From routine check-ups to complex procedures, our specialists work together on one treatment plan.",
            columns: "3", items: departments,
          }),
          S("split", {
            eyebrow: "Why families choose us", title: "Modern medicine, delivered kindly",
            body: "Our doctors take time to listen. Every patient leaves with a clear diagnosis, a written care plan and a single point of contact for follow-ups.",
            bullets: "NABH-accredited hospital\nCashless insurance with 30+ providers\nSame-day lab and imaging reports\nMultilingual patient support desk",
            image: "/stock/hospital-team.jpg", flip: true,
            ctaLabel: "Meet our doctors", ctaHref: "about",
          }, "surface"),
          S("testimonials", {
            eyebrow: "Patient stories", title: "Words from our patients",
            items: [
              { quote: "The emergency team acted within minutes. I will always be grateful to Dr. Rao and her staff.", name: "Lakshmi N.", role: "Cardiac patient" },
              { quote: "Clean, calm and never rushed. The nurses explained every medicine to my mother in Kannada.", name: "Imran S.", role: "Patient's son" },
              { quote: "Booked an appointment online at 9 pm and saw the specialist at 10 am the next day.", name: "Deepa R.", role: "Bengaluru" },
            ],
          }),
          S("cta", {
            title: "Book an appointment",
            text: "Call our front desk or send an enquiry — we usually confirm slots within two hours.",
            buttonLabel: "Request appointment", buttonHref: "contact",
          }, "ink"),
        ],
      },
      {
        title: "Departments", slug: "departments",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Departments",
            title: "Specialised care, all under one roof",
            subtitle: "Twelve departments, one medical records system and a team that talks to each other.",
            primaryLabel: "Book an appointment", primaryHref: "contact", secondaryLabel: "", image: "/stock/hospital-hero.jpg",
          }),
          S("features", { eyebrow: "Our specialities", title: "Centres of care", subtitle: "", columns: "2", items: departments }),
          S("modules", {
            eyebrow: "Our doctors", title: "Meet the specialists",
            subtitle: "Consultation timings and fees are shown below. Call us to book with a specific doctor.",
            moduleId: "", limit: "6",
          }, "surface"),
          S("faq", {
            eyebrow: "Visiting us", title: "Visiting hours & insurance",
            items: [
              { q: "What are the visiting hours?", a: "General wards: 10 am – 12 pm and 5 pm – 7 pm. ICU visiting is limited to one attendant at a time." },
              { q: "Do you accept insurance?", a: "Yes — cashless treatment is available with 30+ insurers. Bring your policy card and a photo ID." },
              { q: "Where do I park?", a: "Free basement parking for visitors, with wheelchair access near the main entrance." },
            ],
          }),
          S("cta", {
            title: "Not sure which department you need?",
            text: "Our front desk will guide you to the right specialist in one call.",
            buttonLabel: "Talk to us", buttonHref: "contact",
          }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About CareFirst",
            title: "Twenty years of caring for Bengaluru",
            subtitle: "What started as a 20-bed nursing home is now a 180-bed multispeciality hospital — still family-run.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "Grown by word of mouth",
            body: "CareFirst opened in 2004 with one promise: treat every patient the way we would want our own family treated. Today our 30 specialists cover twelve departments, but the promise has not changed.",
            bullets: "180 inpatient beds\nNABH accreditation since 2014\nCommunity health camps every month\nFree follow-up reviews for seven days",
            image: "/stock/hospital-hero.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }),
          S("stats", { items: [
            { value: "2004", label: "Year founded" },
            { value: "180", label: "Inpatient beds" },
            { value: "30+", label: "Specialists" },
            { value: "98%", label: "Patient satisfaction" },
          ] }, "surface"),
          S("team", {
            eyebrow: "Leadership", title: "The doctors leading CareFirst",
            members: [
              { name: "Dr. Ananya Rao", role: "Medical Director · Cardiology", text: "Twenty years in interventional cardiology and a calm bedside manner patients remember.", image: "" },
              { name: "Dr. Vikram Shetty", role: "Head of Surgery", text: "Leads our minimally invasive surgery programme and teaching academy.", image: "" },
              { name: "Dr. Farah Ansari", role: "Head of Paediatrics", text: "A special interest in newborn care and childhood asthma.", image: "" },
            ],
          }),
          S("gallery", {
            eyebrow: "Our hospital", title: "Inside CareFirst", subtitle: "Designed to feel less like a hospital and more like a place to heal.",
            images: [
              { url: "/stock/hospital-hero.jpg", caption: "The new outpatient block" },
              { url: "/stock/hospital-team.jpg", caption: "Our surgical team at work" },
            ],
          }),
          S("cta", { title: "Come see us", text: "Walk in for a health check or book a consultation online.", buttonLabel: "Book an appointment", buttonHref: "contact" }, "ink"),
        ],
      },
      contactPage({
        title: "Request an appointment", text: "Tell us who needs care and when. Our front desk will call you to confirm.",
        formName: "Appointment request",
        fields: contactFields([
          { key: "department", label: "Department", type: "text" },
          { key: "preferred_date", label: "Preferred date", type: "date" },
        ]),
        buttonLabel: "Request appointment",
        successText: "Thank you — our front desk will call you within two hours to confirm your appointment.",
      }),
    ],
  };

  const medicore: TemplateDef = {
    id: "medicore",
    category: "hospital",
    categoryLabel: "Hospital & Clinic",
    name: "MediCore Hospital",
    tagline: "Advanced medicine, delivered with empathy",
    description: "A confident, specialist-led design for multi-speciality hospitals and tertiary care centres.",
    featuredImage: "/stock/hospital-team.jpg",
    theme: theme({ primary: "#17356f", primaryInk: "#ffffff", accent: "#2f9bd6", background: "#f5f7fb", surface: "#ffffff", ink: "#0e1b36", muted: "#58657e", headingFont: "playfair", bodyFont: "manrope", radius: "sm", designStyle: "editorial" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "overlay", eyebrow: "MediCore Hospital · Whitefield",
            title: "Advanced medicine. Everyday empathy.",
            subtitle: "A 200-bed tertiary care hospital with robotic surgery, a stroke-ready neuro unit and a 24×7 heart command centre.",
            primaryLabel: "Book a consultation", primaryHref: "contact",
            secondaryLabel: "Our specialities", secondaryHref: "specialities",
            image: "/stock/hospital-hero.jpg",
          }),
          S("features", {
            eyebrow: "Centres of excellence", title: "Sub-specialist care, 24 hours a day",
            subtitle: "Eight dedicated centres with senior consultants on call around the clock.",
            columns: "4",
            items: [
              { icon: "sparkles", title: "Robotic Surgery", text: "Keyhole procedures with faster recovery and smaller scars." },
              { icon: "heart-pulse", title: "Heart Command", text: "Door-to-balloon in under 60 minutes, every day of the year." },
              { icon: "shield-check", title: "Neuro Sciences", text: "Stroke-ready unit with 24×7 CT, MRI and thrombectomy." },
              { icon: "award", title: "Oncology", text: "Medical and surgical oncology with tumour board reviews." },
              { icon: "clock", title: "Critical Care", text: "40 ICU beds with intensivist-led teams and isolation rooms." },
              { icon: "stethoscope", title: "Diagnostics", text: "NABL lab and imaging with same-day digital reports." },
              { icon: "users", title: "Maternity", text: "Birthing suites, level-III NICU and lactation support." },
              { icon: "flame", title: "Emergency", text: "Triage in under five minutes with on-site trauma bay." },
            ],
          }),
          S("split", {
            eyebrow: "The MediCore difference", title: "One team around every patient",
            body: "Complex conditions need more than one specialist. Our multidisciplinary boards meet every morning to review inpatients and agree on the next step in care — together.",
            bullets: "Single point of contact for every admission\nDigital records shared across departments\nSecond-opinion clinic every Wednesday\nInternational patient desk",
            image: "/stock/hospital-team.jpg", flip: false, ctaLabel: "Explore specialities", ctaHref: "specialities",
          }, "surface"),
          S("stats", { items: [
            { value: "200", label: "Inpatient beds" },
            { value: "40", label: "ICU beds" },
            { value: "60+", label: "Consultants" },
            { value: "18", label: "Years of service" },
          ] }, "brand"),
          S("testimonials", {
            eyebrow: "Patient voices", title: "Trusted by families across the city",
            items: [
              { quote: "My father's angioplasty was completed within the hour. The team explained every step calmly.", name: "Suresh B.", role: "Cardiac patient's family" },
              { quote: "The maternity team made my first delivery feel safe and celebrated. I still get follow-up calls.", name: "Ayesha F.", role: "Maternity patient" },
              { quote: "Clear estimates before admission and no surprise bills. Rare and appreciated.", name: "Mohan T.", role: "Orthopaedic patient" },
            ],
          }),
          S("cta", { title: "Book a consultation", text: "Our care coordinators will match you with the right consultant and confirm your slot today.", buttonLabel: "Book now", buttonHref: "contact" }, "ink"),
        ],
      },
      {
        title: "Specialities", slug: "specialities",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Specialities",
            title: "Dedicated centres, senior consultants",
            subtitle: "Each centre has its own ward, nursing team and consultant leadership.",
            primaryLabel: "Book a consultation", primaryHref: "contact", secondaryLabel: "", image: "/stock/hospital-hero.jpg",
          }),
          S("features", {
            eyebrow: "Explore", title: "Our specialities", subtitle: "", columns: "2",
            items: [
              { icon: "heart-pulse", title: "Cardiac Sciences", text: "Cath lab, heart failure clinic and cardiac rehabilitation." },
              { icon: "shield-check", title: "Neuro Sciences", text: "Stroke unit, epilepsy clinic and interventional neuroradiology." },
              { icon: "award", title: "Oncology", text: "Chemo day-care, surgical oncology and palliative care." },
              { icon: "sparkles", title: "Surgical Sciences", text: "Robotic, laparoscopic and day-care surgery across eight specialities." },
              { icon: "users", title: "Women & Child", text: "Maternity, fertility, paediatric surgery and NICU." },
              { icon: "clock", title: "Emergency & Trauma", text: "Triage, trauma bay, ambulance network and burns care." },
            ],
          }),
          S("modules", {
            eyebrow: "Consultants", title: "Meet our doctors",
            subtitle: "Consultation days and fees at a glance. Call to confirm availability.",
            moduleId: "", limit: "6",
          }, "surface"),
          S("faq", {
            eyebrow: "Planning a visit", title: "Common questions",
            items: [
              { q: "How do I get a second opinion?", a: "Send us your reports through the contact form. Our second-opinion clinic replies within two working days." },
              { q: "Is cashless insurance accepted?", a: "Yes. Our insurance desk can pre-authorise with most major providers." },
              { q: "Can I choose my consultant?", a: "Absolutely. Mention the doctor's name when you book and we will confirm their next available slot." },
            ],
          }),
          S("cta", { title: "Speak to a care coordinator", text: "We will help you choose the right speciality and consultant.", buttonLabel: "Contact us", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About MediCore",
            title: "Tertiary care with a community heart",
            subtitle: "Built in 2008 as a cardiac centre, MediCore is now a 200-bed quaternary care hospital in Whitefield.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Who we are", title: "Where complex cases get a clear plan",
            body: "Our multidisciplinary model brings together surgeons, physicians, nurses and rehabilitation therapists around each patient. We audit our outcomes every quarter and publish them openly.",
            bullets: "200 beds and 40 critical-care beds\nNABH and NABL accredited\nQuarterly public outcome reports\nFree community health camps",
            image: "/stock/hospital-hero.jpg", flip: true, ctaLabel: "", ctaHref: "",
          }),
          S("stats", { items: [
            { value: "2008", label: "Year founded" },
            { value: "60+", label: "Consultants" },
            { value: "12k+", label: "Surgeries a year" },
            { value: "4.8★", label: "Average patient rating" },
          ] }, "surface"),
          S("team", {
            eyebrow: "Leadership", title: "Senior consultants",
            members: [
              { name: "Dr. Karthik Menon", role: "Chief Medical Officer", text: "Cardiologist with 22 years of experience and a focus on preventive heart care.", image: "" },
              { name: "Dr. Ritika Sharma", role: "Director, Neuro Sciences", text: "Leads the stroke-ready unit and a national stroke awareness programme.", image: "" },
              { name: "Dr. Joseph Varghese", role: "Director, Surgical Sciences", text: "Pioneer of our robotic surgery programme and surgical training academy.", image: "" },
            ],
          }),
          S("gallery", {
            eyebrow: "Our campus", title: "A place built for recovery",
            images: [
              { url: "/stock/hospital-hero.jpg", caption: "Main block, Whitefield" },
              { url: "/stock/hospital-team.jpg", caption: "Operating theatre, surgical sciences" },
            ],
          }),
          S("cta", { title: "Visit MediCore", text: "Book a consultation or tour our facilities.", buttonLabel: "Book a consultation", buttonHref: "contact" }, "ink"),
        ],
      },
      contactPage({
        title: "Book a consultation", text: "Share a few details and a care coordinator will call you back today.",
        formName: "Consultation request",
        fields: contactFields([
          { key: "speciality", label: "Speciality", type: "text" },
          { key: "preferred_date", label: "Preferred date", type: "date" },
        ]),
        buttonLabel: "Request consultation",
        successText: "Thank you. A care coordinator will call you shortly to confirm your consultation.",
      }),
    ],
  };

  return [carefirst, medicore];
}

function restaurantTemplates(): TemplateDef[] {
  const saffron: TemplateDef = {
    id: "saffron-table",
    category: "restaurant",
    categoryLabel: "Restaurant & Cafe",
    name: "Saffron Table",
    tagline: "Regional Indian kitchen, cooked over fire",
    description: "A warm, editorial template with menu, gallery and table reservations.",
    featuredImage: "/stock/restaurant-food.jpg",
    theme: theme({ primary: "#b5461f", primaryInk: "#ffffff", accent: "#e0a638", background: "#fbf5ec", surface: "#f3e8d7", ink: "#2b1a12", muted: "#7a665c", headingFont: "fraunces", radius: "lg", designStyle: "luxe" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "split", eyebrow: "Saffron Table · Indiranagar",
            title: "Slow-cooked Indian classics, served with warmth.",
            subtitle: "A family kitchen celebrating recipes from across the subcontinent — wood-fired tandoor, stone-ground masalas and produce from local farms.",
            primaryLabel: "Reserve a table", primaryHref: "contact",
            secondaryLabel: "See the menu", secondaryHref: "menu",
            image: "/stock/restaurant-hero.jpg",
          }),
          S("stats", { items: [
            { value: "2012", label: "Serving since" },
            { value: "40+", label: "Family recipes" },
            { value: "4.7★", label: "Guest rating" },
            { value: "2", label: "Dining floors" },
          ] }, "surface"),
          S("features", {
            eyebrow: "What makes a meal here", title: "Cooked the long way round",
            subtitle: "No shortcuts, no artificial colours — just patience, spice and a hot tandoor.",
            columns: "3",
            items: [
              { icon: "flame", title: "Wood-fired tandoor", text: "Charcoal-fired breads and kebabs, straight from the clay oven." },
              { icon: "utensils", title: "Family recipes", text: "Dishes carried down from our grandmothers' kitchens in Kerala, Rajasthan and Awadh." },
              { icon: "leaf", title: "Farm-fresh produce", text: "Seasonal vegetables from two farms on the city outskirts." },
            ],
          }),
          S("list", {
            eyebrow: "Menu highlights", title: "Guest favourites",
            subtitle: "A taste of what is cooking this season.",
            items: [
              { name: "Kerala fish curry", desc: "Coconut, raw mango and curry leaf with appam", price: "₹520", tag: "Chef's pick" },
              { name: "Lucknowi biryani", desc: "Slow-cooked mutton, saffron and kewra", price: "₹460", tag: "Popular" },
              { name: "Dal baati churma", desc: "Rajasthani classic with ghee and jaggery", price: "₹380", tag: "" },
              { name: "Paan kulfi", desc: "Betel leaf, fennel and rose", price: "₹220", tag: "" },
            ],
          }, "surface"),
          S("split", {
            eyebrow: "Our story", title: "From our family to your table",
            body: "Saffron Table began as a Sunday lunch in our grandmother's dining room. Today we cook those same recipes for two floors of friends — still grinding masalas every morning and still saving you the last bite.",
            bullets: "Vegetarian and vegan options clearly marked\nNo artificial colours or MSG\nPrivate dining room for 20 guests",
            image: "/stock/restaurant-food.jpg", flip: true, ctaLabel: "Book a table", ctaHref: "contact",
          }),
          S("gallery", {
            eyebrow: "A look inside", title: "Dining at Saffron Table",
            subtitle: "Warm lamps, brass thalis and the smell of fresh naan.",
            images: [
              { url: "/stock/restaurant-hero.jpg", caption: "The main dining room" },
              { url: "/stock/restaurant-food.jpg", caption: "A festive thali spread" },
              { url: "/stock/restaurant-2.jpg", caption: "The upstairs terrace" },
            ],
          }),
          S("testimonials", {
            eyebrow: "Kind words", title: "What our guests say",
            items: [
              { quote: "The fish curry took me straight back to my mother's kitchen. We stayed three hours and nobody rushed us.", name: "Anitha K.", role: "Bengaluru" },
              { quote: "Best biryani in Indiranagar, and the staff remembered our table and our order from last month.", name: "Rahul V.", role: "Regular guest" },
              { quote: "We celebrated my parents' anniversary here. They set the table with flowers and a hand-written note.", name: "Sneha P.", role: "Family celebration" },
            ],
          }),
          S("cta", { title: "Join us for dinner tonight", text: "Walk-ins are welcome, but a table is never guaranteed after 7 pm. Book ahead in seconds.", buttonLabel: "Reserve a table", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "Menu", slug: "menu",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Menu",
            title: "Cooked fresh, every single day",
            subtitle: "Our menu changes slightly with the seasons. Ask your server about today's specials.",
            primaryLabel: "Reserve a table", primaryHref: "contact", secondaryLabel: "", image: "",
          }),
          S("list", {
            eyebrow: "Small plates", title: "To begin",
            items: [
              { name: "Dahi ke kebab", desc: "Hung curd, mint and green chilli", price: "₹290", tag: "" },
              { name: "Galouti kebab", desc: "Melt-in-mouth mutton on warm ulte tawa paratha", price: "₹420", tag: "Popular" },
              { name: "Tandoori broccoli", desc: "Charred florets, cashew cream and ajwain", price: "₹340", tag: "" },
              { name: "Amritsari kulcha bites", desc: "Crisp kulcha, spiced potato and white butter", price: "₹260", tag: "" },
            ],
          }),
          S("list", {
            eyebrow: "Mains", title: "From across India",
            items: [
              { name: "Kerala fish curry", desc: "Coconut, raw mango and curry leaf with appam", price: "₹520", tag: "Chef's pick" },
              { name: "Lucknowi biryani", desc: "Slow-cooked mutton, saffron and kewra", price: "₹460", tag: "Popular" },
              { name: "Dal baati churma", desc: "Rajasthani classic with ghee and jaggery", price: "₹380", tag: "" },
              { name: "Paneer makhani", desc: "Hand-churned butter, tomato and kasuri methi", price: "₹390", tag: "" },
              { name: "Laal maas", desc: "Fiery Rajasthani mutton with mathania chilli", price: "₹560", tag: "Spicy" },
            ],
          }, "surface"),
          S("list", {
            eyebrow: "Sweet & sip", title: "Desserts and drinks",
            items: [
              { name: "Paan kulfi", desc: "Betel leaf, fennel and rose", price: "₹220", tag: "" },
              { name: "Gulab jamun cheesecake", desc: "Our house fusion, served warm", price: "₹340", tag: "Popular" },
              { name: "Masala chai", desc: "Ginger, cardamom and a lot of love", price: "₹120", tag: "" },
            ],
          }),
          S("faq", {
            eyebrow: "Dietary notes", title: "Allergies & preferences",
            items: [
              { q: "Do you have vegetarian and vegan options?", a: "Yes — over half our menu is vegetarian and several dishes can be made vegan. Look for the green dot." },
              { q: "Can you adjust spice levels?", a: "Of course. Tell your server and the kitchen will dial the chilli up or down." },
              { q: "Do you cater for parties?", a: "We do. Our private room seats 20 and we offer set menus for groups." },
            ],
          }),
          S("cta", { title: "Hungry yet?", text: "Reserve a table and we will keep it warm for you.", buttonLabel: "Reserve a table", buttonHref: "contact" }, "ink"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About Saffron Table",
            title: "Our kitchen, our people",
            subtitle: "A small family restaurant with a big spice cupboard and an even bigger welcome.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "One recipe at a time",
            body: "In 2012 we opened with eight tables and one tandoor. Every dish on the menu comes from a family kitchen — our own or a guest's — cooked with masalas we grind each morning and vegetables we pick up from the farm on our way in.",
            bullets: "Masalas ground fresh every morning\nTwo farms supply our seasonal produce\nA trained and fairly paid kitchen team\nZero food waste kitchen since 2022",
            image: "/stock/restaurant-food.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }),
          S("team", {
            eyebrow: "The people behind the plates", title: "Meet the kitchen",
            members: [
              { name: "Chef Meera Iyer", role: "Head Chef & Co-founder", text: "Grew up in a Kerala kitchen and trained in Mumbai and Delhi. Meera writes every seasonal menu.", image: "" },
              { name: "Arjun Nair", role: "Tandoor Chef", text: "Has been tending our clay oven since day one. Ask him about the kulchas.", image: "" },
              { name: "Lakshmi Pillai", role: "Pastry Chef", text: "The mind behind the paan kulfi and our festival specials.", image: "" },
            ],
          }, "surface"),
          S("gallery", {
            eyebrow: "Gallery", title: "Moments at our table",
            images: [
              { url: "/stock/restaurant-hero.jpg", caption: "Evenings at the main dining room" },
              { url: "/stock/restaurant-food.jpg", caption: "A shared thali" },
            ],
          }),
          S("cta", { title: "Come share a meal", text: "We would love to host you.", buttonLabel: "Reserve a table", buttonHref: "contact" }, "brand"),
        ],
      },
      contactPage({
        title: "Reserve a table", text: "Tell us when you would like to join us and how many guests. We will confirm your table by phone.",
        formName: "Table reservation",
        fields: contactFields([
          { key: "date", label: "Date", type: "date" },
          { key: "guests", label: "Number of guests", type: "number" },
        ]),
        buttonLabel: "Request a table",
        successText: "Thank you! Your reservation request is in — we will call you to confirm your table.",
      }),
    ],
  };

  const midnight: TemplateDef = {
    id: "midnight-bistro",
    category: "restaurant",
    categoryLabel: "Restaurant & Cafe",
    name: "Midnight Bistro",
    tagline: "French-Indian plates, natural wine and late-night dessert",
    description: "A dark, candle-lit template for bistros, wine bars and evening dining.",
    featuredImage: "/stock/restaurant-hero.jpg",
    theme: theme({ primary: "#d4a24c", primaryInk: "#17140f", accent: "#e8c47a", background: "#111110", surface: "#1b1b18", ink: "#f4efe6", muted: "#a8a296", headingFont: "playfair", bodyFont: "manrope", radius: "sm", dark: true, designStyle: "noir" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "overlay", eyebrow: "Midnight Bistro · Church Street",
            title: "A table after dark.",
            subtitle: "A candle-lit neighbourhood bistro serving French-Indian plates, natural wines and late-night desserts until 1 am.",
            primaryLabel: "Reserve a table", primaryHref: "contact",
            secondaryLabel: "View the menu", secondaryHref: "menu",
            image: "/stock/restaurant-hero.jpg",
          }),
          S("features", {
            eyebrow: "The Midnight experience", title: "Small room, long evenings",
            subtitle: "Everything is made to order and meant to be shared.",
            columns: "4",
            items: [
              { icon: "flame", title: "Wood-fired plates", text: "Half the menu spends time over oak and charcoal." },
              { icon: "award", title: "Natural wines", text: "Small-batch bottles from France, Italy and Nashik." },
              { icon: "clock", title: "Open till 1 am", text: "The kitchen stays on for late shifts and slower nights." },
              { icon: "star", title: "Live jazz Fridays", text: "A trio plays from 9 pm — walk-ins for the bar welcome." },
            ],
          }, "surface"),
          S("list", {
            eyebrow: "Chef's tasting highlights", title: "From tonight's menu",
            subtitle: "Four plates we are known for.",
            items: [
              { name: "Charred corn riblets", desc: "Smoked chilli butter, lime, chaat masala", price: "₹340", tag: "" },
              { name: "Duck confit", desc: "Slow-cooked leg, orange-pink peppercorns, greens", price: "₹780", tag: "Chef's pick" },
              { name: "Truffle mushroom risotto", desc: "Arborio, aged parmesan, truffle oil", price: "₹640", tag: "Vegetarian" },
              { name: "Basque burnt cheesecake", desc: "Burnt top, soft centre, berry compote", price: "₹380", tag: "Popular" },
            ],
          }),
          S("split", {
            eyebrow: "Our story", title: "A little Paris, a little Bengaluru",
            body: "Midnight Bistro started as a five-table wine bar on a quiet side street. We cook classical French technique with the spices we grew up with — and we only turn the music down when the last table asks us to.",
            bullets: "Candle-lit dining room for 36 guests\nBar counter with 60 natural wines\nSeasonal menu every eight weeks",
            image: "/stock/restaurant-hero.jpg", flip: true, ctaLabel: "See the menu", ctaHref: "menu",
          }, "surface"),
          S("gallery", {
            eyebrow: "Gallery", title: "After dark",
            images: [
              { url: "/stock/restaurant-hero.jpg", caption: "The dining room at 9 pm" },
              { url: "/stock/restaurant-food.jpg", caption: "Plates for the table" },
            ],
          }),
          S("testimonials", {
            eyebrow: "Guest notes", title: "What people tell us",
            items: [
              { quote: "The duck confit and that burnt cheesecake — genuinely one of the best meals I have had this year.", name: "Karan D.", role: "Bengaluru" },
              { quote: "Perfect for a slow anniversary dinner. The music was low, the candles were real, and nobody rushed us.", name: "Roshan & Mira", role: "Anniversary dinner" },
              { quote: "The bar can make anything off-menu if you tell them what you like. Ask for the smoky zero-proof.", name: "Tanya S.", role: "Regular" },
            ],
          }, "surface"),
          S("cta", { title: "Book a quiet corner", text: "Tables open from 6 pm and the kitchen runs until 1 am.", buttonLabel: "Reserve a table", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "Menu", slug: "menu",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Menu",
            title: "Plates for the middle of the table",
            subtitle: "Our menu moves with the season. Here is what is on right now.",
            primaryLabel: "Reserve a table", primaryHref: "contact", secondaryLabel: "", image: "",
          }),
          S("list", {
            eyebrow: "To begin", title: "Small plates",
            items: [
              { name: "Charred corn riblets", desc: "Smoked chilli butter, lime, chaat masala", price: "₹340", tag: "" },
              { name: "Burrata & beetroot", desc: "Roasted beets, basil oil, toasted seeds", price: "₹480", tag: "" },
              { name: "Prawn balchão toast", desc: "Goan prawn pickle on brioche", price: "₹520", tag: "Popular" },
              { name: "Sourdough & whipped butter", desc: "Baked in-house every afternoon", price: "₹180", tag: "" },
            ],
          }),
          S("list", {
            eyebrow: "Mains", title: "Larger plates",
            items: [
              { name: "Duck confit", desc: "Slow-cooked leg, orange-pink peppercorns, greens", price: "₹780", tag: "Chef's pick" },
              { name: "Truffle mushroom risotto", desc: "Arborio, aged parmesan, truffle oil", price: "₹640", tag: "Vegetarian" },
              { name: "Kerala road biryani", desc: "Short-grain rice, slow lamb, fried shallots", price: "₹680", tag: "" },
              { name: "Charred cauliflower steak", desc: "Tahini, pomegranate, herb salad", price: "₹540", tag: "Vegan" },
            ],
          }, "surface"),
          S("list", {
            eyebrow: "Dessert & nightcaps", title: "Stay a little longer",
            items: [
              { name: "Basque burnt cheesecake", desc: "Burnt top, soft centre, berry compote", price: "₹380", tag: "Popular" },
              { name: "Tiramisu", desc: "Espresso, mascarpone, cocoa nibs", price: "₹360", tag: "" },
              { name: "Smoky zero-proof sour", desc: "Lapsang tea, citrus, aquafaba", price: "₹290", tag: "Zero-proof" },
              { name: "House spiced negroni", desc: "Gin, campari, vermouth, cardamom", price: "₹520", tag: "" },
            ],
          }),
          S("faq", {
            eyebrow: "Good to know", title: "Before you book",
            items: [
              { q: "Do you have vegetarian and vegan dishes?", a: "Yes — several small plates and mains are vegetarian or vegan and clearly marked on the menu." },
              { q: "Is there a dress code?", a: "No. Come as you are; most guests dress smart-casual in the evening." },
              { q: "Can you host a private dinner?", a: "We can reserve the whole dining room on Mondays for up to 36 guests. Enquire through the contact form." },
            ],
          }),
          S("cta", { title: "Save your seat", text: "Reserve a table for tonight or any evening this week.", buttonLabel: "Reserve a table", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About Midnight Bistro",
            title: "Where every evening slows down",
            subtitle: "A thirty-six seat bistro, a sixty-bottle wine list and a kitchen that refuses to hurry.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "Born after midnight",
            body: "Our founders met working late nights in a Paris kitchen. They brought home the technique — long reductions, patient sauces — and folded in the spices of home. Midnight Bistro opened in 2019 and has been a second living room for the neighbourhood ever since.",
            bullets: "Seasonal menu every eight weeks\nProduce from three local farms\nNatural wine list of 60 labels\nOpen Monday to Saturday, 6 pm – 1 am",
            image: "/stock/restaurant-hero.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }, "surface"),
          S("team", {
            eyebrow: "The team", title: "People in the kitchen and on the floor",
            members: [
              { name: "Chef Adrien Bose", role: "Executive Chef", text: "Trained in Lyon and Kolkata. Writes every seasonal menu by hand.", image: "" },
              { name: "Sana Qureshi", role: "Head Sommelier", text: "Curates the natural wine list and loves a surprising pairing.", image: "" },
              { name: "Lucas Fernandes", role: "Bar Manager", text: "Builds the cocktails and keeps the Friday jazz nights running.", image: "" },
            ],
          }),
          S("cta", { title: "We have kept a table for you", text: "Reserve online and we will confirm within the hour.", buttonLabel: "Reserve a table", buttonHref: "contact" }, "brand"),
        ],
      },
      contactPage({
        title: "Reserve a table", text: "Tell us when you would like to visit and how many guests. We will confirm by phone or email.",
        formName: "Dinner reservation",
        fields: contactFields([
          { key: "date", label: "Date", type: "date" },
          { key: "guests", label: "Number of guests", type: "number" },
        ]),
        buttonLabel: "Request a table",
        successText: "Thank you! Your request is with us — we will confirm your table within the hour.",
      }),
    ],
  };

  return [saffron, midnight];
}

function schoolTemplates(): TemplateDef[] {
  const brightpath: TemplateDef = {
    id: "brightpath",
    category: "school",
    categoryLabel: "School & Academy",
    name: "BrightPath Academy",
    tagline: "Curious minds. Confident futures.",
    description: "A friendly, structured template for schools — programmes, admissions and campus life.",
    featuredImage: "/stock/school-hero.jpg",
    theme: theme({ primary: "#1d3d8f", accent: "#f4b31a", background: "#fffdf4", surface: "#f5efdd", ink: "#17213a", muted: "#5c657d", headingFont: "fraunces", radius: "lg", designStyle: "fresh" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "split", eyebrow: "BrightPath Academy · CBSE · Est. 1998",
            title: "Curious minds. Confident futures.",
            subtitle: "A neighbourhood school for Nursery to Grade 12 where children learn by doing, asking questions and making friends for life.",
            primaryLabel: "Apply for admission", primaryHref: "contact",
            secondaryLabel: "Explore programmes", secondaryHref: "programmes",
            image: "/stock/school-hero.jpg",
          }),
          S("stats", { items: [
            { value: "1:14", label: "Teacher–student ratio" },
            { value: "98%", label: "Board pass rate, 2025" },
            { value: "30+", label: "Clubs & activities" },
            { value: "2.5", label: "Acres of green campus" },
          ] }, "surface"),
          S("features", {
            eyebrow: "Why BrightPath", title: "A school that knows every child's name",
            subtitle: "Small classes, caring teachers and plenty of room to explore.",
            columns: "3",
            items: [
              { icon: "book-open", title: "Inquiry-based classrooms", text: "Children learn by asking questions, working in groups and presenting their ideas." },
              { icon: "graduation-cap", title: "Strong foundations", text: "A CBSE curriculum with extra support in reading, writing and maths from the early years." },
              { icon: "award", title: "Sport and arts for all", text: "Every child plays a sport and picks an art form — not just the ones who are good at it." },
              { icon: "shield-check", title: "A safe, happy campus", text: "CCTV-covered grounds, trained counsellors and a strict anti-bullying policy." },
              { icon: "users", title: "Parents in the loop", text: "A weekly update from the class teacher and an open-door policy for parents." },
              { icon: "leaf", title: "Green learning", text: "Our organic garden and solar roof are part of the science curriculum." },
            ],
          }),
          S("split", {
            eyebrow: "Learning that sticks", title: "Classrooms that open outwards",
            body: "Our lessons regularly move to the laboratory, the sports field and the school garden. Children work on one long-term project each term — and present it to their families at the end.",
            bullets: "Science, robotics and maths labs\nMusic, dance and visual arts studios\nSwimming pool and athletics track\nSchool buses covering 22 routes",
            image: "/stock/school-campus.jpg", flip: true, ctaLabel: "See programmes", ctaHref: "programmes",
          }, "surface"),
          S("modules", {
            eyebrow: "Programmes", title: "From first steps to board exams",
            subtitle: "Each stage has its own rhythm and its own teachers. Find the right one for your child.",
            moduleId: "", limit: "6",
          }),
          S("gallery", {
            eyebrow: "Campus life", title: "A day at BrightPath",
            images: [
              { url: "/stock/school-hero.jpg", caption: "A lesson in progress" },
              { url: "/stock/school-campus.jpg", caption: "Our central corridor and lockers" },
            ],
          }),
          S("testimonials", {
            eyebrow: "From our parents", title: "Why families stay",
            items: [
              { quote: "My daughter used to be shy about speaking up. By the end of Grade 4 she was narrating the annual play.", name: "Meera J.", role: "Parent, Grade 4" },
              { quote: "The teachers actually call to tell you the good things too, not just the problems.", name: "Sandeep R.", role: "Parent, Grade 8" },
              { quote: "Both our children went through BrightPath and are doing well in college now. That says enough.", name: "Farida A.", role: "Alumni parent" },
            ],
          }),
          S("cta", { title: "Admissions open for 2026–27", text: "Come for a campus tour, meet the teachers and see a classroom in action.", buttonLabel: "Enquire about admission", buttonHref: "contact" }, "ink"),
        ],
      },
      {
        title: "Programmes", slug: "programmes",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Programmes",
            title: "Four stages, one journey",
            subtitle: "From pre-primary play to senior secondary specialisations, every stage builds on the last.",
            primaryLabel: "Enquire about admission", primaryHref: "contact", secondaryLabel: "", image: "/stock/school-hero.jpg",
          }),
          S("modules", {
            eyebrow: "Our stages", title: "Programmes at BrightPath",
            subtitle: "Grades, seats and fees for the coming academic year.",
            moduleId: "", limit: "6",
          }),
          S("features", {
            eyebrow: "Beyond academics", title: "Every child, every opportunity",
            subtitle: "", columns: "3",
            items: [
              { icon: "sparkles", title: "STEM & robotics lab", text: "Design thinking projects from Grade 4 onwards." },
              { icon: "book-open", title: "Library & reading", text: "18,000 titles and a weekly library period for every class." },
              { icon: "award", title: "Sports academy", text: "Coached football, basketball, cricket, swimming and athletics." },
              { icon: "star", title: "Performing arts", text: "Music rooms, a black-box theatre and annual productions." },
              { icon: "users", title: "Counselling", text: "Two full-time counsellors and a peer-mentoring programme." },
              { icon: "shield-check", title: "Safe transport", text: "GPS-tracked buses covering 22 routes across the city." },
            ],
          }, "surface"),
          S("faq", {
            eyebrow: "Admissions", title: "How admission works",
            items: [
              { q: "When do admissions open?", a: "Applications for 2026–27 are open from 1 October to 31 January. Late applications are considered if seats remain." },
              { q: "Is there an entrance test?", a: "For Grades 1–9 there is a friendly interaction and a basic assessment in English and maths. Pre-primary is observation-based only." },
              { q: "What documents are needed?", a: "Birth certificate, previous report card, transfer certificate and a photo ID of both parents." },
            ],
          }),
          S("cta", { title: "See the campus for yourself", text: "Campus tours run every Saturday morning at 9:30 am during admission season.", buttonLabel: "Book a campus tour", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About BrightPath",
            title: "Twenty-seven years of growing good humans",
            subtitle: "BrightPath Academy opened in 1998 with six classrooms and one belief — children learn best when they feel safe.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "Rooted in the neighbourhood",
            body: "We have grown from six classrooms to a Nursery–Grade 12 school, but we have stayed small where it matters: class sizes are capped at 32, and teachers stay with their cohort as long as they can. Many of our students are the children of former students — the best review we could ask for.",
            bullets: "Nursery to Grade 12, CBSE affiliated\nMaximum of 32 children per class\nTeachers average nine years at the school\nAlumni mentorship programme",
            image: "/stock/school-campus.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }),
          S("stats", { items: [
            { value: "1998", label: "Year founded" },
            { value: "1,450", label: "Students" },
            { value: "96", label: "Teachers & staff" },
            { value: "100%", label: "Parents recommend us" },
          ] }, "surface"),
          S("team", {
            eyebrow: "Leadership", title: "The people who lead our school",
            members: [
              { name: "Dr. Sunita Rao", role: "Principal", text: "An educationist for 25 years and a champion of inclusive classrooms.", image: "" },
              { name: "Thomas Mathew", role: "Vice Principal, Senior School", text: "Leads academics for Grades 9–12 and our university guidance desk.", image: "" },
              { name: "Ritu Verma", role: "Head of Primary", text: "Built our early-literacy programme and the school's reading garden.", image: "" },
            ],
          }),
          S("gallery", {
            eyebrow: "Our campus", title: "Green, bright and busy",
            images: [
              { url: "/stock/school-hero.jpg", caption: "Primary school classroom" },
              { url: "/stock/school-campus.jpg", caption: "The main corridor" },
            ],
          }),
          S("cta", { title: "Come and visit", text: "We would love to show you around the campus.", buttonLabel: "Book a campus tour", buttonHref: "contact" }, "ink"),
        ],
      },
      contactPage({
        title: "Admission enquiry", text: "Share your child's grade and we will send you the admission steps, fee details and a tour slot.",
        formName: "Admission enquiry",
        fields: contactFields([
          { key: "grade", label: "Grade applying for", type: "text" },
          { key: "preferred_date", label: "Preferred tour date", type: "date" },
        ]),
        buttonLabel: "Send enquiry",
        successText: "Thank you! Our admissions team will call you within one working day with the next steps.",
      }),
    ],
  };

  const campusone: TemplateDef = {
    id: "campus-one",
    category: "school",
    categoryLabel: "School & Academy",
    name: "Campus One International",
    tagline: "A world-class education, in the heart of the city",
    description: "A crisp, modern template for international schools and colleges.",
    featuredImage: "/stock/school-campus.jpg",
    theme: theme({ primary: "#4338ca", primaryInk: "#ffffff", accent: "#16a34a", background: "#f3f5fb", surface: "#ffffff", ink: "#141b2d", muted: "#5b6478", headingFont: "space", bodyFont: "dm", radius: "md", designStyle: "coastal" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Campus One International",
            title: "A world-class education, in the heart of the city",
            subtitle: "IB and Cambridge pathways from Pre-K to Grade 12, a 1:8 teacher–student ratio and a global exchange programme.",
            primaryLabel: "Book a campus tour", primaryHref: "contact",
            secondaryLabel: "View programmes", secondaryHref: "programmes",
            image: "/stock/school-campus.jpg",
          }),
          S("stats", { items: [
            { value: "1:8", label: "Teacher–student ratio" },
            { value: "42", label: "Nationalities on campus" },
            { value: "100%", label: "University offers, Class of 2025" },
            { value: "20+", label: "Sports & clubs" },
          ] }, "surface"),
          S("features", {
            eyebrow: "The Campus One way", title: "A school without walls",
            subtitle: "Global pathways, hands-on learning and a community that spans 42 nationalities.",
            columns: "3",
            items: [
              { icon: "graduation-cap", title: "IB & Cambridge pathways", text: "PYP, MYP and Diploma, alongside Cambridge IGCSE and A Levels." },
              { icon: "sparkles", title: "Design & innovation lab", text: "Fab lab, robotics, coding and a student-run startup incubator." },
              { icon: "users", title: "Global exchanges", text: "Partner schools in Singapore, Geneva and Melbourne." },
              { icon: "star", title: "Arts conservatory", text: "Purpose-built theatre, recording studio and visual arts studios." },
              { icon: "award", title: "Elite sports academy", text: "High-performance coaching in football, tennis, swimming and athletics." },
              { icon: "book-open", title: "University guidance", text: "A dedicated counselling team from Grade 9 onwards." },
            ],
          }),
          S("split", {
            eyebrow: "Learning by doing", title: "Curiosity is the curriculum",
            body: "At Campus One, students spend as much time asking questions as answering them. Project-based units connect subjects to real problems — from local water quality to global supply chains — and every term ends with a public exhibition of work.",
            bullets: "Maximum 16 students per class\nOne inquiry project per term, every year\nOutdoor learning weeks in Grades 6–8\nOne-to-one mentor for every senior student",
            image: "/stock/school-hero.jpg", flip: true, ctaLabel: "Explore programmes", ctaHref: "programmes",
          }, "surface"),
          S("modules", {
            eyebrow: "Programmes", title: "A pathway for every stage",
            subtitle: "From early years through to university counselling.",
            moduleId: "", limit: "6",
          }),
          S("gallery", {
            eyebrow: "Campus", title: "Spaces built for curiosity",
            images: [
              { url: "/stock/school-campus.jpg", caption: "The learning commons" },
              { url: "/stock/school-hero.jpg", caption: "Early years classroom" },
            ],
          }),
          S("testimonials", {
            eyebrow: "Community voices", title: "What families say",
            items: [
              { quote: "Our son moved here from a much larger school and finally felt like his teachers knew him. That changed everything.", name: "Caroline & Deepak M.", role: "Parents, Grade 7" },
              { quote: "The university counsellors started working with our daughter in Grade 9. She is at her first choice now.", name: "Anjali P.", role: "Parent, Class of 2025" },
              { quote: "I loved the design lab. I built my first app in Grade 10 and never looked back.", name: "Ishaan V.", role: "Alumnus" },
            ],
          }, "surface"),
          S("cta", { title: "See Campus One in action", text: "Tours run Tuesday to Saturday. Meet students, teachers and the admissions team.", buttonLabel: "Book a campus tour", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "Programmes", slug: "programmes",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Programmes",
            title: "Pathways from Pre-K to Grade 12",
            subtitle: "A continuous, globally recognised curriculum with clear milestones at every age.",
            primaryLabel: "Book a campus tour", primaryHref: "contact", secondaryLabel: "", image: "/stock/school-hero.jpg",
          }),
          S("modules", {
            eyebrow: "Our pathways", title: "Programmes at Campus One",
            subtitle: "Intakes, seat counts and indicative fees for 2026–27.",
            moduleId: "", limit: "6",
          }),
          S("features", {
            eyebrow: "Student life", title: "Beyond the timetable",
            subtitle: "", columns: "2",
            items: [
              { icon: "sparkles", title: "Innovation & entrepreneurship", text: "Student incubator, hackathons and a yearly demo day." },
              { icon: "award", title: "Sport for every student", text: "20+ sports, a 400m track and a heated 8-lane pool." },
              { icon: "star", title: "Music & theatre", text: "Annual musical, jazz band and a digital recording studio." },
              { icon: "users", title: "Wellbeing & counselling", text: "Two full-time counsellors and a mindfulness curriculum." },
            ],
          }, "surface"),
          S("faq", {
            eyebrow: "Admissions", title: "Questions families ask",
            items: [
              { q: "Which curricula do you offer?", a: "IB (PYP, MYP, DP) and Cambridge (IGCSE, A Levels). Students choose a pathway at the end of Grade 8." },
              { q: "Do you accept mid-year admissions?", a: "Yes, subject to seat availability and a placement assessment." },
              { q: "Do you provide transport?", a: "School buses cover 18 routes with GPS tracking and an adult attendant on every bus." },
            ],
          }),
          S("cta", { title: "Talk to our admissions team", text: "We answer every enquiry within one working day.", buttonLabel: "Enquire now", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About Campus One",
            title: "Twenty nationalities, one learning community",
            subtitle: "Founded in 2010, Campus One is an IB World School in the centre of the city.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "Built for a changing world",
            body: "Campus One began as a small international pre-school and grew into a full Pre-K to Grade 12 school. Today our graduates study in twelve countries, and our campus is a test-bed for teaching ideas that we share openly with other schools.",
            bullets: "IB World School since 2014\nCambridge authorised since 2016\n42 nationalities on campus\n1:8 teacher–student ratio",
            image: "/stock/school-campus.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }, "surface"),
          S("team", {
            eyebrow: "Leadership", title: "Meet our leadership team",
            members: [
              { name: "Dr. Helen Marshall", role: "Head of School", text: "Former IB examiner and leader of three international schools across Asia.", image: "" },
              { name: "Raghav Iyer", role: "Head of Secondary", text: "Leads the Diploma Programme and university guidance.", image: "" },
              { name: "Noor Sheikh", role: "Head of Early Years", text: "A specialist in play-based learning and early literacy.", image: "" },
            ],
          }),
          S("gallery", {
            eyebrow: "Campus", title: "Life at Campus One",
            images: [
              { url: "/stock/school-campus.jpg", caption: "Learning commons" },
              { url: "/stock/school-hero.jpg", caption: "Early years room" },
            ],
          }),
          S("cta", { title: "Come and meet us", text: "Visit the campus and see a class in progress.", buttonLabel: "Book a campus tour", buttonHref: "contact" }, "ink"),
        ],
      },
      contactPage({
        title: "Book a campus tour", text: "Tell us about your child and which pathway interests you. We will confirm a tour slot within a day.",
        formName: "Campus tour enquiry",
        fields: contactFields([
          { key: "grade", label: "Grade applying for", type: "text" },
          { key: "preferred_date", label: "Preferred tour date", type: "date" },
        ]),
        buttonLabel: "Request tour",
        successText: "Thank you! Our admissions team will contact you within one working day to confirm your tour.",
      }),
    ],
  };

  return [brightpath, campusone];
}

function realEstateTemplates(): TemplateDef[] {
  const haven: TemplateDef = {
    id: "haven-realty",
    category: "realestate",
    categoryLabel: "Real Estate",
    name: "Haven & Co. Realty",
    tagline: "Homes with a little more heart",
    description: "A calm, trustworthy template for builders, brokers and property consultants.",
    featuredImage: "/stock/estate-hero.jpg",
    theme: theme({ primary: "#1e4f3c", primaryInk: "#ffffff", accent: "#c39a2e", background: "#f8f6f0", surface: "#ece7da", ink: "#18241d", muted: "#5f6b63", headingFont: "playfair", bodyFont: "dm", radius: "md", designStyle: "premier" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "split", eyebrow: "Haven & Co. Realty · Bengaluru",
            title: "Homes with a little more heart.",
            subtitle: "Thoughtfully built apartments and villas across Bengaluru — transparent pricing, on-time possession and a team that answers the phone.",
            primaryLabel: "Book a site visit", primaryHref: "contact",
            secondaryLabel: "View our services", secondaryHref: "services",
            image: "/stock/estate-hero.jpg",
          }),
          S("stats", { items: [
            { value: "1,200+", label: "Families housed" },
            { value: "18", label: "Years in Bengaluru" },
            { value: "12", label: "Projects delivered" },
            { value: "100%", label: "Clear-title properties" },
          ] }, "brand"),
          S("features", {
            eyebrow: "What we do", title: "A home for every stage of life",
            subtitle: "Whether it is your first flat or a family villa, we help you buy with confidence.",
            columns: "3",
            items: [
              { icon: "building", title: "Residential projects", text: "2, 3 and 4 BHK apartments in Sarjapur, Whitefield and Kanakapura Road." },
              { icon: "home", title: "Villa communities", text: "Gated villa neighbourhoods with shared gardens and clubhouses." },
              { icon: "key", title: "Certified resale homes", text: "Legally verified resale flats with a 45-point home inspection." },
              { icon: "wallet", title: "Home-loan desk", text: "Pre-approved loans from six banks with zero processing fee." },
              { icon: "shield-check", title: "NRI services", text: "End-to-end buying, rental and property management from abroad." },
              { icon: "award", title: "Property management", text: "Tenant find, rent collection and maintenance for your investment." },
            ],
          }),
          S("modules", {
            eyebrow: "Current projects", title: "Homes available now",
            subtitle: "Configurations, locations and starting prices. Book a visit to see them in person.",
            moduleId: "", limit: "6",
          }, "surface"),
          S("split", {
            eyebrow: "Crafted to live in", title: "Details you notice every day",
            body: "We design for the way families actually live — cross-ventilated rooms, storage that works, and common areas where children can safely ride a cycle until dinner.",
            bullets: "Vaastu-compliant floor plans\nThree-tier security with visitor app\nEV-ready covered parking\nFive-year structural warranty",
            image: "/stock/estate-interior.jpg", flip: true, ctaLabel: "Book a site visit", ctaHref: "contact",
          }),
          S("testimonials", {
            eyebrow: "Homeowner stories", title: "Families who trusted us",
            items: [
              { quote: "We got the keys three weeks before the promised date. The team walked us through every clause before we signed.", name: "Ravi & Shalini T.", role: "Homeowners, Sarjapur" },
              { quote: "As an NRI buyer, I needed people I could trust with the paperwork. Haven & Co. handled everything over video calls.", name: "Joseph M.", role: "NRI buyer, Dubai" },
              { quote: "No hidden charges, no last-minute surprises. Our flat is exactly as shown in the sample.", name: "Kavya S.", role: "Homeowner, Whitefield" },
            ],
          }),
          S("cta", { title: "Find your next address", text: "Tell us your budget and preferred neighbourhood. We will send you a shortlist within 24 hours.", buttonLabel: "Talk to an advisor", buttonHref: "contact" }, "ink"),
        ],
      },
      {
        title: "Services", slug: "services",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Services",
            title: "Helpful at every step, from search to keys",
            subtitle: "One team handles the site visits, paperwork, loan and registration — so you never chase a middleman.",
            primaryLabel: "Book a site visit", primaryHref: "contact", secondaryLabel: "", image: "/stock/estate-hero.jpg",
          }),
          S("features", {
            eyebrow: "What we offer", title: "Our services", subtitle: "", columns: "2",
            items: [
              { icon: "building", title: "New projects", text: "Early-access inventory in our own and partner developments." },
              { icon: "home", title: "Resale & rentals", text: "Verified listings with inspection reports and transparent brokerage." },
              { icon: "wallet", title: "Finance & legal", text: "Loan assistance, title check and registration handled in-house." },
              { icon: "shield-check", title: "NRI desk", text: "Video site tours, power-of-attorney support and remote registration." },
              { icon: "key", title: "Rental management", text: "Tenant screening, agreements and monthly maintenance with reports." },
              { icon: "award", title: "Interior fit-out", text: "Modular kitchens, wardrobes and painting with fixed quotes." },
            ],
          }),
          S("split", {
            eyebrow: "Why Haven & Co.", title: "Transparent from the first phone call",
            body: "Every price we quote is all-inclusive. Every project is RERA-registered. And every advisor carries a phone you can reach directly.",
            bullets: "RERA-registered projects only\nWritten cost estimates before booking\nFree legal title verification\nNo brokerage for our own projects",
            image: "/stock/estate-interior.jpg", flip: false, ctaLabel: "Meet our advisors", ctaHref: "about",
          }, "surface"),
          S("faq", {
            eyebrow: "Good to know", title: "Questions buyers ask",
            items: [
              { q: "What is the home-loan process?", a: "Our desk collects your documents in one visit and gets in-principle sanction from six partner banks within 48 hours." },
              { q: "Can I resell my flat later?", a: "Yes. We help existing owners resell at fair market value and charge a reduced brokerage." },
              { q: "Are your projects RERA registered?", a: "Yes — every ongoing project is registered with Karnataka RERA, and the registration number is in each brochure." },
            ],
          }),
          S("cta", { title: "Planning to buy this year?", text: "Book a free 20-minute call with one of our advisors.", buttonLabel: "Book a site visit", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About Haven & Co.",
            title: "Eighteen years of keeping our word",
            subtitle: "We are a family-run real estate company that has delivered twelve projects and handed over 1,200 homes on time.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "Started with one small block of flats",
            body: "Haven & Co. was founded in 2007 by two brothers who were tired of watching families get misled by vague promises. Since then we have built twelve projects and an advisory arm that buyers trust as much as our own projects.",
            bullets: "RERA-registered developer\n12 projects delivered on time\n1,200+ families served\nDedicated after-sales team",
            image: "/stock/estate-hero.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }),
          S("stats", { items: [
            { value: "2007", label: "Year founded" },
            { value: "12", label: "Projects delivered" },
            { value: "1,200+", label: "Happy families" },
            { value: "0", label: "Delayed handovers" },
          ] }, "surface"),
          S("team", {
            eyebrow: "Our team", title: "The people behind Haven & Co.",
            members: [
              { name: "Nikhil Shetty", role: "Founder & Managing Director", text: "An engineer turned developer with a fixation on honest timelines.", image: "" },
              { name: "Anita Clare", role: "Head of Sales", text: "Has helped over 600 families find a home in the past decade.", image: "" },
              { name: "Arvind Kumar", role: "Principal Architect", text: "Designs homes around light, ventilation and family routines.", image: "" },
            ],
          }),
          S("gallery", {
            eyebrow: "Our homes", title: "Built to be lived in",
            images: [
              { url: "/stock/estate-hero.jpg", caption: "Haven Grove, Sarjapur" },
              { url: "/stock/estate-interior.jpg", caption: "A signature living room" },
            ],
          }),
          S("cta", { title: "Let's find your home", text: "Tell us what you have in mind and we will send matching options.", buttonLabel: "Book a site visit", buttonHref: "contact" }, "ink"),
        ],
      },
      contactPage({
        title: "Book a site visit", text: "Tell us which project or area interests you and when you would like to visit. We will arrange a cab if you need one.",
        formName: "Site visit request",
        fields: contactFields([
          { key: "interest", label: "Looking for (apartment, villa, commercial…)", type: "text" },
          { key: "preferred_date", label: "Preferred visit date", type: "date" },
        ]),
        buttonLabel: "Request a site visit",
        successText: "Thank you! Your advisor will call you within a few hours to confirm the visit.",
      }),
    ],
  };

  const skyline: TemplateDef = {
    id: "skyline-estates",
    category: "realestate",
    categoryLabel: "Real Estate",
    name: "Skyline Estates",
    tagline: "Addresses that speak for themselves",
    description: "A dark, luxurious template for high-end developers and premium property consultancies.",
    featuredImage: "/stock/estate-interior.jpg",
    theme: theme({ primary: "#dcb35c", primaryInk: "#1a1608", accent: "#dcb35c", background: "#15171b", surface: "#1e2127", ink: "#f3f4f6", muted: "#a1a7b3", headingFont: "manrope", bodyFont: "manrope", radius: "sm", dark: true, designStyle: "noir" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "overlay", eyebrow: "Skyline Estates · Luxury Residences",
            title: "Addresses that speak for themselves.",
            subtitle: "Boutique high-rise residences and penthouse collections in the city's most coveted neighbourhoods.",
            primaryLabel: "Arrange a viewing", primaryHref: "contact",
            secondaryLabel: "Explore services", secondaryHref: "services",
            image: "/stock/estate-hero.jpg",
          }),
          S("stats", { items: [
            { value: "9", label: "Signature towers" },
            { value: "₹4,500 Cr", label: "Value delivered" },
            { value: "14", label: "Years of craft" },
            { value: "3", label: "Cities" },
          ] }, "brand"),
          S("features", {
            eyebrow: "The Skyline standard", title: "Living, elevated",
            subtitle: "Every Skyline residence is designed by an award-winning architect and finished by hand.",
            columns: "3",
            items: [
              { icon: "building", title: "Architect-designed towers", text: "Collaborations with studios in Mumbai, Singapore and London." },
              { icon: "star", title: "Concierge living", text: "A full-time concierge, valet and housekeeping team on every floor." },
              { icon: "sparkles", title: "Smart homes", text: "App-controlled climate, lighting, locks and visitor management." },
              { icon: "home", title: "Sky lounges", text: "Rooftop lounges, private dining rooms and an infinity pool at 40 floors." },
              { icon: "key", title: "Private lifts", text: "Direct-access elevators and dedicated service entries." },
              { icon: "shield-check", title: "Wellness & security", text: "Spa, gym, EV charging and 24×7 concierge-grade security." },
            ],
          }, "surface"),
          S("modules", {
            eyebrow: "Signature residences", title: "Available residences",
            subtitle: "A curated selection of homes currently open for private viewing.",
            moduleId: "", limit: "6",
          }),
          S("split", {
            eyebrow: "Designed for the few", title: "Space, light and quiet",
            body: "Floor-to-ceiling glass, 3.6-metre ceilings and layouts that keep the noise of the city outside. Our interiors are specified with natural stone, European oak and custom joinery.",
            bullets: "3.6 m ceilings and full-height glazing\nTwo private lifts per residence\nRooftop infinity pool and sky lounge\nFully appointed wellness floor",
            image: "/stock/estate-interior.jpg", flip: true, ctaLabel: "Request a brochure", ctaHref: "contact",
          }, "surface"),
          S("testimonials", {
            eyebrow: "Owner stories", title: "What our residents say",
            items: [
              { quote: "The craftsmanship is unlike anything else available in the city. Every detail feels considered.", name: "Dr. Amit Rao", role: "Skyline One resident" },
              { quote: "We bought two floors and the team managed everything — from design changes to handover — with complete discretion.", name: "Aria Kapoor", role: "Penthouse owner" },
              { quote: "The view alone would be enough. The concierge team makes it feel like a hotel.", name: "S. Menon", role: "Resident, Tower B" },
            ],
          }),
          S("cta", { title: "Arrange a private viewing", text: "Viewings are by appointment only. Our team will prepare a tailored walkthrough for you.", buttonLabel: "Request a viewing", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "Services", slug: "services",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Services",
            title: "A quietly complete service",
            subtitle: "From the first private viewing to the final fitting, one team is accountable throughout.",
            primaryLabel: "Arrange a viewing", primaryHref: "contact", secondaryLabel: "", image: "/stock/estate-hero.jpg",
          }),
          S("features", {
            eyebrow: "Our expertise", title: "Residences, investments, portfolios",
            subtitle: "", columns: "2",
            items: [
              { icon: "building", title: "Residential development", text: "Boutique towers and villa collections in prime urban locations." },
              { icon: "home", title: "Penthouse collection", text: "One-of-a-kind residences designed in collaboration with the owner." },
              { icon: "wallet", title: "Investment advisory", text: "Portfolio planning, rental yield analysis and exit strategy." },
              { icon: "key", title: "Private brokerage", text: "Off-market homes and discreet acquisition services." },
              { icon: "star", title: "Interior curation", text: "Bespoke interiors by our in-house design studio." },
              { icon: "shield-check", title: "Residence management", text: "Concierge, leasing and upkeep for owners who travel." },
            ],
          }),
          S("split", {
            eyebrow: "Our promise", title: "Discretion, detail, delivery",
            body: "Every Skyline buyer is assigned a private client director who remains their single point of contact from first viewing to handover — and for five years afterwards.",
            bullets: "Private client director for every buyer\nEscrow-secured payments\nFixed handover dates with penalty clause\nFive-year post-handover service desk",
            image: "/stock/estate-interior.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }, "surface"),
          S("faq", {
            eyebrow: "For buyers", title: "Questions to ask us",
            items: [
              { q: "Can I customise my residence?", a: "Yes. Before handover, owners can choose from three interior palettes or work with our design studio on a bespoke plan." },
              { q: "How is the booking amount secured?", a: "All booking amounts are held in an escrow account and released against construction milestones." },
              { q: "Do you handle NRI purchases?", a: "We have a dedicated NRI desk for documentation, remittance and remote registration." },
            ],
          }),
          S("cta", { title: "Speak with a private client director", text: "Share your requirements and we will respond within one business day.", buttonLabel: "Request a viewing", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About Skyline Estates",
            title: "Fourteen years of building landmarks",
            subtitle: "A boutique developer with nine signature towers in three cities and a refusal to compromise on craft.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "Built one building at a time",
            body: "Skyline was founded in 2011 with a single tower and an unusual idea: build fewer homes, spend longer on each one. Fourteen years later we have nine addresses, each designed with a different architect and each still selling on the strength of its detail.",
            bullets: "Nine signature towers across three cities\nAward-winning design partners\nEvery project delivered within 60 days of schedule\nA dedicated resident services team",
            image: "/stock/estate-hero.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }, "surface"),
          S("team", {
            eyebrow: "Leadership", title: "The team behind Skyline",
            members: [
              { name: "Aditya Malhotra", role: "Founder & Chairman", text: "A structural engineer who believes the details are the building.", image: "" },
              { name: "Leena D'Souza", role: "Chief Executive", text: "Leads land acquisition, design partnerships and customer experience.", image: "" },
              { name: "Kabir Sen", role: "Head of Design", text: "Curates our architect collaborations and interior standards.", image: "" },
            ],
          }),
          S("gallery", {
            eyebrow: "Our residences", title: "Craft in every corner",
            images: [
              { url: "/stock/estate-hero.jpg", caption: "Skyline One, Tower A" },
              { url: "/stock/estate-interior.jpg", caption: "A signature living room" },
            ],
          }),
          S("cta", { title: "Discover Skyline", text: "Private viewings are available seven days a week.", buttonLabel: "Arrange a viewing", buttonHref: "contact" }, "brand"),
        ],
      },
      contactPage({
        title: "Private viewing request", text: "Share your requirements and preferred time. A private client director will call you discreetly.",
        formName: "Private viewing request",
        fields: contactFields([
          { key: "interest", label: "Residence type (apartment, penthouse, villa…)", type: "text" },
          { key: "preferred_date", label: "Preferred viewing date", type: "date" },
        ]),
        buttonLabel: "Request a viewing",
        successText: "Thank you. A private client director will contact you within one business day.",
      }),
    ],
  };

  return [haven, skyline];
}

function autoTemplates(): TemplateDef[] {
  const apex: TemplateDef = {
    id: "apex-motors",
    category: "auto",
    categoryLabel: "Automobile Showroom",
    name: "Apex Motors",
    tagline: "Find the drive that feels like yours",
    description: "A dark, high-energy template for multi-brand car showrooms and dealerships.",
    featuredImage: "/stock/auto-hero.jpg",
    theme: theme({ primary: "#e11d2e", primaryInk: "#ffffff", accent: "#f97316", background: "#0d0d0f", surface: "#17171a", ink: "#f5f5f5", muted: "#a3a3ad", headingFont: "space", bodyFont: "dm", radius: "sm", dark: true, designStyle: "bold" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "overlay", eyebrow: "Apex Motors · Multi-brand showroom",
            title: "Find the drive that feels like yours.",
            subtitle: "Test-drive 40+ models in one place, with transparent on-road pricing, instant exchange valuation and service for life.",
            primaryLabel: "Book a test drive", primaryHref: "contact",
            secondaryLabel: "View models", secondaryHref: "models",
            image: "/stock/auto-hero.jpg",
          }),
          S("stats", { items: [
            { value: "40+", label: "Models on display" },
            { value: "4.8★", label: "Google rating" },
            { value: "12", label: "Years on the road" },
            { value: "7-day", label: "Delivery promise" },
          ] }, "brand"),
          S("features", {
            eyebrow: "Why Apex", title: "A better way to buy a car",
            subtitle: "No hidden charges, no pressure, no waiting weeks for answers.",
            columns: "3",
            items: [
              { icon: "wallet", title: "Transparent pricing", text: "Written on-road price with every tax and fee listed up front." },
              { icon: "key", title: "Instant exchange", text: "Bring your old car and get a fair valuation in 20 minutes." },
              { icon: "clock", title: "7-day delivery", text: "In-stock models delivered within a week, registered and ready." },
              { icon: "wrench", title: "Service for life", text: "Factory-trained technicians, genuine parts and pickup & drop." },
              { icon: "shield-check", title: "Finance in 30 minutes", text: "Pre-approval from eight lenders with rates matched to you." },
              { icon: "award", title: "Real warranties", text: "Full manufacturer warranty plus our own 3-year service promise." },
            ],
          }, "surface"),
          S("modules", {
            eyebrow: "In the showroom", title: "Featured models",
            subtitle: "Live availability and on-road prices. Book a test drive for any model.",
            moduleId: "", limit: "6",
          }),
          S("split", {
            eyebrow: "The Apex experience", title: "More than a showroom",
            body: "Spend the afternoon with us. Drive three cars back to back on our test route, grab a coffee in the lounge and talk numbers with someone who is not on commission for a single brand.",
            bullets: "Back-to-back test drives\nTrade-in and finance under one roof\nDelivery-day handover studio\nLifetime service records in your app",
            image: "/stock/auto-interior.jpg", flip: true, ctaLabel: "Book a test drive", ctaHref: "contact",
          }, "surface"),
          S("testimonials", {
            eyebrow: "Owner stories", title: "What drivers say",
            items: [
              { quote: "I compared three cars in one afternoon. No salesman pushing a brand — just honest advice and a great deal.", name: "Rohit K.", role: "Owner, SUV" },
              { quote: "Exchange value was better than two other dealers and the paperwork was done before lunch.", name: "Sneha M.", role: "Owner, hatchback" },
              { quote: "Three years of servicing and they still pick up the phone on the first ring.", name: "Abdul R.", role: "Repeat customer" },
            ],
          }),
          S("cta", { title: "Book your test drive", text: "Pick a model and a time. We will have the car warmed up and waiting.", buttonLabel: "Book a test drive", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "Models", slug: "models",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Models",
            title: "Forty cars. One honest showroom.",
            subtitle: "Hatchbacks, sedans, SUVs and EVs — all available for a no-obligation test drive.",
            primaryLabel: "Book a test drive", primaryHref: "contact", secondaryLabel: "", image: "/stock/auto-hero.jpg",
          }),
          S("modules", {
            eyebrow: "Showroom stock", title: "Available now",
            subtitle: "Prices are on-road and include everything. Availability is updated by our showroom team.",
            moduleId: "", limit: "12",
          }, "surface"),
          S("list", {
            eyebrow: "Ownership plans", title: "Service packages",
            items: [
              { name: "Essential Care", desc: "Two scheduled services, oil and filter changes, free pickup & drop", price: "₹4,999", tag: "" },
              { name: "Comprehensive Care", desc: "Three services, brake and clutch check, roadside assistance", price: "₹12,999", tag: "Popular" },
              { name: "Apex Care+", desc: "Five years of maintenance, priority slots and a courtesy car", price: "₹19,999", tag: "" },
            ],
          }),
          S("faq", {
            eyebrow: "Buying guide", title: "Before you visit",
            items: [
              { q: "Can I get a loan with a low credit score?", a: "We work with eight lenders, including two who specialise in first-time buyers. Pre-approval takes about 30 minutes." },
              { q: "Do you accept old cars in exchange?", a: "Yes — all makes. Bring your registration certificate and insurance; valuation takes 20 minutes." },
              { q: "What warranty do I get?", a: "Every new car includes full manufacturer warranty plus our own three-year service promise." },
            ],
          }),
          S("cta", { title: "Not sure which model fits?", text: "Tell us your budget and daily drive — we will suggest three cars to try.", buttonLabel: "Talk to us", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About Apex Motors",
            title: "Built by car people",
            subtitle: "A family-owned multi-brand showroom that has been putting people in the right car since 2014.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "One showroom, every brand we trust",
            body: "Apex started as a service garage. We saw how confusing car buying could be, so we opened a showroom where every brand is sold at the same honest on-road price — and where the service department is the same one that built our reputation.",
            bullets: "Family-owned and independent\n40+ models across 8 brands\nIn-house service centre with 22 bays\nEV charging and home-installer support",
            image: "/stock/auto-hero.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }, "surface"),
          S("stats", { items: [
            { value: "2014", label: "Year founded" },
            { value: "6,800+", label: "Cars delivered" },
            { value: "22", label: "Service bays" },
            { value: "4.8★", label: "Google rating" },
          ] }, "brand"),
          S("team", {
            eyebrow: "The team", title: "People who know cars",
            members: [
              { name: "Sameer Khanna", role: "Founder & Dealer Principal", text: "Started as a service technician and still does the odd oil change on Saturdays.", image: "" },
              { name: "Priya Raghavan", role: "Head of Sales", text: "Believes nobody should leave in a car they are not sure about.", image: "" },
              { name: "Imtiaz Ali", role: "Head of Service", text: "Leads our 22-bay workshop and the pickup & drop fleet.", image: "" },
            ],
          }),
          S("gallery", {
            eyebrow: "Showroom", title: "Inside Apex Motors",
            images: [
              { url: "/stock/auto-hero.jpg", caption: "The main display floor" },
              { url: "/stock/auto-interior.jpg", caption: "Every cabin matters" },
            ],
          }),
          S("cta", { title: "Come for a drive", text: "Walk in any day or book a test drive online.", buttonLabel: "Book a test drive", buttonHref: "contact" }, "brand"),
        ],
      },
      contactPage({
        title: "Book a test drive", text: "Tell us which model interests you and when you would like to drive. We will keep the car ready.",
        formName: "Test drive request",
        fields: contactFields([
          { key: "model", label: "Model you are interested in", type: "text" },
          { key: "preferred_date", label: "Preferred date", type: "date" },
        ]),
        buttonLabel: "Book test drive",
        successText: "Thank you! Our showroom team will call you to confirm your test drive slot.",
      }),
    ],
  };

  const autoprime: TemplateDef = {
    id: "autoprime-motors",
    category: "auto",
    categoryLabel: "Automobile Showroom",
    name: "AutoPrime Motors",
    tagline: "Good cars. Honest prices.",
    description: "A bright, friendly template for family-run dealerships and certified pre-owned car sellers.",
    featuredImage: "/stock/auto-interior.jpg",
    theme: theme({ primary: "#1d4ed8", primaryInk: "#ffffff", accent: "#f59e0b", background: "#ffffff", surface: "#f1f5f9", ink: "#0f172a", muted: "#64748b", headingFont: "manrope", bodyFont: "manrope", radius: "md", designStyle: "minimal" }),
    pages: [
      {
        title: "Home", slug: "home", isHome: true,
        sections: [
          S("hero", {
            layout: "split", eyebrow: "AutoPrime Motors · Pune",
            title: "Good cars. Honest prices.",
            subtitle: "A family-run multi-brand showroom — new and certified pre-owned cars, easy finance and a service centre that remembers your name.",
            primaryLabel: "Book a test drive", primaryHref: "contact",
            secondaryLabel: "Browse models", secondaryHref: "models",
            image: "/stock/auto-hero.jpg",
          }),
          S("stats", { items: [
            { value: "2,500+", label: "Cars sold" },
            { value: "4.9★", label: "Owner rating" },
            { value: "15", label: "Years in business" },
            { value: "90-day", label: "Warranty on pre-owned" },
          ] }, "brand"),
          S("features", {
            eyebrow: "Why AutoPrime", title: "Zero-pressure car buying",
            subtitle: "We explain everything once, answer every question, and never rush you into a decision.",
            columns: "3",
            items: [
              { icon: "shield-check", title: "Certified pre-owned", text: "Every used car passes a 120-point check and comes with a 90-day warranty." },
              { icon: "car", title: "New car sales", text: "Authorised dealer for three popular brands, with all variants on display." },
              { icon: "key", title: "Fair exchange", text: "Transparent valuation of your current car, valid for seven days." },
              { icon: "wallet", title: "Easy finance", text: "On-spot loan approval with EMIs starting from affordable plans." },
              { icon: "home", title: "Doorstep test drives", text: "We bring the car to your home or office at a time that suits you." },
              { icon: "wrench", title: "Our own workshop", text: "Factory-trained technicians and pickup & drop twice a week." },
            ],
          }),
          S("modules", {
            eyebrow: "This week's lineup", title: "Cars ready to drive home",
            subtitle: "Updated by our sales team. Every price is the final on-road price.",
            moduleId: "", limit: "6",
          }, "surface"),
          S("split", {
            eyebrow: "The AutoPrime promise", title: "Buying a car shouldn't feel like a negotiation",
            body: "Our price is the price. What you see on the tag is what you pay, with every tax and fee listed in writing. If you find a better like-for-like deal elsewhere, show us and we will match it.",
            bullets: "No-pressure test drives\nWritten on-road price, every time\n90-day engine & gearbox warranty on pre-owned\nThree free services on every new car",
            image: "/stock/auto-interior.jpg", flip: true, ctaLabel: "Book a test drive", ctaHref: "contact",
          }),
          S("testimonials", {
            eyebrow: "Happy owners", title: "What our customers say",
            items: [
              { quote: "The price they quoted on WhatsApp was the exact amount I paid. Not one rupee extra.", name: "Prakash D.", role: "Owner, compact SUV" },
              { quote: "My pre-owned car came detailed like new and the 90-day warranty gave me peace of mind.", name: "Rekha S.", role: "Pre-owned buyer" },
              { quote: "They brought the car to my office for a test drive. I booked it the next day.", name: "Nitin P.", role: "Owner, sedan" },
            ],
          }),
          S("cta", { title: "Ready to find your car?", text: "Book a test drive at home or visit our showroom on the highway.", buttonLabel: "Book a test drive", buttonHref: "contact" }, "ink"),
        ],
      },
      {
        title: "Models", slug: "models",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "Models",
            title: "New and certified pre-owned, in one place",
            subtitle: "Every car is inspected, priced honestly and ready for a test drive today.",
            primaryLabel: "Book a test drive", primaryHref: "contact", secondaryLabel: "", image: "/stock/auto-hero.jpg",
          }),
          S("modules", {
            eyebrow: "Available cars", title: "Our current stock",
            subtitle: "Can't find what you want? Tell us your budget — we source cars every week.",
            moduleId: "", limit: "12",
          }, "surface"),
          S("list", {
            eyebrow: "Ownership plans", title: "Maintenance packages",
            items: [
              { name: "Basic Service", desc: "Oil change, filter, 30-point inspection", price: "₹3,499", tag: "" },
              { name: "Annual Care", desc: "Two services, pickup & drop, roadside help", price: "₹8,999", tag: "Popular" },
              { name: "Family Plan", desc: "Three years of servicing for up to two cars", price: "₹21,999", tag: "" },
            ],
          }),
          S("faq", {
            eyebrow: "Good to know", title: "Questions buyers ask",
            items: [
              { q: "Can I get a car loan?", a: "Yes — on-spot pre-approval with six banks and NBFCs, including options for first-time buyers." },
              { q: "What does the 90-day warranty cover?", a: "Engine and gearbox for pre-owned cars, plus a free inspection at the end of the period." },
              { q: "Do you deliver out of town?", a: "We deliver across Maharashtra and can arrange transport to neighbouring states." },
            ],
          }),
          S("cta", { title: "Book a doorstep test drive", text: "We will bring the car to you at a time that suits.", buttonLabel: "Book a test drive", buttonHref: "contact" }, "brand"),
        ],
      },
      {
        title: "About", slug: "about",
        sections: [
          S("hero", {
            layout: "centered", eyebrow: "About AutoPrime",
            title: "Fifteen years of straight answers",
            subtitle: "AutoPrime is a second-generation family dealership that still runs on a handshake and a written price.",
            primaryLabel: "", primaryHref: "", secondaryLabel: "", image: "",
          }),
          S("split", {
            eyebrow: "Our story", title: "Started with four cars and a promise",
            body: "AutoPrime opened in 2010 with four pre-owned cars and a rule from our father: never sell a car you would not put your own family in. We now sell new and pre-owned cars, but every vehicle still passes through a family inspection before it reaches the floor.",
            bullets: "Second-generation family business\n120-point inspection on all pre-owned cars\nIn-house service workshop\nFree doorstep test drives in Pune",
            image: "/stock/auto-hero.jpg", flip: false, ctaLabel: "", ctaHref: "",
          }, "surface"),
          S("stats", { items: [
            { value: "2010", label: "Year founded" },
            { value: "2,500+", label: "Cars sold" },
            { value: "120", label: "Point inspection" },
            { value: "4.9★", label: "Google rating" },
          ] }, "brand"),
          S("team", {
            eyebrow: "Our family", title: "The people you will meet",
            members: [
              { name: "Mahesh Joshi", role: "Founder", text: "Still inspects every pre-owned car before it goes on sale.", image: "" },
              { name: "Aditi Joshi", role: "Sales Head", text: "Answers every WhatsApp enquiry personally and knows every spec by heart.", image: "" },
              { name: "Suhas Patil", role: "Workshop Manager", text: "Runs our service centre and the pickup & drop team.", image: "" },
            ],
          }),
          S("gallery", {
            eyebrow: "Our showroom", title: "Where the cars live",
            images: [
              { url: "/stock/auto-hero.jpg", caption: "The display line" },
              { url: "/stock/auto-interior.jpg", caption: "Come sit inside" },
            ],
          }),
          S("cta", { title: "Visit AutoPrime", text: "Open every day except Sunday. Tea is on us.", buttonLabel: "Book a test drive", buttonHref: "contact" }, "ink"),
        ],
      },
      contactPage({
        title: "Book a test drive", text: "Tell us which car you would like to see and when suits you. We can bring it to your doorstep.",
        formName: "Test drive request",
        fields: contactFields([
          { key: "model", label: "Model you are interested in", type: "text" },
          { key: "preferred_date", label: "Preferred date", type: "date" },
        ]),
        buttonLabel: "Book test drive",
        successText: "Thank you! Our sales team will call you to confirm your test drive.",
      }),
    ],
  };

  return [apex, autoprime];
}

export const TEMPLATES: TemplateDef[] = [
  ...hospitalTemplates(),
  ...restaurantTemplates(),
  ...schoolTemplates(),
  ...realEstateTemplates(),
  ...autoTemplates(),
  ...generateCatalogTemplates(),
];

export function getTemplate(id: string): TemplateDef | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export function templatesByCategory(category: string): TemplateDef[] {
  return TEMPLATES.filter((t) => t.category === category);
}

export interface StarterModule {
  name: string;
  singular: string;
  description: string;
  fields: Array<{ key: string; label: string; type: "text" | "textarea" | "number" | "tel" | "email" | "date" | "select" | "checkbox"; required?: boolean }>;
  records: Array<Record<string, string>>;
}

const HAND_WRITTEN_MODULES: Record<string, StarterModule> = {
  hospital: {
    name: "Doctors", singular: "Doctor", description: "Consultants featured on the Departments page",
    fields: [
      { key: "name", label: "Doctor name", type: "text", required: true },
      { key: "speciality", label: "Speciality", type: "text", required: true },
      { key: "qualification", label: "Qualification", type: "text" },
      { key: "fee", label: "Consultation fee", type: "text" },
      { key: "days", label: "Available days", type: "text" },
    ],
    records: [
      { name: "Dr. Ananya Rao", speciality: "Cardiology", qualification: "MD, DM (Cardiology)", fee: "₹800", days: "Mon, Wed, Fri" },
      { name: "Dr. Vikram Shetty", speciality: "Orthopaedics", qualification: "MS (Ortho)", fee: "₹700", days: "Tue, Thu, Sat" },
      { name: "Dr. Farah Ansari", speciality: "Paediatrics", qualification: "MD (Paediatrics)", fee: "₹600", days: "Mon–Sat" },
    ],
  },
  restaurant: {
    name: "Special Menu", singular: "Dish", description: "Seasonal dishes highlighted on your site",
    fields: [
      { key: "dish", label: "Dish name", type: "text", required: true },
      { key: "description", label: "Description", type: "text" },
      { key: "price", label: "Price", type: "text" },
      { key: "tag", label: "Tag", type: "text" },
    ],
    records: [
      { dish: "Kerala fish curry", description: "Coconut, raw mango and curry leaf with appam", price: "₹520", tag: "Chef's pick" },
      { dish: "Lucknowi biryani", description: "Slow-cooked mutton, saffron and kewra", price: "₹460", tag: "Popular" },
      { dish: "Paan kulfi", description: "Betel leaf, fennel and rose", price: "₹220", tag: "Dessert" },
    ],
  },
  school: {
    name: "Programmes", singular: "Programme", description: "Classes and stages shown on your Programmes page",
    fields: [
      { key: "name", label: "Programme name", type: "text", required: true },
      { key: "grades", label: "Grades", type: "text" },
      { key: "seats", label: "Seats available", type: "text" },
      { key: "fee", label: "Annual fee", type: "text" },
      { key: "highlights", label: "Highlights", type: "text" },
    ],
    records: [
      { name: "Early Years", grades: "Nursery – KG 2", seats: "40", fee: "₹1,20,000", highlights: "Play-based learning, phonics, outdoor discovery" },
      { name: "Primary School", grades: "Grades 1–5", seats: "60", fee: "₹1,50,000", highlights: "Inquiry units, reading garden, swimming" },
      { name: "Middle & Senior School", grades: "Grades 6–12", seats: "80", fee: "₹1,85,000", highlights: "STEM labs, CBSE board preparation, career guidance" },
    ],
  },
  realestate: {
    name: "Property Listings", singular: "Listing", description: "Projects and homes shown on your website",
    fields: [
      { key: "title", label: "Project / property name", type: "text", required: true },
      { key: "location", label: "Location", type: "text", required: true },
      { key: "type", label: "Type", type: "text" },
      { key: "configuration", label: "Configuration", type: "text" },
      { key: "price", label: "Starting price", type: "text" },
      { key: "status", label: "Status", type: "text" },
    ],
    records: [
      { title: "Haven Grove", location: "Sarjapur Road", type: "Apartments", configuration: "2 & 3 BHK", price: "₹78 L onwards", status: "Ready to move" },
      { title: "Haven Lakeview Villas", location: "Kanakapura Road", type: "Villas", configuration: "4 BHK", price: "₹2.4 Cr onwards", status: "Under construction" },
      { title: "Haven Central", location: "Whitefield", type: "Apartments", configuration: "3 & 4 BHK", price: "₹1.35 Cr onwards", status: "New launch" },
    ],
  },
  auto: {
    name: "Models", singular: "Model", description: "Cars in stock shown on your Models page",
    fields: [
      { key: "model", label: "Model name", type: "text", required: true },
      { key: "type", label: "Body type", type: "text" },
      { key: "price", label: "On-road price", type: "text" },
      { key: "fuel", label: "Fuel", type: "text" },
      { key: "availability", label: "Availability", type: "text" },
    ],
    records: [
      { model: "Apex S3 Hatchback", type: "Hatchback", price: "₹7.4 L", fuel: "Petrol", availability: "In stock" },
      { model: "Apex N5 Sedan", type: "Sedan", price: "₹11.9 L", fuel: "Petrol / Hybrid", availability: "In stock" },
      { model: "Apex X7 SUV", type: "SUV", price: "₹18.6 L", fuel: "Diesel / AWD", availability: "2 units left" },
      { model: "Apex E4 Electric", type: "Compact EV", price: "₹14.2 L", fuel: "Electric", availability: "Test drive ready" },
    ],
  },
};

export const STARTER_MODULES: Record<string, StarterModule> = {
  ...HAND_WRITTEN_MODULES,
  ...generatedStarterModules(),
};
