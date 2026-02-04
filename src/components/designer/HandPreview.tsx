"use client";

import type { NailBase, NailFinish, NailShape } from "@/types";
import { cx } from "@/lib/format";

/**
 * Hand preview (premium): uses a high-quality SVG base from /public,
 * then overlays the dynamic nails (color/material/stickers) on top.
 *
 * Asset expected at: /public/hand/hand-base.svg
 */

function fillForBase(base: NailBase) {
  if (base.kind === "solid") return { base: base.color, tip: null as string | null, ombre: null as any };
  if (base.kind === "french") return { base: base.baseColor, tip: base.tipColor, ombre: null as any };
  return { base: base.from, tip: null as any, ombre: { from: base.from, to: base.to } };
}

function pathForShape(shape: NailShape) {
  // ViewBox 0 0 64 96 (same as NailPreview)
  switch (shape) {
    case "almendra":
      return "M32 2 C18 2 10 14 10 28 V64 C10 84 20 94 32 94 C44 94 54 84 54 64 V28 C54 14 46 2 32 2 Z";
    case "coffin":
      return "M18 2 H46 L52 26 V72 C52 86 44 94 32 94 C20 94 12 86 12 72 V26 Z";
    case "square":
      return "M18 2 H46 C50 2 52 6 52 10 V74 C52 88 44 94 32 94 C20 94 12 88 12 74 V10 C12 6 14 2 18 2 Z";
    case "oval":
    default:
      return "M32 2 C18 2 12 12 12 26 V70 C12 86 20 94 32 94 C44 94 52 86 52 70 V26 C52 12 46 2 32 2 Z";
  }
}

function FinishOverlay({ id, path, finish }: { id: string; path: string; finish?: NailFinish }) {
  const f = finish ?? "glossy";

  if (f === "matte") return <path d={path} fill="#000" opacity="0.06" />;

  if (f === "metallic") {
    return (
      <>
        <defs>
          <linearGradient id={`metal_${id}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="20%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="45%" stopColor="#000000" stopOpacity="0.10" />
            <stop offset="65%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="85%" stopColor="#000000" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.22" />
          </linearGradient>

          <linearGradient id={`shine_${id}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="75%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <clipPath id={`clip_${id}`}>
            <path d={path} />
          </clipPath>
        </defs>

        <path d={path} fill={`url(#metal_${id})`} opacity="0.95" />
        <g clipPath={`url(#clip_${id})`}>
          <rect className="nail-metallic-shine" x={-40} y={0} width={140} height={96} fill={`url(#shine_${id})`} opacity={0.75} />
        </g>
      </>
    );
  }

  // glossy
  return (
    <>
      <defs>
        <linearGradient id={`gloss_${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.26" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="90%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={path} fill={`url(#gloss_${id})`} />
    </>
  );
}

type SkinTone = "light" | "medium" | "deep";

function imageFilterForSkin(skin: SkinTone) {
  // We cannot recolor a static imported SVG easily without inlining it,
  // so we approximate tone variation via filter (works well for demo).
  if (skin === "light") return "brightness(1.08) contrast(1.02) saturate(1.02)";
  if (skin === "deep") return "brightness(0.86) contrast(1.04) saturate(1.06)";
  return "none";
}

export function HandPreview({
  shape,
  base,
  stickers,
  finish,
  skin = "light"
}: {
  shape: NailShape;
  base: NailBase;
  stickers: string[];
  finish?: NailFinish;
  skin?: SkinTone;
}) {
  const colors = fillForBase(base);
  const path = pathForShape(shape);

  /**
   * IMPORTANT:
   * These nail placements are tuned for a “fist / manicure” hand base.
   * If your exported SVG differs slightly, enable DEBUG and adjust x/y/r/s.
   */
  const NAILS = [
  // Coordenadas calibradas para: image x=18 y=12 w=204 h=146 + preserveAspectRatio="meet"
  // x,y = centro de la uña (en el viewBox 240x170)
  { key: "thumb",  x: 104.30, y: 18.47, r: 46.50, s: 0.156 },
  { key: "index",  x: 102.25, y: 62.49, r: 22.26, s: 0.236 },
  { key: "middle", x: 108.65, y: 74.12, r: 31.15, s: 0.234 },
  { key: "ring",   x: 117.20, y: 80.57, r: 40.14, s: 0.204 },
  { key: "pinky",  x: 128.07, y: 84.72, r: 42.05, s: 0.175 }
];


  const showStickerOn = (key: string) => key === "middle";

  // Flip this to true temporarily if you need to align nails with the new SVG.
  const DEBUG = false;

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">Vista en mano</div>
        <div className="text-xs text-fg/60">mock · sin cámara</div>
      </div>

      {/* Single coordinate space: we place the base image and nails in the same SVG */}
      <svg viewBox="0 0 240 170" className="mt-4 h-40 w-full" aria-hidden>
        <defs>
          {/* optional subtle vignette for premium depth */}
          <radialGradient id="vignette" cx="50%" cy="55%" r="70%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
          </radialGradient>

          {/* clip to card bounds */}
          <clipPath id="clip_frame">
            <rect x="0" y="0" width="240" height="170" rx="16" ry="16" />
          </clipPath>
        </defs>

        <g clipPath="url(#clip_frame)">
          {/* BASE HAND SVG (from /public) */}
          <image
  href="/hand/hand-base.svg"
  xlinkHref="/hand/hand-base.svg"
  x={18}
  y={12}
  width={204}
  height={146}
  preserveAspectRatio="xMidYMid meet"
  style={{ filter: imageFilterForSkin(skin) }}
  opacity={0.98}
/>


          {/* vignette */}
          <rect x="0" y="0" width="240" height="170" fill="url(#vignette)" opacity="0.55" />
        </g>

        {/* DEBUG frame */}
        {DEBUG ? (
          <>
            <rect x="18" y="12" width="204" height="146" fill="none" stroke="rgba(255,255,255,0.25)" />
            {NAILS.map((n) => (
              <circle key={n.key} cx={n.x} cy={n.y} r={2.5} fill="rgba(255,0,128,0.85)" />
            ))}
          </>
        ) : null}

        {/* NAILS OVERLAY */}
        {NAILS.map((n, i) => {
          const id = `${n.key}_${i}`;
          // Nail path is 64x96. We position by fingertip anchor:
          // translate to (x,y), rotate, scale, then move nail so its top sits near fingertip.
          return (
            <g key={n.key} transform={`translate(${n.x} ${n.y}) rotate(${n.r}) scale(${n.s}) translate(${-32} ${-80})`}>
              {/* base fill */}
              {colors.ombre ? (
                <>
                  <defs>
                    <linearGradient id={`ombre_${id}`} x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor={colors.ombre.from} />
                      <stop offset="100%" stopColor={colors.ombre.to} />
                    </linearGradient>
                  </defs>
                  <path d={path} fill={`url(#ombre_${id})`} />
                </>
              ) : (
                <path d={path} fill={colors.base} />
              )}

              {/* french tip */}
              {colors.tip ? (
                <path d="M12 18 C20 12" fill="none" />
              ) : null}
              {colors.tip ? (
                <path d="M12 18 C20 12 44 12 52 18 C48 10 40 4 32 4 C24 4 16 10 12 18 Z" fill={colors.tip} opacity={0.98} />
              ) : null}

              {/* finish */}
              <FinishOverlay id={id} path={path} finish={finish} />

              {/* minimal sticker only on middle nail (keeps premium look) */}
              {showStickerOn(n.key) && stickers.includes("line") ? (
                <path d="M32 22 V80" stroke="rgba(0,0,0,0.28)" strokeWidth="3" strokeLinecap="round" />
              ) : null}
              {showStickerOn(n.key) && stickers.includes("dots") ? <circle cx="32" cy="50" r="3" fill="rgba(0,0,0,0.30)" /> : null}
              {showStickerOn(n.key) && stickers.includes("heart") ? (
                <path
                  d="M32 56 c-3.2-4.6-10.4-1.8-8.1 3.5 C25.7 63.3 32 67.2 32 67.2 s6.3-3.9 8.1-7.7 c2.3-5.3-4.9-8.1-8.1-3.5 Z"
                  fill="rgba(0,0,0,0.26)"
                />
              ) : null}

              {/* subtle outline for separation */}
              <path d={path} fill="none" stroke="rgba(0,0,0,0.14)" strokeWidth="1.2" />
            </g>
          );
        })}
      </svg>

      <div className={cx("mt-2 text-xs text-fg/60", finish === "metallic" ? "" : "opacity-75")}>
        Tip: metalizado se aprecia mejor con un color medio/oscuro.
      </div>
    </div>
  );
}
