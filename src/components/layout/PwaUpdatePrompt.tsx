import { RefreshCw, X } from "lucide-react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { useLocale } from "../../contexts/LocaleContext";

export function PwaUpdatePrompt() {
  const { t } = useLocale();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
  });

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-paper-300 bg-paper-100 px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-paper-800">
          {t(
            "Versi baru tersedia. Muat ulang untuk memakai pembaruan.",
            "A new version is available. Reload to use the update.",
          )}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void updateServiceWorker(true)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control bg-accent-solid px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-solid-hover active:bg-accent-solid-active"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {t("Muat ulang", "Reload")}
          </button>
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            aria-label={t("Tutup pemberitahuan pembaruan", "Dismiss update notice")}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-control border border-paper-300 text-paper-700 transition-colors duration-150 hover:bg-paper-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
