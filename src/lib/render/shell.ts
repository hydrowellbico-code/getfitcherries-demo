import "server-only";
import { readSection } from "@/lib/sections";
import { registerChromePatch } from "./chrome";
import { registerSectionRenderer } from "./registry";
import { renderSearchMain } from "./shell-search";

/**
 * Shell area (header, search, home, content pages, popups).
 *
 * On the original, the quick-search modal (`#MainQuickSearch`, read by the header's QuickSearch in theme.js) and the
 * header overlay sit right after the overlay section group, before <main>. The overlay group ends with the `popup`
 * group section, so they are appended to it (same document position).
 */
function optional(file: string): string {
  try {
    return readSection(file);
  } catch {
    return "";
  }
}

/** Alia "Tap to drop" popup (app runtime removed): local rebuild, see public/js/shell-alia.js. */
const ALIA = `<script src="/js/shell-alia-data.js" defer></script><script src="/js/shell-alia.js" defer></script>`;
/** Local outcome of the /contact forms (footer newsletter, contact page), see public/js/shell-forms.js. */
const FORMS = `<script src="/js/shell-forms.js" defer></script>`;
/** Weglot footer language switcher (runtime removed), static rebuild: see public/js/shell-weglot.js. */
const WEGLOT = `<script src="/js/shell-weglot.js" defer></script>`;
/** Judge.me all-reviews text + featured carousel app blocks (runtime removed): see public/js/shell-jdgm-widgets.js. */
const JDGM_WIDGETS = `<script src="/js/shell-jdgm-widgets.js" defer></script>`;
/** Globo Color Swatch on product cards (runtime removed): see public/js/shell-globo-collection.js. */
const GLOBO_CARDS = `<script src="/js/shell-globo-collection.js" defer></script>`;
/** Easy Bundle outfit-builder widget of bundle product pages (runtime removed): see public/js/pdp-gbb.js. */
const GBB = `<script src="/js/pdp-gbb.js" defer></script>`;

registerChromePatch("popup", (html) => `${html}\n${optional("_quick_search.html")}\n${ALIA}
${FORMS}
${WEGLOT}
${JDGM_WIDGETS}
${GLOBO_CARDS}
${GBB}`);

// Section Rendering API on the search page (filters / sort / pagination re-render the main section)
registerSectionRenderer((req) => {
  if (req.path !== "/search" || req.type !== "main") return null;
  return renderSearchMain(req.searchParams.get("q") ?? "", req.searchParams)?.html ?? null;
}, "shell:search-main");
