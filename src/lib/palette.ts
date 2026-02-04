import { rgbToHex, hexToRgb } from "@/lib/color";

export type PaletteResult = {
  imageDataUrl: string; // compressed jpeg
  palette: string[]; // hex
  width: number;
  height: number;
  fileName?: string;
};

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error("No se pudo leer la imagen"));
    r.onload = () => resolve(String(r.result));
    r.readAsDataURL(file);
  });
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo cargar la imagen"));
    img.src = dataUrl;
  });
}

function drawDownsample(img: HTMLImageElement, maxDim = 420): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * ratio));
  const h = Math.max(1, Math.round(img.naturalHeight * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas no disponible");
  ctx.drawImage(img, 0, 0, w, h);
  return { canvas, ctx };
}

function compressToJpeg(canvas: HTMLCanvasElement, quality = 0.82): string {
  // dataURL jpeg compacta para localStorage (no guardamos el original)
  return canvas.toDataURL("image/jpeg", quality);
}

function dist(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }) {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function dedupeByDistance(hexes: string[], minDist = 40): string[] {
  const out: string[] = [];
  for (const h of hexes) {
    const rgb = hexToRgb(h);
    if (!rgb) continue;
    if (!out.length) {
      out.push(h);
      continue;
    }
    const ok = out.every((o) => {
      const ro = hexToRgb(o);
      return ro ? dist(rgb, ro) >= minDist : true;
    });
    if (ok) out.push(h);
  }
  return out;
}

function extractPaletteFromImageData(data: Uint8ClampedArray, maxColors: number) {
  // Quantización simple por buckets: rápido, suficiente para MVP.
  const bucket = 24; // 0..255 en pasos ~24
  const counts = new Map<string, number>();

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 220) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const rq = Math.round(r / bucket) * bucket;
    const gq = Math.round(g / bucket) * bucket;
    const bq = Math.round(b / bucket) * bucket;
    const key = `${rq},${gq},${bq}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const ranked = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => {
      const [r, g, b] = k.split(",").map((x) => Number(x));
      return rgbToHex(r, g, b);
    });

  const deduped = dedupeByDistance(ranked, 42);
  return deduped.slice(0, maxColors);
}

export async function importInspiration(file: File, opts?: { maxColors?: number; maxDim?: number; jpegQuality?: number }): Promise<PaletteResult> {
  const maxColors = opts?.maxColors ?? 8;
  const maxDim = opts?.maxDim ?? 420;
  const jpegQuality = opts?.jpegQuality ?? 0.82;

  const dataUrl = await readFileAsDataURL(file);
  const img = await loadImage(dataUrl);
  const { canvas, ctx } = drawDownsample(img, maxDim);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const palette = extractPaletteFromImageData(imageData.data, maxColors);

  return {
    imageDataUrl: compressToJpeg(canvas, jpegQuality),
    palette,
    width: canvas.width,
    height: canvas.height,
    fileName: file.name
  };
}
