import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export function StickyCTA() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-bg/85 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="text-sm">
          <div className="font-medium">¿Lista para reservar?</div>
          <div className="text-xs text-fg/60">Confirmación pro + recomendaciones.</div>
        </div>
        <Link href="/reservar" className={buttonClass()}>
          Reservar
        </Link>
      </div>
    </div>
  );
}
