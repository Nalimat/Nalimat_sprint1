import { forwardRef, type ButtonHTMLAttributes } from "react";
import { clsx } from "clsx";
import { Spinner } from "./Spinner";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "accent";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-600 active:bg-brand-700 shadow-sm",
  secondary: "bg-white text-ink border border-line hover:bg-cream-200 hover:border-[#D6D2CA]",
  ghost: "text-brand hover:bg-brand-50",
  danger: "bg-coral-800 text-white hover:bg-[#9A3A24]",
  accent: "bg-mustard text-[#1F2A2E] hover:bg-[#F0D08A]",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading, disabled, className, children, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={clsx(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-lg font-semibold transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal",
        "disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant], sizes[size], className
      )}
      {...rest}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
});
