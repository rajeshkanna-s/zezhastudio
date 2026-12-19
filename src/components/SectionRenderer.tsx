"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import {
  ArrowRight, ArrowUpRight, Award, BookOpen, Building2, Car, Check, Clock, Coffee, Flame,
  GraduationCap, HeartPulse, Home, KeyRound, Leaf, Mail, MapPin, Phone, Quote, ShieldCheck,
  Sparkles, Star, Stethoscope, Users, UtensilsCrossed, Wallet, Wrench,
} from "lucide-react";
import type { DesignStyleKey, ModuleFieldRow, ModuleRow, Section, Theme } from "@/lib/types";
import { initials, resolveHref } from "@/lib/utils";
import { ensureContrast, luminance, mixHex, rgba } from "@/lib/color";
import { resolveDesignStyle } from "@/lib/theme";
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
  hours?: string | null;
  location?: string | null;
  categoryLabel?: string | null;
  designStyle?: DesignStyleKey;
  established?: string | null;
  rating?: string | null;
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
  designStyle?: DesignStyleKey;
}

type FullCtx = RenderContext & { linkBase: string; mode: "live" | "canvas"; designStyle: DesignStyleKey };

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

function isSharpStyle(style: DesignStyleKey): boolean {
  return style === "luxe" || style === "editorial" || style === "noir";
}

function isAtelierStyle(style: DesignStyleKey): boolean {
  return style === "luxe" || style === "noir" || style === "premier";
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const C = ICONS[name] ?? Sparkles;
  return <C size={size} strokeWidth={1.7} aria-hidden="true" />;
}

function Eyebrow({ children, styleKey, center = false }: { children: React.ReactNode; styleKey: DesignStyleKey; center?: boolean }) {
  if (!children) return null;
  const sharp = isSharpStyle(styleKey);
  return (
    <p
      className={`mb-4 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.24em] ${center ? "justify-center" : ""}`}
      style={{ color: "var(--accent-text)" }}
    >
      {sharp ? (
        <>
          <span className="inline-block h-px w-6" style={{ background: "currentColor" }} aria-hidden="true" />
          <span>{children}</span>
          {center && <span className="inline-block h-px w-6" style={{ background: "currentColor" }} aria-hidden="true" />}
        </>
      ) : (
        <>
          <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: "currentColor" }} aria-hidden="true" />
          <span>{children}</span>
        </>
      )}
    </p>
  );
}

function Btn({
  href,
  children,
  variant = "primary",
  mode,
  styleKey,
}: {
  href?: string;
  children: React.ReactNode;
  variant?: "primary" | "outline" | "link";
  mode: "live" | "canvas";
  styleKey: DesignStyleKey;
}) {
  if (!children) return null;
  const sharp = isSharpStyle(styleKey);
  const base = `group inline-flex items-center justify-center gap-2 transition-all duration-200 ${
    variant === "link"
      ? "text-sm font-semibold"
      : sharp
        ? "px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
        : "px-6 py-3 text-sm font-semibold hover:-translate-y-0.5"
  }`;
  const styles: CSSProperties = {
    borderRadius: sharp ? "0px" : "var(--s-radius)",
    fontFamily: "var(--s-font-body)",
  };
  if (variant === "primary") {
    styles.background = "var(--btn-bg)";
    styles.color = "var(--btn-fg)";
    styles.boxShadow = "var(--s-shadow-card)";
  } else if (variant === "outline") {
    styles.border = "1px solid var(--line-strong)";
    styles.color = "var(--fg)";
    styles.background = "transparent";
  } else {
    styles.color = "var(--accent-text)";
  }
  return (
    <a
      href={mode === "live" ? href : "#"}
      onClick={mode === "canvas" ? (e) => e.preventDefault() : undefined}
      className={`${base} ${variant === "outline" ? "hover:opacity-75" : variant === "primary" ? "hover:opacity-92" : "hover:opacity-75"}`}
      style={styles}
    >
      {children}
    </a>
  );
}

function Shell({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-5 sm:px-8 ${narrow ? "max-w-3xl" : "max-w-7xl"}`}>{children}</div>;
}

function SectionHead({ p, styleKey, center = false }: { p: Record<string, any>; styleKey: DesignStyleKey; center?: boolean }) {
  const eyebrow = str(p.eyebrow);
  const title = str(p.title);
  const subtitle = str(p.subtitle);
  return (
    <div className={center ? "mx-auto mb-12 max-w-2xl text-center" : "mb-12 max-w-2xl"}>
      <Eyebrow styleKey={styleKey} center={center}>{eyebrow}</Eyebrow>
      {title && (
        <h2
          style={{
            fontFamily: "var(--s-font-heading)",
            fontSize: "clamp(2rem, 3.8vw, 3.2rem)",
            lineHeight: 1.04,
            fontWeight: 600,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </h2>
      )}
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed sm:text-[1.05rem]" style={{ color: "var(--fg-muted)" }}>
          {subtitle}
        </p>
      )}
      {isSharpStyle(styleKey) && (
        <span
          className={`mt-5 block h-px w-12 ${center ? "mx-auto" : ""}`}
          style={{ background: "var(--s-accent)" }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero (5 luxury architectures)                                       */
/* ------------------------------------------------------------------ */

function Hero({ p, ctx }: { p: Record<string, any>; ctx: FullCtx }) {
  const layout = str(p.layout) || "split";
  const title = str(p.title);
  const subtitle = str(p.subtitle);
  const eyebrow = str(p.eyebrow);
  const image = str(p.image);
  const primaryLabel = str(p.primaryLabel);
  const secondaryLabel = str(p.secondaryLabel);
  const sharp = isSharpStyle(ctx.designStyle);
  const atelier = isAtelierStyle(ctx.designStyle);
  const tenant = ctx.tenant;
  const hasMeta = !!(tenant?.hours || tenant?.location || tenant?.rating || tenant?.established);

  /* ---------- OVERLAY ---------- */
  if (layout === "overlay") {
    return (
      <section className="relative isolate overflow-hidden" style={{ background: "#0b0a09" }}>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="absolute inset-0 h-full w-full scale-[1.02] object-cover" />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: image
              ? "linear-gradient(180deg, rgba(10,9,8,0.46) 0%, rgba(10,9,8,0.22) 34%, rgba(10,9,8,0.78) 76%, rgba(10,9,8,0.95) 100%), linear-gradient(96deg, rgba(10,9,8,0.88) 0%, rgba(10,9,8,0.58) 44%, rgba(10,9,8,0.12) 100%)"
              : "var(--s-dark-canvas)",
          }}
        />
        {atelier && (
          <div
            className="pointer-events-none absolute inset-4 hidden border sm:inset-7 lg:block"
            style={{ borderColor: "rgba(255,255,255,0.16)" }}
            aria-hidden="true"
          />
        )}
        <div className="relative mx-auto flex min-h-[540px] w-full max-w-7xl flex-col justify-end px-5 pb-14 pt-20 sm:min-h-[590px] sm:px-10 sm:pb-16 sm:pt-24">
          <div className="grid items-end gap-10 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="max-w-3xl text-white">
              {eyebrow && (
                <p
                  className="mb-6 inline-flex items-center gap-2.5 border px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em]"
                  style={{
                    borderRadius: sharp ? "0px" : "999px",
                    borderColor: "rgba(255,255,255,0.3)",
                    background: "rgba(10,9,8,0.45)",
                    color: "#f8f4ec",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--s-accent-on-ink)" }} aria-hidden="true" />
                  {eyebrow}
                </p>
              )}
              <h1
                style={{
                  fontFamily: "var(--s-font-heading)",
                  fontSize: "clamp(2.8rem, 6.2vw, 5.2rem)",
                  lineHeight: 0.99,
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                  textShadow: "0 16px 40px rgba(0,0,0,0.4)",
                }}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "rgba(255,255,255,0.88)" }}>
                  {subtitle}
                </p>
              )}
              {(primaryLabel || secondaryLabel) && (
                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode} styleKey={ctx.designStyle}>
                    {primaryLabel} <ArrowRight size={15} />
                  </Btn>
                  {secondaryLabel && (
                    <a
                      href={ctx.mode === "live" ? resolveHref(str(p.secondaryHref), ctx.linkBase) : "#"}
                      onClick={ctx.mode === "canvas" ? (e) => e.preventDefault() : undefined}
                      className={`inline-flex items-center gap-2 border px-6 backdrop-blur-md transition-colors hover:bg-white/15 ${
                        sharp ? "py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em]" : "py-3 text-sm font-semibold"
                      }`}
                      style={{
                        borderRadius: sharp ? "0px" : "var(--s-radius)",
                        borderColor: "rgba(255,255,255,0.42)",
                        color: "#ffffff",
                        background: "rgba(255,255,255,0.06)",
                      }}
                    >
                      {secondaryLabel}
                    </a>
                  )}
                </div>
              )}
            </div>

            {hasMeta && (
              <div
                className="hidden border p-6 text-white backdrop-blur-md lg:block"
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.1)",
                  borderColor: "rgba(255,255,255,0.18)",
                  background: "rgba(12,11,10,0.58)",
                }}
              >
                <div className="flex items-center justify-between gap-3 border-b pb-3.5" style={{ borderColor: "rgba(255,255,255,0.14)" }}>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: "var(--s-accent-on-ink)" }}>
                    {tenant?.categoryLabel || "At a glance"}
                  </span>
                  {tenant?.rating && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold">
                      <Star size={12} fill="currentColor" style={{ color: "var(--s-accent-on-ink)" }} aria-hidden="true" />
                      {tenant.rating}
                    </span>
                  )}
                </div>
                <div className="mt-4 space-y-3 text-sm">
                  {tenant?.location && (
                    <p className="flex items-start gap-2.5 text-white/90">
                      <MapPin size={15} className="mt-0.5 shrink-0" style={{ color: "var(--s-accent-on-ink)" }} aria-hidden="true" />
                      <span>{tenant.location}</span>
                    </p>
                  )}
                  {tenant?.hours && (
                    <p className="flex items-start gap-2.5 text-white/85">
                      <Clock size={15} className="mt-0.5 shrink-0" style={{ color: "var(--s-accent-on-ink)" }} aria-hidden="true" />
                      <span>{tenant.hours}</span>
                    </p>
                  )}
                  {tenant?.phone && (
                    <p className="flex items-center gap-2.5 font-medium text-white">
                      <Phone size={15} className="shrink-0" style={{ color: "var(--s-accent-on-ink)" }} aria-hidden="true" />
                      <span>{tenant.phone}</span>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  /* ---------- CENTERED ---------- */
  if (layout === "centered") {
    return (
      <section className="relative overflow-hidden pb-6 pt-16 sm:pb-10 sm:pt-24">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] opacity-65"
          style={{ background: "radial-gradient(ellipse 70% 60% at 50% 0%, var(--s-ambient-accent), transparent 72%)" }}
          aria-hidden="true"
        />
        <Shell>
          <div className="relative mx-auto max-w-4xl text-center">
            <Eyebrow styleKey={ctx.designStyle} center>{eyebrow}</Eyebrow>
            <h1
              style={{
                fontFamily: "var(--s-font-heading)",
                fontSize: "clamp(2.55rem, 5.6vw, 4.6rem)",
                lineHeight: 1.01,
                fontWeight: 600,
                letterSpacing: "-0.025em",
              }}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--fg-muted)" }}>
                {subtitle}
              </p>
            )}
            {(primaryLabel || secondaryLabel) && (
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode} styleKey={ctx.designStyle}>
                  {primaryLabel} <ArrowRight size={15} />
                </Btn>
                <Btn href={resolveHref(str(p.secondaryHref), ctx.linkBase)} variant="outline" mode={ctx.mode} styleKey={ctx.designStyle}>
                  {secondaryLabel}
                </Btn>
              </div>
            )}
            {hasMeta && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--fg-muted)" }}>
                {tenant?.established && <span>{tenant.established}</span>}
                {tenant?.location && <span className="inline-flex items-center gap-1.5"><MapPin size={12} style={{ color: "var(--accent-text)" }} aria-hidden="true" /> {tenant.location}</span>}
                {tenant?.rating && <span className="inline-flex items-center gap-1.5"><Star size={12} fill="currentColor" style={{ color: "var(--accent-text)" }} aria-hidden="true" /> {tenant.rating} Rated</span>}
              </div>
            )}
          </div>
          {image && (
            <div
              className="group relative mt-12 overflow-hidden p-2 sm:p-3"
              style={{
                borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.5)",
                border: "1px solid var(--line)",
                background: "var(--card-bg)",
                boxShadow: "var(--s-shadow-elevated)",
              }}
            >
              <div className="overflow-hidden" style={{ borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.15)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={title}
                  className="h-[280px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] sm:h-[460px]"
                />
              </div>
            </div>
          )}
        </Shell>
      </section>
    );
  }

  /* ---------- BANNER ---------- */
  if (layout === "banner") {
    return (
      <section className="pb-6 pt-6 sm:pb-10 sm:pt-8">
        <Shell>
          <div className="group relative">
            {image && (
              <div
                className="overflow-hidden"
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.5)",
                  boxShadow: "var(--s-shadow-elevated)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={title}
                  className="h-[320px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02] sm:h-[500px]"
                />
              </div>
            )}
            <div
              className="relative mx-3 -mt-20 border p-7 sm:mx-10 sm:-mt-32 sm:p-11"
              style={{
                background: "var(--card-bg)",
                borderColor: "var(--line)",
                borderTopWidth: "3px",
                borderTopColor: "var(--s-primary)",
                borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.25)",
                maxWidth: 820,
                boxShadow: "var(--s-shadow-elevated)",
              }}
            >
              <Eyebrow styleKey={ctx.designStyle}>{eyebrow}</Eyebrow>
              <h1
                style={{
                  fontFamily: "var(--s-font-heading)",
                  fontSize: "clamp(2.2rem, 4.8vw, 4rem)",
                  lineHeight: 1.02,
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                }}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="mt-5 max-w-2xl text-base leading-relaxed sm:text-[1.05rem]" style={{ color: "var(--fg-muted)" }}>
                  {subtitle}
                </p>
              )}
              {(primaryLabel || secondaryLabel) && (
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode} styleKey={ctx.designStyle}>
                    {primaryLabel} <ArrowRight size={15} />
                  </Btn>
                  <Btn href={resolveHref(str(p.secondaryHref), ctx.linkBase)} variant="outline" mode={ctx.mode} styleKey={ctx.designStyle}>
                    {secondaryLabel}
                  </Btn>
                </div>
              )}
            </div>
          </div>
        </Shell>
      </section>
    );
  }

  /* ---------- FRAME ---------- */
  if (layout === "frame") {
    return (
      <section className="pb-6 pt-8 sm:pb-12 sm:pt-12">
        <Shell>
          <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <div
              className="relative flex flex-col justify-between gap-10 overflow-hidden border p-8 sm:p-12"
              style={{
                background: "var(--tint-bg)",
                borderColor: "var(--tint-border)",
                borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.4)",
                boxShadow: "var(--s-shadow-card)",
              }}
            >
              {atelier && (
                <div
                  className="pointer-events-none absolute inset-3 border"
                  style={{ borderColor: "var(--line)" }}
                  aria-hidden="true"
                />
              )}
              <div className="relative">
                <Eyebrow styleKey={ctx.designStyle}>{eyebrow}</Eyebrow>
                <h1
                  style={{
                    fontFamily: "var(--s-font-heading)",
                    fontSize: "clamp(2.35rem, 4.9vw, 4.1rem)",
                    lineHeight: 1.01,
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                  }}
                >
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-6 text-base leading-relaxed sm:text-[1.05rem]" style={{ color: "var(--fg-muted)" }}>
                    {subtitle}
                  </p>
                )}
              </div>
              <div className="relative space-y-6">
                {(primaryLabel || secondaryLabel) && (
                  <div className="flex flex-wrap items-center gap-3.5">
                    <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode} styleKey={ctx.designStyle}>
                      {primaryLabel} <ArrowRight size={15} />
                    </Btn>
                    <Btn href={resolveHref(str(p.secondaryHref), ctx.linkBase)} variant="outline" mode={ctx.mode} styleKey={ctx.designStyle}>
                      {secondaryLabel}
                    </Btn>
                  </div>
                )}
                {hasMeta && (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-5 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ borderColor: "var(--line)", color: "var(--fg-muted)" }}>
                    {tenant?.established && <span>{tenant.established}</span>}
                    {tenant?.location && <span>{tenant.location}</span>}
                    {tenant?.rating && <span className="inline-flex items-center gap-1"><Star size={11} fill="currentColor" style={{ color: "var(--accent-text)" }} aria-hidden="true" /> {tenant.rating}</span>}
                  </div>
                )}
              </div>
            </div>
            {image && (
              <div
                className="group overflow-hidden border"
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.4)",
                  borderColor: "var(--line)",
                  boxShadow: "var(--s-shadow-elevated)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={title}
                  className="h-full min-h-[320px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] lg:min-h-[520px]"
                />
              </div>
            )}
          </div>
        </Shell>
      </section>
    );
  }

  /* ---------- SPLIT (default) ---------- */
  return (
    <section className="relative overflow-hidden pb-8 pt-8 sm:pb-12 sm:pt-10">
      <div
        className="pointer-events-none absolute -right-40 top-0 h-[460px] w-[460px] rounded-full opacity-70 blur-3xl"
        style={{ background: "var(--s-ambient-accent)" }}
        aria-hidden="true"
      />
      <Shell>
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
          <div>
            <Eyebrow styleKey={ctx.designStyle}>{eyebrow}</Eyebrow>
            <h1
              style={{
                fontFamily: "var(--s-font-heading)",
                fontSize: "clamp(2.45rem, 4.9vw, 4.25rem)",
                lineHeight: 1.0,
                fontWeight: 600,
                letterSpacing: "-0.025em",
              }}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-[1.05rem]" style={{ color: "var(--fg-muted)" }}>
                {subtitle}
              </p>
            )}
            {(primaryLabel || secondaryLabel) && (
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Btn href={resolveHref(str(p.primaryHref), ctx.linkBase)} variant="primary" mode={ctx.mode} styleKey={ctx.designStyle}>
                  {primaryLabel} <ArrowRight size={15} />
                </Btn>
                <Btn href={resolveHref(str(p.secondaryHref), ctx.linkBase)} variant="outline" mode={ctx.mode} styleKey={ctx.designStyle}>
                  {secondaryLabel}
                </Btn>
              </div>
            )}
            {hasMeta && (
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-6 text-xs" style={{ borderColor: "var(--line)", color: "var(--fg-muted)" }}>
                {tenant?.rating && (
                  <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--fg)" }}>
                    <Star size={13} fill="currentColor" style={{ color: "var(--accent-text)" }} aria-hidden="true" />
                    {tenant.rating} rated
                  </span>
                )}
                {tenant?.established && <span className="font-medium uppercase tracking-[0.14em]">{tenant.established}</span>}
                {tenant?.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} style={{ color: "var(--accent-text)" }} aria-hidden="true" /> {tenant.location}
                  </span>
                )}
              </div>
            )}
          </div>
          {image && (
            <div className="group relative pb-5 pr-5 sm:pb-7 sm:pr-7">
              <div
                className="pointer-events-none absolute bottom-0 right-0 top-7 left-7 border"
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.4)",
                  borderColor: "var(--s-accent-line)",
                  background: "var(--tint-bg)",
                }}
                aria-hidden="true"
              />
              <div
                className="relative overflow-hidden border"
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.3)",
                  borderColor: "var(--line)",
                  boxShadow: "var(--s-shadow-elevated)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={title}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] sm:aspect-[5/4]"
                />
              </div>
              {tenant?.hours && (
                <div
                  className="absolute bottom-2 left-4 hidden items-center gap-2.5 border px-4 py-2.5 text-xs font-medium backdrop-blur-md sm:flex"
                  style={{
                    borderRadius: sharp ? "0px" : "var(--s-radius)",
                    background: "var(--s-glass)",
                    borderColor: "var(--s-glass-border)",
                    color: "var(--s-ink)",
                    boxShadow: "var(--s-shadow-card)",
                  }}
                >
                  <Clock size={14} style={{ color: "var(--accent-text)" }} aria-hidden="true" />
                  <span>{tenant.hours}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </Shell>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Features                                                            */
/* ------------------------------------------------------------------ */

function Features({ p, styleKey }: { p: Record<string, any>; styleKey: DesignStyleKey }) {
  const items = arr<any>(p.items);
  const look = str(p.look) || "cards";
  const cols = GRID_COLS[str(p.columns)] ?? GRID_COLS["3"];
  const sharp = isSharpStyle(styleKey);

  if (look === "rows") {
    return (
      <Shell>
        <SectionHead p={p} styleKey={styleKey} />
        <div className="divide-y border-y" style={{ borderColor: "var(--line)" }}>
          {items.map((it, i) => (
            <div
              key={i}
              className="group grid items-start gap-4 py-7 transition-colors sm:grid-cols-[72px_1fr_auto] sm:items-center sm:gap-8 sm:px-3"
              style={{ borderColor: "var(--line)" }}
            >
              <span
                className="text-2xl font-semibold tabular-nums sm:text-3xl"
                style={{ fontFamily: "var(--s-font-heading)", color: "var(--accent-text)" }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight sm:text-2xl" style={{ fontFamily: "var(--s-font-heading)", lineHeight: 1.15 }}>
                  {str(it.title)}
                </h3>
                {str(it.text) && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed sm:text-[15px]" style={{ color: "var(--fg-muted)" }}>
                    {str(it.text)}
                  </p>
                )}
              </div>
              <div
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center border transition-transform duration-200 group-hover:scale-105"
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 0.8)",
                  borderColor: "var(--line-strong)",
                  background: "var(--tag-bg)",
                  color: "var(--tag-fg)",
                }}
              >
                <Icon name={str(it.icon)} />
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
        <SectionHead p={p} styleKey={styleKey} />
        <div className={`grid gap-x-10 gap-y-12 ${items.length >= 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
          {items.map((it, i) => (
            <div key={i} className="group border-t pt-6" style={{ borderColor: "var(--line-strong)" }}>
              <div className="flex items-center justify-between gap-3">
                <span
                  className="text-3xl font-semibold tabular-nums leading-none"
                  style={{ fontFamily: "var(--s-font-heading)", color: "var(--accent-text)" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className="inline-flex h-9 w-9 items-center justify-center"
                  style={{ color: "var(--fg-muted)" }}
                >
                  <Icon name={str(it.icon)} size={19} />
                </span>
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight" style={{ fontFamily: "var(--s-font-heading)", lineHeight: 1.2 }}>
                {str(it.title)}
              </h3>
              {str(it.text) && (
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                  {str(it.text)}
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
      <SectionHead p={p} styleKey={styleKey} />
      <div className={`grid gap-5 ${cols}`}>
        {items.map((it, i) => (
          <div
            key={i}
            className="group relative flex flex-col overflow-hidden border p-7 transition-all duration-300 hover:-translate-y-1"
            style={{
              background: "var(--card-bg)",
              borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.1)",
              borderColor: "var(--line)",
              boxShadow: "var(--s-shadow-card)",
            }}
          >
            <span
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
              style={{ background: "var(--s-primary)" }}
              aria-hidden="true"
            />
            <div className="mb-7 flex items-center justify-between gap-3">
              <div
                className="inline-flex h-12 w-12 items-center justify-center border"
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 0.75)",
                  borderColor: "var(--tint-border)",
                  background: "var(--tag-bg)",
                  color: "var(--tag-fg)",
                }}
              >
                <Icon name={str(it.icon)} />
              </div>
              <span
                className="text-xs font-semibold tabular-nums tracking-[0.18em]"
                style={{ color: "var(--fg-muted)", opacity: 0.7 }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="text-xl font-semibold tracking-tight" style={{ fontFamily: "var(--s-font-heading)", lineHeight: 1.2 }}>
              {str(it.title)}
            </h3>
            {str(it.text) && (
              <p className="mt-2.5 flex-1 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                {str(it.text)}
              </p>
            )}
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Split                                                               */
/* ------------------------------------------------------------------ */

function Split({ p, ctx }: { p: Record<string, any>; ctx: FullCtx }) {
  const bullets = str(p.bullets).split("\n").map((b) => b.trim()).filter(Boolean);
  const image = str(p.image);
  const flip = !!p.flip;
  const sharp = isSharpStyle(ctx.designStyle);

  return (
    <Shell>
      <div className={`grid items-center gap-12 lg:grid-cols-2 lg:gap-20 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
        <div>
          <Eyebrow styleKey={ctx.designStyle}>{str(p.eyebrow)}</Eyebrow>
          <h2
            style={{
              fontFamily: "var(--s-font-heading)",
              fontSize: "clamp(2rem, 3.6vw, 3rem)",
              lineHeight: 1.05,
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            {str(p.title)}
          </h2>
          {str(p.body) && (
            <p className="mt-5 text-base leading-relaxed sm:text-[1.05rem]" style={{ color: "var(--fg-muted)" }}>
              {str(p.body)}
            </p>
          )}
          {bullets.length > 0 && (
            <ul className="mt-7 grid gap-3 sm:grid-cols-1">
              {bullets.map((b, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 border-b pb-3 text-sm leading-relaxed last:border-b-0"
                  style={{ borderColor: "var(--line)" }}
                >
                  <span
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center"
                    style={{
                      borderRadius: sharp ? "0px" : "999px",
                      background: "var(--tag-bg)",
                      color: "var(--tag-fg)",
                    }}
                  >
                    <Check size={12} strokeWidth={2.8} />
                  </span>
                  <span className="font-medium">{b}</span>
                </li>
              ))}
            </ul>
          )}
          {str(p.ctaLabel) && (
            <div className="mt-8">
              <Btn href={resolveHref(str(p.ctaHref), ctx.linkBase)} variant="primary" mode={ctx.mode} styleKey={ctx.designStyle}>
                {str(p.ctaLabel)} <ArrowRight size={15} />
              </Btn>
            </div>
          )}
        </div>
        {image && (
          <div className={`group relative ${flip ? "pb-5 pl-5 sm:pb-6 sm:pl-6" : "pb-5 pr-5 sm:pb-6 sm:pr-6"}`}>
            <div
              className={`pointer-events-none absolute bottom-0 top-6 border ${flip ? "left-0 right-6" : "left-6 right-0"}`}
              style={{
                borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.4)",
                borderColor: "var(--s-accent-line)",
                background: "var(--tint-bg)",
              }}
              aria-hidden="true"
            />
            <div
              className="relative overflow-hidden border"
              style={{
                borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.3)",
                borderColor: "var(--line)",
                boxShadow: "var(--s-shadow-elevated)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt={str(p.title)}
                className="aspect-[5/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

function Stats({ p, styleKey }: { p: Record<string, any>; styleKey: DesignStyleKey }) {
  const items = arr<any>(p.items);
  const cards = str(p.look) === "cards";
  const sharp = isSharpStyle(styleKey);

  if (cards) {
    return (
      <Shell>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {items.map((it, i) => (
            <div
              key={i}
              className="relative overflow-hidden border p-7 transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                background: "var(--card-bg)",
                borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.1)",
                borderColor: "var(--line)",
                boxShadow: "var(--s-shadow-card)",
              }}
            >
              <span className="absolute inset-x-0 top-0 h-[2px]" style={{ background: "var(--s-primary)" }} aria-hidden="true" />
              <p
                className="tabular-nums"
                style={{
                  fontFamily: "var(--s-font-heading)",
                  fontSize: "clamp(2.2rem, 3.8vw, 3.3rem)",
                  lineHeight: 1,
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                  color: "var(--accent-text)",
                }}
              >
                {str(it.value)}
              </p>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--fg-muted)" }}>
                {str(it.label)}
              </p>
            </div>
          ))}
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="grid grid-cols-2 gap-y-10 lg:grid-cols-4 lg:divide-x" style={{ borderColor: "var(--line)" }}>
        {items.map((it, i) => (
          <div key={i} className="px-4 text-center first:lg:pl-0 last:lg:pr-0 lg:px-8 lg:text-left" style={{ borderColor: "var(--line)" }}>
            <p
              className="tabular-nums"
              style={{
                fontFamily: "var(--s-font-heading)",
                fontSize: "clamp(2.35rem, 4.4vw, 3.6rem)",
                lineHeight: 1,
                fontWeight: 600,
                letterSpacing: "-0.025em",
              }}
            >
              {str(it.value)}
            </p>
            <span className="mx-auto mt-3 block h-px w-8 lg:mx-0" style={{ background: "var(--accent-text)" }} aria-hidden="true" />
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--fg-muted)" }}>
              {str(it.label)}
            </p>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery (mosaic span BUG FIXED!)                                    */
/* ------------------------------------------------------------------ */

function Gallery({ p, styleKey }: { p: Record<string, any>; styleKey: DesignStyleKey }) {
  const images = arr<any>(p.images).filter((im) => str(im.url));
  const look = str(p.look) || "grid";
  const sharp = isSharpStyle(styleKey);

  if (look === "mosaic") {
    return (
      <Shell>
        <SectionHead p={p} styleKey={styleKey} />
        <div className="grid auto-rows-[200px] grid-cols-2 gap-4 sm:auto-rows-[250px] md:grid-cols-4">
          {images.map((im, i) => {
            const span =
              i === 0
                ? "col-span-2 row-span-2"
                : images.length === 3
                  ? "col-span-2"
                  : "col-span-1";
            return (
              <figure
                key={i}
                className={`group relative overflow-hidden border ${span}`}
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.15)",
                  borderColor: "var(--line)",
                  boxShadow: "var(--s-shadow-card)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={str(im.url)}
                  alt={str(im.caption) || "Gallery photo"}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-5 pb-4 pt-14"
                  style={{ background: "linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.28) 55%, transparent)" }}
                >
                  {str(im.caption) && (
                    <figcaption className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                      {str(im.caption)}
                    </figcaption>
                  )}
                  <span className="text-[10px] font-semibold tabular-nums tracking-[0.18em] text-white/75">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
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
        <SectionHead p={p} styleKey={styleKey} />
        <div className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0">
          {images.map((im, i) => (
            <figure key={i} className="group w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[40%]">
              <div
                className="overflow-hidden border"
                style={{
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.15)",
                  borderColor: "var(--line)",
                  boxShadow: "var(--s-shadow-card)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={str(im.url)}
                  alt={str(im.caption) || "Gallery photo"}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <figcaption className="mt-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--fg-muted)" }}>
                <span>{str(im.caption)}</span>
                <span className="tabular-nums opacity-70">{String(i + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <SectionHead p={p} styleKey={styleKey} center />
      <div className={`grid gap-6 ${images.length >= 3 ? "sm:grid-cols-3" : images.length === 2 ? "sm:grid-cols-2" : ""}`}>
        {images.map((im, i) => (
          <figure key={i} className="group">
            <div
              className="overflow-hidden border p-1.5"
              style={{
                borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.2)",
                borderColor: "var(--line)",
                background: "var(--card-bg)",
                boxShadow: "var(--s-shadow-card)",
              }}
            >
              <div className="overflow-hidden" style={{ borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 0.9)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={str(im.url)}
                  alt={str(im.caption)}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </div>
            </div>
            {str(im.caption) && (
              <figcaption className="mt-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--fg-muted)" }}>
                <span>{str(im.caption)}</span>
                <span className="tabular-nums opacity-65">{String(i + 1).padStart(2, "0")}</span>
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* List / Menu / Pricing                                               */
/* ------------------------------------------------------------------ */

function ListSection({ p, styleKey }: { p: Record<string, any>; styleKey: DesignStyleKey }) {
  const items = arr<any>(p.items);
  const sharp = isSharpStyle(styleKey);

  if (str(p.look) === "cards") {
    return (
      <Shell>
        <SectionHead p={p} styleKey={styleKey} />
        <div className="grid gap-5 md:grid-cols-3">
          {items.map((it, i) => {
            const featured = !!str(it.tag);
            return (
              <div
                key={i}
                className="relative flex flex-col overflow-hidden border p-7 transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: "var(--card-bg)",
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.15)",
                  borderColor: featured ? "var(--s-primary)" : "var(--line)",
                  boxShadow: featured ? "var(--s-shadow-elevated)" : "var(--s-shadow-card)",
                }}
              >
                {featured && (
                  <span className="absolute inset-x-0 top-0 h-[3px]" style={{ background: "var(--s-primary)" }} aria-hidden="true" />
                )}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold tracking-tight" style={{ fontFamily: "var(--s-font-heading)" }}>
                    {str(it.name)}
                  </h3>
                  {str(it.tag) && (
                    <span
                      className="shrink-0 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                      style={{
                        borderRadius: sharp ? "0px" : "999px",
                        background: "var(--tag-bg)",
                        color: "var(--tag-fg)",
                      }}
                    >
                      {str(it.tag)}
                    </span>
                  )}
                </div>
                {str(it.desc) && (
                  <p className="mt-3 flex-1 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                    {str(it.desc)}
                  </p>
                )}
                {str(it.price) && (
                  <p
                    className="mt-6 border-t pt-5 text-2xl font-semibold tabular-nums"
                    style={{ borderColor: "var(--line)", fontFamily: "var(--s-font-heading)", color: "var(--accent-text)" }}
                  >
                    {str(it.price)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <SectionHead p={p} styleKey={styleKey} />
      <div className="grid gap-x-14 gap-y-8 md:grid-cols-2">
        {items.map((it, i) => (
          <div key={i} className="pb-1">
            <div className="flex items-baseline gap-3">
              <h3 className="text-lg font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>
                {str(it.name)}
              </h3>
              {str(it.tag) && (
                <span
                  className="shrink-0 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
                  style={{
                    borderRadius: sharp ? "0px" : "999px",
                    background: "var(--tag-bg)",
                    color: "var(--tag-fg)",
                  }}
                >
                  {str(it.tag)}
                </span>
              )}
              <span className="min-w-4 flex-1 border-b border-dotted" style={{ borderColor: "var(--line-strong)" }} aria-hidden="true" />
              {str(it.price) && (
                <span
                  className="shrink-0 text-lg font-semibold tabular-nums"
                  style={{ fontFamily: "var(--s-font-heading)", color: "var(--accent-text)" }}
                >
                  {str(it.price)}
                </span>
              )}
            </div>
            {str(it.desc) && (
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                {str(it.desc)}
              </p>
            )}
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */

function Team({ p, styleKey }: { p: Record<string, any>; styleKey: DesignStyleKey }) {
  const members = arr<any>(p.members);
  const sharp = isSharpStyle(styleKey);

  return (
    <Shell>
      <SectionHead p={p} styleKey={styleKey} center={str(p.look) === "cards"} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m, i) => (
          <article
            key={i}
            className="group overflow-hidden border transition-all duration-300 hover:-translate-y-1"
            style={{
              background: "var(--card-bg)",
              borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.15)",
              borderColor: "var(--line)",
              boxShadow: "var(--s-shadow-card)",
            }}
          >
            {str(m.image) ? (
              <div className="overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={str(m.image)}
                  alt={str(m.name)}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
            ) : (
              <div
                className="relative flex h-44 items-center justify-center overflow-hidden border-b"
                style={{
                  borderColor: "var(--line)",
                  background: "var(--tint-bg)",
                }}
              >
                <div
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    backgroundImage: "radial-gradient(var(--accent-text) 0.75px, transparent 0.75px)",
                    backgroundSize: "18px 18px",
                  }}
                  aria-hidden="true"
                />
                <div
                  className="relative flex h-24 w-24 items-center justify-center border text-3xl font-semibold"
                  style={{
                    borderRadius: sharp ? "0px" : "999px",
                    borderColor: "var(--s-accent-line)",
                    background: "var(--card-bg)",
                    color: "var(--accent-text)",
                    fontFamily: "var(--s-font-heading)",
                    boxShadow: "var(--s-shadow-card)",
                  }}
                >
                  {initials(str(m.name))}
                </div>
              </div>
            )}
            <div className="p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-text)" }}>
                {str(m.role)}
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight" style={{ fontFamily: "var(--s-font-heading)" }}>
                {str(m.name)}
              </h3>
              {str(m.text) && (
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                  {str(m.text)}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

function FiveStars() {
  return (
    <div className="flex items-center gap-0.5" style={{ color: "var(--accent-text)" }} aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((n) => (
        <Star key={n} size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      ))}
    </div>
  );
}

function Testimonials({ p, styleKey }: { p: Record<string, any>; styleKey: DesignStyleKey }) {
  const items = arr<any>(p.items);
  const sharp = isSharpStyle(styleKey);

  if (str(p.look) === "editorial") {
    const [first, ...rest] = items;
    return (
      <Shell>
        <SectionHead p={p} styleKey={styleKey} />
        {first && (
          <figure
            className="mb-10 border-l-[3px] py-2 pl-7 sm:pl-10"
            style={{ borderColor: "var(--s-accent)" }}
          >
            <FiveStars />
            <blockquote
              className="mt-5 max-w-4xl leading-[1.2] tracking-tight"
              style={{ fontFamily: "var(--s-font-heading)", fontSize: "clamp(1.5rem, 2.8vw, 2.25rem)" }}
            >
              “{str(first.quote)}”
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 text-sm">
              <span
                className="flex h-9 w-9 items-center justify-center border text-xs font-semibold"
                style={{
                  borderRadius: sharp ? "0px" : "999px",
                  borderColor: "var(--s-accent-line)",
                  background: "var(--tag-bg)",
                  color: "var(--tag-fg)",
                  fontFamily: "var(--s-font-heading)",
                }}
              >
                {initials(str(first.name))}
              </span>
              <span>
                <span className="font-semibold">{str(first.name)}</span>
                {str(first.role) && <span style={{ color: "var(--fg-muted)" }}> · {str(first.role)}</span>}
              </span>
            </figcaption>
          </figure>
        )}
        <div className={rest.length >= 3 ? "grid gap-5 md:grid-cols-3" : "grid gap-5 sm:grid-cols-2"}>
          {rest.map((t, i) => (
            <figure
              key={i}
              className="flex flex-col border p-7"
              style={{
                background: "var(--card-bg)",
                borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.1)",
                borderColor: "var(--line)",
                boxShadow: "var(--s-shadow-card)",
              }}
            >
              <FiveStars />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed">“{str(t.quote)}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t pt-4" style={{ borderColor: "var(--line)" }}>
                <span
                  className="flex h-8 w-8 items-center justify-center text-[11px] font-semibold"
                  style={{
                    borderRadius: sharp ? "0px" : "999px",
                    background: "var(--tag-bg)",
                    color: "var(--tag-fg)",
                    fontFamily: "var(--s-font-heading)",
                  }}
                >
                  {initials(str(t.name))}
                </span>
                <span>
                  <p className="text-sm font-semibold">{str(t.name)}</p>
                  {str(t.role) && <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{str(t.role)}</p>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <SectionHead p={p} styleKey={styleKey} />
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((t, i) => (
          <figure
            key={i}
            className="flex flex-col border p-7 transition-transform duration-200 hover:-translate-y-0.5"
            style={{
              background: "var(--card-bg)",
              borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.15)",
              borderColor: "var(--line)",
              boxShadow: "var(--s-shadow-card)",
            }}
          >
            <div className="flex items-center justify-between">
              <FiveStars />
              <Quote size={20} strokeWidth={1.5} style={{ color: "var(--accent-text)", opacity: 0.55 }} aria-hidden="true" />
            </div>
            <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed">“{str(t.quote)}”</blockquote>
            <figcaption className="mt-6 flex items-center gap-3 border-t pt-4" style={{ borderColor: "var(--line)" }}>
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center border text-xs font-semibold"
                style={{
                  borderRadius: sharp ? "0px" : "999px",
                  borderColor: "var(--s-accent-line)",
                  background: "var(--tag-bg)",
                  color: "var(--tag-fg)",
                  fontFamily: "var(--s-font-heading)",
                }}
              >
                {initials(str(t.name))}
              </span>
              <span>
                <p className="text-sm font-semibold">{str(t.name)}</p>
                {str(t.role) && <p className="text-xs" style={{ color: "var(--fg-muted)" }}>{str(t.role)}</p>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

function Faq({ p, styleKey }: { p: Record<string, any>; styleKey: DesignStyleKey }) {
  const items = arr<any>(p.items);
  const sharp = isSharpStyle(styleKey);
  return (
    <Shell>
      <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow styleKey={styleKey}>{str(p.eyebrow)}</Eyebrow>
          {str(p.title) && (
            <h2
              style={{
                fontFamily: "var(--s-font-heading)",
                fontSize: "clamp(2rem, 3.4vw, 2.9rem)",
                lineHeight: 1.05,
                fontWeight: 600,
                letterSpacing: "-0.02em",
              }}
            >
              {str(p.title)}
            </h2>
          )}
          <p className="mt-4 max-w-sm text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            Everything you need to know before booking your visit. Reach out directly if you have a specific question.
          </p>
        </div>
        <div className="divide-y border-y" style={{ borderColor: "var(--line)" }}>
          {items.map((f, i) => (
            <details key={i} className="group py-6" style={{ borderColor: "var(--line)" }}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                <span className="flex items-baseline gap-4">
                  <span className="text-xs font-semibold tabular-nums tracking-[0.16em]" style={{ color: "var(--accent-text)" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-lg font-semibold leading-snug" style={{ fontFamily: "var(--s-font-heading)" }}>
                    {str(f.q)}
                  </span>
                </span>
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center border text-base leading-none transition-transform duration-200 group-open:rotate-45"
                  style={{
                    borderRadius: sharp ? "0px" : "999px",
                    borderColor: "var(--line-strong)",
                    background: "var(--tag-bg)",
                    color: "var(--tag-fg)",
                  }}
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl pl-9 text-sm leading-relaxed sm:text-[15px]" style={{ color: "var(--fg-muted)" }}>
                {str(f.a)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* CTA                                                                 */
/* ------------------------------------------------------------------ */

function Cta({ p, ctx }: { p: Record<string, any>; ctx: FullCtx }) {
  const sharp = isSharpStyle(ctx.designStyle);
  return (
    <Shell>
      <div
        className="relative overflow-hidden border p-8 sm:p-14"
        style={{
          borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.5)",
          borderColor: "var(--line-strong)",
          background: "var(--card-bg)",
          boxShadow: "var(--s-shadow-elevated)",
        }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-70 blur-3xl"
          style={{ background: "var(--s-ambient-accent)" }}
          aria-hidden="true"
        />
        <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <Eyebrow styleKey={ctx.designStyle}>{ctx.tenant?.categoryLabel || "Ready to begin"}</Eyebrow>
            <h2
              style={{
                fontFamily: "var(--s-font-heading)",
                fontSize: "clamp(2rem, 3.8vw, 3.2rem)",
                lineHeight: 1.04,
                fontWeight: 600,
                letterSpacing: "-0.02em",
              }}
            >
              {str(p.title)}
            </h2>
            {str(p.text) && (
              <p className="mt-4 max-w-xl text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                {str(p.text)}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {str(p.buttonLabel) && (
              <Btn href={resolveHref(str(p.buttonHref), ctx.linkBase)} variant="primary" mode={ctx.mode} styleKey={ctx.designStyle}>
                {str(p.buttonLabel)} <ArrowUpRight size={16} />
              </Btn>
            )}
            {ctx.tenant?.phone && (
              <a
                href={ctx.mode === "live" ? `tel:${ctx.tenant.phone}` : "#"}
                onClick={ctx.mode === "canvas" ? (e) => e.preventDefault() : undefined}
                className={`inline-flex items-center gap-2 border px-5 transition-opacity hover:opacity-75 ${
                  sharp ? "py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em]" : "py-3 text-sm font-semibold"
                }`}
                style={{
                  borderRadius: sharp ? "0px" : "var(--s-radius)",
                  borderColor: "var(--line-strong)",
                  color: "var(--fg)",
                }}
              >
                <Phone size={14} /> {ctx.tenant.phone}
              </a>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

function Contact({ p, ctx }: { p: Record<string, any>; ctx: FullCtx }) {
  const fields = arr<any>(p.fields);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const formName = str(p.formName) || "Contact enquiry";
  const tenant = ctx.tenant;
  const sharp = isSharpStyle(ctx.designStyle);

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
    borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 0.7)",
    border: "1px solid var(--line-strong)",
    background: "var(--s-bg)",
    color: "var(--s-ink)",
  };

  return (
    <Shell>
      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div
          className="border p-7 sm:p-10"
          style={{
            background: "var(--card-bg)",
            borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.25)",
            borderColor: "var(--line)",
            boxShadow: "var(--s-shadow-card)",
          }}
        >
          <Eyebrow styleKey={ctx.designStyle}>{str(p.eyebrow)}</Eyebrow>
          <h2
            style={{
              fontFamily: "var(--s-font-heading)",
              fontSize: "clamp(2rem, 3.4vw, 2.85rem)",
              lineHeight: 1.05,
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            {str(p.title)}
          </h2>
          {str(p.text) && (
            <p className="mt-4 max-w-xl text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              {str(p.text)}
            </p>
          )}
          <div className="mt-8">
            {state === "sent" ? (
              <div
                className="border p-6"
                style={{
                  borderRadius: sharp ? "0px" : "var(--s-radius)",
                  background: "var(--tint-bg)",
                  borderColor: "var(--tint-border)",
                }}
              >
                <p className="text-lg font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>
                  Message received
                </p>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                  {str(p.successText) || "Thank you! We will be in touch soon."}
                </p>
                {ctx.mode === "live" && (
                  <button
                    type="button"
                    onClick={() => setState("idle")}
                    className="mt-4 text-sm font-semibold underline underline-offset-4"
                    style={{ color: "var(--accent-text)" }}
                  >
                    Send another message
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-5" noValidate>
                <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                <div className="grid gap-5 sm:grid-cols-2">
                  {fields.map((f, i) => {
                    const key = str(f.key) || `field_${i}`;
                    const type = str(f.type) || "text";
                    const label = str(f.label) || key;
                    const full = type === "textarea" || (fields.length % 2 === 1 && i === fields.length - 1);
                    return (
                      <label key={key} className={`block ${full ? "sm:col-span-2" : ""}`}>
                        <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--fg-muted)" }}>
                          {label} {f.required ? <span style={{ color: "var(--accent-text)" }}>*</span> : null}
                        </span>
                        {type === "textarea" ? (
                          <textarea name={key} rows={4} required={!!f.required} disabled={ctx.mode === "canvas"} className="w-full px-4 py-3 text-sm outline-none" style={inputStyle} />
                        ) : (
                          <input name={key} type={["email", "tel", "date", "number"].includes(type) ? type : "text"} required={!!f.required} disabled={ctx.mode === "canvas"} className="w-full px-4 py-3 text-sm outline-none" style={inputStyle} />
                        )}
                      </label>
                    );
                  })}
                </div>
                {state === "error" && <p className="text-sm font-medium" style={{ color: "var(--s-error)" }}>{error}</p>}
                <button
                  type="submit"
                  disabled={state === "sending" || ctx.mode === "canvas"}
                  className={`inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-60 ${
                    sharp ? "px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em]" : "px-7 py-3.5 text-sm font-semibold"
                  }`}
                  style={{
                    borderRadius: sharp ? "0px" : "var(--s-radius)",
                    background: "var(--btn-bg)",
                    color: "var(--btn-fg)",
                    boxShadow: "var(--s-shadow-card)",
                  }}
                >
                  {state === "sending" ? "Sending…" : str(p.buttonLabel) || "Send message"}
                  <ArrowRight size={15} />
                </button>
              </form>
            )}
          </div>
        </div>
        {tenant && (
          <aside
            className="h-fit border p-8 sm:p-9"
            style={{
              background: "var(--tint-bg)",
              borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.25)",
              borderColor: "var(--tint-border)",
              boxShadow: "var(--s-shadow-card)",
            }}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: "var(--accent-text)" }}>
              Concierge & Visit
            </p>
            <h3 className="mt-2.5 text-2xl font-semibold tracking-tight" style={{ fontFamily: "var(--s-font-heading)" }}>
              {tenant.name}
            </h3>
            {tenant.tagline && (
              <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                {tenant.tagline}
              </p>
            )}
            <div className="mt-7 space-y-5 border-t pt-6 text-sm" style={{ borderColor: "var(--line)" }}>
              {tenant.address && (
                <p className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border" style={{ borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 0.6)", borderColor: "var(--tint-border)", background: "var(--card-bg)", color: "var(--accent-text)" }}>
                    <MapPin size={15} aria-hidden="true" />
                  </span>
                  <span className="pt-1 leading-relaxed">{tenant.address}</span>
                </p>
              )}
              {tenant.phone && (
                <p className="flex items-center gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border" style={{ borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 0.6)", borderColor: "var(--tint-border)", background: "var(--card-bg)", color: "var(--accent-text)" }}>
                    <Phone size={15} aria-hidden="true" />
                  </span>
                  <a href={`tel:${tenant.phone}`} className="font-semibold underline-offset-4 hover:underline" onClick={ctx.mode === "canvas" ? (e) => e.preventDefault() : undefined}>
                    {tenant.phone}
                  </a>
                </p>
              )}
              {tenant.email && (
                <p className="flex items-center gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border" style={{ borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 0.6)", borderColor: "var(--tint-border)", background: "var(--card-bg)", color: "var(--accent-text)" }}>
                    <Mail size={15} aria-hidden="true" />
                  </span>
                  <a href={`mailto:${tenant.email}`} className="break-all underline-offset-4 hover:underline" onClick={ctx.mode === "canvas" ? (e) => e.preventDefault() : undefined}>
                    {tenant.email}
                  </a>
                </p>
              )}
              {tenant.hours && (
                <p className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border" style={{ borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 0.6)", borderColor: "var(--tint-border)", background: "var(--card-bg)", color: "var(--accent-text)" }}>
                    <Clock size={15} aria-hidden="true" />
                  </span>
                  <span className="pt-1">{tenant.hours}</span>
                </p>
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

/* ------------------------------------------------------------------ */
/* Live Modules                                                        */
/* ------------------------------------------------------------------ */

function ModulesSection({ p, ctx }: { p: Record<string, any>; ctx: FullCtx }) {
  const data = ctx.moduleData;
  const limit = Number(str(p.limit) || "6");
  const cols = MODULE_COLS[String(limit)] ?? MODULE_COLS["6"];
  const records = data ? data.records.slice(0, limit) : [];
  const fields = data?.fields ?? [];
  const sharp = isSharpStyle(ctx.designStyle);

  return (
    <Shell>
      <SectionHead p={p} styleKey={ctx.designStyle} />
      {!data || records.length === 0 ? (
        <div
          className="border border-dashed p-10 text-center text-sm"
          style={{ borderRadius: sharp ? "0px" : "var(--s-radius)", borderColor: "var(--line-strong)", color: "var(--fg-muted)" }}
        >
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
              <article
                key={rec.id}
                className="group relative flex flex-col overflow-hidden border p-7 transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: "var(--card-bg)",
                  borderRadius: sharp ? "0px" : "calc(var(--s-radius) * 1.15)",
                  borderColor: "var(--line)",
                  boxShadow: "var(--s-shadow-card)",
                }}
              >
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                  style={{ background: "var(--s-accent-line)" }}
                  aria-hidden="true"
                />
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold tracking-tight" style={{ fontFamily: "var(--s-font-heading)", lineHeight: 1.2 }}>
                    {title}
                  </h3>
                  {statusField && obj[statusField.key] && (
                    <span
                      className="shrink-0 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]"
                      style={{
                        borderRadius: sharp ? "0px" : "999px",
                        background: "var(--tag-bg)",
                        color: "var(--tag-fg)",
                      }}
                    >
                      {obj[statusField.key]}
                    </span>
                  )}
                </div>
                <dl className="mt-5 flex-1 space-y-2.5 text-sm">
                  {rest.map((f) =>
                    obj[f.key] ? (
                      <div key={f.key} className="flex gap-2 border-b pb-2 last:border-b-0" style={{ borderColor: "var(--line)" }}>
                        <dt className="shrink-0" style={{ color: "var(--fg-muted)" }}>{f.label}:</dt>
                        <dd className="font-medium">{obj[f.key]}</dd>
                      </div>
                    ) : null
                  )}
                </dl>
                {(priceField && obj[priceField.key]) || ctx.mode === "live" ? (
                  <div className="mt-6 flex items-center justify-between gap-3 border-t pt-5" style={{ borderColor: "var(--line)" }}>
                    {priceField && obj[priceField.key] ? (
                      <p className="text-xl font-semibold tabular-nums" style={{ fontFamily: "var(--s-font-heading)", color: "var(--accent-text)" }}>
                        {obj[priceField.key]}
                      </p>
                    ) : <span />}
                    {ctx.mode === "live" && (
                      <a
                        href={resolveHref("contact", ctx.linkBase)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-75"
                        style={{ color: "var(--accent-text)" }}
                      >
                        Enquire <ArrowRight size={13} />
                      </a>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Rich text                                                           */
/* ------------------------------------------------------------------ */

function Rich({ p, styleKey }: { p: Record<string, any>; styleKey: DesignStyleKey }) {
  const center = str(p.align) === "center";
  const paras = str(p.body).split(/\n+/).map((x) => x.trim()).filter(Boolean);
  return (
    <Shell narrow>
      <div className={center ? "text-center" : ""}>
        <Eyebrow styleKey={styleKey} center={center}>{str(p.eyebrow)}</Eyebrow>
        {str(p.title) && (
          <h2
            style={{
              fontFamily: "var(--s-font-heading)",
              fontSize: "clamp(2rem, 3.4vw, 2.85rem)",
              lineHeight: 1.06,
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            {str(p.title)}
          </h2>
        )}
        <span
          className={`mt-5 block h-px w-12 ${center ? "mx-auto" : ""}`}
          style={{ background: "var(--s-accent)" }}
          aria-hidden="true"
        />
        <div className="mt-6 space-y-4 text-base leading-[1.75] sm:text-[1.06rem]" style={{ color: "var(--fg-muted)" }}>
          {paras.map((para, i) => <p key={i}>{para}</p>)}
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Wrapper                                                             */
/* ------------------------------------------------------------------ */

export default function SectionRenderer({ section, theme, ctx }: { section: Section; theme: Theme; ctx?: RenderContext }) {
  const p = section.props || {};
  const variant = section.variant ?? "default";
  const mode: "live" | "canvas" = ctx?.mode ?? "live";
  const linkBase = ctx?.linkBase ?? "#";
  const designStyle = ctx?.designStyle ?? ctx?.tenant?.designStyle ?? resolveDesignStyle(theme, ctx?.tenant?.slug);
  const fullCtx: FullCtx = { ...(ctx ?? {}), mode, linkBase, designStyle };

  const isDarkTheme = !!theme.dark || luminance(theme.background) < 0.16;
  const isLight = variant !== "ink" && variant !== "brand";

  const inkBandBg = isDarkTheme ? mixHex(theme.surface, "#000000", 72) : mixHex(theme.ink, "#080706", 86);
  const baseBg =
    variant === "surface"
      ? theme.surface
      : variant === "ink"
        ? inkBandBg
        : variant === "brand"
          ? theme.primary
          : theme.background;
  const cardBg =
    variant === "surface"
      ? theme.background
      : variant === "ink"
        ? mixHex(theme.accent, inkBandBg, 6)
        : variant === "brand"
          ? mixHex(theme.primaryInk, theme.primary, 10)
          : isDarkTheme
            ? mixHex(theme.surface, theme.background, 84)
            : mixHex(theme.background, theme.surface, 74);

  const fgBase = variant === "ink" ? (isDarkTheme ? theme.ink : theme.background) : variant === "brand" ? theme.primaryInk : theme.ink;
  const fg = ensureContrast(fgBase, [baseBg, cardBg], 4.5);
  const mutedBase =
    variant === "ink"
      ? mixHex(fgBase, inkBandBg, 74)
      : variant === "brand"
        ? mixHex(theme.primaryInk, theme.primary, 84)
        : theme.muted;
  const fgMuted = ensureContrast(mutedBase, [baseBg, cardBg], 4.5);
  const tagBase = isLight ? theme.primary : fgBase;
  const tintBg = mixHex(tagBase, baseBg, isDarkTheme ? 16 : 10);
  const accentBase = variant === "ink" ? theme.accent : variant === "brand" ? theme.primaryInk : theme.primary;
  const accentText = ensureContrast(accentBase, [baseBg, cardBg, tintBg], 4.5);
  const line =
    variant === "ink"
      ? rgba(fgBase, 0.16)
      : variant === "brand"
        ? rgba(theme.primaryInk, 0.22)
        : rgba(theme.ink, isDarkTheme ? 0.14 : 0.11);
  const lineStrong =
    variant === "ink"
      ? rgba(fgBase, 0.3)
      : variant === "brand"
        ? rgba(theme.primaryInk, 0.4)
        : rgba(theme.ink, isDarkTheme ? 0.26 : 0.22);
  const btnBg = variant === "brand" ? ensureContrast(theme.primaryInk, [theme.primary], 4.5) : theme.primary;
  const btnFg = ensureContrast(
    variant === "brand" ? ensureContrast(theme.primary, [theme.primaryInk], 4.5) : theme.primaryInk,
    [btnBg],
    4.5
  );
  const errorText = ensureContrast(isLight && !isDarkTheme ? "#b91c1c" : fgBase, [baseBg, cardBg], 4.5);
  const bg = variant === "default" ? "transparent" : baseBg;

  const style: CSSProperties = {
    "--fg": fg,
    "--fg-muted": fgMuted,
    "--accent-text": accentText,
    "--tag-bg": tintBg,
    "--tag-fg": accentText,
    "--tint-bg": mixHex(tagBase, baseBg, isDarkTheme ? 14 : 9),
    "--tint-border": isLight ? rgba(theme.primary, 0.26) : rgba(fgBase, 0.28),
    "--s-error": errorText,
    "--line": line,
    "--line-strong": lineStrong,
    "--card-bg": cardBg,
    "--btn-bg": btnBg,
    "--btn-fg": btnFg,
    "--s-accent-on-ink": ensureContrast(theme.accent, [inkBandBg], 4.5),
    background: bg,
    color: fg,
    fontFamily: "var(--s-font-body)",
  } as CSSProperties;

  const pad =
    section.type === "hero"
      ? str(p.layout) === "overlay"
        ? ""
        : "pt-2 pb-4"
      : section.type === "stats"
        ? "py-14 sm:py-20"
        : "py-20 sm:py-28";

  const showBandAtmosphere = variant === "ink" || variant === "brand";

  return (
    <div
      data-section-id={section.id}
      data-section-type={section.type}
      style={style}
      className={`relative overflow-x-clip ${pad}`}
    >
      {showBandAtmosphere && (
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(currentColor 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
          aria-hidden="true"
        />
      )}
      <div className="relative">
        {section.type === "hero" && <Hero p={p} ctx={fullCtx} />}
        {section.type === "features" && <Features p={p} styleKey={designStyle} />}
        {section.type === "split" && <Split p={p} ctx={fullCtx} />}
        {section.type === "stats" && <Stats p={p} styleKey={designStyle} />}
        {section.type === "gallery" && <Gallery p={p} styleKey={designStyle} />}
        {section.type === "list" && <ListSection p={p} styleKey={designStyle} />}
        {section.type === "team" && <Team p={p} styleKey={designStyle} />}
        {section.type === "testimonials" && <Testimonials p={p} styleKey={designStyle} />}
        {section.type === "faq" && <Faq p={p} styleKey={designStyle} />}
        {section.type === "cta" && <Cta p={p} ctx={fullCtx} />}
        {section.type === "contact" && <Contact p={p} ctx={fullCtx} />}
        {section.type === "modules" && <ModulesSection p={p} ctx={fullCtx} />}
        {section.type === "rich" && <Rich p={p} styleKey={designStyle} />}
      </div>
    </div>
  );
}
