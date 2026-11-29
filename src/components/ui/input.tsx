import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, type = "text", ...props }, ref) {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "input-collage w-full font-body",
        className
      )}
      {...props}
    />
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "input-collage w-full font-body resize-y min-h-[120px]",
        className
      )}
      {...props}
    />
  );
});

export function Label({ htmlFor, children, className, required }: {
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("label-handwritten", className)}
    >
      {children}
      {required && <span className="text-magenta ml-0.5" aria-hidden="true">*</span>}
    </label>
  );
}

export function InputWrapper({
  label,
  htmlFor,
  children,
  error,
  hint,
  className,
  required,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  error?: string;
  hint?: string;
  className?: string;
  required?: boolean;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} required={required}>
        {label}
      </Label>
      {children}
      {error && (
        <p className="text-caption font-handwritten text-magenta" role="alert">
          {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-caption font-handwritten text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}