import { Field } from "../ui/Field";

type RangeFieldProps = {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
};

export function RangeField({
  id,
  label,
  hint,
  value,
  min,
  max,
  step = 1,
  onChange,
  disabled = false,
}: RangeFieldProps) {
  return (
    <Field id={id} label={label} hint={hint}>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        disabled={disabled}
        className="range-ink w-full"
      />
    </Field>
  );
}
