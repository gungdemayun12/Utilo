import { Plus } from "lucide-react";
import type { FaqItem } from "../../content/toolCopy";
import { useLocale } from "../../contexts/LocaleContext";

type FaqProps = {
  items: FaqItem[];
  title?: string;
  headingId?: string;
};

export function Faq({ items, title, headingId }: FaqProps) {
  const { t } = useLocale();
  const heading = title ?? t("Pertanyaan yang sering muncul", "Frequently asked questions");

  return (
    <div>
      <h2
        id={headingId}
        className="text-xl font-medium tracking-tight text-paper-900 md:text-2xl"
      >
        {heading}
      </h2>
      <div className="mt-4 border-t border-paper-200">
        {items.map((item) => (
          <details key={item.question} className="group border-b border-paper-200">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[15px] font-medium text-paper-900 transition-colors duration-150 hover:text-accent-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500">
              <span>{item.question}</span>
              <Plus
                className="h-4 w-4 shrink-0 text-paper-600 transition-transform duration-200 ease-utilo group-open:rotate-45"
                aria-hidden="true"
              />
            </summary>
            <p className="max-w-[68ch] pb-4 pr-6 text-sm leading-relaxed text-paper-600">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
