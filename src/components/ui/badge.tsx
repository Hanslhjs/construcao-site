import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "mustard" | "magenta" | "terracotta" | "lime" | "blue";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}: BadgeProps) {
  const variantStyles: Record<Variant, string> = {
    default: "border-ink/30 text-ink bg-paper",
    mustard: "border-mustard text-mustard-deep bg-mustard/15",
    magenta: "border-magenta text-magenta bg-magenta/15",
    terracotta: "border-terracotta text-terracotta bg-terracotta/15",
    lime: "border-lime text-lime-deep bg-lime/15",
    blue: "border-blue text-blue bg-blue/15",
  };

  const sizeStyles = {
    sm: "px-2.5 py-0.5 text-[10px]",
    md: "px-3 py-1 text-micro",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-condensed uppercase tracking-[0.12em] border rounded-full badge-collage",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}