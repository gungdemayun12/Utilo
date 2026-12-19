type CheckFieldProps = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  hint?: string;
};

export function CheckField({
  id,
  label,
  checked,
  onChange,
  disabled = false,
  hint,
}: CheckFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className={[
          "flex min-h-11 items-center gap-3 text-sm text-paper-800",
          disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer",
        ].join(" ")}
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          disabled={disabled}
          className="checkbox-ink h-5 w-5"
        />
        <span>{label}</span>
      </label>
      {hint ? (
        <p className="text-xs leading-relaxed text-paper-600">{hint}</p>
      ) : null}
    </div>
  );
}
