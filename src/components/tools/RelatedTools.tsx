import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getRelatedTools, type ToolId } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";

export function RelatedTools({ current }: { current: ToolId }) {
  const { locale, t } = useLocale();
  const tools = getRelatedTools(current, 3, locale);

  return (
    <div>
      <h2 className="text-xl font-medium tracking-tight text-paper-900 md:text-2xl">
        {t("Alat lain", "More tools")}
      </h2>
      <div className="mt-4 border-t border-paper-300">
        {tools.map((tool, index) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.id}
              to={tool.route}
              className="group flex min-h-16 items-center gap-4 border-b border-paper-200 px-2 py-3 transition-colors duration-150 hover:bg-accent-50/60"
            >
              <span className="num w-6 shrink-0 text-[11px] text-paper-500">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-paper-200 bg-surface">
                <Icon className="h-4 w-4 text-paper-600" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-paper-900">
                  {tool.name}
                </span>
                <span className="mt-0.5 block truncate text-xs text-paper-600">
                  {tool.description}
                </span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-paper-500 transition-colors duration-150 group-hover:text-accent-600"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
