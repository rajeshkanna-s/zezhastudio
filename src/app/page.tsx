import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Blocks, Check, Database, FileText, Globe2,
  History, Inbox, LayoutTemplate, MousePointerClick, Palette, Send, Sparkles, Workflow, Zap,
} from "lucide-react";
import Logo from "@/components/Logo";
import TemplatePoster from "@/components/TemplatePoster";
import { TEMPLATES } from "@/lib/templates";
import { CATEGORIES } from "@/lib/types";

export default function HomePage() {
  const featuredIds = ["saffron-table", "carefirst", "apex-motors", "brightpath", "haven-realty", "midnight-bistro"];
  const featured = featuredIds.map((id) => TEMPLATES.find((t) => t.id === id)!).filter(Boolean);

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium md:flex" aria-label="Main">
            <a href="#features" className="text-ink/75 transition hover:text-ink">What&apos;s inside</a>
            <a href="#templates" className="text-ink/75 transition hover:text-ink">Templates</a>
            <a href="#how" className="text-ink/75 transition hover:text-ink">How it works</a>
            <a href="#pricing" className="text-ink/75 transition hover:text-ink">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="btn-ghost btn-sm sm:px-4 sm:py-2.5 sm:text-sm">Sign in</Link>
            <Link href="/register" className="btn-primary btn-sm sm:px-5 sm:py-2.5 sm:text-sm">
              Start free <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 studio-grid opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
        <div className="absolute -left-32 top-16 h-80 w-80 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-14 pt-12 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-8 lg:pb-24 lg:pt-16">
          <div>
            <span className="chip border border-ink/10 bg-cream text-ink/80">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              Websites · business tools · automations
            </span>
            <h1 className="mt-6 font-display text-[clamp(2.7rem,6.2vw,5rem)] font-semibold leading-[0.97] tracking-[-0.03em]">
              A website that <span className="italic text-brand">works</span> as hard as your business does.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Pick a designer template, make it yours with a drag-and-drop editor, add the tools your business actually runs on — appointments, listings, menus, bookings — and publish to your own address in minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register" className="btn-primary px-6 py-3 text-[15px]">
                Start building — it&apos;s free <ArrowRight size={17} />
              </Link>
              <a href="#templates" className="btn-outline px-6 py-3 text-[15px]">
                Browse {TEMPLATES.length} templates
              </a>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
              {["No card required", "Free during early access", "Publish, roll back, repeat"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <Check size={15} className="text-brand" strokeWidth={2.6} /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto h-[480px] w-full max-w-[560px] sm:h-[510px]" aria-hidden="true">
            <div className="absolute right-0 top-0 hidden w-[72%] rotate-[3deg] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-xl sm:block">
              <div className="flex h-7 items-center gap-1.5 border-b border-line bg-paper px-3">
                <span className="h-2 w-2 rounded-full bg-brand/70" />
                <span className="h-2 w-2 rounded-full bg-sun" />
                <span className="h-2 w-2 rounded-full bg-moss/40" />
                <span className="ml-2 truncate rounded-full bg-white px-2.5 py-0.5 text-[9px] text-muted">carefirst.zezha.in</span>
              </div>
              <iframe
                src="/s/carefirst"
                title="CareFirst Hospital example site"
                tabIndex={-1}
                className="pointer-events-none h-[320px] w-full border-0"
              />
            </div>

            <div className="absolute bottom-6 left-0 w-[92%] -rotate-[2deg] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-2xl sm:bottom-2 sm:w-[84%]">
              <div className="flex h-8 items-center gap-1.5 border-b border-line bg-paper px-3">
                <span className="h-2.5 w-2.5 rounded-full bg-brand/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-sun" />
                <span className="h-2.5 w-2.5 rounded-full bg-moss/40" />
                <span className="ml-2 flex flex-1 items-center justify-center rounded-full bg-white px-3 py-0.5 text-[10px] text-muted">
                  saffron-table.zezha.in
                </span>
              </div>
              <iframe
                src="/s/saffron-table"
                title="Saffron Table example site"
                tabIndex={-1}
                className="pointer-events-none h-[355px] w-full border-0"
              />
            </div>

            <div className="absolute left-3 top-4 flex items-center gap-2 rounded-full border border-ink/10 bg-cream px-3.5 py-2 text-xs font-semibold shadow-lg sm:left-8">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live · v2 published
            </div>
            <div className="absolute right-1 top-[42%] hidden items-center gap-2.5 rounded-xl border border-ink/10 bg-cream px-3.5 py-2.5 text-xs shadow-lg sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/10 text-brand"><Inbox size={14} /></span>
              <span>
                <span className="block font-semibold">New enquiry received</span>
                <span className="block text-[11px] text-muted">Anitha K. · Table reservation</span>
              </span>
            </div>
            <div className="absolute bottom-0 right-2 flex items-center gap-2 rounded-full border border-ink/10 bg-ink px-3.5 py-2 text-xs font-semibold text-cream shadow-lg sm:right-6">
              <Zap size={13} className="text-sun" /> Automation ran · team notified
            </div>
          </div>
        </div>
      </section>

      {/* Stat band */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-6 rounded-3xl bg-moss px-6 py-8 text-cream sm:px-10 lg:grid-cols-4">
          {[
            { v: String(TEMPLATES.length), l: "Designer templates" },
            { v: String(CATEGORIES.length), l: "Business types ready to go" },
            { v: "13", l: "Section types to mix" },
            { v: "1", l: "Dashboard for everything" },
          ].map((s) => (
            <div key={s.l}>
              <p className="font-display text-4xl font-semibold leading-none sm:text-5xl">{s.v}</p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-cream">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="max-w-2xl">
          <p className="label text-brand">Everything in one studio</p>
          <h2 className="mt-3 font-display text-[clamp(2.1rem,4vw,3.4rem)] font-semibold leading-[1.03] tracking-tight">
            A website builder, an app builder and an automation engine — in one place.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Most tools make you stitch together five products. Zezha Business Studio gives every business one place to design its site, manage its data and follow up with customers.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: MousePointerClick, title: "Drag-and-drop editor", text: "Reorder sections, edit every headline and swap photos in a live canvas. Preview desktop, tablet and phone widths before you save.", accent: true },
            { icon: Palette, title: "Themes that stay consistent", text: "Change colours, heading and body fonts, corner radius and section styles once — every page updates together." },
            { icon: Database, title: "No-code modules", text: "Build your own records — doctors, dishes, listings, bookings, anything. Define fields and get forms, search, edit and CSV export instantly." },
            { icon: Inbox, title: "Enquiry inbox", text: "Every form on your site lands in a shared inbox with statuses, full details and one-click CSV export." },
            { icon: Workflow, title: "Automations", text: "When a form is submitted or a record is created, notify your team or call a webhook — with a full run log." },
            { icon: History, title: "Safe publishing", text: "Publishing takes a versioned snapshot. Browse what changed and roll the live site back to any earlier version in one click." },
          ].map((f) => (
            <div key={f.title} className={`rounded-2xl border p-6 ${f.accent ? "border-ink bg-ink text-cream" : "border-line bg-cream"}`}>
              <span className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl ${f.accent ? "bg-brand text-white" : "bg-brand/10 text-brand"}`}>
                <f.icon size={20} />
              </span>
              <h3 className="font-display text-xl font-semibold">{f.title}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${f.accent ? "text-cream" : "text-muted"}`}>{f.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: FileText, label: "Pages & navigation" },
            { icon: LayoutTemplate, label: "13 section types" },
            { icon: Blocks, label: "Custom data modules" },
            { icon: Globe2, label: "Your own address" },
          ].map((c) => (
            <div key={c.label} className="flex items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3.5 text-sm font-medium">
              <c.icon size={17} className="text-brand" /> {c.label}
            </div>
          ))}
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="border-y border-line bg-cream/60">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="label text-brand">Ready-made starting points</p>
              <h2 className="mt-3 font-display text-[clamp(2.1rem,4vw,3.4rem)] font-semibold leading-[1.03] tracking-tight">
                {TEMPLATES.length} templates. {CATEGORIES.length} business types. All yours to make over.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Each template ships with four complete pages, a colour and type system, realistic copy and a starter data module for your industry.
              </p>
            </div>
            <Link href="/templates" className="btn-outline shrink-0 self-start sm:self-auto">
              Browse all {TEMPLATES.length} <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((t) => (
              <TemplatePoster key={t.id} id={t.id} />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.slice(0, 12).map((c) => (
              <Link
                key={c.id}
                href={`/templates?category=${c.id}`}
                className="chip border border-line bg-cream px-3.5 py-2 text-xs text-ink/80 transition hover:border-ink/40"
              >
                {c.label} <span className="text-ink/80">· {TEMPLATES.filter((t) => t.category === c.id).length} templates</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="label text-brand">How it works</p>
            <h2 className="mt-3 font-display text-[clamp(2.1rem,4vw,3.4rem)] font-semibold leading-[1.03] tracking-tight">
              From idea to live site in four steps.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              No setup calls, no plugins to fight with. Choose a starting point, shape it to sound like you, and hit publish.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn-primary">Start building free <ArrowRight size={16} /></Link>
              <Link href="/templates" className="btn-ghost">Preview templates</Link>
            </div>
          </div>
          <ol className="space-y-4">
            {[
              { n: "01", icon: LayoutTemplate, title: "Pick your industry and template", text: `Start from ${TEMPLATES.length} complete sites across ${CATEGORIES.length} business types — or a blank canvas.` },
              { n: "02", icon: MousePointerClick, title: "Make it sound like you", text: "Drag sections into order, write your own copy, swap in your photos, and adjust colours and fonts across the whole site." },
              { n: "03", icon: Database, title: "Add the tools you run on", text: "Create custom modules for the things you track — appointments, listings, dishes, vehicles — and show them live on your pages." },
              { n: "04", icon: Send, title: "Publish and follow up", text: "Publish to your address, receive enquiries in your inbox, and let automations notify your team or push data to your other tools." },
            ].map((s) => (
              <li key={s.n} className="flex gap-5 rounded-2xl border border-line bg-cream p-5 sm:p-6">
                <span className="hidden font-display text-3xl font-semibold leading-none text-brand sm:block">{s.n}</span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-cream sm:hidden">
                  <s.icon size={18} />
                </span>
                <div>
                  <h3 className="flex items-center gap-2.5 font-display text-xl font-semibold">
                    <s.icon size={18} className="hidden text-brand sm:block" /> {s.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Built for businesses */}
      <section className="border-y border-line bg-ink text-cream">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sun">Built for real businesses</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.8vw,3.2rem)] font-semibold leading-[1.04] tracking-tight">
                Configuration, not code — so every industry fits.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-cream/80">
              Need a booking list for a clinic, a listing board for a builder or a menu for a café? Build the module once, show it on any page.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.slice(0, 10).map((c) => (
              <div key={c.id} className="group relative overflow-hidden rounded-2xl border border-cream/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt="" className="h-56 w-full object-cover opacity-60 transition group-hover:opacity-80" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-lg font-semibold leading-tight">{c.label}</p>
                  <p className="mt-1 text-xs text-cream/80">{c.blurb}</p>
                  <Link href={`/templates?category=${c.id}`} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sun">
                    View templates <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/templates" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sun hover:text-cream">
              View all {CATEGORIES.length} business types <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label text-brand">Simple pricing</p>
          <h2 className="mt-3 font-display text-[clamp(2.1rem,4vw,3.4rem)] font-semibold leading-[1.03] tracking-tight">
            Free to build right now.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Everything below is included in early access with no card. Paid plans for custom domains, teams and billing are on the way.
          </p>
        </div>
        <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
          <div className="relative rounded-3xl border-2 border-ink bg-cream p-7 sm:p-8">
            <span className="chip absolute -top-3 left-7 bg-brand text-white">Available now</span>
            <p className="label">Early access</p>
            <p className="mt-2 font-display text-5xl font-semibold">Free</p>
            <p className="mt-2 text-sm text-muted">Full studio access while we are in early access.</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              {[
                "One complete website with a ready-made template",
                "Drag-and-drop editor, themes and unlimited pages",
                "Starter module plus up to three custom modules",
                "Enquiry inbox with statuses and CSV export",
                "Automations with notifications and webhooks",
                "Versioned publishing and one-click rollback",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <Check size={16} className="mt-0.5 shrink-0 text-brand" strokeWidth={2.6} /> {t}
                </li>
              ))}
            </ul>
            <Link href="/register" className="btn-primary mt-8 w-full py-3">Start building free <ArrowRight size={16} /></Link>
          </div>
          <div className="rounded-3xl border border-line bg-paper p-7 sm:p-8">
            <span className="chip border border-line bg-cream text-muted">Coming soon</span>
            <p className="label mt-3">Studio Pro</p>
            <p className="mt-2 font-display text-5xl font-semibold text-ink/75">Paid</p>
            <p className="mt-2 text-sm text-muted">For businesses ready to grow beyond the basics.</p>
            <ul className="mt-6 space-y-2.5 text-sm text-ink/70">
              {[
                "Custom domain with guided DNS setup",
                "Team seats with roles and permissions",
                "Additional websites per account",
                "Higher module and automation limits",
                "Priority e-mail support",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/25" /> {t}
                </li>
              ))}
            </ul>
            <button type="button" disabled className="btn-outline mt-8 w-full py-3 opacity-60">
              Not available yet
            </button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-cream/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="label text-brand">Questions</p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.04] tracking-tight">
              Good to know before you start.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Still curious? Explore a live demo site from the templates gallery, or sign in with the demo account on the login page.
            </p>
          </div>
          <div className="divide-y divide-line rounded-2xl border border-line bg-cream">
            {[
              { q: "Can I really change anything on the template?", a: "Yes. Every section on a page can be edited, reordered, duplicated, hidden or removed — or you can add new sections from the library of thirteen types. The theme editor controls colours, fonts and corner shapes across all pages." },
              { q: "Where do my published pages live?", a: "Each site gets its own address under the studio's domain — for example saffron-table.zezha.in — and can also be opened at /s/your-address in this build. Custom domains are planned for a later release." },
              { q: "What happens when someone fills in a form?", a: "The submission is saved to your enquiry inbox with the form name, all answers and a timestamp. Any automations you have switched on for 'website form submitted' run immediately." },
              { q: "What are modules?", a: "Modules are your own structured lists — doctors, dishes, property listings, car models, anything. Define fields once and get a table, add/edit forms, search, CSV export and a live list section you can drop onto any page." },
              { q: "Can I undo a publish?", a: "Yes. Every publish creates a numbered version. You can roll the live site back to any previous version in one click, or restore an old version to your draft and keep working on it." },
            ].map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink/5 text-lg font-normal leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-moss px-6 py-14 text-cream sm:px-14 sm:py-20">
          <div className="absolute inset-0 dotgrid opacity-[0.16]" />
          <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sun">Your next customer is searching for you</p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4.6vw,3.8rem)] font-semibold leading-[1.02] tracking-tight">
              Give them somewhere great to land.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/75">
              Start with a template you love, make it unmistakably yours, and publish today.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn-primary px-6 py-3 text-[15px]">
                Start building — it&apos;s free <ArrowRight size={17} />
              </Link>
              <Link href="/login" className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-6 py-3 text-[15px] font-semibold text-cream transition hover:bg-cream/10">
                Sign in to a demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              One studio for your website, your business tools and your automations — built for every kind of business.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
            <div>
              <p className="label">Product</p>
              <ul className="mt-3 space-y-2 text-ink/75">
                <li><a href="#features" className="hover:text-ink">Features</a></li>
                <li><Link href="/templates" className="hover:text-ink">Templates</Link></li>
                <li><a href="#pricing" className="hover:text-ink">Pricing</a></li>
              </ul>
            </div>
            <div>
              <p className="label">Get started</p>
              <ul className="mt-3 space-y-2 text-ink/75">
                <li><Link href="/register" className="hover:text-ink">Create account</Link></li>
                <li><Link href="/login" className="hover:text-ink">Sign in</Link></li>
                <li><Link href="/s/saffron-table" className="hover:text-ink">Live example</Link></li>
              </ul>
            </div>
            <div>
              <p className="label">Industries</p>
              <ul className="mt-3 space-y-2 text-ink/75">
                {CATEGORIES.slice(0, 3).map((c) => (
                  <li key={c.id}><Link href={`/templates?category=${c.id}`} className="hover:text-ink">{c.label}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <span>© {new Date().getFullYear()} Zezha Business Studio. All rights reserved.</span>
            <span className="inline-flex items-center gap-1.5"><Sparkles size={12} className="text-brand" /> Create · Design · Automate · Publish</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
