"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cx } from "@/lib/format";
import { hexToHsv, hsvToHex, normalizeHex, perceivedLuma } from "@/lib/color";

/**
 * Color editor MVP: full HSV (hue/sat/value) + HEX + palette swatches.
 *
 * Nota UX: el hue slider usa un background arcoiris para “leer” rápido el espectro.
 */
export function ColorLab({
  label,
  valueHex,
  onChange,
  palette
}: {
  label: string;
  valueHex: string;
  onChange: (hex: string) => void;
  palette?: string[];
}) {
  const parsed = useMemo(() => hexToHsv(valueHex) ?? { h: 337, s: 14, v: 95 }, [valueHex]);
  const [h, setH] = useState(parsed.h);
  const [s, setS] = useState(parsed.s);
  const [v, setV] = useState(parsed.v);
  const [hexText, setHexText] = useState(valueHex);

  useEffect(() => {
    const next = hexToHsv(valueHex);
    if (next) {
      setH(next.h);
      setS(next.s);
      setV(next.v);
    }
    setHexText(valueHex);
  }, [valueHex]);

  const derivedHex = useMemo(() => hsvToHex(h, s, v), [h, s, v]);

  useEffect(() => {
    // Empuja cambios de sliders hacia arriba. Evita loops comparando contra el valor actual.
    if (derivedHex.toLowerCase() !== valueHex.toLowerCase()) onChange(derivedHex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [derivedHex]);

  const hueBg =
    "linear-gradient(90deg,#ff0000 0%,#ffff00 16%,#00ff00 33%,#00ffff 50%,#0000ff 66%,#ff00ff 83%,#ff0000 100%)";

  const satBg = useMemo(() => {
    const c1 = hsvToHex(h, 0, v);
    const c2 = hsvToHex(h, 100, v);
    return `linear-gradient(90deg, ${c1}, ${c2})`;
  }, [h, v]);

  const valBg = useMemo(() => {
    const c1 = hsvToHex(h, s, 0);
    const c2 = hsvToHex(h, s, 100);
    return `linear-gradient(90deg, ${c1}, ${c2})`;
  }, [h, s]);

  // 2D Saturación/Brillo picker (más “app-like” y más rápido en mobile)
  const sbRef = useRef<HTMLDivElement | null>(null);
  const sbHue = useMemo(() => hsvToHex(h, 100, 100), [h]);

  function setSBFromPointer(clientX: number, clientY: number) {
    const el = sbRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(0, clientX - r.left), r.width);
    const y = Math.min(Math.max(0, clientY - r.top), r.height);
    const nextS = (x / r.width) * 100;
    const nextV = (1 - y / r.height) * 100;
    setS(nextS);
    setV(nextV);
  }

  function applyHex(next: string) {
    const normalized = normalizeHex(next, valueHex);
    onChange(normalized);
  }

  return (
    <div className="rounded-2xl border border-border bg-bg p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">{label}</div>
          <div className="mt-1 text-xs text-fg/60">Hue · Saturación · Brillo + HEX</div>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={cx(
              "h-8 w-8 rounded-full border border-border",
              perceivedLuma(derivedHex) > 0.85 ? "shadow-inner" : ""
            )}
            style={{ background: derivedHex }}
            title={derivedHex}
          />
          <Badge variant="muted" className="font-mono">
            {derivedHex.toUpperCase()}
          </Badge>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        <Slider label="Hue" value={h} max={360} onChange={(n) => setH(n)} background={hueBg} />

        {/* 2D picker: más rápido que dos sliders en mobile, y se siente “app” */}
        <div className="grid gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg/60">Saturación · Brillo</span>
            <span className="font-medium text-fg/70">
              {Math.round(s)}% · {Math.round(v)}%
            </span>
          </div>
          <div
            ref={sbRef}
            className="relative h-32 w-full overflow-hidden rounded-2xl border border-border touch-none"
            style={{
              background: `linear-gradient(to top, rgba(0,0,0,1), rgba(0,0,0,0)), linear-gradient(to right, #fff, ${sbHue})`
            }}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
              setSBFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1 || e.pointerType === "touch") setSBFromPointer(e.clientX, e.clientY);
            }}
            aria-label="Selector de saturación y brillo"
          >
            {/* knob */}
            <div
              className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white shadow-soft"
              style={{
                left: `${s}%`,
                top: `${100 - v}%`,
                background: derivedHex
              }}
            />
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <Slider label="Saturación (ajuste fino)" value={s} max={100} onChange={(n) => setS(n)} background={satBg} />
            <Slider label="Brillo (ajuste fino)" value={v} max={100} onChange={(n) => setV(n)} background={valBg} />
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
          <Input
            value={hexText}
            onChange={(e) => setHexText(e.target.value)}
            onBlur={() => applyHex(hexText)}
            placeholder="#RRGGBB"
            inputMode="text"
          />
          <button
            type="button"
            className={cx(
              "h-11 rounded-xl border border-border bg-card px-3 text-sm font-medium transition hover:bg-muted",
              "sm:w-[140px]"
            )}
            onClick={() => applyHex(hexText)}
          >
            Aplicar
          </button>
        </div>

        {palette?.length ? (
          <div>
            <div className="mb-2 text-xs font-medium text-fg/60">Paleta</div>
            <div className="flex flex-wrap gap-2">
              {palette.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={cx(
                    "h-9 w-9 rounded-full border border-border transition hover:-translate-y-[1px] hover:shadow-soft",
                    derivedHex.toLowerCase() === c.toLowerCase() ? "ring-2 ring-accent" : ""
                  )}
                  style={{ background: c }}
                  onClick={() => applyHex(c)}
                  title={c}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  max,
  onChange,
  background
}: {
  label: string;
  value: number;
  max: number;
  onChange: (n: number) => void;
  background: string;
}) {
  return (
    <div className="grid gap-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-fg/60">{label}</span>
        <span className="font-medium text-fg/70">{Math.round(value)}</span>
      </div>
      <input
        type="range"
        className="range w-full"
        min={0}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--range-bg" as any]: background } as any}
      />
    </div>
  );
}
