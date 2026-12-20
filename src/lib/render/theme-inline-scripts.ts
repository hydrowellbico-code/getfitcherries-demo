/**
 * Theme inline scripts of the original <head> that prepare.py's DROP_SCRIPT caught by accident (their text mentions
 * ".globo-swatch-container", matched by the Globo app pattern) although they call nothing: re-inserted at render
 * time right after the element that precedes them in the original head, until the head files are regenerated
 * (prepare.py now keeps them, see KEEP_SCRIPT).
 *
 * collections/swimwear: hides the theme's colour bubbles (`.product-item_swatch_bubble`) with inline
 * `display:none !important` — the CSS rule before it loses against collection_stylesheet.css `display:block
 * !important`, so without it the bubbles take 24 px on every card (live measurement: meta 147.7 px, not 171.7).
 */
export const HIDE_SWATCHES_SCRIPT = "<script>\n  (function() {\n    // Wacht niet op DOMContentLoaded — start direct\n    function hideSwatches() {\n      const selectors = [\n        '.product-item_swatch_bubble',\n        '[class*=\"swatch_bubble\"]',\n        '[class*=\"color-swatch\"]',\n        '.globo-swatch-container',\n        '[data-swatch]'\n      ];\n      selectors.forEach(function(sel) {\n        document.querySelectorAll(sel).forEach(function(el) {\n          el.style.setProperty('display', 'none', 'important');\n          el.style.setProperty('visibility', 'hidden', 'important');\n        });\n      });\n    }\n\n    // Voer direct uit (voor vroeg geladen elementen)\n    hideSwatches();\n\n    // MutationObserver onderschept dynamisch geïnjecteerde swatches\n    var observer = new MutationObserver(function(mutations) {\n      mutations.forEach(function(mutation) {\n        if (mutation.addedNodes.length > 0) {\n          hideSwatches();\n        }\n      });\n    });\n\n    // Start zodra de DOM beschikbaar is\n    function startObserver() {\n      observer.observe(document.body, {\n        childList: true,\n        subtree: true\n      });\n      // Stop na 10 seconden (pagina is dan volledig geladen)\n      setTimeout(function() {\n        observer.disconnect();\n        hideSwatches(); // Één laatste keer\n      }, 10000);\n    }\n\n    if (document.body) {\n      startObserver();\n    } else {\n      document.addEventListener('DOMContentLoaded', startObserver);\n    }\n  })();\n</script>";

/** The <style> that precedes it in the original head. */
export const HIDE_SWATCHES_ANCHOR = '[class*="swatch_bubble"]';

export function withThemeInlineScripts(head: string): string {
  if (!head.includes(HIDE_SWATCHES_ANCHOR) || head.includes("function hideSwatches()")) return head;
  const at = head.indexOf("</style>", head.indexOf(HIDE_SWATCHES_ANCHOR));
  if (at < 0) return head;
  const end = at + "</style>".length;
  return `${head.slice(0, end)}

${HIDE_SWATCHES_SCRIPT}${head.slice(end)}`;
}
