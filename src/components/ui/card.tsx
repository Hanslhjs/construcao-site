import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "taped" | "elevated" | "outlined";
  hover?: boolean;
}

export function Card({
  className,
  variant = "default",
  hover = true,
  children,
  ...props
}: CardProps) {
  const variantStyles = {
    default: "card-collage",
    taped: "card-taped",
    elevated: "card-collage shadow-lg",
    outlined: "card-collage border-2 border-line-strong",
  };

  const hoverStyles = hover ? "hover-lift" : "";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-paper transition-all duration-300",
        variantStyles[variant],
        hoverStyles,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}