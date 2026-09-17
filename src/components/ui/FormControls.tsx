import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
};

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: Array<{ value: string; label: string }>;
  hint?: string;
  error?: string;
};

const fieldClass =
  "btn-tap w-full rounded-brand-md border border-soft-border bg-white px-4 py-2.5 text-base text-charcoal transition placeholder:text-muted/70 focus:border-brand-blue";

export function TextField({ label, hint, error, id, className, ...props }: InputProps) {
  const fieldId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className="block space-y-2" htmlFor={fieldId}>
      <span className="text-sm font-semibold text-charcoal">{label}</span>
      <input
        id={fieldId}
        className={cn(fieldClass, error && "border-error", className)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        {...props}
      />
      {hint && !error ? (
        <span id={`${fieldId}-hint`} className="block text-sm text-muted">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${fieldId}-error`} className="block text-sm text-error">
          {error}
        </span>
      ) : null}
    </label>
  );
}

export function TextArea({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: TextareaProps) {
  const fieldId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className="block space-y-2" htmlFor={fieldId}>
      <span className="text-sm font-semibold text-charcoal">{label}</span>
      <textarea
        id={fieldId}
        className={cn(fieldClass, "min-h-28", error && "border-error", className)}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {hint && !error ? <span className="block text-sm text-muted">{hint}</span> : null}
      {error ? <span className="block text-sm text-error">{error}</span> : null}
    </label>
  );
}

export function SelectField({
  label,
  options,
  hint,
  error,
  id,
  className,
  ...props
}: SelectProps) {
  const fieldId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className="block space-y-2" htmlFor={fieldId}>
      <span className="text-sm font-semibold text-charcoal">{label}</span>
      <select
        id={fieldId}
        className={cn(fieldClass, error && "border-error", className)}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && !error ? <span className="block text-sm text-muted">{hint}</span> : null}
      {error ? <span className="block text-sm text-error">{error}</span> : null}
    </label>
  );
}
