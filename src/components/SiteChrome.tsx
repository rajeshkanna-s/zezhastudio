"use client";

import { useState, type CSSProperties } from "react";
import { Menu, X, Phone, Mail, MapPin, ArrowRight } from "lucide-react";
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
}

export function SiteNav({
  brand,
  pages,
  currentSlug,
  linkBase,
  interactive = true,
}: {
  brand: SiteBrand;
  pages: NavPage[];
  currentSlug?: string;
  linkBase: string;
  interactive?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const sorted = [...pages].sort((a, b) => Number(!!b.isHome) - Number(!!a.isHome));
  const contactPage = sorted.find((p) => p.slug === "contact");
  const navPages = sorted.filter((p) => !p.isHome && p.slug !== "contact");

  const hrefFor = (page: NavPage) => {
    if (!interactive) return "#";
    const home = sorted.find((p) => p.isHome) ?? sorted[0];
    if (page.slug === home?.slug) return linkBase;
    return `${linkBase}/${page.slug}`;
  };
  const homeHref = !interactive ? "#" : linkBase;

  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{
        background: "var(--s-bg)",
        borderColor: "var(--s-header-line)",
        color: "var(--s-ink)",
      }}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <a
          href={homeHref}
          onClick={!interactive ? (e) => e.preventDefault() : undefined}
          className="flex items-center gap-2.5"
          style={{ fontFamily: "var(--s-font-heading)" }}
        >
          <span
            className="flex h-8 w-8 items-center justify-center text-sm font-bold"
            style={{ borderRadius: "calc(var(--s-radius) * 0.55)", background: "var(--s-primary)", color: "var(--s-on-primary)" }}
          >
            {brand.name.trim().charAt(0).toUpperCase()}
          </span>
          <span className="text-lg font-semibold tracking-tight">{brand.name}</span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {navPages.map((page) => (
            <a
              key={page.slug}
              href={hrefFor(page)}
              onClick={!interactive ? (e) => e.preventDefault() : undefined}
              className="text-sm font-medium transition-opacity hover:opacity-70"
              style={{
                color: "var(--s-ink)",
                fontWeight: currentSlug === page.slug ? 700 : 500,
                textDecoration: currentSlug === page.slug ? "underline" : undefined,
                textUnderlineOffset: "6px",
                textDecorationColor: "var(--s-primary-text)",
              }}
            >
              {page.title}
            </a>
          ))}
          {contactPage && (
            <a
              href={hrefFor(contactPage)}
              onClick={!interactive ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold"
              style={{ borderRadius: "var(--s-radius)", background: "var(--s-primary)", color: "var(--s-on-primary)" }}
            >
              {/reserve|book|appoint|enquir|contact|apply/i.test(contactPage.title) ? contactPage.title : "Contact us"}
              <ArrowRight size={14} />
            </a>
          )}
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          style={{ borderRadius: "calc(var(--s-radius) * 0.6)", border: "1px solid var(--s-line-ink)" }}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-t px-5 py-4 md:hidden" style={{ borderColor: "var(--s-header-line)", background: "var(--s-bg)" }}>
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {sorted.map((page) => (
              <a
                key={page.slug}
                href={hrefFor(page)}
                onClick={(e) => {
                  if (!interactive) e.preventDefault();
                  setOpen(false);
                }}
                className="px-2 py-2.5 text-base font-medium"
                style={{ color: "var(--s-ink)" }}
              >
                {page.title}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter({
  brand,
  pages,
  linkBase,
  interactive = true,
}: {
  brand: SiteBrand;
  pages: NavPage[];
  linkBase: string;
  interactive?: boolean;
}) {
  const style: CSSProperties = {
    background: "var(--s-ink)",
    color: "var(--s-on-ink)",
  };
  return (
    <footer className="mt-auto" style={style}>
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-2xl font-semibold" style={{ fontFamily: "var(--s-font-heading)" }}>{brand.name}</p>
          {brand.tagline && (
            <p className="mt-2 max-w-sm text-sm leading-relaxed" style={{ color: "var(--s-on-ink-muted)" }}>
              {brand.tagline}
            </p>
          )}
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--s-accent-on-ink)" }}>Explore</p>
          <ul className="mt-4 space-y-2.5">
            {pages.map((p) => (
              <li key={p.slug}>
                <a
                  href={interactive ? (p.isHome ? linkBase : `${linkBase}/${p.slug}`) : "#"}
                  onClick={!interactive ? (e) => e.preventDefault() : undefined}
                  className="text-sm transition-opacity hover:opacity-70"
                  style={{ color: "var(--s-on-ink-soft)" }}
                >
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--s-accent-on-ink)" }}>Reach us</p>
          <ul className="mt-4 space-y-3 text-sm" style={{ color: "var(--s-on-ink-soft)" }}>
            {brand.phone && (
              <li className="flex items-start gap-2.5"><Phone size={15} className="mt-0.5 shrink-0" /><span>{brand.phone}</span></li>
            )}
            {brand.email && (
              <li className="flex items-start gap-2.5"><Mail size={15} className="mt-0.5 shrink-0" /><span>{brand.email}</span></li>
            )}
            {brand.address && (
              <li className="flex items-start gap-2.5"><MapPin size={15} className="mt-0.5 shrink-0" /><span>{brand.address}</span></li>
            )}
            {!brand.phone && !brand.email && !brand.address && (
              <li style={{ color: "var(--s-on-ink-muted)" }}>Contact details appear here once added in Settings.</li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t" style={{ borderColor: "var(--s-on-ink-divider)" }}>
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8" style={{ color: "var(--s-on-ink-faint)" }}>
          <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
          <span>Made with Zezha Business Studio</span>
        </div>
      </div>
    </footer>
  );
}

export { resolveHref };
