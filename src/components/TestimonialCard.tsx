import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Star } from "lucide-react";
import type { Testimonial } from "@/types";

export function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <Card className="h-full">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium">{t.name}</div>
          <Badge variant="muted">{t.service}</Badge>
        </div>
        <div className="mt-2 flex items-center gap-1 text-accent">
          {Array.from({ length: t.stars }).map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-current" />
          ))}
        </div>
        <p className="mt-3 text-sm text-fg/75 leading-relaxed">{t.text}</p>
      </CardContent>
    </Card>
  );
}
