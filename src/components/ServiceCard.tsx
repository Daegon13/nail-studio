import type { Service } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatUYU } from "@/lib/format";
import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export function ServiceCard({ service, cta = true }: { service: Service; cta?: boolean }) {
  return (
    <Card className="group overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-base font-semibold">{service.name}</div>
          <div className="mt-1 text-sm text-fg/65">
            {service.durationMin} min · desde <span className="font-medium text-fg">{formatUYU(service.priceFrom)}</span>
          </div>
        </div>
        {service.hero ? <Badge variant="accent">Top</Badge> : <Badge variant="muted">{service.category}</Badge>}
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="text-sm text-fg/70">
          <span className="font-medium text-fg">Recomendado para:</span> {service.recommendedFor.join(" · ")}
        </div>

        {service.restrictions?.length ? (
          <div className="rounded-xl bg-muted px-3 py-2 text-xs text-fg/70">
            <span className="font-medium">Nota:</span> {service.restrictions[0]}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {service.addons.slice(0, 3).map((a) => (
            <Badge key={a.id} variant={a.tag === "popular" ? "accent" : "default"}>
              {a.name}
            </Badge>
          ))}
        </div>

        {cta ? (
          <Link href={`/reservar?service=${service.id}`} className={buttonClass({ variant: "secondary", className: "w-full" })}>
            Reservar este servicio
          </Link>
        ) : null}
      </CardContent>
    </Card>
  );
}
