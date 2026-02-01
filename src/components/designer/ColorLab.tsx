"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { clamp, hexToHsv, hsvToHex, mixHex } from "@/lib/color";
import { cx } from "@/lib/format";

type Props = {
  label: string;
  value: string; // hex
  onChange: (hex: string) => void;
  // Quick picks help reduce "decision fatigue" while still allowing full-spectrum.
  quickPicks?: string[];
};

export function ColorLab({ label, value, onChange, quickPicks }: Props) {
  const [hex, setHex] = useState(value);
  const [hsv, setHsv] = useState(() => hexToHsv(value));

  useEffect(() => {
    setHex(value);
    setHsv(hexToHsv(value));
  }, [value]);

  const hueBg = useMemo(
    () =>
      `linear-gradient(to right, 
        #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)`,
    []
  );

  const satBg = useMemo(() => {
    // gray -> fully saturated at current hue/value
    const full = hsvToHex({ h: hsv.h, s: 100, v: hsv.v });
    const gray = hsvToHex({ h: hsv.h, s: 0, v: hsv.v });
    return `linear-gradient(to right, ${gray} 0%, ${full} 100%)`;
  }, [hsv.h, hsv.v]);

  const valBg = useMemo(() => {
    const bright = hsvToHex({ h: hsv.h, s: hsv.s, v: 100 });
    const dark = hsvToHex({ h: hsv.h, s: hsv.s, v: 0 });
    return `linear-gradient(to right, ${dark} 0%, ${bright} 100%)`;
  }, [hsv.h, hsv.s]);

  function commit(next: { h?: number; s?: number; v?: number }) {
    const nh = typeof next.h === "number" ? clamp(next.h, 0, 360) : hsv.h;
    const ns = typeof next.s === "number" ? clamp(next.s, 0, 100) : hsv.s;
    const nv = typeof next.v === "number" ? clamp(next.v, 0, 100) : hsv.v;
    const nextHex = hsvToHex({ h: nh, s: ns, v: nv });
    setHsv({ h: nh, s: ns, v: nv });
    setHex(nextHex);
    onChange(nextHex);
  }

  function commitHex(raw: string) {
    const cleaned = raw.trim();
    setHex(cleaned);
    // Allow incomplete typing; only commit when valid.
    if (/^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(cleaned)) {
      const normalized = cleaned.startsWith("#") ? cleaned : `#${cleaned}`;
      const nextHsv = hexToHsv(normalized);
      setHsv(nextHsv);
      onChange(normalized.length === 4 ? normalizeShortHex(normalized) : normalized);
    }
  }

  function normalizeShortHex(h: string) {
    // #rgb -> #rrggbb
    const r = h[1];
    const g = h[2];
    const b = h[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }

  const picks = quickPicks ?? ["#f5f1eb", "#f2d7df", "#eaded2", "#d7c0d0", "#b43b5e"];
  const computedText = useMemo(() => {
    // Choose readable text color for preview chip.
    const black = mixHex(hex, "#000000", 0.85);
    const white = mixHex(hex, "#ffffff", 0.85);
    // crude heuristic: if value is low, use white.
    return hsv.v < 55 ? white : black;
  }, [hex, hsv.v]);

  return (
    <div className="rounded-2xl border border-border bg-bg p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-fg/70">{label}</div>
          <div className="mt-0.5 text-xs text-fg/55">Hue + saturación + brillo (HSV)</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl border border-border" style={{ background: hex }} />
          <input
            value={hex}
            onChange={(e) => commitHex(e.target.value)}
            className="w-[120px] rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium outline-none focus:ring-2 focus:ring-accent"
            placeholder="#f2d7df"
            inputMode="text"
            aria-label={`${label} hex`}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        <Slider
          title="Hue"
          value={hsv.h}
          min={0}
          max={360}
          step={1}
          onChange={(v) => commit({ h: v })}
          style={{ background: hueBg }}
        />
        <Slider
          title="Saturación"
          value={hsv.s}
          min={0}
          max={100}
          step={1}
          onChange={(v) => commit({ s: v })}
          style={{ background: satBg }}
        />
        <Slider
          title="Brillo"
          value={hsv.v}
          min={0}
          max={100}
          step={1}
          onChange={(v) => commit({ v })}
          style={{ background: valBg }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="text-xs text-fg/55">Quick picks</div>
        {picks.map((c) => (
          <button
            key={c}
            onClick={() => onChange(c)}
            className={cx(
              "h-7 w-7 rounded-full border border-border transition",
              value.toLowerCase() === c.toLowerCase() ? "ring-2 ring-accent" : "hover:scale-[1.03]"
            )}
            style={{ background: c }}
            title={c}
          />
        ))}
        <div className="ml-auto rounded-xl border border-border px-3 py-2 text-xs" style={{ background: hex, color: computedText }}>
          {hex.toLowerCase()}
        </div>
      </div>
    </div>
  );
}

function Slider({
  title,
  value,
  min,
  max,
  step,
  onChange,
  style
}: {
  title: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
  style?: CSSProperties;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold text-fg/70">{title}</div>
        <div className="text-xs text-fg/55">{Math.round(value)}</div>
      </div>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full outline-none"
        style={style}
      />
    </div>
  );
}
