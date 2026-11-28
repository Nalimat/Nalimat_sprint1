import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { clsx } from "clsx";
import { AlertCircle } from "lucide-react";

const control =
  "w-full rounded-lg border bg-white px-3 text-[15px] text-ink placeholder:text-ink-3/70 transition-colors " +
  "hover:border-ink-3 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25 disabled:bg-cream-200 disabled:text-ink-3";

interface Wrap { label: string; error?: string; hint?: ReactNode; required?: boolean; className?: string }

function Shell({ id, label, error, hint, required, className, children }: Wrap & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink-2">
        {label}{required && <span className="ml-0.5 text-coral-800">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-[12.5px] text-[#B3261E]" role="alert"><AlertCircle className="mt-px size-3.5 shrink-0" />{error}</p>
      ) : hint ? <p className="mt-1.5 text-[12.5px] text-ink-3">{hint}</p> : null}
    </div>
  );
}

export const Input = forwardRef<HTMLInputElement, Wrap & InputHTMLAttributes<HTMLInputElement>>(function Input(
  { label, error, hint, required, className, ...rest }, ref
) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <input ref={ref} id={id} aria-invalid={!!error} className={clsx(control, "h-11", error ? "border-[#B3261E]" : "border-[#C9C6BF]")} {...rest} />
    </Shell>
  );
});

export function Select({ label, error, hint, required, className, children, ...rest }: Wrap & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <select id={id} className={clsx(control, "h-11 border-[#C9C6BF] pr-8")} {...rest}>{children}</select>
    </Shell>
  );
}

export function Textarea({ label, error, hint, required, className, ...rest }: Wrap & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <textarea id={id} rows={4} className={clsx(control, "border-[#C9C6BF] py-2.5")} {...rest} />
    </Shell>
  );
}
