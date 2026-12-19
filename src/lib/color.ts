type Rgb = [number, number, number];

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function parseHex(value: string, fallback = "#000000"): Rgb {
  const v = HEX_RE.test(value) ? value : fallback;
  return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)];
}

function clamp255(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex([r, g, b]: Rgb): string {
  return "#" + [r, g, b].map((c) => clamp255(c).toString(16).padStart(2, "0")).join("");
}

export function mixHex(a: string, b: string, aPercent: number): string {
  const pa = Math.max(0, Math.min(1, aPercent / 100));
  const ca = parseHex(a);
  const cb = parseHex(b);
  return rgbToHex([
    ca[0] * pa + cb[0] * (1 - pa),
    ca[1] * pa + cb[1] * (1 - pa),
    ca[2] * pa + cb[2] * (1 - pa),
  ]);
}

export function rotateHue(hex: string, degrees: number): string {
  if (!HEX_RE.test(hex) || degrees === 0) return hex;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  h = (h + degrees / 360 + 1) % 1;
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  let nr = l;
  let ng = l;
  let nb = l;
  if (s !== 0) {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    nr = hue2rgb(p, q, h + 1 / 3);
    ng = hue2rgb(p, q, h);
    nb = hue2rgb(p, q, h - 1 / 3);
  }
  return rgbToHex([nr * 255, ng * 255, nb * 255]);
}

export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

export function minContrast(fg: string, backgrounds: string[]): number {
  return backgrounds.reduce((min, bg) => Math.min(min, contrastRatio(fg, bg)), Infinity);
}

export function ensureContrast(fg: string, backgrounds: string[], min = 4.5): string {
  const bgs = backgrounds.filter((bg) => HEX_RE.test(bg));
  if (bgs.length === 0 || minContrast(fg, bgs) >= min) return fg;
  const targets = ["#000000", "#ffffff"];
  let target = targets[0];
  let best = -1;
  for (const t of targets) {
    const score = minContrast(t, bgs);
    if (score > best) {
      best = score;
      target = t;
    }
  }
  for (let p = 99; p >= 0; p--) {
    const candidate = mixHex(fg, target, p);
    if (minContrast(candidate, bgs) >= min) return candidate;
  }
  return target;
}
