import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-xl border border-line bg-ink-soft/80 px-4 text-sm text-cream placeholder:text-cream/35 outline-none transition focus:border-terracotta focus:ring-2 focus:ring-terracotta/30",
        className,
      )}
      {...props}
    />
  );
});
