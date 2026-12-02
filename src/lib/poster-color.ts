// Picks the main colour of a poster so its tile can glow in that colour.

export type Rgb = [number, number, number];

const BUCKETS = 12;

/** Main colour of RGBA pixel data: the strongest hue, or a neutral gray when nothing is colourful. */
export function dominantColor(data: ArrayLike<number>): Rgb {
  const sums = Array.from({ length: BUCKETS }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
  let gray = 0;
  let count = 0;

  for (let i = 0; i + 3 < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    if ((data[i + 3] ?? 0) < 128) continue;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    gray += (r + g + b) / 3;
    count += 1;
    const delta = max - min;
    if (delta < 40 || max < 50) continue; // too gray or too dark to count as a colour
    let hue: number;
    if (max === r) hue = ((g - b) / delta + 6) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    const bucket = sums[Math.floor((hue / 6) * BUCKETS) % BUCKETS];
    if (!bucket) continue;
    const w = delta / 255;
    bucket.w += w;
    bucket.r += r * w;
    bucket.g += g * w;
    bucket.b += b * w;
  }

  const best = sums.reduce((a, b) => (b.w > a.w ? b : a));
  // Fewer than ~4% colourful pixels: treat the poster as black and white.
  if (count === 0 || best.w < count * 0.04 * 0.3) {
    const v = count === 0 ? 130 : Math.round(Math.min(170, Math.max(110, gray / count)));
    return [v, v, v];
  }
  return brighten([best.r / best.w, best.g / best.w, best.b / best.w]);
}

// A glow needs to be bright enough to show on black.
function brighten([r, g, b]: Rgb): Rgb {
  const max = Math.max(r, g, b, 1);
  const k = max < 190 ? 190 / max : 1;
  return [Math.round(r * k), Math.round(g * k), Math.round(b * k)];
}

/** Reads the main colour from a loaded image; null when the browser will not let us read it. */
export function readPosterColor(img: HTMLImageElement): string | null {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 36;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, 24, 36);
    const [r, g, b] = dominantColor(ctx.getImageData(0, 0, 24, 36).data);
    return `rgb(${r} ${g} ${b})`;
  } catch {
    return null;
  }
}
