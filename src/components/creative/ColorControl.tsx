import { useEffect, useState } from "react";
import {
  isValidHexColor,
  normalizeHex,
} from "../../lib/image/creative";
import { Field, TextInput } from "../ui/Field";

type ColorControlProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hint?: string;
};

export function ColorControl({
  id,
  label,
  value,
  onChange,
  disabled = false,
  hint,
}: ColorControlProps) {
  const [draft, setDraft] = useState(normalizeHex(value));

  useEffect(() => {
    setDraft(normalizeHex(value));
  }, [value]);

  return (
    <Field id={`${id}-hex`} label={label} hint={hint}>
      <div className="flex items-center gap-2">
        <input
          id={`${id}-picker`}
          type="color"
          value={normalizeHex(value)}
          onChange={(event) => {
            const next = normalizeHex(event.target.value);
            setDraft(next);
            onChange(next);
          }}
          disabled={disabled}
          aria-label={`${label} — color picker`}
          className="h-11 w-12 shrink-0 cursor-pointer rounded-control border border-paper-500 bg-surface p-1 disabled:cursor-not-allowed disabled:opacity-55"
        />
        <TextInput
          id={`${id}-hex`}
          type="text"
          value={draft}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            if (isValidHexColor(next)) onChange(normalizeHex(next));
          }}
          onBlur={() => {
            if (!isValidHexColor(draft)) setDraft(normalizeHex(value));
          }}
          disabled={disabled}
          className="font-mono uppercase"
        />
      </div>
    </Field>
  );
}
