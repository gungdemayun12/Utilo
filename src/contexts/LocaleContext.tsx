import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getActiveLocale,
  setActiveLocale,
  tPick,
  type Locale,
} from "../lib/i18n/locale";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: <T>(idText: T, enText: T) => T;
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: "id",
  setLocale: () => {},
  t: (idText) => idText,
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => getActiveLocale());

  useEffect(() => {
    setActiveLocale(locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setActiveLocale(next);
    setLocaleState(next);
  }, []);

  const t = useCallback(
    <T,>(idText: T, enText: T) => tPick(idText, enText, locale),
    [locale],
  );

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
