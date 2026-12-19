import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";
import { FONTS, RADII } from "@/lib/types";
import type { TemplateDef } from "@/lib/types";

export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const STYLE_KEYS = ["classic", "modern", "bold", "luxe", "fresh", "editorial", "coastal", "minimal", "premier", "noir"];

function variantFor(tpl: TemplateDef): number {
  const suffix = tpl.id.split("-").pop() || "";
  const byKey = STYLE_KEYS.indexOf(suffix);
  if (byKey >= 0) return byKey;
  const peers = TEMPLATES.filter((t) => t.category === tpl.category);
  const idx = peers.indexOf(tpl);
  return (idx * 5 + tpl.category.length + 1) % STYLE_KEYS.length;
}

interface PreviewProps {
  tpl: TemplateDef;
  bg: string;
  fg: string;
  pr: string;
  prInk: string;
  ac: string;
  sf: string;
  heading: string;
  radius: string;
  alt: string;
  dark: boolean;
}

function Classic({ tpl, bg, fg, pr, prInk, heading, radius, alt }: PreviewProps) {
  return (
    <div className="flex h-60 overflow-hidden" style={{ background: bg, color: fg }}>
      <div className="flex w-[58%] flex-col justify-between p-5" style={{ fontFamily: heading }}>
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: pr, color: prInk }}>
            {tpl.name.charAt(0)}
          </span>
          <span className="font-sans text-[10px] font-bold uppercase tracking-[0.16em]">{tpl.categoryLabel}</span>
        </div>
        <div>
          <h3 className="text-[1.5rem] font-semibold leading-[1.05] tracking-tight">{tpl.name}</h3>
          <p className="mt-1.5 line-clamp-2 font-sans text-[11px] leading-snug" style={{ color: fg }}>
            {tpl.tagline}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 font-sans text-[10px] font-semibold" style={{ background: pr, color: prInk, borderRadius: radius }}>
            Explore <ArrowRight size={11} />
          </span>
        </div>
      </div>
      <div className="w-[42%] p-3 pl-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={{ borderRadius: radius }} />
      </div>
    </div>
  );
}

function Modern({ tpl, pr, prInk, heading, radius, alt }: PreviewProps) {
  return (
    <div className="relative flex h-60 flex-col justify-between overflow-hidden p-4" style={{ background: "#0b1424", color: "#ffffff", fontFamily: heading }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(8,14,28,0.84) 0%, rgba(8,14,28,0.88) 45%, rgba(8,14,28,0.97) 100%)" }} />
      <div className="relative flex items-center justify-between">
        <span className="rounded-full bg-white px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: "#0f1c2e" }}>
          {tpl.categoryLabel}
        </span>
        <span className="px-3 py-1 font-sans text-[10px] font-semibold" style={{ background: pr, color: prInk, borderRadius: radius }}>
          Book now
        </span>
      </div>
      <div className="relative text-center">
        <h3 className="mx-auto max-w-[92%] text-[1.7rem] font-semibold leading-[1.04] tracking-tight">{tpl.name}</h3>
        <p className="mx-auto mt-1.5 line-clamp-2 max-w-[88%] font-sans text-[11px] leading-snug text-white">{tpl.tagline}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 bg-white px-3.5 py-1.5 font-sans text-[10px] font-semibold" style={{ color: "#0f1c2e", borderRadius: radius }}>
          Get started <ArrowRight size={11} />
        </span>
      </div>
    </div>
  );
}

function Bold({ tpl, bg, pr, prInk, ac, heading, radius, alt }: PreviewProps) {
  return (
    <div className="relative flex h-60 flex-col overflow-hidden" style={{ background: pr, color: prInk, fontFamily: heading }}>
      <div className="relative z-10 flex items-center justify-between p-4 pb-2">
        <span className="font-sans text-[10px] font-extrabold uppercase tracking-[0.18em]">{tpl.categoryLabel}</span>
        <span className="px-2 py-0.5 font-sans text-[9px] font-bold uppercase tracking-[0.12em]" style={{ background: prInk, color: pr }}>
          {tpl.name.split(" ")[0]}
        </span>
      </div>
      <div className="absolute right-0 top-[42px] h-[118px] w-[54%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="relative z-10 mt-auto max-w-[68%] p-4 pt-2">
        <h3 className="text-[1.65rem] font-extrabold uppercase leading-[0.95] tracking-tight">{tpl.name}</h3>
        <p className="mt-1.5 line-clamp-2 font-sans text-[11px] font-medium leading-snug" style={{ color: prInk }}>
          {tpl.tagline}
        </p>
        <span className="mt-3 inline-flex items-center gap-1 px-3 py-1.5 font-sans text-[10px] font-bold" style={{ background: prInk, color: pr, borderRadius: radius }}>
          Explore <ArrowRight size={11} />
        </span>
      </div>
    </div>
  );
}

function Luxe({ tpl, bg, fg, ac, heading, alt }: PreviewProps) {
  return (
    <div className="flex h-60 flex-col p-3" style={{ background: bg, color: fg }}>
      <div className="flex flex-1 flex-col items-center justify-center border px-4 text-center" style={{ borderColor: withAlpha(fg, 0.3), fontFamily: heading }}>
        <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.3em]" style={{ color: fg }}>
          {tpl.categoryLabel}
        </span>
        <h3 className="mt-2 text-[1.55rem] leading-none tracking-[0.02em]">{tpl.name}</h3>
        <span className="mt-2 h-px w-10" style={{ background: ac }} />
        <p className="mt-2 line-clamp-1 max-w-[90%] font-sans text-[10px]" style={{ color: fg }}>
          {tpl.tagline}
        </p>
      </div>
      <div className="h-[38%] overflow-hidden border-x border-b" style={{ borderColor: withAlpha(fg, 0.3) }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
    </div>
  );
}

function Fresh({ tpl, bg, fg, pr, prInk, heading, radius, alt }: PreviewProps) {
  return (
    <div className="relative h-60 overflow-hidden p-3" style={{ background: bg }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={{ borderRadius: `calc(${radius} * 1.2)` }} />
      <div className="absolute right-6 top-6 rounded-full px-2.5 py-1 font-sans text-[9px] font-bold uppercase tracking-[0.14em]" style={{ background: bg, color: fg }}>
        {tpl.categoryLabel}
      </div>
      <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3 p-3.5" style={{ background: bg, color: fg, borderRadius: radius, boxShadow: "0 12px 28px -14px rgba(0,0,0,0.45)" }}>
        <div className="min-w-0" style={{ fontFamily: heading }}>
          <h3 className="truncate text-[1.15rem] font-semibold leading-tight">{tpl.name}</h3>
          <p className="mt-0.5 line-clamp-1 font-sans text-[10px]" style={{ color: fg }}>
            {tpl.tagline}
          </p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: pr, color: prInk }}>
          <ArrowRight size={14} />
        </span>
      </div>
    </div>
  );
}

function Editorial({ tpl, bg, fg, pr, prInk, heading, alt }: PreviewProps) {
  return (
    <div className="flex h-60 flex-col" style={{ background: bg, color: fg }}>
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between border-b pb-2 font-sans text-[9px] font-bold uppercase tracking-[0.2em]" style={{ borderColor: withAlpha(fg, 0.6), color: fg }}>
          <span>{tpl.categoryLabel}</span>
          <span>The {tpl.categoryLabel} Edit</span>
        </div>
        <h3 className="mt-2.5 text-[1.6rem] leading-[0.98] tracking-tight" style={{ fontFamily: heading }}>
          {tpl.name}
        </h3>
      </div>
      <div className="relative mt-3 flex-1 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92), rgba(0,0,0,0.68) 60%, rgba(0,0,0,0.2) 100%)" }}>
          <p className="line-clamp-2 max-w-[70%] font-sans text-[10px] font-medium leading-snug text-white">{tpl.tagline}</p>
          <span className="shrink-0 px-2.5 py-1 font-sans text-[9px] font-bold uppercase tracking-wider" style={{ background: pr, color: prInk }}>
            Read on
          </span>
        </div>
      </div>
    </div>
  );
}

function Coastal({ tpl, pr, prInk, heading, alt }: PreviewProps) {
  return (
    <div className="relative flex h-60 flex-col justify-between overflow-hidden p-5" style={{ background: "#07161c", color: "#ffffff", fontFamily: heading }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(5,18,24,0.8) 0%, rgba(5,18,24,0.68) 28%, rgba(5,18,24,0.93) 58%, rgba(5,18,24,0.97) 100%)" }} />
      <div className="relative flex items-center justify-between">
        <span className="rounded-full px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.18em] text-white" style={{ background: "#0b1518" }}>
          {tpl.categoryLabel}
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: pr, color: prInk }}>
          {tpl.name.charAt(0)}
        </span>
      </div>
      <div className="relative max-w-[86%]">
        <span className="mb-2 block h-0.5 w-8" style={{ background: pr }} />
        <h3 className="text-[1.75rem] font-semibold leading-[1.02] tracking-tight">{tpl.name}</h3>
        <p className="mt-1.5 line-clamp-2 font-sans text-[11px] leading-snug text-white">{tpl.tagline}</p>
        <span className="mt-3 inline-flex items-center gap-1 font-sans text-[10px] font-semibold text-white underline decoration-white/70 underline-offset-4">
          See the site <ArrowRight size={11} />
        </span>
      </div>
    </div>
  );
}

function Minimal({ tpl, bg, fg, pr, prInk, heading, radius, alt }: PreviewProps) {
  return (
    <div className="relative flex h-60 flex-col justify-between p-5" style={{ background: bg, color: fg }}>
      <div className="flex items-center justify-between font-sans text-[10px] font-semibold uppercase tracking-[0.2em]">
        <span>{tpl.categoryLabel}</span>
        <span style={{ color: fg }}>{tpl.name.split(" ")[0]}</span>
      </div>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 max-w-[60%]">
          <h3 className="text-[1.7rem] font-medium leading-[1.02] tracking-tight" style={{ fontFamily: heading }}>
            {tpl.name}
          </h3>
          <div className="mt-3 flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full" style={{ background: pr, color: prInk }}>
              <ArrowRight size={12} />
            </span>
            <p className="line-clamp-2 font-sans text-[10px] leading-snug" style={{ color: fg }}>
              {tpl.tagline}
            </p>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="h-24 w-24 shrink-0 object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={{ borderRadius: radius, border: `1px solid ${withAlpha(fg, 0.14)}` }} />
      </div>
    </div>
  );
}

function Premier({ tpl, bg, fg, heading, radius, alt }: PreviewProps) {
  return (
    <div className="flex h-60 flex-col items-center px-5 pt-4" style={{ background: bg, color: fg, fontFamily: heading }}>
      <div className="flex w-full items-center justify-between font-sans text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: fg }}>
        <span>{tpl.categoryLabel}</span>
        <span className="px-2 py-0.5" style={{ background: withAlpha(fg, 0.08), color: fg, borderRadius: radius }}>
          Featured
        </span>
      </div>
      <div className="mt-2 h-[102px] w-[150px] overflow-hidden" style={{ borderRadius: `999px 999px ${radius} ${radius}`, border: `2px solid ${withAlpha(fg, 0.25)}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <h3 className="mt-2 text-center text-[1.3rem] font-semibold leading-tight">{tpl.name}</h3>
      <p className="mt-0.5 line-clamp-1 max-w-[90%] text-center font-sans text-[10px]" style={{ color: fg }}>
        {tpl.tagline}
      </p>
    </div>
  );
}

function Noir({ tpl, pr, heading, alt }: PreviewProps) {
  return (
    <div className="relative flex h-60 flex-col items-center justify-center overflow-hidden px-8 text-center" style={{ background: "#101312", color: "#f4f1ea", fontFamily: heading }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tpl.featuredImage} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-500 group-hover:scale-[1.03]" />
      <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 45%, rgba(16,19,18,0.86), rgba(16,19,18,0.97))" }} />
      <div className="absolute inset-3 border" style={{ borderColor: withAlpha(pr, 0.55) }} />
      <div className="relative">
        <span className="font-sans text-[9px] font-bold uppercase tracking-[0.34em] text-[#f4f1ea]">{tpl.categoryLabel}</span>
        <h3 className="mt-2 text-[1.65rem] font-semibold uppercase leading-none tracking-[0.06em]">{tpl.name}</h3>
        <span className="mx-auto mt-2.5 block h-px w-8" style={{ background: pr }} />
        <p className="mx-auto mt-2 line-clamp-2 max-w-[220px] font-sans text-[10px] leading-snug text-[#f4f1ea]">{tpl.tagline}</p>
      </div>
    </div>
  );
}

const VARIANTS = [Classic, Modern, Bold, Luxe, Fresh, Editorial, Coastal, Minimal, Premier, Noir];

export default function TemplatePoster({ id, className = "" }: { id: string; className?: string }) {
  const tpl = TEMPLATES.find((t) => t.id === id);
  if (!tpl) return null;
  const th = tpl.theme;
  const variant = variantFor(tpl);
  const Preview = VARIANTS[variant];
  const alt = `${tpl.name} — ${tpl.categoryLabel} website template preview`;
  return (
    <Link
      href={`/templates/${tpl.id}`}
      className={`group panel flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg ${className}`}
    >
      <Preview
        tpl={tpl}
        bg={th.background}
        fg={th.ink}
        pr={th.primary}
        prInk={th.primaryInk}
        ac={th.accent}
        sf={th.surface}
        heading={FONTS[th.headingFont].stack}
        radius={RADII[th.radius].value}
        alt={alt}
        dark={!!th.dark}
      />
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{tpl.name}</p>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted">{tpl.description}</p>
        </div>
        <span className="flex shrink-0 gap-1.5" aria-hidden="true">
          {[th.primary, th.accent, th.ink, th.surface].map((c, i) => (
            <span key={i} className="h-4 w-4 rounded-full border border-ink/10" style={{ background: c }} />
          ))}
        </span>
      </div>
    </Link>
  );
}
