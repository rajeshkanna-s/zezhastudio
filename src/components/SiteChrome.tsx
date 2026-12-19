"use client";

import { useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, Menu, Phone, Star, X } from "lucide-react";
import { DESIGN_STYLES, type DesignStyleKey } from "@/lib/types";
import { resolveHref } from "@/lib/utils";

export interface NavPage {
  title: string;
  slug: string;
  isHome?: boolean;
}

export interface SiteBrand {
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

function ctaText(contactPage?: NavPage): string {
  if (!contactPage) return "Get in touch";
  return /reserve|book|appoint|enquir|contact|apply|visit/i.test(contactPage.title)
    ? contactPage.title
    : "Contact us";
}

function styleKeyOf(brand: SiteBrand, prop?: DesignStyleKey): DesignStyleKey {
  if (prop && prop in DESIGN_STYLES) return prop;
  if (brand.designStyle && brand.designStyle in DESIGN_STYLES) return brand.designStyle;
  return "classic";
}

function BrandMark({
  name,
  kind,
  inverted = false,
}: {
  name: string;
  kind: "atelier" | "masthead" | "glass" | "statement" | "hairline";
  inverted?: boolean;
}) {
  const letter = name.trim().charAt(0).toUpperCase() || "S";
  if (kind === "atelier") {
    return (
      <span
        className="relative flex h-9 w-9 shrink-0 items-center justify-center text-sm font-semibold"
        style={{
          fontFamily: "var(--s-font-heading)",
          border: `1px solid ${inverted ? "var(--s-accent-on-ink)" : "var(--s-accent-line)"}`,
          color: inverted ? "var(--s-on-ink)" : "var(--s-ink)",
        }}
        aria-hidden="true"
      >
        <span
          className="absolute inset-[3px]"
          style={{ border: `1px solid ${inverted ? "var(--s-on-ink-line)" : "var(--s-line)"}` }}
        />
        {letter}
      </span>
    );
  }
  if (kind === "masthead") {
    return (
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center italic text-base font-semibold"
        style={{
          fontFamily: "var(--s-font-heading)",
          border: `1px solid ${inverted ? "var(--s-on-ink-line-strong)" : "var(--s-line-strong)"}`,
          color: inverted ? "var(--s-accent-on-ink)" : "var(--s-primary-text)",
        }}
        aria-hidden="true"
      >
        {letter}
      </span>
    );
  }
  if (kind === "glass") {
    return (
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center text-sm font-bold shadow-sm"
        style={{
          fontFamily: "var(--s-font-heading)",
          borderRadius: "calc(var(--s-radius) * 0.75)",
          background: "var(--s-primary)",
          color: "var(--s-on-primary)",
        }}
        aria-hidden="true"
      >
        {letter}
      </span>
    );
  }
  if (kind === "statement") {
    return (
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center text-sm font-extrabold"
        style={{
          fontFamily: "var(--s-font-heading)",
          borderRadius: "calc(var(--s-radius) * 0.5)",
          background: inverted ? "var(--s-accent-on-ink)" : "var(--s-ink)",
          color: inverted ? "var(--s-dark-canvas)" : "var(--s-bg)",
        }}
        aria-hidden="true"
      >
        {letter}
      </span>
    );
  }
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center text-xs font-semibold tracking-wider"
      style={{
        fontFamily: "var(--s-font-heading)",
        borderRadius: "calc(var(--s-radius) * 0.5)",
        border: `1.5px solid ${inverted ? "var(--s-on-ink-line-strong)" : "var(--s-ink)"}`,
        color: inverted ? "var(--s-on-ink)" : "var(--s-ink)",
      }}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}

function UtilityStrip({
  brand,
  interactive,
  tone = "dark",
}: {
  brand: SiteBrand;
  interactive: boolean;
  tone?: "dark" | "primary";
}) {
  const hasMeta = brand.hours || brand.location || brand.phone || brand.categoryLabel || brand.established;
  if (!hasMeta) return null;
  const bg = tone === "primary" ? "var(--s-primary)" : "var(--s-utility-bg)";
  const fg = tone === "primary" ? "var(--s-on-primary)" : "var(--s-utility-fg)";
  const acc = tone === "primary" ? "var(--s-on-primary)" : "var(--s-utility-accent)";

  return (
    <div style={{ background: bg, color: fg }}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-2 text-[11px] font-medium tracking-[0.06em] sm:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {brand.location && (
            <span className="inline-flex items-center gap-1.5 opacity-95">
              <MapPin size={11} style={{ color: acc }} aria-hidden="true" />
              {brand.location}
            </span>
          )}
          {brand.hours && (
            <span className="hidden items-center gap-1.5 opacity-90 md:inline-flex">
              <Clock size={11} style={{ color: acc }} aria-hidden="true" />
              {brand.hours}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          {brand.established && (
            <span className="hidden uppercase tracking-[0.18em] opacity-80 sm:inline">
              {brand.established}
            </span>
          )}
          {brand.rating && (
            <span className="hidden items-center gap-1 sm:inline-flex">
              <Star size={11} fill="currentColor" style={{ color: acc }} aria-hidden="true" />
              {brand.rating}
            </span>
          )}
          {brand.phone && (
            <a
              href={interactive ? `tel:${brand.phone}` : "#"}
              onClick={!interactive ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center gap-1.5 font-semibold transition-opacity hover:opacity-75"
            >
              <Phone size={11} style={{ color: acc }} aria-hidden="true" />
              {brand.phone}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function SiteNav({
  brand,
  pages,
  currentSlug,
  linkBase,
  interactive = true,
  designStyle,
}: {
  brand: SiteBrand;
  pages: NavPage[];
  currentSlug?: string;
  linkBase: string;
  interactive?: boolean;
  designStyle?: DesignStyleKey;
}) {
  const [open, setOpen] = useState(false);
  const styleKey = styleKeyOf(brand, designStyle);
  const headerKind = DESIGN_STYLES[styleKey].header;
  const sorted = [...pages].sort((a, b) => Number(!!b.isHome) - Number(!!a.isHome));
  const homePage = sorted.find((p) => p.isHome) ?? sorted[0];
  const contactPage = sorted.find((p) => p.slug === "contact");
  const navPages = sorted.filter((p) => !p.isHome && p.slug !== "contact");
  const leftPages = navPages.slice(0, Math.ceil(navPages.length / 2));
  const rightPages = navPages.slice(Math.ceil(navPages.length / 2));

  const hrefFor = (page: NavPage) => {
    if (!interactive) return "#";
    if (page.slug === homePage?.slug) return linkBase;
    return `${linkBase}/${page.slug}`;
  };
  const homeHref = !interactive ? "#" : linkBase;
  const stop = !interactive ? (e: React.MouseEvent) => e.preventDefault() : undefined;

  const ctaLabel = ctaText(contactPage);

  const mobileButton = (
    <button
      type="button"
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center md:hidden"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      onClick={() => setOpen((v) => !v)}
      style={{
        borderRadius: headerKind === "atelier" || headerKind === "masthead" ? "0px" : "calc(var(--s-radius) * 0.65)",
        border: "1px solid var(--s-line-strong)",
        color: "var(--s-ink)",
      }}
    >
      {open ? <X size={18} /> : <Menu size={18} />}
    </button>
  );

  const mobileDrawer = open ? (
    <div
      className="border-t px-5 py-6 backdrop-blur-xl md:hidden"
      style={{
        borderColor: "var(--s-header-line)",
        background: "var(--s-bg)",
        color: "var(--s-ink)",
      }}
    >
      <nav className="flex flex-col divide-y" style={{ borderColor: "var(--s-line)" }} aria-label="Mobile">
        {sorted.map((page) => {
          const active = currentSlug === page.slug;
          return (
            <a
              key={page.slug}
              href={hrefFor(page)}
              onClick={(e) => {
                if (!interactive) e.preventDefault();
                setOpen(false);
              }}
              className="flex items-center justify-between py-3.5 text-lg font-medium"
              style={{
                borderColor: "var(--s-line)",
                fontFamily: "var(--s-font-heading)",
                color: active ? "var(--s-primary-text)" : "var(--s-ink)",
              }}
            >
              <span>{page.title}</span>
              <ArrowRight size={15} style={{ opacity: active ? 1 : 0.45 }} />
            </a>
          );
        })}
      </nav>
      {(brand.phone || brand.hours) && (
        <div className="mt-5 space-y-2 border-t pt-4 text-xs" style={{ borderColor: "var(--s-line)", color: "var(--s-muted)" }}>
          {brand.hours && <p className="flex items-center gap-2"><Clock size={13} /> {brand.hours}</p>}
          {brand.phone && <p className="flex items-center gap-2"><Phone size={13} /> {brand.phone}</p>}
        </div>
      )}
      {contactPage && (
        <a
          href={hrefFor(contactPage)}
          onClick={(e) => {
            if (!interactive) e.preventDefault();
            setOpen(false);
          }}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
          style={{
            borderRadius: headerKind === "atelier" || headerKind === "masthead" ? "0px" : "var(--s-radius)",
            background: "var(--s-primary)",
            color: "var(--s-on-primary)",
          }}
        >
          {ctaLabel} <ArrowRight size={14} />
        </a>
      )}
    </div>
  ) : null;

  const navLinkClass = (active: boolean, uppercase = false) =>
    `group relative inline-flex items-center gap-1 transition-opacity hover:opacity-75 ${
      uppercase ? "text-[11px] font-semibold uppercase tracking-[0.18em]" : "text-sm font-medium"
    } ${active ? "font-semibold" : ""}`;

  /* ---------- 1. ATELIER (luxe · noir · premier) ---------- */
  if (headerKind === "atelier") {
    return (
      <>
        <UtilityStrip brand={brand} interactive={interactive} tone="dark" />
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-md"
          style={{
            background: "var(--s-header-bg)",
            borderColor: "var(--s-accent-line)",
            color: "var(--s-ink)",
          }}
        >
          <div className="mx-auto grid h-20 w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8">
            <nav className="hidden items-center gap-7 md:flex" aria-label="Primary left">
              <a
                href={homeHref}
                onClick={stop}
                className={navLinkClass(currentSlug === homePage?.slug, true)}
                style={{ color: currentSlug === homePage?.slug ? "var(--s-primary-text)" : "var(--s-ink)" }}
              >
                Home
              </a>
              {leftPages.map((page) => {
                const active = currentSlug === page.slug;
                return (
                  <a
                    key={page.slug}
                    href={hrefFor(page)}
                    onClick={stop}
                    className={navLinkClass(active, true)}
                    style={{ color: active ? "var(--s-primary-text)" : "var(--s-ink)" }}
                  >
                    {page.title}
                  </a>
                );
              })}
            </nav>
            <div className="md:hidden" />

            <a
              href={homeHref}
              onClick={stop}
              className="flex flex-col items-center text-center"
            >
              <span className="flex items-center gap-2.5">
                <BrandMark name={brand.name} kind="atelier" />
                <span
                  className="text-xl font-semibold tracking-[0.06em] sm:text-[1.4rem]"
                  style={{ fontFamily: "var(--s-font-heading)" }}
                >
                  {brand.name}
                </span>
              </span>
              {brand.categoryLabel && (
                <span
                  className="mt-0.5 hidden text-[9px] font-semibold uppercase tracking-[0.28em] sm:block"
                  style={{ color: "var(--s-muted)" }}
                >
                  {brand.categoryLabel}
                </span>
              )}
            </a>

            <div className="flex items-center justify-end gap-6">
              <nav className="hidden items-center gap-7 md:flex" aria-label="Primary right">
                {rightPages.map((page) => {
                  const active = currentSlug === page.slug;
                  return (
                    <a
                      key={page.slug}
                      href={hrefFor(page)}
                      onClick={stop}
                      className={navLinkClass(active, true)}
                      style={{ color: active ? "var(--s-primary-text)" : "var(--s-ink)" }}
                    >
                      {page.title}
                    </a>
                  );
                })}
                {contactPage && (
                  <a
                    href={hrefFor(contactPage)}
                    onClick={stop}
                    className="group inline-flex items-center gap-2 border px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-all hover:opacity-90"
                    style={{
                      borderColor: "var(--s-primary)",
                      background: "var(--s-primary)",
                      color: "var(--s-on-primary)",
                    }}
                  >
                    {ctaLabel}
                    <ArrowUpRight size={13} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                )}
              </nav>
              {mobileButton}
            </div>
          </div>
          {mobileDrawer}
        </header>
      </>
    );
  }

  /* ---------- 2. MASTHEAD (editorial) ---------- */
  if (headerKind === "masthead") {
    return (
      <>
        <UtilityStrip brand={brand} interactive={interactive} tone="dark" />
        <header
          className="sticky top-0 z-30 backdrop-blur-md"
          style={{
            background: "var(--s-header-bg)",
            color: "var(--s-ink)",
            borderBottom: "1px solid var(--s-line-strong)",
          }}
        >
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] md:inline-block" style={{ color: "var(--s-muted)" }}>
              {brand.categoryLabel || "Featured Edition"}
              {brand.established ? ` · ${brand.established}` : ""}
            </span>
            <a href={homeHref} onClick={stop} className="flex items-center gap-2.5 md:mx-auto">
              <BrandMark name={brand.name} kind="masthead" />
              <span
                className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]"
                style={{ fontFamily: "var(--s-font-heading)" }}
              >
                {brand.name}
              </span>
            </a>
            <div className="flex items-center gap-3">
              {contactPage && (
                <a
                  href={hrefFor(contactPage)}
                  onClick={stop}
                  className="hidden items-center gap-1.5 border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition-opacity hover:opacity-80 md:inline-flex"
                  style={{
                    borderColor: "var(--s-ink)",
                    background: "var(--s-ink)",
                    color: "var(--s-bg)",
                  }}
                >
                  {ctaLabel} <ArrowRight size={12} />
                </a>
              )}
              {mobileButton}
            </div>
          </div>
          <div
            className="hidden border-t md:block"
            style={{ borderColor: "var(--s-line)" }}
          >
            <nav className="mx-auto flex h-10 max-w-7xl items-center justify-center gap-9 px-8" aria-label="Main">
              {sorted.map((page) => {
                const active = currentSlug === page.slug;
                return (
                  <a
                    key={page.slug}
                    href={hrefFor(page)}
                    onClick={stop}
                    className={navLinkClass(active, true)}
                    style={{
                      color: active ? "var(--s-primary-text)" : "var(--s-ink)",
                      borderBottom: active ? "2px solid var(--s-primary)" : "2px solid transparent",
                      paddingTop: "2px",
                      paddingBottom: "2px",
                    }}
                  >
                    {page.title}
                  </a>
                );
              })}
            </nav>
          </div>
          {mobileDrawer}
        </header>
      </>
    );
  }

  /* ---------- 3. GLASS (modern · coastal) ---------- */
  if (headerKind === "glass") {
    return (
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5 sm:pt-4" style={{ color: "var(--s-ink)" }}>
        <div
          className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 border px-4 backdrop-blur-xl sm:px-6"
          style={{
            background: "var(--s-glass)",
            borderColor: "var(--s-glass-border)",
            borderRadius: "calc(var(--s-radius) * 1.4)",
            boxShadow: "var(--s-shadow-card)",
          }}
        >
          <a href={homeHref} onClick={stop} className="flex min-w-0 items-center gap-2.5">
            <BrandMark name={brand.name} kind="glass" />
            <span className="min-w-0">
              <span
                className="block truncate text-base font-semibold leading-tight tracking-tight sm:text-lg"
                style={{ fontFamily: "var(--s-font-heading)" }}
              >
                {brand.name}
              </span>
              {brand.location && (
                <span className="hidden truncate text-[10px] font-medium tracking-[0.08em] sm:block" style={{ color: "var(--s-muted)" }}>
                  {brand.location}
                </span>
              )}
            </span>
          </a>

          <nav
            className="hidden items-center gap-1 rounded-full border p-1 md:flex"
            style={{ borderColor: "var(--s-line)", background: "var(--s-bg)" }}
            aria-label="Main"
          >
            <a
              href={homeHref}
              onClick={stop}
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
              style={
                currentSlug === homePage?.slug
                  ? { background: "var(--s-ink)", color: "var(--s-bg)" }
                  : { color: "var(--s-ink)" }
              }
            >
              Home
            </a>
            {navPages.map((page) => {
              const active = currentSlug === page.slug;
              return (
                <a
                  key={page.slug}
                  href={hrefFor(page)}
                  onClick={stop}
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                  style={
                    active
                      ? { background: "var(--s-ink)", color: "var(--s-bg)" }
                      : { color: "var(--s-ink)" }
                  }
                >
                  {page.title}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {brand.phone && (
              <a
                href={interactive ? `tel:${brand.phone}` : "#"}
                onClick={stop}
                className="hidden items-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-75 lg:inline-flex"
                style={{ color: "var(--s-muted)" }}
              >
                <Phone size={13} /> {brand.phone}
              </a>
            )}
            {contactPage && (
              <a
                href={hrefFor(contactPage)}
                onClick={stop}
                className="hidden items-center gap-1.5 px-4 py-2 text-xs font-semibold transition-transform hover:-translate-y-0.5 md:inline-flex"
                style={{
                  borderRadius: "var(--s-radius)",
                  background: "var(--s-primary)",
                  color: "var(--s-on-primary)",
                }}
              >
                {ctaLabel} <ArrowRight size={13} />
              </a>
            )}
            {mobileButton}
          </div>
        </div>
        {mobileDrawer && <div className="mx-auto mt-2 max-w-7xl overflow-hidden border shadow-xl" style={{ borderColor: "var(--s-line)", borderRadius: "var(--s-radius)" }}>{mobileDrawer}</div>}
      </header>
    );
  }

  /* ---------- 4. STATEMENT (bold · fresh) ---------- */
  if (headerKind === "statement") {
    return (
      <>
        <UtilityStrip brand={brand} interactive={interactive} tone="primary" />
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-md"
          style={{
            background: "var(--s-header-bg)",
            borderColor: "var(--s-line-strong)",
            color: "var(--s-ink)",
          }}
        >
          <div className="mx-auto flex h-[74px] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
            <a href={homeHref} onClick={stop} className="flex items-center gap-3">
              <BrandMark name={brand.name} kind="statement" />
              <span className="leading-none">
                <span
                  className="block text-xl font-bold tracking-tight"
                  style={{ fontFamily: "var(--s-font-heading)" }}
                >
                  {brand.name}
                </span>
                {brand.categoryLabel && (
                  <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--s-primary-text)" }}>
                    {brand.categoryLabel}
                  </span>
                )}
              </span>
            </a>

            <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
              {navPages.map((page) => {
                const active = currentSlug === page.slug;
                return (
                  <a
                    key={page.slug}
                    href={hrefFor(page)}
                    onClick={stop}
                    className={navLinkClass(active, true)}
                    style={{ color: active ? "var(--s-primary-text)" : "var(--s-ink)" }}
                  >
                    {page.title}
                  </a>
                );
              })}
              {contactPage && (
                <a
                  href={hrefFor(contactPage)}
                  onClick={stop}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5"
                  style={{
                    borderRadius: "var(--s-radius)",
                    background: "var(--s-ink)",
                    color: "var(--s-bg)",
                  }}
                >
                  {ctaLabel} <ArrowRight size={14} />
                </a>
              )}
            </nav>
            {mobileButton}
          </div>
          {mobileDrawer}
        </header>
      </>
    );
  }

  /* ---------- 5. HAIRLINE (classic · minimal) ---------- */
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        background: "var(--s-header-bg)",
        borderColor: "var(--s-header-line)",
        color: "var(--s-ink)",
      }}
    >
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href={homeHref} onClick={stop} className="flex items-center gap-3">
          <BrandMark name={brand.name} kind="hairline" />
          <span
            className="text-xl font-semibold tracking-tight"
            style={{ fontFamily: "var(--s-font-heading)" }}
          >
            {brand.name}
          </span>
          {brand.categoryLabel && (
            <>
              <span className="hidden h-4 w-px lg:block" style={{ background: "var(--s-line-strong)" }} aria-hidden="true" />
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] lg:block" style={{ color: "var(--s-muted)" }}>
                {brand.categoryLabel}
              </span>
            </>
          )}
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {navPages.map((page) => {
            const active = currentSlug === page.slug;
            return (
              <a
                key={page.slug}
                href={hrefFor(page)}
                onClick={stop}
                className="relative py-1 text-sm font-medium transition-opacity hover:opacity-70"
                style={{ color: active ? "var(--s-ink)" : "var(--s-muted)", fontWeight: active ? 600 : 500 }}
              >
                {page.title}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px]"
                    style={{ background: "var(--s-primary)" }}
                  />
                )}
              </a>
            );
          })}
          {brand.phone && (
            <a
              href={interactive ? `tel:${brand.phone}` : "#"}
              onClick={stop}
              className="hidden items-center gap-1.5 text-xs font-semibold tracking-[0.04em] transition-opacity hover:opacity-70 xl:inline-flex"
              style={{ color: "var(--s-muted)" }}
            >
              <Phone size={13} /> {brand.phone}
            </a>
          )}
          {contactPage && (
            <a
              href={hrefFor(contactPage)}
              onClick={stop}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
              style={{
                borderRadius: "var(--s-radius)",
                background: "var(--s-primary)",
                color: "var(--s-on-primary)",
              }}
            >
              {ctaLabel} <ArrowRight size={13} />
            </a>
          )}
        </nav>
        {mobileButton}
      </div>
      {mobileDrawer}
    </header>
  );
}

/* ================================================================== */
/* Footers                                                             */
/* ================================================================== */

function FooterColumns({
  brand,
  pages,
  linkBase,
  interactive,
  inverted,
  markKind,
}: {
  brand: SiteBrand;
  pages: NavPage[];
  linkBase: string;
  interactive: boolean;
  inverted: boolean;
  markKind: "atelier" | "masthead" | "glass" | "statement" | "hairline";
}) {
  const stop = !interactive ? (e: React.MouseEvent) => e.preventDefault() : undefined;
  const headingColor = inverted ? "var(--s-accent-on-ink)" : "var(--s-primary-text)";
  const textColor = inverted ? "var(--s-on-ink-soft)" : "var(--s-ink)";
  const mutedColor = inverted ? "var(--s-on-ink-muted)" : "var(--s-muted)";
  const badgeBorder = inverted ? "var(--s-on-ink-line)" : "var(--s-line-strong)";

  return (
    <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_0.85fr_1fr_1.15fr]">
      <div>
        <div className="flex items-center gap-3">
          <BrandMark name={brand.name} kind={markKind} inverted={inverted} />
          <p className="text-2xl font-semibold tracking-tight" style={{ fontFamily: "var(--s-font-heading)" }}>
            {brand.name}
          </p>
        </div>
        {brand.tagline && (
          <p className="mt-4 max-w-sm text-sm leading-relaxed" style={{ color: mutedColor }}>
            {brand.tagline}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          {brand.established && (
            <span
              className="inline-flex items-center px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]"
              style={{ border: `1px solid ${badgeBorder}`, color: textColor, borderRadius: "calc(var(--s-radius) * 0.5)" }}
            >
              {brand.established}
            </span>
          )}
          {brand.rating && (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ border: `1px solid ${badgeBorder}`, color: textColor, borderRadius: "calc(var(--s-radius) * 0.5)" }}
            >
              <Star size={10} fill="currentColor" style={{ color: headingColor }} aria-hidden="true" />
              {brand.rating} Rated
            </span>
          )}
        </div>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: headingColor }}>
          Explore
        </p>
        <ul className="mt-5 space-y-3">
          {pages.map((p) => (
            <li key={p.slug}>
              <a
                href={interactive ? (p.isHome ? linkBase : `${linkBase}/${p.slug}`) : "#"}
                onClick={stop}
                className="group inline-flex items-center gap-1.5 text-sm transition-opacity hover:opacity-70"
                style={{ color: textColor }}
              >
                <span>{p.title}</span>
                <ArrowUpRight size={12} className="opacity-40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: headingColor }}>
          Hours & Visit
        </p>
        <div className="mt-5 space-y-3 text-sm" style={{ color: textColor }}>
          {brand.hours ? (
            <p className="flex items-start gap-2.5 leading-relaxed">
              <Clock size={15} className="mt-0.5 shrink-0" style={{ color: headingColor }} aria-hidden="true" />
              <span>{brand.hours}</span>
            </p>
          ) : (
            <p style={{ color: mutedColor }}>Open daily by appointment & walk-in.</p>
          )}
          {brand.location && (
            <p className="text-xs uppercase tracking-[0.14em]" style={{ color: mutedColor }}>
              {brand.location}
            </p>
          )}
          {brand.categoryLabel && (
            <p className="pt-2 text-xs leading-relaxed" style={{ color: mutedColor }}>
              Dedicated {brand.categoryLabel.toLowerCase()} concierge — direct confirmation for every enquiry.
            </p>
          )}
        </div>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: headingColor }}>
          Reach Us
        </p>
        <ul className="mt-5 space-y-3.5 text-sm" style={{ color: textColor }}>
          {brand.phone && (
            <li>
              <a
                href={interactive ? `tel:${brand.phone}` : "#"}
                onClick={stop}
                className="flex items-start gap-3 transition-opacity hover:opacity-75"
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center"
                  style={{ border: `1px solid ${badgeBorder}`, borderRadius: "calc(var(--s-radius) * 0.5)", color: headingColor }}
                >
                  <Phone size={13} aria-hidden="true" />
                </span>
                <span className="pt-0.5 font-medium">{brand.phone}</span>
              </a>
            </li>
          )}
          {brand.email && (
            <li>
              <a
                href={interactive ? `mailto:${brand.email}` : "#"}
                onClick={stop}
                className="flex items-start gap-3 transition-opacity hover:opacity-75"
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center"
                  style={{ border: `1px solid ${badgeBorder}`, borderRadius: "calc(var(--s-radius) * 0.5)", color: headingColor }}
                >
                  <Mail size={13} aria-hidden="true" />
                </span>
                <span className="break-all pt-0.5">{brand.email}</span>
              </a>
            </li>
          )}
          {brand.address && (
            <li className="flex items-start gap-3">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center"
                style={{ border: `1px solid ${badgeBorder}`, borderRadius: "calc(var(--s-radius) * 0.5)", color: headingColor }}
              >
                <MapPin size={13} aria-hidden="true" />
              </span>
              <span className="leading-relaxed">{brand.address}</span>
            </li>
          )}
          {!brand.phone && !brand.email && !brand.address && (
            <li style={{ color: mutedColor }}>Contact details appear here once added in Settings.</li>
          )}
        </ul>
      </div>
    </div>
  );
}

export function SiteFooter({
  brand,
  pages,
  linkBase,
  interactive = true,
  designStyle,
}: {
  brand: SiteBrand;
  pages: NavPage[];
  linkBase: string;
  interactive?: boolean;
  designStyle?: DesignStyleKey;
}) {
  const styleKey = styleKeyOf(brand, designStyle);
  const spec = DESIGN_STYLES[styleKey];
  const footerKind = spec.footer;
  const markKind = spec.header;
  const contactPage = pages.find((p) => p.slug === "contact");
  const contactHref = interactive ? (contactPage ? `${linkBase}/${contactPage.slug}` : `${linkBase}/contact`) : "#";
  const stop = !interactive ? (e: React.MouseEvent) => e.preventDefault() : undefined;
  const year = new Date().getFullYear();

  /* ---------- 1. MONUMENTAL (luxe · noir · editorial) ---------- */
  if (footerKind === "monumental") {
    const style: CSSProperties = {
      background: "var(--s-dark-canvas)",
      color: "var(--s-on-ink)",
    };
    return (
      <footer className="relative mt-auto overflow-hidden" style={style}>
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full opacity-50 blur-3xl"
          style={{ background: "var(--s-ambient-accent)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
          {/* Concierge invitation strip */}
          <div
            className="flex flex-col items-start justify-between gap-6 border-b py-12 md:flex-row md:items-center"
            style={{ borderColor: "var(--s-on-ink-divider)" }}
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: "var(--s-accent-on-ink)" }}>
                Private Enquiries · {brand.categoryLabel || "Concierge"}
              </p>
              <p className="mt-2.5 text-2xl font-semibold tracking-tight sm:text-3xl" style={{ fontFamily: "var(--s-font-heading)" }}>
                Experience {brand.name} firsthand.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {brand.phone && (
                <a
                  href={interactive ? `tel:${brand.phone}` : "#"}
                  onClick={stop}
                  className="inline-flex items-center gap-2 border px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-opacity hover:opacity-80"
                  style={{ borderColor: "var(--s-on-ink-line-strong)", color: "var(--s-on-ink)" }}
                >
                  <Phone size={13} /> {brand.phone}
                </a>
              )}
              <a
                href={contactHref}
                onClick={stop}
                className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-opacity hover:opacity-90"
                style={{ background: "var(--s-primary)", color: "var(--s-on-primary)" }}
              >
                {ctaText(contactPage)} <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          {/* 4-column directory */}
          <div className="py-16">
            <FooterColumns
              brand={brand}
              pages={pages}
              linkBase={linkBase}
              interactive={interactive}
              inverted
              markKind={markKind}
            />
          </div>

          {/* Monumental display wordmark (auto-scaled to brand name length so it never clips) */}
          <div className="select-none overflow-hidden pb-4 pt-2" aria-hidden="true">
            {(() => {
              const len = Math.max(8, brand.name.length);
              const fitVw = Math.min(9.2, 114 / len).toFixed(2);
              const fitRem = Math.min(7.6, 84 / len).toFixed(2);
              return (
                <p
                  className="max-w-full whitespace-nowrap text-center font-semibold uppercase leading-[0.86] tracking-[0.04em]"
                  style={{
                    fontFamily: "var(--s-font-heading)",
                    fontSize: `clamp(1.6rem, ${fitVw}vw, ${fitRem}rem)`,
                    color: "var(--s-on-ink)",
                    opacity: 0.09,
                  }}
                >
                  {brand.name}
                </p>
              );
            })()}
          </div>
        </div>

        <div className="border-t" style={{ borderColor: "var(--s-on-ink-divider)" }}>
          <div
            className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-5 text-[11px] tracking-[0.06em] sm:flex-row sm:items-center sm:justify-between sm:px-8"
            style={{ color: "var(--s-on-ink-faint)" }}
          >
            <span>© {year} {brand.name}. All rights reserved.</span>
            <span className="uppercase tracking-[0.18em]">Crafted with Zezha Studio</span>
          </div>
        </div>
      </footer>
    );
  }

  /* ---------- 2. OBSIDIAN (modern · bold · premier) ---------- */
  if (footerKind === "obsidian") {
    return (
      <footer
        className="relative mt-auto overflow-hidden"
        style={{ background: "var(--s-dark-canvas)", color: "var(--s-on-ink)" }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(currentColor 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "var(--s-ambient-primary)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-16 sm:px-8">
          <div
            className="mb-14 flex flex-col items-start justify-between gap-6 border p-7 sm:p-10 md:flex-row md:items-center"
            style={{
              borderRadius: "calc(var(--s-radius) * 1.4)",
              borderColor: "var(--s-on-ink-line)",
              background: "rgba(255,255,255,0.03)",
            }}
          >
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--s-accent-on-ink)" }}>
                Start the conversation
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl" style={{ fontFamily: "var(--s-font-heading)" }}>
                Ready when you are — let&apos;s plan your visit.
              </p>
            </div>
            <a
              href={contactHref}
              onClick={stop}
              className="inline-flex shrink-0 items-center gap-2 px-6 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              style={{
                borderRadius: "var(--s-radius)",
                background: "var(--s-primary)",
                color: "var(--s-on-primary)",
              }}
            >
              {ctaText(contactPage)} <ArrowRight size={15} />
            </a>
          </div>

          <FooterColumns
            brand={brand}
            pages={pages}
            linkBase={linkBase}
            interactive={interactive}
            inverted
            markKind={markKind}
          />
        </div>
        <div className="relative border-t" style={{ borderColor: "var(--s-on-ink-divider)" }}>
          <div
            className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8"
            style={{ color: "var(--s-on-ink-faint)" }}
          >
            <span>© {year} {brand.name}. All rights reserved.</span>
            <span>Made with Zezha Business Studio</span>
          </div>
        </div>
      </footer>
    );
  }

  /* ---------- 3. EDITORIAL LIGHT (classic · minimal) ---------- */
  if (footerKind === "editorial") {
    return (
      <footer
        className="mt-auto"
        style={{
          background: "var(--s-surface)",
          color: "var(--s-ink)",
          borderTop: "3px double var(--s-line-strong)",
        }}
      >
        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
          <FooterColumns
            brand={brand}
            pages={pages}
            linkBase={linkBase}
            interactive={interactive}
            inverted={false}
            markKind={markKind}
          />
        </div>
        <div className="border-t" style={{ borderColor: "var(--s-line)" }}>
          <div
            className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8"
            style={{ color: "var(--s-muted)" }}
          >
            <span>© {year} {brand.name}. All rights reserved.</span>
            <span className="text-[11px] font-medium uppercase tracking-[0.14em]">Zezha Business Studio</span>
          </div>
        </div>
      </footer>
    );
  }

  /* ---------- 4. COASTAL INSET CARD (coastal · fresh) ---------- */
  return (
    <footer className="mt-auto px-3 pb-4 pt-6 sm:px-6 sm:pb-6">
      <div
        className="relative mx-auto w-full max-w-7xl overflow-hidden px-6 pb-8 pt-14 sm:px-12 sm:pt-16"
        style={{
          background: "var(--s-dark-canvas)",
          color: "var(--s-on-ink)",
          borderRadius: "calc(var(--s-radius) * 1.6 + 8px)",
          boxShadow: "var(--s-shadow-elevated)",
        }}
      >
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "var(--s-ambient-accent)" }}
          aria-hidden="true"
        />
        <div className="relative">
          <FooterColumns
            brand={brand}
            pages={pages}
            linkBase={linkBase}
            interactive={interactive}
            inverted
            markKind={markKind}
          />
          <div
            className="mt-12 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: "var(--s-on-ink-divider)", color: "var(--s-on-ink-faint)" }}
          >
            <span>© {year} {brand.name}. All rights reserved.</span>
            <a
              href={contactHref}
              onClick={stop}
              className="inline-flex items-center gap-1.5 font-semibold transition-opacity hover:opacity-80"
              style={{ color: "var(--s-accent-on-ink)" }}
            >
              {ctaText(contactPage)} <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export { resolveHref };
