"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import { createSiteAction, type OnboardingState } from "@/app/actions/onboarding";
import { TEMPLATES, getTemplate, STARTER_MODULES } from "@/lib/templates";
import { withAlpha } from "@/components/TemplatePoster";
import { CATEGORIES, FONTS, RADII } from "@/lib/types";
import { slugify } from "@/lib/utils";

const initial: OnboardingState = {};

export default function OnboardingWizard({ initialTemplate }: { initialTemplate?: string }) {
  const preset = initialTemplate ? getTemplate(initialTemplate) : undefined;
  const [state, formAction, pending] = useActionState(createSiteAction, initial);
  const [step, setStep] = useState(preset ? 3 : 1);
  const [category, setCategory] = useState(preset?.category ?? "");
  const [templateId, setTemplateId] = useState(preset?.id ?? "");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [tagline, setTagline] = useState(preset?.tagline ?? "");

  const tpl = templateId ? getTemplate(templateId) : undefined;
  const categoryTemplates = useMemo(() => TEMPLATES.filter((t) => t.category === category), [category]);
  const starter = tpl ? STARTER_MODULES[tpl.category] : undefined;
  const finalSlug = slugTouched ? slugify(slug) : slugify(name);

  function pickCategory(id: string) {
    setCategory(id);
    if (tpl && tpl.category !== id) {
      setTemplateId("");
      setTagline("");
    }
  }

  function pickTemplate(id: string) {
    setTemplateId(id);
    const t = getTemplate(id);
    if (t && !tagline) setTagline(t.tagline);
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      {/* Stepper */}
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        {[
          { n: 1, label: "Industry" },
          { n: 2, label: "Template" },
          { n: 3, label: "Name & address" },
        ].map((s, i) => {
          const done = step > s.n;
          const active = step === s.n;
          return (
            <li key={s.n} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (s.n === 1 || (s.n === 2 && category) || (s.n === 3 && tpl)) setStep(s.n);
                }}
                className="flex items-center gap-2"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    done ? "bg-moss text-cream" : active ? "bg-ink text-cream" : "border border-line bg-cream text-muted"
                  }`}
                >
                  {done ? <Check size={14} strokeWidth={3} /> : s.n}
                </span>
                <span className={`font-semibold ${active ? "text-ink" : done ? "text-ink/75" : "text-muted"}`}>{s.label}</span>
              </button>
              {i < 2 && <span className="h-px w-8 bg-line sm:w-14" />}
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <section className="mt-10">
          <p className="label text-brand">Step 1 of 3</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">What kind of business are you?</h1>
          <p className="mt-3 max-w-2xl text-muted">This shapes your starting template and the first data module we set up for you. You can add more later.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((c) => {
              const selected = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => pickCategory(c.id)}
                  className={`group relative h-52 overflow-hidden rounded-2xl border-2 text-left transition ${
                    selected ? "border-brand ring-4 ring-brand/15" : "border-transparent hover:border-ink/30"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
                    <p className="font-display text-2xl font-semibold leading-tight">{c.label}</p>
                    <p className="mt-1 text-xs text-cream/75">{c.blurb}</p>
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sun">
                      {TEMPLATES.filter((t) => t.category === c.id).length} templates
                    </p>
                  </div>
                  {selected && (
                    <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white">
                      <Check size={15} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-8 flex justify-end">
            <button type="button" disabled={!category} onClick={() => setStep(2)} className="btn-primary px-6 py-3">
              Choose a template <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="mt-10">
          <p className="label text-brand">Step 2 of 3</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Pick your starting point</h1>
          <p className="mt-3 max-w-2xl text-muted">Every template comes with four complete pages, a colour and font system and realistic copy. Everything is editable afterwards.</p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {categoryTemplates.map((t) => {
              const th = t.theme;
              const selected = templateId === t.id;
              return (
                <div
                  key={t.id}
                  className={`overflow-hidden rounded-2xl border-2 bg-cream transition ${selected ? "border-brand ring-4 ring-brand/15" : "border-line"}`}
                >
                  <button type="button" onClick={() => pickTemplate(t.id)} className="block w-full text-left">
                    <div
                      className="relative flex h-56 flex-col justify-end overflow-hidden p-5"
                      style={{ background: th.background, color: th.ink, fontFamily: FONTS[th.headingFont].stack }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={t.featuredImage} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: th.dark ? 0.55 : 0.85 }} />
                      <div
                        className="absolute inset-0"
                        style={{ background: `linear-gradient(180deg, ${withAlpha(th.background, 0.1)}, ${withAlpha(th.background, 0.5)} 50%, ${th.background} 96%)` }}
                      />
                      <div className="relative">
                        <span
                          className="mb-2 inline-block px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.14em]"
                          style={{ background: th.primary, color: th.primaryInk, borderRadius: RADII[th.radius].value }}
                        >
                          {t.categoryLabel}
                        </span>
                        <p className="text-3xl font-semibold leading-tight tracking-tight">{t.name}</p>
                        <p className="mt-1 font-sans text-sm" style={{ color: withAlpha(th.ink, 0.82) }}>{t.tagline}</p>
                      </div>
                    </div>
                  </button>
                  <div className="p-5">
                    <p className="text-sm leading-relaxed text-muted">{t.description}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {t.pages.map((p) => (
                        <li key={p.slug} className="chip bg-ink/5 text-[11px] text-ink/75">{p.title}</li>
                      ))}
                    </ul>
                    <div className="mt-5 flex items-center justify-between">
                      <Link href={`/templates/${t.id}`} target="_blank" className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-ink">
                        Open full preview
                      </Link>
                      <button
                        type="button"
                        onClick={() => pickTemplate(t.id)}
                        className={selected ? "btn-ink btn-sm" : "btn-outline btn-sm"}
                      >
                        {selected ? <><Check size={14} /> Selected</> : "Select"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button type="button" onClick={() => setStep(1)} className="btn-ghost">
              <ArrowLeft size={16} /> Back
            </button>
            <button type="button" disabled={!tpl} onClick={() => setStep(3)} className="btn-primary px-6 py-3">
              Continue <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {step === 3 && tpl && (
        <section className="mt-10">
          <p className="label text-brand">Step 3 of 3</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Name your site and choose its address</h1>
          <p className="mt-3 max-w-2xl text-muted">We will create all {tpl.pages.length} pages from the {tpl.name} template and publish your first version straight away. You can edit everything after.</p>

          <form action={formAction} className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <input type="hidden" name="template" value={tpl.id} />
            <div className="space-y-5 rounded-2xl border border-line bg-cream p-6 sm:p-7">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Business name</span>
                <input
                  className="input"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={tpl.name}
                  maxLength={80}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Site address</span>
                <div className="flex items-center overflow-hidden rounded-xl border border-line bg-white focus-within:border-ink/40 focus-within:ring-2 focus-within:ring-brand/15">
                  <span className="border-r border-line bg-paper px-3.5 py-2.5 text-sm text-muted">/s/</span>
                  <input
                    className="min-w-0 flex-1 px-3.5 py-2.5 text-sm outline-none"
                    name="slug"
                    value={slugTouched ? slug : finalSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    placeholder="your-business"
                    maxLength={48}
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                  />
                </div>
                <span className="mt-2 block text-xs text-muted">
                  Your page will live at <span className="font-semibold text-ink">/s/{finalSlug || "your-business"}</span> — and at <span className="font-semibold text-ink">{finalSlug || "your-business"}.zezha.in</span> once you point DNS.
                </span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Tagline (optional)</span>
                <input className="input" name="tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={160} placeholder="One line about your business" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Phone (optional)</span>
                  <input className="input" name="phone" type="tel" placeholder="+91 80 0000 0000" maxLength={40} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Contact email (optional)</span>
                  <input className="input" name="contactEmail" type="email" placeholder="hello@yourbusiness.in" maxLength={120} />
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Address (optional)</span>
                <input className="input" name="address" placeholder="Street, area, city" maxLength={240} />
              </label>

              {state.error && (
                <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" /> {state.error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button type="button" onClick={() => setStep(2)} className="btn-ghost">
                  <ArrowLeft size={16} /> Back
                </button>
                <button type="submit" disabled={pending || !name.trim() || !finalSlug} className="btn-primary px-6 py-3">
                  {pending ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  Create my site & publish
                </button>
              </div>
            </div>

            <aside className="h-fit space-y-4">
              <div
                className="overflow-hidden rounded-2xl border border-line p-5"
                style={{ background: tpl.theme.background, color: tpl.theme.ink, fontFamily: FONTS[tpl.theme.headingFont].stack }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{ background: tpl.theme.primary, color: tpl.theme.primaryInk, borderRadius: RADII[tpl.theme.radius].value }}
                  >
                    {tpl.categoryLabel}
                  </span>
                  <span className="flex gap-1.5" aria-hidden="true">
                    {[tpl.theme.primary, tpl.theme.accent, tpl.theme.ink].map((c, i) => (
                      <span key={i} className="h-4 w-4 rounded-full border" style={{ background: c, borderColor: withAlpha(tpl.theme.ink, 0.2) }} />
                    ))}
                  </span>
                </div>
                <p className="mt-4 text-2xl font-semibold leading-tight">{name.trim() || tpl.name}</p>
                <p className="mt-1 font-sans text-sm" style={{ color: withAlpha(tpl.theme.ink, 0.8) }}>
                  {tagline.trim() || tpl.tagline}
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-cream p-5">
                <p className="label">What gets created</p>
                <ul className="mt-3 space-y-2.5 text-sm">
                  <li className="flex items-start gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-brand" strokeWidth={2.6} /> {tpl.pages.length} pages: {tpl.pages.map((p) => p.title).join(", ")}</li>
                  <li className="flex items-start gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-brand" strokeWidth={2.6} /> Starter module “{starter?.name}” with {starter?.records.length} sample records</li>
                  <li className="flex items-start gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-brand" strokeWidth={2.6} /> Contact form wired to your enquiry inbox</li>
                  <li className="flex items-start gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-brand" strokeWidth={2.6} /> Version 1 published immediately</li>
                </ul>
                <button type="button" onClick={() => setStep(2)} className="mt-4 text-xs font-semibold text-muted underline underline-offset-4 hover:text-ink">
                  Change template
                </button>
              </div>
            </aside>
          </form>
        </section>
      )}
    </div>
  );
}
