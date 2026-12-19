import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";
import { FONTS, RADII } from "@/lib/types";

export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function TemplatePoster({ id, className = "" }: { id: string; className?: string }) {
  const tpl = TEMPLATES.find((t) => t.id === id);
  if (!tpl) return null;
  const th = tpl.theme;
  const heading = FONTS[th.headingFont].stack;
  const radius = RADII[th.radius].value;
  return (
    <Link
      href={`/templates/${tpl.id}`}
      className={`group panel flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg ${className}`}
    >
      <div
        className="relative flex h-60 flex-col justify-between overflow-hidden p-5"
        style={{ background: th.background, color: th.ink, fontFamily: heading }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tpl.featuredImage}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          style={{ opacity: th.dark ? 0.6 : 0.9 }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${withAlpha(th.background, 0.1)} 0%, ${withAlpha(th.background, 0.55)} 45%, ${th.background} 96%)`,
          }}
        />
        <div className="relative flex items-center justify-between">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{ background: th.primary, color: th.primaryInk, borderRadius: radius }}
          >
            {tpl.categoryLabel}
          </span>
          <span
            className="flex h-7 w-7 items-center justify-center text-sm font-bold"
            style={{ background: th.primary, color: th.primaryInk, borderRadius: `calc(${radius} * 0.6)` }}
          >
            {tpl.name.charAt(0)}
          </span>
        </div>
        <div className="relative">
          <h3 className="text-[1.7rem] font-semibold leading-[1.05] tracking-tight">{tpl.name}</h3>
          <p className="mt-1.5 max-w-[92%] font-sans text-xs leading-relaxed" style={{ color: withAlpha(th.ink, 0.82) }}>
            {tpl.tagline}
          </p>
          <span
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 font-sans text-xs font-semibold"
            style={{ background: th.primary, color: th.primaryInk, borderRadius: radius }}
          >
            Explore template <ArrowRight size={13} />
          </span>
        </div>
      </div>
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
