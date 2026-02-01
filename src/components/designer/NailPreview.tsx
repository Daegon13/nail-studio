"use client";

import type { NailBase, NailFinish, NailShape } from "@/types";
import { cx } from "@/lib/format";
import { darken, lighten } from "@/lib/color";

function fillForBase(base: NailBase) {
  const finish: NailFinish = (base.finish ?? "glossy") as NailFinish;
  if (base.kind === "solid") return { base: base.color, tip: null, ombre: null, finish };
  if (base.kind === "french") return { base: base.baseColor, tip: base.tipColor, ombre: null, finish };
  return { base: base.from, tip: null, ombre: { from: base.from, to: base.to }, finish };
}

function pathForShape(shape: NailShape) {
  // Intencionalmente simple: se siente premium sin depender de librerías.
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

export function NailPreview({ shape, base, stickers }: { shape: NailShape; base: NailBase; stickers: string[] }) {
  const colors = fillForBase(base);
  const path = pathForShape(shape);

  function metallicStops(hex: string) {
    return {
      s1: darken(hex, 0.2),
      s2: lighten(hex, 0.25),
      s3: darken(hex, 0.08),
      s4: lighten(hex, 0.18)
    };
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">Vista previa</div>
        <div className="text-xs text-fg/60">5 uñas · mock</div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <svg key={i} viewBox="0 0 64 96" className={cx("h-20 w-14", i === 2 ? "-translate-y-1" : "")}>
            {/* Base fill */}
            {colors.ombre ? (
              <>
                <defs>
                  <linearGradient id={`ombre_${i}`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={colors.ombre.from} />
                    <stop offset="100%" stopColor={colors.ombre.to} />
                  </linearGradient>
                </defs>
                <path d={path} fill={`url(#ombre_${i})`} />
              </>
            ) : (
              <>
                {colors.finish === "metallic" ? (
                  <>
                    <defs>
                      {(() => {
                        const m = metallicStops(colors.base);
                        return (
                          <linearGradient id={`metal_${i}`} x1="0" x2="1" y1="0" y2="1">
                            <stop offset="0%" stopColor={m.s1} />
                            <stop offset="28%" stopColor={m.s2} />
                            <stop offset="55%" stopColor={m.s3} />
                            <stop offset="100%" stopColor={m.s4} />
                          </linearGradient>
                        );
                      })()}
                    </defs>
                    <path d={path} fill={`url(#metal_${i})`} />
                  </>
                ) : (
                  <path d={path} fill={colors.base} />
                )}
              </>
            )}

            {/* For ombré + metallic: overlay a subtle specular gradient */}
            {colors.finish === "metallic" && colors.ombre ? (
              <>
                <defs>
                  {(() => {
                    const m = metallicStops(colors.base);
                    return (
                      <linearGradient id={`metal_overlay_${i}`} x1="0" x2="1" y1="0" y2="1">
                        <stop offset="0%" stopColor={m.s2} stopOpacity="0.45" />
                        <stop offset="55%" stopColor={m.s1} stopOpacity="0.25" />
                        <stop offset="100%" stopColor={m.s4} stopOpacity="0.4" />
                      </linearGradient>
                    );
                  })()}
                </defs>
                <path d={path} fill={`url(#metal_overlay_${i})`} opacity="0.55" />
              </>
            ) : null}

            {/* Finish overlays */}
            {colors.finish === "glossy" ? (
              <>
                <defs>
                  <linearGradient id={`shine_${i}`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                    <stop offset="55%" stopColor="#ffffff" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={path} fill={`url(#shine_${i})`} opacity="0.6" />
              </>
            ) : null}

            {colors.finish === "matte" ? <path d={path} fill="#000000" opacity="0.05" /> : null}

            {colors.tip ? (
              <path d={path} fill="none" stroke={colors.tip} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
            ) : null}

            {/* detalles simples (stickers mock) */}
            {stickers.includes("line") ? <path d="M20 55 L44 40" stroke="#111" strokeWidth="2" opacity="0.35" /> : null}
            {stickers.includes("dots") ? (
              <>
                <circle cx="26" cy="50" r="2" fill="#111" opacity="0.25" />
                <circle cx="38" cy="58" r="2" fill="#111" opacity="0.25" />
              </>
            ) : null}
            {stickers.includes("heart") ? <path d="M32 56 C29 52 24 52 24 57 C24 61 28 63 32 67 C36 63 40 61 40 57 C40 52 35 52 32 56 Z" fill="#111" opacity="0.18" /> : null}
            {stickers.includes("star") ? <path d="M32 45 L35 52 L43 52 L37 57 L39 64 L32 60 L25 64 L27 57 L21 52 L29 52 Z" fill="#111" opacity="0.16" /> : null}
            {stickers.includes("flower") ? (
              <>
                <circle cx="32" cy="56" r="2" fill="#111" opacity="0.18" />
                <circle cx="29" cy="54" r="2" fill="#111" opacity="0.14" />
                <circle cx="35" cy="54" r="2" fill="#111" opacity="0.14" />
                <circle cx="29" cy="58" r="2" fill="#111" opacity="0.14" />
                <circle cx="35" cy="58" r="2" fill="#111" opacity="0.14" />
              </>
            ) : null}
          </svg>
        ))}
      </div>

      <div className="mt-4 text-xs text-fg/60">
        El objetivo es decisión rápida: este preview guía el upsell y la técnica recomendada.
      </div>
    </div>
  );
}
