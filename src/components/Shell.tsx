import type { ReactNode } from "react";
import Link from "next/link";
import { studio } from "@/data/nails";
import { AccentToggle } from "@/components/AccentToggle";
import { buttonClass } from "@/components/ui/Button";
import { Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/80 backdrop-blur supports-[backdrop-filter]:bg-bg/65">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="group flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent ring-1 ring-accent/20">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-fg">{studio.name}</div>
            <div className="text-xs text-fg/60">Reserva en 30s · {studio.city}</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-fg/80 md:flex">
          <Link className="hover:text-fg" href="/servicios">Servicios</Link>
          <Link className="hover:text-fg" href="/galeria">Galería</Link>
          <Link className="hover:text-fg" href="/disenador">Diseñador</Link>
          <Link className="hover:text-fg" href="/precios">Precios</Link>
          <Link className="hover:text-fg" href="/faq">FAQ</Link>
          <Link className="hover:text-fg" href="/adminv1">Admin</Link>
        </nav>

        <div className="flex items-center gap-2">
          <AccentToggle />
          <Link href="/reservar" className={buttonClass({ className: "hidden md:inline-flex" })}>
            Reservar
          </Link>
          <Link href="/reservar" className={buttonClass({ className: "md:hidden" })}>
            Reservar
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border/70 py-10">
      <div className="mx-auto max-w-6xl px-4 text-sm text-fg/70">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-medium text-fg">{studio.name}</div>
            <div>{studio.address} · {studio.city}</div>
          </div>
          <div className="text-xs text-fg/60">
            Demo sin backend · Persistencia localStorage · Next.js + Tailwind + TS
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PageContainer({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>;
}
