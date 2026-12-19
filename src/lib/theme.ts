import type { CSSProperties } from "react";
import { DESIGN_STYLES, FONTS, RADII, type DesignStyleKey, type Theme } from "./types";
import { ensureContrast, luminance, mixHex, rgba } from "./color";

function hex(value: unknown, fallback: string): string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

export function resolveDesignStyle(theme: Theme, hint?: string | null): DesignStyleKey {
  if (theme.designStyle && theme.designStyle in DESIGN_STYLES) return theme.designStyle;
  if (hint) {
    const clean = hint.toLowerCase();
    const parts = clean.split("-");
    const last = parts[parts.length - 1];
    if (last && last in DESIGN_STYLES) return last as DesignStyleKey;
    if (clean.includes("midnight") || clean.includes("skyline") || clean.includes("noir")) return "noir";
    if (clean.includes("saffron") || clean.includes("luxe")) return "luxe";
    if (clean.includes("haven") || clean.includes("premier")) return "premier";
    if (clean.includes("medicore") || clean.includes("editorial")) return "editorial";
    if (clean.includes("apex") || clean.includes("bold")) return "bold";
    if (clean.includes("campus") || clean.includes("coastal")) return "coastal";
    if (clean.includes("brightpath") || clean.includes("fresh")) return "fresh";
    if (clean.includes("autoprime") || clean.includes("minimal")) return "minimal";
  }
  if (theme.dark) return "noir";
  if (theme.headingFont === "playfair") return theme.radius === "none" ? "luxe" : "editorial";
  if (theme.headingFont === "space") return "modern";
  if (theme.headingFont === "manrope") return "bold";
  if (theme.headingFont === "dm") return "minimal";
  return "classic";
}

export function sanitizeTheme(input: unknown, fallback: Theme): Theme {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const headingFont = typeof raw.headingFont === "string" && raw.headingFont in FONTS ? (raw.headingFont as Theme["headingFont"]) : fallback.headingFont;
  const bodyFont = typeof raw.bodyFont === "string" && raw.bodyFont in FONTS ? (raw.bodyFont as Theme["bodyFont"]) : fallback.bodyFont;
  const radius = typeof raw.radius === "string" && raw.radius in RADII ? (raw.radius as Theme["radius"]) : fallback.radius;
  const designStyle =
    typeof raw.designStyle === "string" && raw.designStyle in DESIGN_STYLES
      ? (raw.designStyle as DesignStyleKey)
      : fallback.designStyle;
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
    ...(designStyle ? { designStyle } : {}),
  };
}

export function themeStyle(theme: Theme): CSSProperties {
  const { background: bg, surface, ink, primary, primaryInk, accent, muted } = theme;
  const isDarkTheme = !!theme.dark || luminance(bg) < 0.16;

  const card = isDarkTheme ? mixHex(surface, bg, 82) : mixHex(bg, surface, 74);
  const tint = mixHex(primary, bg, isDarkTheme ? 18 : 10);
  const tintSurface = mixHex(primary, surface, isDarkTheme ? 18 : 10);
  const contactTint = mixHex(primary, bg, isDarkTheme ? 14 : 8);

  const primaryText = ensureContrast(primary, [bg, surface, card, tint, tintSurface, contactTint], 4.5);
  const accentText = ensureContrast(accent, [bg, surface, card], 4.5);
  const mutedText = ensureContrast(muted, [bg, surface, card, tint, tintSurface, contactTint], 4.5);
  const onPrimary = ensureContrast(primaryInk, [primary], 4.5);

  const darkCanvas = isDarkTheme ? mixHex(bg, "#000000", 72) : mixHex(ink, "#080706", 82);
  const onInk = ensureContrast(isDarkTheme ? ink : bg, [darkCanvas], 4.5);
  const onInkSoft = ensureContrast(mixHex(onInk, darkCanvas, 84), [darkCanvas], 4.5);
  const onInkMuted = ensureContrast(mixHex(onInk, darkCanvas, 68), [darkCanvas], 4.5);
  const onInkFaint = ensureContrast(mixHex(onInk, darkCanvas, 52), [darkCanvas], 4.5);
  const accentOnInk = ensureContrast(accent, [darkCanvas], 4.5);
  const primaryOnInk = ensureContrast(primary, [darkCanvas], 4.5);
  const onDarkSoft = ensureContrast(mixHex("#f8f5ef", "#090807", 90), ["#090807"], 4.5);

  const scrimBase = isDarkTheme ? bg : "#0a0908";
  const accentGlow = rgba(accent, isDarkTheme ? 0.16 : 0.14);
  const primaryGlow = rgba(primary, isDarkTheme ? 0.18 : 0.12);

  const headerBg = rgba(bg, isDarkTheme ? 0.88 : 0.9);
  const utilityBg = isDarkTheme ? mixHex(bg, "#000000", 70) : darkCanvas;
  const utilityFg = ensureContrast(isDarkTheme ? ink : bg, [utilityBg], 4.5);
  const utilityAccent = ensureContrast(accent, [utilityBg], 4.5);

  const softShadow = isDarkTheme
    ? "0 20px 50px -28px rgba(0, 0, 0, 0.8)"
    : `0 18px 45px -26px ${rgba(ink, 0.22)}`;
  const elevatedShadow = isDarkTheme
    ? "0 30px 70px -24px rgba(0, 0, 0, 0.9)"
    : `0 32px 72px -28px ${rgba(ink, 0.28)}`;

  return {
    "--s-primary": primary,
    "--s-primary-ink": primaryInk,
    "--s-accent": accent,
    "--s-bg": bg,
    "--s-surface": surface,
    "--s-ink": ink,
    "--s-dark-canvas": darkCanvas,
    "--s-muted": mutedText,
    "--s-primary-text": primaryText,
    "--s-accent-text": accentText,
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
    "--s-primary-on-ink": primaryOnInk,
    "--s-on-dark-soft": onDarkSoft,
    "--s-header-bg": headerBg,
    "--s-utility-bg": utilityBg,
    "--s-utility-fg": utilityFg,
    "--s-utility-accent": utilityAccent,
    "--s-line": rgba(ink, isDarkTheme ? 0.14 : 0.12),
    "--s-line-strong": rgba(ink, isDarkTheme ? 0.28 : 0.24),
    "--s-header-line": rgba(ink, isDarkTheme ? 0.12 : 0.1),
    "--s-line-ink": rgba(ink, 0.18),
    "--s-accent-line": rgba(accent, isDarkTheme ? 0.42 : 0.35),
    "--s-on-ink-line": rgba(onInk, 0.16),
    "--s-on-ink-line-strong": rgba(onInk, 0.32),
    "--s-on-ink-divider": rgba(onInk, 0.12),
    "--s-on-dark-line": "rgba(255, 255, 255, 0.28)",
    "--s-glass": rgba(isDarkTheme ? "#121210" : "#ffffff", isDarkTheme ? 0.72 : 0.84),
    "--s-glass-border": rgba(isDarkTheme ? "#ffffff" : ink, isDarkTheme ? 0.16 : 0.12),
    "--s-shadow-card": softShadow,
    "--s-shadow-elevated": elevatedShadow,
    "--s-ambient-accent": accentGlow,
    "--s-ambient-primary": primaryGlow,
    "--s-hero-scrim": `linear-gradient(180deg, ${rgba(scrimBase, 0.42)} 0%, ${rgba(scrimBase, 0.18)} 36%, ${rgba(scrimBase, 0.78)} 78%, ${rgba(scrimBase, 0.94)} 100%), linear-gradient(96deg, ${rgba(scrimBase, 0.86)} 0%, ${rgba(scrimBase, 0.56)} 44%, ${rgba(scrimBase, 0.18)} 100%)`,
    "--s-radius": RADII[theme.radius]?.value ?? "12px",
    "--s-font-heading": FONTS[theme.headingFont]?.stack ?? FONTS.fraunces.stack,
    "--s-font-body": FONTS[theme.bodyFont]?.stack ?? FONTS.dm.stack,
    fontFamily: "var(--s-font-body)",
    background: "var(--s-bg)",
    color: "var(--s-ink)",
  } as CSSProperties;
}
