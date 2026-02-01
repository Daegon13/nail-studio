import type { HTMLAttributes } from "react";
import { cx } from "@/lib/format";

export function Badge({
  variant = "default",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "accent" | "muted" | "danger" | "success";
}) {
  const map = {
    default: "bg-muted text-fg",
    accent: "bg-accent/10 text-accent",
    muted: "bg-muted text-fg/80",
    danger: "bg-danger/10 text-danger",
    success: "bg-success/10 text-success"
  }[variant];

  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        map,
        className
      )}
      {...props}
    />
  );
}
