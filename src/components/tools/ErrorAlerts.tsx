import { useEffect, useRef } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import { Alert } from "../ui/Alert";

type ErrorLike = {
  title: string;
  message: string;
  recovery: string;
  code: string;
};

type ErrorAlertsProps = {
  errors: ErrorLike[];
  onDismiss?: () => void;
};

export function ErrorAlerts({ errors, onDismiss }: ErrorAlertsProps) {
  const { t } = useLocale();
  const firstRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (errors.length > 0) {
      firstRef.current?.focus({ preventScroll: true });
    }
  }, [errors]);

  if (errors.length === 0) return null;

  return (
    <div className="space-y-2">
      {errors.map((error, index) => (
        <Alert
          key={`${error.code}-${index}`}
          ref={index === 0 ? firstRef : undefined}
          tone="error"
          title={error.title}
          code={error.code}
          action={
            onDismiss && index === 0 ? (
              <button
                type="button"
                onClick={onDismiss}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-control px-3 text-sm font-medium text-danger-500 underline underline-offset-4 hover:bg-danger-50"
              >
                {t("Tutup", "Dismiss")}
              </button>
            ) : undefined
          }
        >
          <p>{error.message}</p>
          <p className="mt-1 text-paper-600">{error.recovery}</p>
        </Alert>
      ))}
    </div>
  );
}
