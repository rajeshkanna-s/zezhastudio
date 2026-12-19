import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";
import { DESIGN_STYLES, FONTS, RADII, type DesignStyleKey, type TemplateDef } from "@/lib/types";
import { resolveDesignStyle } from "@/lib/theme";

export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const STYLE_KEYS: DesignStyleKey[] = [
  "classic", "modern", "bold", "luxe", "fresh", "editorial", "coastal", "minimal", "premier", "noir",
];

function variantFor(tpl: TemplateDef): number {
  const styleKey = resolveDesignStyle(tpl.theme, tpl.id);
  const byStyle = STYLE_KEYS.indexOf(styleKey);
  if (byStyle >= 0) return byStyle;
  const peers = TEMPLATES.filter((t) => t.category === tpl.category);
  return Math.max(0, peers.indexOf(tpl)) % STYLE_KEYS.length;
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

function MiniNav({ fg, brand, dot }: { fg: string; brand: string; dot: string }) {
  return (
    <div className="flex items-center justify-between gap-2 pb-2 font-sans text-[8px] font-semibold uppercase tracking-[0.18em]" style={{ color: withAlpha(fg, 0.72) }}>
      <span className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: dot }} />
        <span className="truncate">{brand}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2 opacity-80">
        <span>Pages</span>
        <span>Book</span>
      </span>
    </div>
  );
}

function Classic({ tpl, bg, fg, pr, prInk, ac, heading, radius, alt }: PreviewProps) {
  return (
    <div className="flex h-64 overflow-hidden" style={{ background: bg, color: fg }}>
      <div className="flex w-[56%] flex-col justify-between p-5" style={{ fontFamily: heading }}>
        <MiniNav fg={fg} brand={tpl.categoryLabel} dot={pr} />
        <div>
          <span className="mb-2 block h-px w-7" style={{ background: ac }} />
          <h3 className="text-[1.45rem] font-semibold leading-[1.03] tracking-tight">{tpl.name}</h3>
          <p className="mt-2 line-clamp-2 font-sans text-[11px] leading-snug" style={{ color: withAlpha(fg, 0.78) }}>
            {tpl.tagline}
          </p>
          <span
            className="mt-3.5 inline-flex items-center gap-1 px-3 py-1.5 font-sans text-[10px] font-semibold shadow-sm"
            style={{ background: pr, color: prInk, borderRadius: radius }}
          >
            Explore <ArrowRight size={10} />
          </span>
        </div>
      </div>
      <div className="relative w-[44%] p-3 pl-0">
        <div className="relative h-full w-full overflow-hidden shadow-md" style={{ borderRadius: radius }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tpl.featuredImage}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div className="pointer-events-none absolute inset-1.5 border border-white/30" style={{ borderRadius: `calc(${radius} * 0.7)` }} />
        </div>
      </div>
    </div>
  );
}

function Modern({ tpl, pr, prInk, heading, radius, alt }: PreviewProps) {
  return (
    <div className="relative flex h-64 flex-col justify-between overflow-hidden p-5" style={{ background: "#0b1424", color: "#ffffff", fontFamily: heading }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={tpl.featuredImage}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(8,14,26,0.52) 0%, rgba(8,14,26,0.18) 38%, rgba(8,14,26,0.78) 76%, rgba(8,14,26,0.92) 100%)" }}
      />
      <div className="relative flex items-center justify-between gap-2">
        <span className="rounded-full border border-white/25 bg-black/35 px-2.5 py-1 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
          {tpl.categoryLabel}
        </span>
        <span
          className="px-2.5 py-1 font-sans text-[9px] font-semibold uppercase tracking-[0.12em] shadow-sm"
          style={{ background: pr, color: prInk, borderRadius: radius }}
        >
          Book now
        </span>
      </div>
      <div className="relative">
        <h3 className="max-w-[92%] text-[1.68rem] font-semibold leading-[1.02] tracking-tight drop-shadow-sm">
          {tpl.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 max-w-[88%] font-sans text-[11px] leading-snug text-white/88">
          {tpl.tagline}
        </p>
      </div>
    </div>
  );
}

function Bold({ tpl, pr, prInk, heading, radius, alt }: PreviewProps) {
  return (
    <div className="relative flex h-64 flex-col justify-between overflow-hidden" style={{ background: "#0f0e0d", color: "#ffffff", fontFamily: heading }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={tpl.featuredImage}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(105deg, rgba(12,11,10,0.92) 0%, rgba(12,11,10,0.68) 48%, rgba(12,11,10,0.12) 100%)" }}
      />
      <div className="relative z-10 flex items-center justify-between p-4">
        <span className="inline-flex items-center gap-1.5 font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-white/90">
          <span className="h-2 w-2" style={{ background: pr }} />
          {tpl.categoryLabel}
        </span>
        <span
          className="px-2 py-0.5 font-sans text-[9px] font-bold uppercase tracking-[0.14em]"
          style={{ background: pr, color: prInk, borderRadius: "2px" }}
        >
          Live
        </span>
      </div>
      <div className="relative z-10 max-w-[78%] p-5 pt-0">
        <h3 className="text-[1.72rem] font-bold uppercase leading-[0.94] tracking-tight">{tpl.name}</h3>
        <p className="mt-2 line-clamp-2 font-sans text-[11px] font-medium leading-snug text-white/85">
          {tpl.tagline}
        </p>
        <span
          className="mt-3.5 inline-flex items-center gap-1 px-3 py-1.5 font-sans text-[9px] font-bold uppercase tracking-[0.16em]"
          style={{ background: pr, color: prInk, borderRadius: radius }}
        >
          Explore <ArrowRight size={10} />
        </span>
      </div>
    </div>
  );
}

function Luxe({ tpl, bg, fg, ac, heading, alt }: PreviewProps) {
  return (
    <div className="flex h-64 flex-col p-2.5" style={{ background: bg, color: fg }}>
      <div className="flex flex-1 flex-col overflow-hidden border" style={{ borderColor: withAlpha(fg, 0.24) }}>
        <div className="flex flex-col items-center justify-center px-4 py-4 text-center" style={{ fontFamily: heading }}>
          <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.34em]" style={{ color: withAlpha(fg, 0.72) }}>
            {tpl.categoryLabel}
          </span>
          <h3 className="mt-1.5 text-[1.5rem] font-semibold leading-none tracking-[0.02em]">{tpl.name}</h3>
          <span className="mt-2 h-px w-10" style={{ background: ac }} />
          <p className="mt-1.5 line-clamp-1 max-w-[90%] font-sans text-[10px]" style={{ color: withAlpha(fg, 0.76) }}>
            {tpl.tagline}
          </p>
        </div>
        <div className="relative flex-1 overflow-hidden border-t" style={{ borderColor: withAlpha(fg, 0.16) }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tpl.featuredImage}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          <div className="pointer-events-none absolute inset-2 border border-white/25" />
        </div>
      </div>
    </div>
  );
}

function Fresh({ tpl, bg, fg, pr, prInk, heading, radius, alt }: PreviewProps) {
  return (
    <div className="relative h-64 overflow-hidden p-3" style={{ background: bg }}>
      <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: `calc(${radius} * 1.1)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tpl.featuredImage}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-[50%_20%] transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute right-3 top-3 rounded-full px-2.5 py-1 font-sans text-[9px] font-bold uppercase tracking-[0.14em] shadow-sm" style={{ background: withAlpha(bg, 0.94), color: fg }}>
          {tpl.categoryLabel}
        </div>
        <div
          className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 p-3.5 backdrop-blur-md"
          style={{
            background: withAlpha(bg, 0.92),
            color: fg,
            borderRadius: `calc(${radius} * 0.85)`,
            boxShadow: "0 14px 30px -14px rgba(0,0,0,0.45)",
          }}
        >
          <div className="min-w-0" style={{ fontFamily: heading }}>
            <h3 className="truncate text-[1.15rem] font-semibold leading-tight">{tpl.name}</h3>
            <p className="mt-0.5 line-clamp-1 font-sans text-[10px]" style={{ color: withAlpha(fg, 0.78) }}>
              {tpl.tagline}
            </p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm" style={{ background: pr, color: prInk }}>
            <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </div>
  );
}

function Editorial({ tpl, bg, fg, pr, prInk, heading, alt }: PreviewProps) {
  return (
    <div className="flex h-64 flex-col" style={{ background: bg, color: fg }}>
      <div className="px-5 pt-4">
        <div
          className="flex items-center justify-between border-b pb-1.5 font-sans text-[8px] font-bold uppercase tracking-[0.24em]"
          style={{ borderColor: withAlpha(fg, 0.55), color: withAlpha(fg, 0.78) }}
        >
          <span>{tpl.categoryLabel}</span>
          <span>Editorial Edition</span>
        </div>
        <h3 className="mt-2.5 text-[1.55rem] font-semibold leading-[0.98] tracking-tight" style={{ fontFamily: heading }}>
          {tpl.name}
        </h3>
      </div>
      <div className="relative mt-3 flex-1 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tpl.featuredImage}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div
          className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 pb-3 pt-10"
          style={{ background: "linear-gradient(to top, rgba(0,0,0,0.84), rgba(0,0,0,0.32) 60%, transparent)" }}
        >
          <p className="line-clamp-1 max-w-[70%] font-sans text-[10px] font-medium text-white/95">{tpl.tagline}</p>
          <span className="shrink-0 px-2.5 py-1 font-sans text-[8px] font-bold uppercase tracking-[0.18em]" style={{ background: pr, color: prInk }}>
            Read on
          </span>
        </div>
      </div>
    </div>
  );
}

function Coastal({ tpl, pr, prInk, heading, alt }: PreviewProps) {
  return (
    <div className="relative flex h-64 flex-col justify-between overflow-hidden p-5" style={{ background: "#07161c", color: "#ffffff", fontFamily: heading }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={tpl.featuredImage}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(6,22,30,0.44) 0%, rgba(6,22,30,0.14) 34%, rgba(6,22,30,0.78) 76%, rgba(6,22,30,0.92) 100%)" }}
      />
      <div className="relative flex items-center justify-between">
        <span className="rounded-full border border-white/25 bg-black/30 px-2.5 py-1 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
          {tpl.categoryLabel}
        </span>
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold shadow-sm"
          style={{ background: pr, color: prInk }}
        >
          {tpl.name.charAt(0)}
        </span>
      </div>
      <div className="relative max-w-[88%]">
        <span className="mb-2 block h-0.5 w-8" style={{ background: pr }} />
        <h3 className="text-[1.68rem] font-semibold leading-[1.02] tracking-tight">{tpl.name}</h3>
        <p className="mt-1.5 line-clamp-1 font-sans text-[11px] text-white/88">{tpl.tagline}</p>
      </div>
    </div>
  );
}

function Minimal({ tpl, bg, fg, pr, prInk, heading, radius, alt }: PreviewProps) {
  return (
    <div className="relative flex h-64 flex-col justify-between p-5" style={{ background: bg, color: fg }}>
      <MiniNav fg={fg} brand={tpl.categoryLabel} dot={fg} />
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 max-w-[58%]">
          <h3 className="text-[1.65rem] font-medium leading-[1.0] tracking-tight" style={{ fontFamily: heading }}>
            {tpl.name}
          </h3>
          <div className="mt-3.5 flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full" style={{ background: pr, color: prInk }}>
              <ArrowRight size={12} />
            </span>
            <p className="line-clamp-2 font-sans text-[10px] leading-snug" style={{ color: withAlpha(fg, 0.72) }}>
              {tpl.tagline}
            </p>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tpl.featuredImage}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-28 w-28 shrink-0 object-cover shadow-md transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          style={{ borderRadius: radius, border: `1px solid ${withAlpha(fg, 0.12)}` }}
        />
      </div>
    </div>
  );
}

function Premier({ tpl, bg, fg, ac, heading, radius, alt }: PreviewProps) {
  return (
    <div className="flex h-64 flex-col items-center px-5 pt-4" style={{ background: bg, color: fg, fontFamily: heading }}>
      <div className="flex w-full items-center justify-between font-sans text-[8px] font-bold uppercase tracking-[0.2em]" style={{ color: withAlpha(fg, 0.72) }}>
        <span>{tpl.categoryLabel}</span>
        <span className="border px-2 py-0.5" style={{ borderColor: withAlpha(ac, 0.5), color: fg, borderRadius: radius }}>
          Premier
        </span>
      </div>
      <div
        className="mt-2.5 h-[112px] w-[166px] overflow-hidden shadow-md"
        style={{
          borderRadius: `999px 999px ${radius} ${radius}`,
          border: `1.5px solid ${withAlpha(ac, 0.5)}`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tpl.featuredImage}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
      </div>
      <h3 className="mt-2.5 text-center text-[1.32rem] font-semibold leading-tight">{tpl.name}</h3>
      <p className="mt-0.5 line-clamp-1 max-w-[90%] text-center font-sans text-[10px]" style={{ color: withAlpha(fg, 0.72) }}>
        {tpl.tagline}
      </p>
    </div>
  );
}

function Noir({ tpl, pr, heading, alt }: PreviewProps) {
  return (
    <div className="relative flex h-64 flex-col items-center justify-center overflow-hidden px-8 text-center" style={{ background: "#0e100f", color: "#f4f1ea", fontFamily: heading }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={tpl.featuredImage}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover opacity-75 transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(circle at 50% 48%, rgba(12,14,13,0.48), rgba(12,14,13,0.86))" }}
      />
      <div className="pointer-events-none absolute inset-3 border" style={{ borderColor: withAlpha(pr, 0.6) }} />
      <div className="pointer-events-none absolute inset-[17px] border" style={{ borderColor: "rgba(244,241,234,0.16)" }} />
      <div className="relative">
        <span className="font-sans text-[8px] font-bold uppercase tracking-[0.38em] text-[#f4f1ea]/90">{tpl.categoryLabel}</span>
        <h3 className="mt-2.5 text-[1.72rem] font-semibold uppercase leading-[0.98] tracking-[0.06em] drop-shadow-sm">{tpl.name}</h3>
        <span className="mx-auto mt-2.5 block h-px w-9" style={{ background: pr }} />
        <p className="mx-auto mt-2 line-clamp-2 max-w-[230px] font-sans text-[10px] leading-snug text-[#f4f1ea]/88">{tpl.tagline}</p>
      </div>
    </div>
  );
}

const VARIANTS = [Classic, Modern, Bold, Luxe, Fresh, Editorial, Coastal, Minimal, Premier, Noir];

export default function TemplatePoster({ id, className = "" }: { id: string; className?: string }) {
  const tpl = TEMPLATES.find((t) => t.id === id);
  if (!tpl) return null;
  const th = tpl.theme;
  const styleKey = resolveDesignStyle(th, tpl.id);
  const styleLabel = DESIGN_STYLES[styleKey].label;
  const variant = variantFor(tpl);
  const Preview = VARIANTS[variant];
  const alt = `${tpl.name} — ${tpl.categoryLabel} website template preview`;
  return (
    <Link
      href={`/templates/${tpl.id}`}
      className={`group panel flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-ink/30 hover:shadow-xl ${className}`}
    >
      <div className="relative overflow-hidden">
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
        <span
          className="pointer-events-none absolute right-3 top-3 inline-flex translate-y-1 items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-semibold text-cream opacity-0 shadow-lg backdrop-blur transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
        >
          Live preview <ArrowUpRight size={11} />
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-2.5 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{tpl.name}</p>
            <span className="mt-1 inline-flex rounded-full border border-line bg-paper px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
              {styleLabel}
            </span>
          </div>
          <span className="mt-0.5 flex shrink-0 gap-1" aria-hidden="true">
            {[th.primary, th.accent, th.ink, th.surface].map((c, i) => (
              <span key={i} className="h-3.5 w-3.5 rounded-full border border-ink/15" style={{ background: c }} />
            ))}
          </span>
        </div>
        <p className="line-clamp-2 text-xs leading-relaxed text-muted">{tpl.description}</p>
      </div>
    </Link>
  );
}
