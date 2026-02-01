import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/format";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

export function buttonClass(opts?: { variant?: ButtonVariant; size?: ButtonSize; className?: string }) {
  const variant = opts?.variant ?? "primary";
  const size = opts?.size ?? "md";
  const className = opts?.className;

  const base =
    "inline-flex items-center justify-center rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = size === "sm" ? "h-9 px-3 text-sm" : "h-11 px-4 text-sm";
  const variants = {
    primary: "bg-accent text-white shadow-soft hover:shadow-lift hover:-translate-y-[1px]",
    secondary: "bg-card border border-border text-fg hover:bg-muted",
    ghost: "bg-transparent text-fg hover:bg-muted",
    danger: "bg-danger text-white shadow-soft hover:shadow-lift hover:-translate-y-[1px]"
  }[variant];

  return cx(base, sizes, variants, className);
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = "primary", size = "md", ...props },
  ref
) {
  return <button ref={ref} className={buttonClass({ variant, size, className })} {...props} />;
});
