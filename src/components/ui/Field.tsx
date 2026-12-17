import { ChevronDown } from "lucide-react";
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";

export const controlClass =
  "min-h-11 w-full rounded-control border border-paper-500 bg-surface px-3 text-sm text-paper-900 placeholder:text-paper-500 transition-colors duration-150 focus-visible:border-accent-500 disabled:cursor-not-allowed disabled:bg-paper-100 disabled:text-paper-500";

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-paper-900"
      >
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mb-2 text-xs leading-relaxed text-paper-600">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-xs text-danger-500">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextInput({
  className = "",
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${controlClass} ${className}`} {...rest} />;
}

export function SelectInput({
  className = "",
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={`${controlClass} appearance-none pr-10 ${className}`}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-600"
        aria-hidden="true"
      />
    </div>
  );
}

type Option = {
  value: string;
  label: string;
  disabled?: boolean;
};

type RadioChipsProps = {
  name: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  disabled?: boolean;
  label: string;
};

export function RadioChips({
  name,
  value,
  options,
  onChange,
  disabled,
  label,
}: RadioChipsProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const checked = value === option.value;
        const itemDisabled = Boolean(disabled || option.disabled);
        return (
          <label
            key={option.value}
            className={[
              "relative inline-flex min-h-11 items-center rounded-control border px-3 text-sm transition-colors duration-150",
              "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
              checked
                ? "border-accent-500 bg-accent-50 font-medium text-accent-700"
                : "border-paper-400 bg-surface text-paper-800 hover:bg-paper-100",
              itemDisabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onChange(option.value)}
              disabled={itemDisabled}
              className="sr-only"
            />
            <span className="num text-[13px]">{option.label}</span>
          </label>
        );
      })}
    </div>
  );
}

type FieldsetProps = {
  legend: string;
  hint?: string;
  className?: string;
  children: ReactNode;
};

export function Fieldset({
  legend,
  hint,
  className = "",
  children,
}: FieldsetProps) {
  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className="mb-2 text-sm font-medium text-paper-900">
        {legend}
      </legend>
      {hint ? (
        <p className="mb-2 text-xs leading-relaxed text-paper-600">{hint}</p>
      ) : null}
      {children}
    </fieldset>
  );
}
