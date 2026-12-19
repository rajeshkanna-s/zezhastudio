import type { CSSProperties } from "react";
import { FONTS, RADII, type Theme } from "./types";
import { ensureContrast, mixHex, rgba } from "./color";

function hex(value: unknown, fallback: string): string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

export function sanitizeTheme(input: unknown, fallback: Theme): Theme {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const headingFont = typeof raw.headingFont === "string" && raw.headingFont in FONTS ? (raw.headingFont as Theme["headingFont"]) : fallback.headingFont;
  const bodyFont = typeof raw.bodyFont === "string" && raw.bodyFont in FONTS ? (raw.bodyFont as Theme["bodyFont"]) : fallback.bodyFont;
  const radius = typeof raw.radius === "string" && raw.radius in RADII ? (raw.radius as Theme["radius"]) : fallback.radius;
  return {
    primary: hex(raw.primary, fallback.primary),
    primaryInk: hex(raw.primaryInk, fallback.primaryInk),
    accent: hex(raw.accent, fallback.accent),
    background: hex(raw.background, fallback.background),
    surface: hex(raw.surface, fallback.surface),
    ink: hex(raw.ink, fallback.ink),
    muted: hex(raw.muted, fallback.muted),
    headingFont,
    bodyFont,
    radius,
    dark: typeof raw.dark === "boolean" ? raw.dark : fallback.dark,
  };
}

export function themeStyle(theme: Theme): CSSProperties {
  const { background: bg, surface, ink, primary, primaryInk, accent, muted } = theme;

  const card = mixHex(bg, surface, 70);
  const tint = mixHex(primary, bg, 12);
  const tintSurface = mixHex(primary, surface, 12);
  const contactTint = mixHex(primary, bg, 10);

  const primaryText = ensureContrast(primary, [bg, surface, card, tint, tintSurface, contactTint], 4.5);
  const mutedText = ensureContrast(muted, [bg, surface, card, tint, tintSurface, contactTint], 4.5);
  const onPrimary = ensureContrast(primaryInk, [primary], 4.5);

  const onInk = ensureContrast(bg, [ink], 4.5);
  const onInkSoft = ensureContrast(mixHex(bg, ink, 84), [ink], 4.5);
  const onInkMuted = ensureContrast(mixHex(bg, ink, 72), [ink], 4.5);
  const onInkFaint = ensureContrast(mixHex(bg, ink, 58), [ink], 4.5);
  const accentOnInk = ensureContrast(accent, [ink], 4.5);
  const onDarkSoft = ensureContrast(mixHex(bg, ink, 88), [ink], 4.5);

  return {
    "--s-primary": primary,
    "--s-primary-ink": primaryInk,
    "--s-accent": accent,
    "--s-bg": bg,
    "--s-surface": surface,
    "--s-ink": ink,
    "--s-muted": mutedText,
    "--s-primary-text": primaryText,
    "--s-on-primary": onPrimary,
    "--s-card": card,
    "--s-tint": tint,
    "--s-tint-surface": tintSurface,
    "--s-contact-bg": contactTint,
    "--s-on-ink": onInk,
    "--s-on-ink-soft": onInkSoft,
    "--s-on-ink-muted": onInkMuted,
    "--s-on-ink-faint": onInkFaint,
    "--s-accent-on-ink": accentOnInk,
    "--s-on-dark-soft": onDarkSoft,
    "--s-line": rgba(ink, 0.13),
    "--s-line-strong": rgba(ink, 0.26),
    "--s-header-line": rgba(ink, 0.1),
    "--s-line-ink": rgba(ink, 0.18),
    "--s-on-ink-line": rgba(bg, 0.16),
    "--s-on-ink-line-strong": rgba(bg, 0.32),
    "--s-on-ink-divider": rgba(bg, 0.12),
    "--s-on-dark-line": rgba(bg, 0.4),
    "--s-hero-scrim": `linear-gradient(to top, ${rgba(ink, 0.92)} 0%, ${rgba(ink, 0.78)} 45%, ${rgba(ink, 0.35)} 100%), linear-gradient(100deg, ${rgba(ink, 0.9)} 20%, ${rgba(ink, 0.7)} 60%, ${rgba(ink, 0.4)} 100%)`,
    "--s-radius": RADII[theme.radius]?.value ?? "12px",
    "--s-font-heading": FONTS[theme.headingFont]?.stack ?? FONTS.fraunces.stack,
    "--s-font-body": FONTS[theme.bodyFont]?.stack ?? FONTS.dm.stack,
    fontFamily: "var(--s-font-body)",
    background: "var(--s-bg)",
    color: "var(--s-ink)",
  } as CSSProperties;
}
