export type SwatchOption = {
  value: string;
  label: string;
  bg: string;
  accent: string;
};

type ThemeSwatchesProps = {
  name: string;
  label: string;
  value: string;
  options: SwatchOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  columns?: 2 | 3;
};

export function ThemeSwatches({
  name,
  label,
  value,
  options,
  onChange,
  disabled = false,
  columns = 2,
}: ThemeSwatchesProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`grid gap-2 ${columns === 3 ? "grid-cols-3" : "grid-cols-2"}`}
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={option.value}
            className={[
              "flex min-h-12 min-w-0 cursor-pointer items-center gap-2 rounded-control border px-2 py-1.5 transition-colors duration-150",
              "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
              checked
                ? "border-accent-500 bg-accent-50 text-accent-700"
                : "border-paper-300 bg-surface text-paper-800 hover:bg-paper-100",
              disabled ? "cursor-not-allowed opacity-45" : "",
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
              disabled={disabled}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="relative h-8 w-8 shrink-0 overflow-hidden rounded-[4px] border border-black/15"
              style={{ backgroundColor: option.bg }}
            >
              <span
                className="absolute right-1 top-1 h-3 w-3 rounded-full"
                style={{ backgroundColor: option.accent }}
              />
              <span
                className="absolute bottom-0 left-0 h-2 w-full opacity-70"
                style={{ backgroundColor: option.accent }}
              />
            </span>
            <span className="min-w-0 text-[12px] font-medium leading-tight">
              {option.label}
            </span>
          </label>
        );
      })}
    </div>
  );
}
