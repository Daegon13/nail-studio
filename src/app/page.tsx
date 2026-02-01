import Link from "next/link";
import { PageContainer } from "@/components/Shell";
import { studio, services, testimonials, rules } from "@/data/nails";
import { ServiceCard } from "@/components/ServiceCard";
import { TestimonialCard } from "@/components/TestimonialCard";
import { StickyCTA } from "@/components/StickyCTA";
import { buttonClass } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Shield, Sparkles, Timer, TrendingUp } from "lucide-react";

export default function HomePage() {
  const top = services.filter((s) => s.hero).slice(0, 3);

  return (
    <>
      <PageContainer>
        <section className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <Badge variant="accent" className="mb-4">Demo con lógica real</Badge>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Reserva premium en <span className="text-accent">30 segundos</span>, sin fricción.
            </h1>
            <p className="mt-4 text-base text-fg/70 leading-relaxed">
              {studio.name} es una demo pensada para vender: reduce no-shows con <span className="font-medium text-fg">No-Show Guard</span>,
              aumenta el ticket con <span className="font-medium text-fg">recomendación de add-ons</span>, y muestra trabajos sin saturar.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/reservar" className={buttonClass()}>Reservar ahora</Link>
              <Link href="/disenador" className={buttonClass({ variant: "secondary" })}>Diseñar mi set</Link>
              <Link href="/galeria" className={buttonClass({ variant: "ghost" })}>Ver trabajos</Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
                <div className="flex items-center gap-2 font-medium">
                  <Timer className="h-4 w-4 text-accent" /> Menos no-shows
                </div>
                <div className="mt-1 text-xs text-fg/65">Score visible + sugerencias de seña / confirmación.</div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
                <div className="flex items-center gap-2 font-medium">
                  <TrendingUp className="h-4 w-4 text-accent" /> Más ticket
                </div>
                <div className="mt-1 text-xs text-fg/65">Upsell contextual + total estimado en vivo.</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-lift">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">Vista previa del flujo</div>
                <Badge variant="muted">sin backend</Badge>
              </div>
              <div className="mt-4 space-y-3">
                <Step n="1" title="Servicio" desc="Duración + buffer reales" />
                <Step n="2" title="Técnica" desc="Disponibilidad semanal" />
                <Step n="3" title="Día y hora" desc="Bloqueo de superposición" />
                <Step n="4" title="Datos" desc="Cliente nuevo vs repetidor" />
                <Step n="5" title="Confirmación" desc="ICS + WhatsApp + checklist" />
              </div>
              <div className="mt-6 rounded-2xl bg-muted p-4 text-sm">
                <div className="flex items-center gap-2 font-medium">
                  <Shield className="h-4 w-4 text-accent" /> No-Show Guard
                </div>
                <div className="mt-1 text-xs text-fg/70">
                  Si el riesgo es alto, sugerimos seña ({rules.depositPolicy.amount} UYU) y confirmación 2h antes.
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute -right-8 -top-10 hidden md:block">
              <div className="animate-floaty rounded-3xl bg-accent/10 p-6 ring-1 ring-accent/20">
                <div className="flex items-center gap-2 text-sm font-medium text-accent">
                  <Sparkles className="h-4 w-4" /> Micro-animaciones suaves
                </div>
                <div className="mt-1 text-xs text-fg/70 max-w-[220px]">
                  UI minimal con aire: cards limpias, sombras suaves, foco en conversión.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Servicios más elegidos</h2>
              <p className="mt-1 text-sm text-fg/65">Catálogo claro: precio desde, duración y recomendaciones.</p>
            </div>
            <Link href="/servicios" className="text-sm text-accent hover:underline">Ver todos</Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {top.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </section>

        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Prueba social</h2>
              <p className="mt-1 text-sm text-fg/65">Testimonios cortos y creíbles. Sin humo.</p>
            </div>
            <Badge variant="muted">4.8 promedio</Badge>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <TestimonialCard key={t.id} t={t} />
            ))}
          </div>
        </section>
      </PageContainer>

      <StickyCTA />
    </>
  );
}

function Step({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-bg px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-sm font-semibold text-accent ring-1 ring-accent/20">
        {n}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs text-fg/65">{desc}</div>
      </div>
    </div>
  );
}
