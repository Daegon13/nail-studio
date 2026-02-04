"use client";

import { useId, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cx } from "@/lib/format";
import { importInspiration } from "@/lib/palette";
import type { Inspiration } from "@/types";
import { ImageUp, Trash2 } from "lucide-react";

export function InspirationImport({
  value,
  onChange,
  onPickColor,
  disabled
}: {
  value?: Inspiration;
  onChange: (next?: Inspiration) => void;
  onPickColor?: (hex: string) => void;
  disabled?: boolean;
}) {
  const inputId = useId();
  const ref = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const has = !!value?.imageDataUrl;

  async function handleFile(file: File) {
    setBusy(true);
    try {
      const res = await importInspiration(file, { maxColors: 8, maxDim: 420, jpegQuality: 0.82 });
      onChange({ imageDataUrl: res.imageDataUrl, palette: res.palette, fileName: res.fileName });
    } catch (e) {
      console.error(e);
      alert("No se pudo importar la imagen. Probá con otra.");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-bg p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Inspiración</div>
          <div className="mt-1 text-xs text-fg/60">
            Subí una referencia y te armamos una paleta clickeable para decidir colores más rápido.
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            id={inputId}
            ref={ref}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
            disabled={disabled || busy}
          />
          <button
            type="button"
            className={buttonClass({ variant: "secondary" })}
            onClick={() => ref.current?.click()}
            disabled={disabled || busy}
          >
            <ImageUp className="mr-2 h-4 w-4" />
            {busy ? "Importando..." : has ? "Cambiar" : "Importar"}
          </button>
          {has ? (
            <button
              type="button"
              className={buttonClass({ variant: "ghost" })}
              onClick={() => onChange(undefined)}
              disabled={disabled || busy}
              title="Quitar inspiración"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {has ? (
        <div className="mt-4 grid gap-4 md:grid-cols-[160px_1fr] md:items-start">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value!.imageDataUrl} alt="Inspiración" className="h-[160px] w-[160px] object-cover" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="muted">Paleta detectada</Badge>
              {value?.fileName ? <span className="text-xs text-fg/55">{value.fileName}</span> : null}
            </div>

            {value?.palette?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {value.palette.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={cx(
                      "h-10 w-10 rounded-full border border-border transition",
                      "hover:-translate-y-[1px] hover:shadow-soft"
                    )}
                    style={{ background: c }}
                    title={c}
                    onClick={() => onPickColor?.(c)}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-3 text-xs text-fg/60">No pudimos extraer una paleta clara de esta imagen.</div>
            )}

            <div className="mt-3 text-xs text-fg/55">
              Tip conversión: esto funciona como “mini producto” y reduce el tiempo hasta reservar.
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
