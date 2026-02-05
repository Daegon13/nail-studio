"use client";

import type { NailBase, NailFinish, NailShape } from "@/types";
import { cx } from "@/lib/format";

type SkinTone = "light" | "medium" | "deep";

type FillResult = {
  base: string;
  tip: string | null;
  ombre: { from: string; to: string } | null;
};

function fillForBase(base: NailBase): FillResult {
  if (base.kind === "solid") return { base: base.color, tip: null, ombre: null };
  if (base.kind === "french") return { base: base.baseColor, tip: base.tipColor, ombre: null };
  return { base: base.from, tip: null, ombre: { from: base.from, to: base.to } };
}

function pathForShape(shape: NailShape) {
  // ViewBox 0 0 64 96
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

function imageFilterForSkin(skin: SkinTone) {
  // Cheap but effective for a static SVG base.
  if (skin === "light") return "brightness(1.08) contrast(1.02) saturate(1.02)";
  if (skin === "deep") return "brightness(0.86) contrast(1.04) saturate(1.06)";
  return "none";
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
            <stop offset="45%" stopColor="#000000" stopOpacity="0.10" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
          </linearGradient>

          <linearGradient id={`shine_${id}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="68%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="82%" stopColor="#ffffff" stopOpacity="0" />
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

  // Coordinates calibrated to /public/hand/hand-base.svg inside the <image> below
  const NAILS = [
    { key: "thumb", x: 104.3, y: 18.47, r: 46.5, s: 0.156 },
    { key: "index", x: 102.25, y: 62.49, r: 22.26, s: 0.236 },
    { key: "middle", x: 108.65, y: 74.12, r: 31.15, s: 0.234 },
    { key: "ring", x: 117.2, y: 80.57, r: 40.14, s: 0.204 },
    { key: "pinky", x: 128.07, y: 84.72, r: 42.05, s: 0.175 }
  ] as const;

  const showStickerOn = (key: string) => key === "middle";

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">Vista en mano</div>
        <div className="text-xs text-fg/60">mock · sin cámara</div>
      </div>

      <svg viewBox="0 0 240 170" className="mt-4 h-40 w-full" aria-hidden>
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

        {NAILS.map((n, i) => {
          const id = `${n.key}_${i}`;
          return (
            <g key={n.key} transform={`translate(${n.x} ${n.y}) rotate(${n.r}) scale(${n.s}) translate(-32 -48)`}>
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
                <path
                  d="M12 18 C20 12 44 12 52 18 C48 10 40 4 32 4 C24 4 16 10 12 18 Z"
                  fill={colors.tip}
                  opacity={0.98}
                />
              ) : null}

              {/* finish */}
              <FinishOverlay id={id} path={path} finish={finish} />

              {/* minimal sticker on middle only (keeps premium look) */}
              {showStickerOn(n.key) && stickers.includes("line") ? (
                <path d="M32 14 V84" stroke="rgba(0,0,0,0.28)" strokeWidth="3" strokeLinecap="round" />
              ) : null}

              {showStickerOn(n.key) && stickers.includes("dots") ? (
                <circle cx="32" cy="52" r="3.2" fill="rgba(0,0,0,0.30)" />
              ) : null}

              {showStickerOn(n.key) && stickers.includes("heart") ? (
                <path
                  d="M32 60 c-3.2-4.6-10.4-1.8-8.1 3.5 C25.7 67.3 32 71.2 32 71.2 s6.3-3.9 8.1-7.7 c2.3-5.3-4.9-8.1-8.1-3.5 Z"
                  fill="rgba(0,0,0,0.26)"
                />
              ) : null}

              {/* outline for separation */}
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
