import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

// Pages that already render the full site Footer (which includes the notice).
const PATHS_WITH_FOOTER = new Set(["/", "/help", "/demo", "/terms", "/privacy", "/changelog", "/arena"]);

/** Supercell fan-content notice for pages without the full site footer. */
export function SupercellNotice() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  if (PATHS_WITH_FOOTER.has(pathname)) return null;
  return (
    <p className="px-4 py-3 text-[11px] leading-relaxed text-muted-foreground text-center whitespace-pre-line border-t border-border/40">
      {t("legal.supercellDisclaimer")}
    </p>
  );
}
