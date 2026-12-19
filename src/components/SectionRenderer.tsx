"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import {
  Award, BookOpen, Building2, Car, Check, Clock, Coffee, Flame, GraduationCap, HeartPulse,
  Home, KeyRound, Leaf, MapPin, Phone, Mail, Quote, ShieldCheck, Sparkles, Star, Stethoscope,
  Users, UtensilsCrossed, Wallet, Wrench, ArrowRight,
} from "lucide-react";
import type { Section, Theme } from "@/lib/types";
import { initials, resolveHref } from "@/lib/utils";
import { ensureContrast, mixHex, rgba } from "@/lib/color";
import type { ModuleFieldRow, ModuleRow } from "@/lib/types";
export { themeStyle } from "@/lib/theme";

export type SubmitAction = (
  formName: string,
  pageSlug: string | null,
  values: Record<string, string>
) => Promise<{ ok: boolean; error?: string }>;

export interface PublicTenant {
  name: string;
  slug: string;
  tagline?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface ModuleRenderData {
  module: ModuleRow;
  fields: ModuleFieldRow[];
  records: Array<{ id: number; data: string }>;
}

export interface RenderContext {
  mode?: "live" | "canvas";
  linkBase?: string;
  tenant?: PublicTenant;
  moduleData?: ModuleRenderData | null;
  submitAction?: SubmitAction;
  pageSlug?: string | null;
}

const ICONS: Record<string, typeof Star> = {
  sparkles: Sparkles, "heart-pulse": HeartPulse, stethoscope: Stethoscope, "shield-check": ShieldCheck,
  clock: Clock, leaf: Leaf, award: Award, users: Users, "book-open": BookOpen, "graduation-cap": GraduationCap,
  home: Home, key: KeyRound, building: Building2, car: Car, wrench: Wrench, utensils: UtensilsCrossed,
  coffee: Coffee, phone: Phone, mail: Mail, "map-pin": MapPin, star: Star, check: Check, flame: Flame, wallet: Wallet,
};

const GRID_COLS: Record<string, string> = {
  "2": "sm:grid-cols-2",
  "3": "sm:grid-cols-2 lg:grid-cols-3",
  "4": "sm:grid-cols-2 lg:grid-cols-4",
};

const MODULE_COLS: Record<string, string> = {
  "6": "sm:grid-cols-2 lg:grid-cols-3",
  "9": "sm:grid-cols-2 lg:grid-cols-3",
  "12": "sm:grid-cols-2 lg:grid-cols-3",
  "24": "sm:grid-cols-2 lg:grid-cols-4",
};

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}
function arr<T = Record<string, any>>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function Icon({ name, size = 22 }: { name: string; size?: number }) {
  const C = ICONS[name] ?? Sparkles;
  return <C size={size} strokeWidth={1.8} aria-hidden="true" />;
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-text)" }}>
      <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: "currentColor" }} />
      {children}
    </p>
  );
}

function Btn({
  href,
  children,
  variant = "primary",
  mode,
}: {
  href?: string;
  children: React.ReactNode;
  variant?: "primary" | "outline" | "link";
  mode: "live" | "canvas";
}) {
  if (!children) return null;
  const base = "inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold transition-colors";
  const styles: CSSProperties = {
    borderRadius: "var(--s-radius)",
    fontFamily: "var(--s-font-body)",
  };
  if (variant === "primary") {
    styles.background = "var(--btn-bg)";
    styles.color = "var(--btn-fg)";
  } else if (variant === "outline") {
    styles.border = "1.5px solid var(--line-strong)";
    styles.color = "var(--fg)";
    styles.background = "transparent";
  } else {
    styles.color = "var(--accent-text)";
    styles.padding = "0";
  }
  return (
    <a
      href={mode === "live" ? href : "#"}
      onClick={mode === "canvas" ? (e) => e.preventDefault() : undefined}
      className={base}
      style={styles}
    >
      {children}
    </a>
  );
}

function Shell({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-5 sm:px-8 ${narrow ? "max-w-3xl" : "max-w-6xl"}`}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* Section renderers                                                    */
/* ------------------------------------------------------------------ */

function Hero({ p, ctx }: { p: Record<string, any>; ctx: RenderContext & { linkBase: string; mode: "live" | "canvas" } }) {
  const layout = str(p.layout) || "split";
  const title = str(p.title);
  const subtitle = str(p.subtitle);
  const eyebrow = str(p.eyebrow);
  const image = str(p.image);
  const primaryLabel = str(p.primaryLabel);
  const secondaryLabel = str(p.secondaryLabel);

  if (layout === "overlay") {
    return (
      <section className="relative isolate overflow-hidden" style={{ background: "var(--s-ink)" }}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0" style={{ background: "var(--s-ink)" }} />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: image ? "var(--s-hero-scrim)" : undefined,
          }}
        />
        <div className="relative mx-auto flex min-h-[560px] w-full max-w-6xl flex-col justify-end px-5 pb-16 pt-28 sm:min-h-[640px] sm:px-8 sm:pb-24 sm:pt-36">
          <div className="max-w-2xl" style={{ color: "var(--s-on-ink)" }}>
            {eyebrow && (
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ borderColor: "var(--s-on-dark-line)", color: "var(--s-accent-on-ink)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--s-accent-on-ink)" }} />
                {eyebrow}
              </p>
            )}
            <h1 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(2.6rem, 6vw, 4.6rem)", lineHeight: 1.02, fontWeight: 600, letterSpacing: "-0.02em" }}>
              {title}
            </h1>
            {subtitle && (
              <p className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--s-on-dark-soft)" }}>
                {subtitle}
              </p>
            )}
            {(primaryLabel || secondaryLabel) && (
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode}>{primaryLabel}</Btn>
                {secondaryLabel ? (
                  <a
                    href={ctx.mode === "live" ? resolveHref(str(p.secondaryHref), ctx.linkBase) : "#"}
                    onClick={ctx.mode === "canvas" ? (e) => e.preventDefault() : undefined}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
                    style={{ borderRadius: "var(--s-radius)", border: "1.5px solid var(--s-on-dark-line)", color: "var(--s-on-ink)" }}
                  >
                    {secondaryLabel}
                  </a>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (layout === "centered") {
    return (
      <section className="pb-4 pt-16 sm:pt-24">
        <Shell>
          <div className="mx-auto max-w-3xl text-center">
            <div className="flex justify-center">
              <Eyebrow>{eyebrow}</Eyebrow>
            </div>
            <h1 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(2.3rem, 5vw, 4rem)", lineHeight: 1.05, fontWeight: 600, letterSpacing: "-0.02em" }}>
              {title}
            </h1>
            {subtitle && (
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--fg-muted)" }}>
                {subtitle}
              </p>
            )}
            {(primaryLabel || secondaryLabel) && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode}>{primaryLabel}</Btn>
                <Btn href={resolveHref(str(p.secondaryHref), ctx.linkBase)} variant="outline" mode={ctx.mode}>{secondaryLabel}</Btn>
              </div>
            )}
          </div>
          {image && (
            <div className="mt-12 overflow-hidden" style={{ borderRadius: "calc(var(--s-radius) * 1.4)", border: "1px solid var(--line)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt={title} className="h-[260px] w-full object-cover sm:h-[400px]" />
            </div>
          )}
        </Shell>
      </section>
    );
  }

  if (layout === "banner") {
    return (
      <section className="pb-4 pt-6">
        <Shell>
          <div className="relative">
            {image ? (
              <div className="overflow-hidden" style={{ borderRadius: "calc(var(--s-radius) * 1.4)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt={title} className="h-[280px] w-full object-cover sm:h-[440px]" />
              </div>
            ) : null}
            <div
              className="relative mx-2 -mt-20 p-6 sm:mx-10 sm:-mt-28 sm:p-10"
              style={{
                background: "var(--card-bg)",
                border: "1px solid var(--line)",
                borderRadius: "calc(var(--s-radius) * 1.2)",
                maxWidth: 760,
                boxShadow: "0 24px 48px -28px rgba(0,0,0,0.35)",
              }}
            >
              <Eyebrow>{eyebrow}</Eyebrow>
              <h1 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(2.1rem, 4.4vw, 3.6rem)", lineHeight: 1.04, fontWeight: 600, letterSpacing: "-0.02em" }}>
                {title}
              </h1>
              {subtitle && (
                <p className="mt-5 max-w-xl text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                  {subtitle}
                </p>
              )}
              {(primaryLabel || secondaryLabel) && (
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode}>{primaryLabel}</Btn>
                  {secondaryLabel ? (
                    <Btn href={resolveHref(str(p.secondaryHref), ctx.linkBase)} variant="outline" mode={ctx.mode}>{secondaryLabel}</Btn>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </Shell>
      </section>
    );
  }

  if (layout === "frame") {
    return (
      <section className="pb-6 pt-8 sm:pb-10 sm:pt-14">
        <Shell>
          <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <div
              className="flex flex-col justify-between gap-8 p-7 sm:p-10"
              style={{
                background: "var(--tint-bg)",
                border: "1px solid var(--tint-border)",
                borderRadius: "calc(var(--s-radius) * 1.3)",
              }}
            >
              <div>
                <Eyebrow>{eyebrow}</Eyebrow>
                <h1 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(2.2rem, 4.6vw, 3.8rem)", lineHeight: 1.03, fontWeight: 600, letterSpacing: "-0.02em" }}>
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-5 text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                    {subtitle}
                  </p>
                )}
              </div>
              {(primaryLabel || secondaryLabel) && (
                <div className="flex flex-wrap items-center gap-3">
                  <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode}>{primaryLabel}</Btn>
                  {secondaryLabel ? (
                    <Btn href={resolveHref(str(p.secondaryHref), ctx.linkBase)} variant="outline" mode={ctx.mode}>{secondaryLabel}</Btn>
                  ) : null}
                </div>
              )}
            </div>
            {image && (
              <div className="overflow-hidden" style={{ borderRadius: "calc(var(--s-radius) * 1.3)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt={title} className="h-full min-h-[280px] w-full object-cover lg:min-h-[420px]" />
              </div>
            )}
          </div>
        </Shell>
      </section>
    );
  }

  return (
    <section className="pb-6 pt-10 sm:pb-10 sm:pt-16">
      <Shell>
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(2.5rem, 5.4vw, 4.5rem)", lineHeight: 1.02, fontWeight: 600, letterSpacing: "-0.02em" }}>
              {title}
            </h1>
            {subtitle && (
              <p className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--fg-muted)" }}>
                {subtitle}
              </p>
            )}
            {(primaryLabel || secondaryLabel) && (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode}>{primaryLabel}</Btn>
                <Btn href={resolveHref(str(p.secondaryHref), ctx.linkBase)} variant="outline" mode={ctx.mode}>{secondaryLabel}</Btn>
              </div>
            )}
          </div>
          {image && (
            <div className="relative">
              <div
                className="absolute -inset-3 hidden sm:block"
                style={{ borderRadius: "calc(var(--s-radius) * 1.5)", background: "var(--s-accent)", opacity: 0.16, transform: "rotate(2deg)" }}
              />
              <div className="relative overflow-hidden shadow-xl" style={{ borderRadius: "calc(var(--s-radius) * 1.3)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt={title} className="aspect-[4/3] w-full object-cover" />
              </div>
            </div>
          )}
        </div>
      </Shell>
    </section>
  );
}

function SectionHead({ p, center = false }: { p: Record<string, any>; center?: boolean }) {
  const eyebrow = str(p.eyebrow);
  const title = str(p.title);
  const subtitle = str(p.subtitle);
  return (
    <div className={center ? "mx-auto mb-10 max-w-2xl text-center" : "mb-10 max-w-2xl"}>
      {center ? <div className="flex justify-center"><Eyebrow>{eyebrow}</Eyebrow></div> : <Eyebrow>{eyebrow}</Eyebrow>}
      {title && (
        <h2 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(1.9rem, 3.4vw, 2.75rem)", lineHeight: 1.08, fontWeight: 600, letterSpacing: "-0.015em" }}>
          {title}
        </h2>
      )}
      {subtitle && <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>{subtitle}</p>}
    </div>
  );
}

function Features({ p }: { p: Record<string, any> }) {
  const items = arr<any>(p.items);
  const look = str(p.look) || "cards";
  const cols = GRID_COLS[str(p.columns)] ?? GRID_COLS["3"];
  if (look === "rows") {
    return (
      <Shell>
        <SectionHead p={p} />
        <div className="mx-auto max-w-4xl divide-y" style={{ borderColor: "var(--line)" }}>
          {items.map((it, i) => (
            <div key={i} className="flex items-start gap-5 py-6" style={{ borderColor: "var(--line)" }}>
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center" style={{ borderRadius: "calc(var(--s-radius) * 0.7)", background: "var(--tag-bg)", color: "var(--tag-fg)" }}>
                <Icon name={str(it.icon)} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="text-lg font-semibold" style={{ fontFamily: "var(--s-font-heading)", lineHeight: 1.25 }}>{str(it.title)}</h3>
                  <span className="text-xs font-semibold tabular-nums tracking-[0.14em]" style={{ color: "var(--accent-text)" }}>{String(i + 1).padStart(2, "0")}</span>
                </div>
                {str(it.text) && <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(it.text)}</p>}
              </div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (look === "numbered") {
    return (
      <Shell>
        <SectionHead p={p} />
        <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {items.map((it, i) => (
            <div key={i} className="border-t pt-5" style={{ borderColor: "var(--line-strong)" }}>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold tabular-nums" style={{ color: "var(--accent-text)" }}>{String(i + 1).padStart(2, "0")}</span>
                <span className="h-px w-7" style={{ background: "var(--line-strong)" }} />
                <Icon name={str(it.icon)} size={18} />
              </div>
              <h3 className="mt-4 text-xl font-semibold" style={{ fontFamily: "var(--s-font-heading)", lineHeight: 1.2 }}>{str(it.title)}</h3>
              {str(it.text) && <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(it.text)}</p>}
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <SectionHead p={p} />
      <div className={`grid gap-5 ${cols}`}>
        {items.map((it, i) => (
          <div key={i} className="p-6" style={{ background: "var(--card-bg)", borderRadius: "var(--s-radius)", border: "1px solid var(--line)" }}>
            <div className="mb-5 inline-flex h-11 w-11 items-center justify-center" style={{ borderRadius: "calc(var(--s-radius) * 0.7)", background: "var(--tag-bg)", color: "var(--tag-fg)" }}>
              <Icon name={str(it.icon)} />
            </div>
            <h3 className="text-lg font-semibold" style={{ fontFamily: "var(--s-font-heading)", lineHeight: 1.25 }}>{str(it.title)}</h3>
            {str(it.text) && <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(it.text)}</p>}
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Split({ p, ctx }: { p: Record<string, any>; ctx: RenderContext & { linkBase: string; mode: "live" | "canvas" } }) {
  const bullets = str(p.bullets).split("\n").map((b) => b.trim()).filter(Boolean);
  const image = str(p.image);
  const flip = !!p.flip;
  return (
    <Shell>
      <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
        <div>
          <Eyebrow>{str(p.eyebrow)}</Eyebrow>
          <h2 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(1.9rem, 3.2vw, 2.7rem)", lineHeight: 1.08, fontWeight: 600, letterSpacing: "-0.015em" }}>
            {str(p.title)}
          </h2>
          {str(p.body) && <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(p.body)}</p>}
          {bullets.length > 0 && (
            <ul className="mt-6 space-y-2.5">
              {bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ background: "var(--tag-bg)", color: "var(--tag-fg)" }}>
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
          {str(p.ctaLabel) && (
            <div className="mt-7">
              <Btn href={resolveHref(str(p.ctaHref), ctx.linkBase)} variant="primary" mode={ctx.mode}>{str(p.ctaLabel)}</Btn>
            </div>
          )}
        </div>
        {image && (
          <div className="overflow-hidden" style={{ borderRadius: "calc(var(--s-radius) * 1.3)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={str(p.title)} className="aspect-[5/4] w-full object-cover" />
          </div>
        )}
      </div>
    </Shell>
  );
}

function Stats({ p }: { p: Record<string, any> }) {
  const items = arr<any>(p.items);
  const cards = str(p.look) === "cards";
  return (
    <Shell>
      <div className={cards ? "grid grid-cols-2 gap-4 lg:grid-cols-4" : "grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4"}>
        {items.map((it, i) => (
          <div
            key={i}
            className={cards ? "p-6" : "text-center lg:text-left"}
            style={cards ? { background: "var(--card-bg)", borderRadius: "var(--s-radius)", border: "1px solid var(--line)" } : undefined}
          >
            <p className="tabular-nums" style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(2rem, 3.6vw, 3rem)", lineHeight: 1, fontWeight: 600, letterSpacing: "-0.02em", color: cards ? "var(--accent-text)" : undefined }}>
              {str(it.value)}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--fg-muted)" }}>{str(it.label)}</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Gallery({ p }: { p: Record<string, any> }) {
  const images = arr<any>(p.images).filter((im) => str(im.url));
  const look = str(p.look) || "grid";
  if (look === "mosaic") {
    return (
      <Shell>
        <SectionHead p={p} />
        <div className="grid auto-rows-[170px] grid-cols-2 gap-4 sm:auto-rows-[220px] md:grid-cols-4">
          {images.map((im, i) => {
            const span = i === 0 ? "col-span-2 row-span-2" : images.length === 3 ? "col-span-2" : "col-span-1";
            return (
              <figure key={i} className="relative overflow-hidden" style={{ borderRadius: "calc(var(--s-radius) * 1.1)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={str(im.url)} alt={str(im.caption) || "Gallery photo"} className="h-full w-full object-cover" />
                {str(im.caption) && (
                  <figcaption
                    className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-10 text-xs font-semibold uppercase tracking-[0.12em]"
                    style={{ background: "linear-gradient(to top, rgba(0,0,0,0.72), transparent)", color: "#fff" }}
                  >
                    {str(im.caption)}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      </Shell>
    );
  }
  if (look === "strip") {
    return (
      <Shell>
        <SectionHead p={p} />
        <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 sm:mx-0 sm:px-0">
          {images.map((im, i) => (
            <figure key={i} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[38%]">
              <div className="overflow-hidden" style={{ borderRadius: "calc(var(--s-radius) * 1.1)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={str(im.url)} alt={str(im.caption) || "Gallery photo"} className="aspect-[4/3] w-full object-cover" />
              </div>
              {str(im.caption) && (
                <figcaption className="mt-2.5 text-xs font-medium uppercase tracking-[0.12em]" style={{ color: "var(--fg-muted)" }}>
                  {str(im.caption)}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <SectionHead p={p} center />
      <div className={`grid gap-4 ${images.length >= 3 ? "sm:grid-cols-3" : images.length === 2 ? "sm:grid-cols-2" : ""}`}>
        {images.map((im, i) => (
          <figure key={i} className="group">
            <div className="overflow-hidden" style={{ borderRadius: "calc(var(--s-radius) * 1.1)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={str(im.url)} alt={str(im.caption)} className="aspect-[4/3] w-full object-cover" />
            </div>
            {str(im.caption) && (
              <figcaption className="mt-2.5 text-xs font-medium uppercase tracking-[0.12em]" style={{ color: "var(--fg-muted)" }}>
                {str(im.caption)}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </Shell>
  );
}

function ListSection({ p }: { p: Record<string, any> }) {
  const items = arr<any>(p.items);
  if (str(p.look) === "cards") {
    return (
      <Shell>
        <SectionHead p={p} />
        <div className="grid gap-4 md:grid-cols-3">
          {items.map((it, i) => (
            <div key={i} className="flex flex-col p-6" style={{ background: "var(--card-bg)", borderRadius: "var(--s-radius)", border: "1px solid var(--line)" }}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>{str(it.name)}</h3>
                {str(it.tag) && (
                  <span className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: "var(--tag-bg)", color: "var(--tag-fg)" }}>
                    {str(it.tag)}
                  </span>
                )}
              </div>
              {str(it.desc) && <p className="mt-2 flex-1 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(it.desc)}</p>}
              {str(it.price) && (
                <p className="mt-5 border-t pt-4 text-xl font-semibold tabular-nums" style={{ borderColor: "var(--line)", fontFamily: "var(--s-font-heading)", color: "var(--accent-text)" }}>
                  {str(it.price)}
                </p>
              )}
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <SectionHead p={p} />
      <div className="mx-auto grid max-w-4xl gap-x-12 gap-y-6 md:grid-cols-2">
        {items.map((it, i) => (
          <div key={i} className="flex items-baseline gap-3 border-b pb-5" style={{ borderColor: "var(--line)" }}>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>{str(it.name)}</h3>
                {str(it.tag) && (
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ background: "var(--tag-bg)", color: "var(--tag-fg)" }}>
                    {str(it.tag)}
                  </span>
                )}
              </div>
              {str(it.desc) && <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(it.desc)}</p>}
            </div>
            {str(it.price) && (
              <span className="shrink-0 text-base font-semibold" style={{ fontFamily: "var(--s-font-heading)", color: "var(--accent-text)" }}>{str(it.price)}</span>
            )}
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Team({ p }: { p: Record<string, any> }) {
  const members = arr<any>(p.members);
  if (str(p.look) === "cards") {
    return (
      <Shell>
        <SectionHead p={p} center />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m, i) => (
            <div key={i} className="p-6 text-center" style={{ background: "var(--card-bg)", borderRadius: "var(--s-radius)", border: "1px solid var(--line)" }}>
              {str(m.image) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={str(m.image)} alt={str(m.name)} className="mx-auto h-20 w-20 rounded-full object-cover" />
              ) : (
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-xl font-semibold" style={{ background: "var(--tag-bg)", color: "var(--tag-fg)", fontFamily: "var(--s-font-heading)" }}>
                  {initials(str(m.name))}
                </div>
              )}
              <h3 className="mt-4 text-base font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>{str(m.name)}</h3>
              {str(m.role) && <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--accent-text)" }}>{str(m.role)}</p>}
              {str(m.text) && <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(m.text)}</p>}
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <SectionHead p={p} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m, i) => (
          <div key={i} className="flex items-start gap-4">
            {str(m.image) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={str(m.image)} alt={str(m.name)} className="h-16 w-16 shrink-0 rounded-full object-cover" />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-lg font-semibold" style={{ background: "var(--tag-bg)", color: "var(--tag-fg)", fontFamily: "var(--s-font-heading)" }}>
                {initials(str(m.name))}
              </div>
            )}
            <div>
              <h3 className="text-base font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>{str(m.name)}</h3>
              {str(m.role) && <p className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--accent-text)" }}>{str(m.role)}</p>}
              {str(m.text) && <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(m.text)}</p>}
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Testimonials({ p }: { p: Record<string, any> }) {
  const items = arr<any>(p.items);
  if (str(p.look) === "editorial") {
    const [first, ...rest] = items;
    return (
      <Shell>
        <SectionHead p={p} />
        {first && (
          <figure className="mb-8 border-l-4 pl-6 sm:pl-8" style={{ borderColor: "var(--s-accent)" }}>
            <Quote size={26} strokeWidth={1.8} style={{ color: "var(--accent-text)" }} aria-hidden="true" />
            <blockquote className="mt-4 text-xl leading-snug sm:text-2xl" style={{ fontFamily: "var(--s-font-heading)" }}>
              “{str(first.quote)}”
            </blockquote>
            <figcaption className="mt-5 text-sm">
              <span className="font-semibold">{str(first.name)}</span>
              {str(first.role) && <span style={{ color: "var(--fg-muted)" }}> · {str(first.role)}</span>}
            </figcaption>
          </figure>
        )}
        <div className={rest.length >= 3 ? "grid gap-5 md:grid-cols-3" : "grid gap-5 sm:grid-cols-2"}>
          {rest.map((t, i) => (
            <figure key={i} className="flex flex-col p-6" style={{ background: "var(--card-bg)", borderRadius: "var(--s-radius)", border: "1px solid var(--line)" }}>
              <blockquote className="flex-1 text-[15px] leading-relaxed">“{str(t.quote)}”</blockquote>
              <figcaption className="mt-5 border-t pt-4" style={{ borderColor: "var(--line)" }}>
                <p className="text-sm font-semibold">{str(t.name)}</p>
                {str(t.role) && <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{str(t.role)}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <SectionHead p={p} />
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((t, i) => (
          <figure key={i} className="flex flex-col p-6" style={{ background: "var(--card-bg)", borderRadius: "var(--s-radius)", border: "1px solid var(--line)" }}>
            <Quote size={22} strokeWidth={1.8} style={{ color: "var(--accent-text)" }} aria-hidden="true" />
            <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed">“{str(t.quote)}”</blockquote>
            <figcaption className="mt-5 border-t pt-4" style={{ borderColor: "var(--line)" }}>
              <p className="text-sm font-semibold">{str(t.name)}</p>
              {str(t.role) && <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{str(t.role)}</p>}
            </figcaption>
          </figure>
        ))}
      </div>
    </Shell>
  );
}

function Faq({ p }: { p: Record<string, any> }) {
  const items = arr<any>(p.items);
  return (
    <Shell narrow>
      <SectionHead p={p} />
      <div className="divide-y" style={{ borderColor: "var(--line)" }}>
        {items.map((f, i) => (
          <details key={i} className="group py-5" style={{ borderColor: "var(--line)" }}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>
              {str(f.q)}
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-lg leading-none transition-transform group-open:rotate-45" style={{ background: "var(--tag-bg)", color: "var(--tag-fg)" }}>+</span>
            </summary>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(f.a)}</p>
          </details>
        ))}
      </div>
    </Shell>
  );
}

function Cta({ p, ctx }: { p: Record<string, any>; ctx: RenderContext & { linkBase: string; mode: "live" | "canvas" } }) {
  return (
    <Shell>
      <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)", lineHeight: 1.1, fontWeight: 600, letterSpacing: "-0.015em" }}>{str(p.title)}</h2>
          {str(p.text) && <p className="mt-3 text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(p.text)}</p>}
        </div>
        {str(p.buttonLabel) && (
          <Btn href={resolveHref(str(p.buttonHref), ctx.linkBase)} variant="primary" mode={ctx.mode}>
            {str(p.buttonLabel)} <ArrowRight size={16} />
          </Btn>
        )}
      </div>
    </Shell>
  );
}

function Contact({ p, ctx }: { p: Record<string, any>; ctx: RenderContext & { linkBase: string; mode: "live" | "canvas" } }) {
  const fields = arr<any>(p.fields);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const formName = str(p.formName) || "Contact enquiry";
  const tenant = ctx.tenant;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ctx.submitAction) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (String(fd.get("company") ?? "").trim()) {
      setState("sent");
      return;
    }
    const values: Record<string, string> = {};
    for (const f of fields) {
      const key = str(f.key);
      if (!key) continue;
      const val = String(fd.get(key) ?? "").trim();
      if (f.required && !val) {
        setError(`Please fill in “${str(f.label) || key}”.`);
        setState("error");
        return;
      }
      values[key] = val;
    }
    setState("sending");
    setError("");
    try {
      const res = await ctx.submitAction(formName, ctx.pageSlug ?? null, values);
      if (res.ok) {
        setState("sent");
      } else {
        setError(res.error || "Something went wrong. Please try again.");
        setState("error");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setState("error");
    }
  }

  const inputStyle: CSSProperties = {
    borderRadius: "calc(var(--s-radius) * 0.65)",
    border: "1px solid var(--line-strong)",
    background: "var(--s-bg)",
    color: "var(--s-ink)",
  };

  return (
    <Shell>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <Eyebrow>{str(p.eyebrow)}</Eyebrow>
          <h2 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(1.9rem, 3.2vw, 2.7rem)", lineHeight: 1.08, fontWeight: 600 }}>{str(p.title)}</h2>
          {str(p.text) && <p className="mt-4 max-w-xl text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(p.text)}</p>}
          <div className="mt-8">
            {state === "sent" ? (
              <div className="p-6" style={{ borderRadius: "var(--s-radius)", background: "var(--tint-bg)", border: "1px solid var(--tint-border)" }}>
                <p className="text-base font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>Message received</p>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>{str(p.successText) || "Thank you! We will be in touch soon."}</p>
                {ctx.mode === "live" && (
                  <button type="button" onClick={() => setState("idle")} className="mt-4 text-sm font-semibold underline underline-offset-4" style={{ color: "var(--accent-text)" }}>
                    Send another message
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4" noValidate>
                <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                <div className="grid gap-4 sm:grid-cols-2">
                  {fields.map((f, i) => {
                    const key = str(f.key) || `field_${i}`;
                    const type = str(f.type) || "text";
                    const label = str(f.label) || key;
                    const full = type === "textarea" || fields.length % 2 === 1 && i === fields.length - 1;
                    return (
                      <label key={key} className={`block ${full ? "sm:col-span-2" : ""}`}>
                        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--fg-muted)" }}>
                          {label} {f.required ? <span style={{ color: "var(--accent-text)" }}>*</span> : null}
                        </span>
                        {type === "textarea" ? (
                          <textarea name={key} rows={4} required={!!f.required} disabled={ctx.mode === "canvas"} className="w-full px-3.5 py-2.5 text-sm outline-none" style={inputStyle} />
                        ) : (
                          <input name={key} type={["email", "tel", "date", "number"].includes(type) ? type : "text"} required={!!f.required} disabled={ctx.mode === "canvas"} className="w-full px-3.5 py-2.5 text-sm outline-none" style={inputStyle} />
                        )}
                      </label>
                    );
                  })}
                </div>
                {state === "error" && <p className="text-sm font-medium" style={{ color: "var(--s-error)" }}>{error}</p>}
                <button
                  type="submit"
                  disabled={state === "sending" || ctx.mode === "canvas"}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold disabled:opacity-60"
                  style={{ borderRadius: "var(--s-radius)", background: "var(--btn-bg)", color: "var(--btn-fg)" }}
                >
                  {state === "sending" ? "Sending…" : str(p.buttonLabel) || "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
        {tenant && (
          <aside className="h-fit p-7" style={{ background: "var(--card-bg)", borderRadius: "calc(var(--s-radius) * 1.2)", border: "1px solid var(--line)" }}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-text)" }}>Visit or call</p>
            <h3 className="mt-2 text-xl font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>{tenant.name}</h3>
            {tenant.tagline && <p className="mt-1 text-sm" style={{ color: "var(--fg-muted)" }}>{tenant.tagline}</p>}
            <div className="mt-6 space-y-4 text-sm">
              {tenant.address && (
                <p className="flex items-start gap-3"><MapPin size={18} className="mt-0.5 shrink-0" style={{ color: "var(--accent-text)" }} /><span>{tenant.address}</span></p>
              )}
              {tenant.phone && (
                <p className="flex items-center gap-3"><Phone size={18} className="shrink-0" style={{ color: "var(--accent-text)" }} /><a href={`tel:${tenant.phone}`} className="underline-offset-2 hover:underline" onClick={ctx.mode === "canvas" ? (e) => e.preventDefault() : undefined}>{tenant.phone}</a></p>
              )}
              {tenant.email && (
                <p className="flex items-center gap-3"><Mail size={18} className="shrink-0" style={{ color: "var(--accent-text)" }} /><a href={`mailto:${tenant.email}`} className="underline-offset-2 hover:underline" onClick={ctx.mode === "canvas" ? (e) => e.preventDefault() : undefined}>{tenant.email}</a></p>
              )}
              {!tenant.address && !tenant.phone && !tenant.email && (
                <p style={{ color: "var(--fg-muted)" }}>Add your phone, email and address in Settings to show them here.</p>
              )}
            </div>
          </aside>
        )}
      </div>
    </Shell>
  );
}

function ModulesSection({ p, ctx }: { p: Record<string, any>; ctx: RenderContext & { linkBase: string; mode: "live" | "canvas" } }) {
  const data = ctx.moduleData;
  const limit = Number(str(p.limit) || "6");
  const cols = MODULE_COLS[String(limit)] ?? MODULE_COLS["6"];
  const records = data ? data.records.slice(0, limit) : [];
  const fields = data?.fields ?? [];

  return (
    <Shell>
      <SectionHead p={p} />
      {!data || records.length === 0 ? (
        <div className="p-10 text-center text-sm" style={{ borderRadius: "var(--s-radius)", border: "1px dashed var(--line-strong)", color: "var(--fg-muted)" }}>
          {data ? "No records yet — add some from your dashboard and they will appear here live." : "Choose a module in the sidebar to show its records here."}
        </div>
      ) : (
        <div className={`grid gap-5 ${cols}`}>
          {records.map((rec) => {
            let obj: Record<string, string> = {};
            try {
              obj = JSON.parse(rec.data);
            } catch {
              obj = {};
            }
            const title = obj[fields[0]?.key ?? ""] || fields.map((f) => obj[f.key]).find(Boolean) || "Untitled";
            const priceField = fields.find((f) => /price|fee|cost/i.test(f.key) || /price|fee|cost/i.test(f.label));
            const statusField = fields.find((f) => /status|availability|tag|days/i.test(f.key));
            const rest = fields.filter((f) => f.key !== fields[0]?.key && f.key !== priceField?.key && f.key !== statusField?.key);
            return (
              <article key={rec.id} className="flex flex-col p-6" style={{ background: "var(--card-bg)", borderRadius: "var(--s-radius)", border: "1px solid var(--line)" }}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold" style={{ fontFamily: "var(--s-font-heading)", lineHeight: 1.25 }}>{title}</h3>
                  {statusField && obj[statusField.key] ? (
                    <span className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ background: "var(--tag-bg)", color: "var(--tag-fg)" }}>
                      {obj[statusField.key]}
                    </span>
                  ) : null}
                </div>
                <dl className="mt-4 flex-1 space-y-2 text-sm">
                  {rest.map((f) =>
                    obj[f.key] ? (
                      <div key={f.key} className="flex gap-2">
                        <dt style={{ color: "var(--fg-muted)" }}>{f.label}:</dt>
                        <dd className="font-medium">{obj[f.key]}</dd>
                      </div>
                    ) : null
                  )}
                </dl>
                {priceField && obj[priceField.key] && (
                  <p className="mt-5 text-lg font-semibold" style={{ fontFamily: "var(--s-font-heading)", color: "var(--accent-text)" }}>{obj[priceField.key]}</p>
                )}
                {ctx.mode === "live" && (
                  <a href={resolveHref("contact", ctx.linkBase)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--accent-text)" }}>
                    Enquire <ArrowRight size={14} />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

function Rich({ p }: { p: Record<string, any> }) {
  const center = str(p.align) === "center";
  const paras = str(p.body).split(/\n+/).map((x) => x.trim()).filter(Boolean);
  return (
    <Shell narrow>
      <div className={center ? "text-center" : ""}>
        {center ? <div className="flex justify-center"><Eyebrow>{str(p.eyebrow)}</Eyebrow></div> : <Eyebrow>{str(p.eyebrow)}</Eyebrow>}
        {str(p.title) && (
          <h2 style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(1.8rem, 3vw, 2.5rem)", lineHeight: 1.1, fontWeight: 600 }}>{str(p.title)}</h2>
        )}
        <div className="mt-4 space-y-3 text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
          {paras.map((para, i) => <p key={i}>{para}</p>)}
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Wrapper                                                              */
/* ------------------------------------------------------------------ */

export default function SectionRenderer({ section, theme, ctx }: { section: Section; theme: Theme; ctx?: RenderContext }) {
  const p = section.props || {};
  const variant = section.variant ?? "default";
  const mode: "live" | "canvas" = ctx?.mode ?? "live";
  const linkBase = ctx?.linkBase ?? "#";
  const fullCtx = { ...(ctx ?? {}), mode, linkBase };

  const isLight = variant !== "ink" && variant !== "brand";
  const baseBg =
    variant === "surface" ? theme.surface : variant === "ink" ? theme.ink : variant === "brand" ? theme.primary : theme.background;
  const cardBg =
    variant === "surface"
      ? theme.background
      : variant === "ink"
        ? mixHex(theme.background, theme.ink, 7)
        : variant === "brand"
          ? mixHex(theme.primaryInk, theme.primary, 9)
          : mixHex(theme.background, theme.surface, 70);
  const fgBase = variant === "ink" ? theme.background : variant === "brand" ? theme.primaryInk : theme.ink;
  const fg = ensureContrast(fgBase, [baseBg, cardBg], 4.5);
  const mutedBase =
    variant === "ink"
      ? mixHex(theme.background, theme.ink, 76)
      : variant === "brand"
        ? mixHex(theme.primaryInk, theme.primary, 84)
        : theme.muted;
  const fgMuted = ensureContrast(mutedBase, [baseBg, cardBg], 4.5);
  const tagBase = isLight ? theme.primary : fgBase;
  const tintBg = mixHex(tagBase, baseBg, 12);
  const accentBase = variant === "ink" ? theme.accent : variant === "brand" ? theme.primaryInk : theme.primary;
  const accentText = ensureContrast(accentBase, [baseBg, cardBg, tintBg], 4.5);
  const line = variant === "ink" ? rgba(theme.background, 0.16) : variant === "brand" ? rgba(theme.primaryInk, 0.22) : rgba(theme.ink, 0.13);
  const lineStrong =
    variant === "ink" ? rgba(theme.background, 0.32) : variant === "brand" ? rgba(theme.primaryInk, 0.4) : rgba(theme.ink, 0.26);
  const btnBg = variant === "brand" ? ensureContrast(theme.primaryInk, [theme.primary], 4.5) : theme.primary;
  const btnFg = ensureContrast(variant === "brand" ? ensureContrast(theme.primary, [theme.primaryInk], 4.5) : theme.primaryInk, [btnBg], 4.5);
  const errorText = ensureContrast(isLight ? "#b91c1c" : fgBase, [baseBg, cardBg], 4.5);
  const bg = isLight ? "transparent" : baseBg;

  const style: CSSProperties = {
    "--fg": fg,
    "--fg-muted": fgMuted,
    "--accent-text": accentText,
    "--tag-bg": tintBg,
    "--tag-fg": accentText,
    "--tint-bg": mixHex(tagBase, baseBg, 10),
    "--tint-border": isLight ? rgba(theme.primary, 0.3) : rgba(fgBase, 0.3),
    "--s-error": errorText,
    "--line": line,
    "--line-strong": lineStrong,
    "--card-bg": cardBg,
    "--btn-bg": btnBg,
    "--btn-fg": btnFg,
    background: bg,
    color: fg,
    fontFamily: "var(--s-font-body)",
  } as CSSProperties;

  const pad = section.type === "hero" ? (str(p.layout) === "overlay" ? "" : "pt-4 pb-2") : "py-16 sm:py-24";

  return (
    <div data-section-id={section.id} data-section-type={section.type} style={style} className={pad}>
      {section.type === "hero" && <Hero p={p} ctx={fullCtx} />}
      {section.type === "features" && <Features p={p} />}
      {section.type === "split" && <Split p={p} ctx={fullCtx} />}
      {section.type === "stats" && <Stats p={p} />}
      {section.type === "gallery" && <Gallery p={p} />}
      {section.type === "list" && <ListSection p={p} />}
      {section.type === "team" && <Team p={p} />}
      {section.type === "testimonials" && <Testimonials p={p} />}
      {section.type === "faq" && <Faq p={p} />}
      {section.type === "cta" && <Cta p={p} ctx={fullCtx} />}
      {section.type === "contact" && <Contact p={p} ctx={fullCtx} />}
      {section.type === "modules" && <ModulesSection p={p} ctx={fullCtx} />}
      {section.type === "rich" && <Rich p={p} />}
    </div>
  );
}
