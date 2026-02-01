import Link from "next/link";
import { PageContainer } from "@/components/Shell";
import { services, rules } from "@/data/nails";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatUYU } from "@/lib/format";
import { StickyCTA } from "@/components/StickyCTA";
import { buttonClass } from "@/components/ui/Button";

export default function PreciosPage() {
  return (
    <>
      <PageContainer>
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Precios</h1>
            <p className="mt-1 text-sm text-fg/65">Tabla simple + packs. Sin confundir, sin letra chica.</p>
          </div>
          <Link href="/reservar" className={buttonClass()}>Reservar</Link>
        </div>

        <Card className="mt-6 overflow-hidden">
          <div className="grid grid-cols-[1.5fr_0.7fr_0.7fr] border-b border-border bg-muted px-5 py-3 text-xs font-medium text-fg/70">
            <div>Servicio</div>
            <div>Duración</div>
            <div>Desde</div>
          </div>
          {services.map((s) => (
            <div key={s.id} className="grid grid-cols-[1.5fr_0.7fr_0.7fr] items-center border-b border-border/60 px-5 py-4 text-sm last:border-b-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <div className="font-semibold">{s.name}</div>
                  {s.hero ? <Badge variant="accent">Top</Badge> : <Badge variant="muted">{s.category}</Badge>}
                </div>
                <div className="mt-1 text-xs text-fg/60">Recomendado: {s.recommendedFor.slice(0, 2).join(" · ")}</div>
              </div>
              <div className="text-fg/70">{s.durationMin} min</div>
              <div className="font-semibold">{formatUYU(s.priceFrom)}</div>
            </div>
          ))}
        </Card>

        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Packs & membresías</h2>
              <p className="mt-1 text-sm text-fg/65">Sube ticket con ofertas claras (sin parecer barato).</p>
            </div>
            <Badge variant="muted">Upsell-friendly</Badge>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {rules.packs.map((p) => (
              <Card key={p.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{p.name}</div>
                    <div className="mt-1 text-xs text-fg/60">{p.desc}</div>
                  </div>
                  <Badge variant="accent">{p.tag}</Badge>
                </div>
                <div className="mt-4 text-2xl font-semibold tracking-tight">{formatUYU(p.price)}</div>
                <div className="mt-1 text-xs text-fg/55">Ahorro estimado: {p.savingHint}</div>
                <Link href={`/reservar?service=${p.primaryServiceId}`} className={buttonClass({ variant: "secondary", className: "mt-4 w-full" })}>
                  Reservar con pack
                </Link>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <Card className="p-5">
            <div className="text-sm font-semibold">Políticas</div>
            <p className="mt-2 text-sm text-fg/70">{rules.cancellationPolicy}</p>
            <div className="mt-3 rounded-2xl bg-muted p-4 text-sm text-fg/75">{rules.depositPolicy.text}</div>
          </Card>
        </section>
      </PageContainer>

      <StickyCTA />
    </>
  );
}
