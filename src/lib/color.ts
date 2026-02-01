// Tiny color utilities (no deps). Used for the Nail Designer color tool + finish effects.

export type HSV = { h: number; s: number; v: number }; // h:0-360, s/v:0-100

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function normHex(hex: string) {
  let h = hex.trim();
  if (!h.startsWith("#")) h = `#${h}`;
  if (h.length === 4) {
    // #rgb -> #rrggbb
    const r = h[1];
    const g = h[2];
    const b = h[3];
    h = `#${r}${r}${g}${g}${b}${b}`;
  }
  return h.toLowerCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = normHex(hex);
  if (!/^#[0-9a-f]{6}$/i.test(h)) return null;
  const r = parseInt(h.slice(1, 3), 16);
  const g = parseInt(h.slice(3, 5), 16);
  const b = parseInt(h.slice(5, 7), 16);
  return { r, g, b };
}

export function rgbToHex(r: number, g: number, b: number) {
  const to = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

export function hsvToRgb(hsv: HSV) {
  const h = ((hsv.h % 360) + 360) % 360;
  const s = clamp(hsv.s, 0, 100) / 100;
  const v = clamp(hsv.v, 0, 100) / 100;

  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let rp = 0,
    gp = 0,
    bp = 0;
  if (h < 60) {
    rp = c;
    gp = x;
    bp = 0;
  } else if (h < 120) {
    rp = x;
    gp = c;
    bp = 0;
  } else if (h < 180) {
    rp = 0;
    gp = c;
    bp = x;
  } else if (h < 240) {
    rp = 0;
    gp = x;
    bp = c;
  } else if (h < 300) {
    rp = x;
    gp = 0;
    bp = c;
  } else {
    rp = c;
    gp = 0;
    bp = x;
  }

  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255)
  };
}

export function hsvToHex(hsv: HSV) {
  const { r, g, b } = hsvToRgb(hsv);
  return rgbToHex(r, g, b);
}

export function rgbToHsv(rgb: { r: number; g: number; b: number }): HSV {
  const r = clamp(rgb.r, 0, 255) / 255;
  const g = clamp(rgb.g, 0, 255) / 255;
  const b = clamp(rgb.b, 0, 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d === 0) h = 0;
  else if (max === r) h = 60 * (((g - b) / d) % 6);
  else if (max === g) h = 60 * ((b - r) / d + 2);
  else h = 60 * ((r - g) / d + 4);
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : d / max;
  const v = max;

  return { h, s: Math.round(s * 100), v: Math.round(v * 100) };
}

export function hexToHsv(hex: string): HSV {
  const rgb = hexToRgb(hex) ?? { r: 0, g: 0, b: 0 };
  return rgbToHsv(rgb);
}

export function mixHex(a: string, b: string, t: number) {
  const A = hexToRgb(a) ?? { r: 0, g: 0, b: 0 };
  const B = hexToRgb(b) ?? { r: 255, g: 255, b: 255 };
  const tt = clamp(t, 0, 1);
  return rgbToHex(A.r + (B.r - A.r) * tt, A.g + (B.g - A.g) * tt, A.b + (B.b - A.b) * tt);
}

export function lighten(hex: string, amount: number) {
  return mixHex(hex, "#ffffff", clamp(amount, 0, 1));
}

export function darken(hex: string, amount: number) {
  return mixHex(hex, "#000000", clamp(amount, 0, 1));
}
