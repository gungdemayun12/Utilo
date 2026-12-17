import { WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "../../contexts/LocaleContext";

export function OfflineNotice() {
  const { t } = useLocale();
  const [offline, setOffline] = useState(
    typeof navigator !== "undefined" ? !navigator.onLine : false,
  );

  useEffect(() => {
    function goOffline() {
      setOffline(true);
    }
    function goOnline() {
      setOffline(false);
    }

    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);

    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  return (
    <div aria-live="polite">
      {offline ? (
        <div className="border-b border-paper-300 bg-paper-100">
          <div className="container-page flex items-center gap-2 py-2 text-xs text-paper-700">
            <WifiOff className="h-4 w-4 shrink-0 text-paper-600" aria-hidden="true" />
            <p>
              {t(
                "Kamu sedang offline. Alat yang sudah dimuat tetap bisa dipakai.",
                "You are offline. Already loaded tools can still be used.",
              )}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
