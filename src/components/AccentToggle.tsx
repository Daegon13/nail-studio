"use client";

import { useThemeStore } from "@/store/themeStore";
import { cx } from "@/lib/format";

export function AccentToggle() {
  const accent = useThemeStore((s) => s.accent);
  const setAccent = useThemeStore((s) => s.setAccent);

  return (
    <div className="flex items-center rounded-xl border border-border bg-card p-1 text-xs">
      <button
        className={cx(
          "rounded-lg px-2.5 py-1 transition",
          accent === "magenta" ? "bg-accent text-white" : "text-fg/70 hover:bg-muted"
        )}
        onClick={() => setAccent("magenta")}
      >
        Magenta
      </button>
      <button
        className={cx(
          "rounded-lg px-2.5 py-1 transition",
          accent === "gold" ? "bg-accent text-white" : "text-fg/70 hover:bg-muted"
        )}
        onClick={() => setAccent("gold")}
      >
        Dorado
      </button>
    </div>
  );
}
