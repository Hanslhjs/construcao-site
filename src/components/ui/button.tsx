import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "accent" | "ghost" | "poster" | "poster-outline";
type Size = "sm" | "md" | "lg" | "xl";

const base =
  "inline-flex items-center justify-center gap-2 font-condensed uppercase tracking-[0.1em] rounded-[var(--radius-poster)] border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-50 hover-lift";

const variants: Record<Variant, string> = {
  primary:
    "text-white border-terracotta bg-terracotta hover:bg-terracotta-deep hover:border-terracotta-deep hover-glow-terracotta",
  secondary:
    "text-white border-magenta bg-magenta hover:bg-magenta-deep hover:border-magenta-deep hover-glow-magenta",
  accent:
    "text-ink border-mustard bg-mustard hover:bg-mustard-deep hover:border-mustard-deep hover-glow-mustard",
  ghost:
    "text-ink-soft border-transparent bg-transparent hover:text-ink hover:bg-paper-darker",
  // Novas variantes estilo pôster (hero)
  poster:
    "text-paper border-ink bg-ink hover:bg-ink hover:border-ink",
  "poster-outline":
    "text-ink border-ink bg-paper hover:bg-ink hover:text-paper",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-base",
  xl: "h-[52px] px-8 text-base", // altura do hero
};

export function buttonVariants({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, size, className })}
      {...props}
    >
      {children}
    </button>
  );
}