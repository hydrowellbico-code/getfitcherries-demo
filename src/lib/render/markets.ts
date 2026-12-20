import "server-only";
import { countryName } from "@/lib/geo";
import type { Market } from "@/lib/market";

/**
 * MARKETS render-time pieces. A market group's pages were captured as one representative country (NL for the EUR
 * group, US for the USD group…); the other countries of the group get the same pages with the country-specific bits
 * the storefront prints for them:
 *  - the Orbe selectors (footer + modal): selected country button (name, flag, currency) and `aria-current` item;
 *  - Orbe's `mdApp_currentCountryCode` / `mdApp_currentCountryCodeName`.
 * Pages a market reuses from the default market (`inherited`: search…) get the market's money formats in their head.
 */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Item = { name: string; flag: string; currency: string };

/** Data of a country as its selector list item renders it. */
function listItem(html: string, code: string): Item | null {
  const i = html.indexOf(`<li id="orbe-country-${code}"`);
  if (i < 0) return null;
  const li = html.slice(i, html.indexOf("</li>", i));
  const name = li.match(/data-countryname="([^"]*)"/)?.[1];
  const flag = li.match(/<div class="(orbe-flags-[a-z-]+ md-form__select__img[^"]*)"/)?.[1];
  const currency = li.match(/data-currency="([^"]*)"/)?.[1] ?? "";
  return name && flag ? { name, flag, currency } : null;
}

/** Selected-country state of the Orbe selectors + Orbe's current-country variables, for `market.country`. */
export function localizeOrbe(html: string, market: Market): string {
  const from = market.group.representative;
  const to = market.country;
  if (from === to || !html.includes("orbe-country-")) return html;
  const a = listItem(html, from);
  const b = listItem(html, to);
  if (!a || !b) return html;
  const fromEn = countryName(from);
  const toEn = countryName(to);
  let out = html
    // selector buttons (footer: name; modal: name + currency)
    .replace(/(<button type="button" name="md-form__select__country__button"[^>]*?)(aria-label=")[^"]*("[^>]*?data-value=")[A-Z]{2}(">)([\s\S]*?<\/button>)/g,
      (_m, pre: string, al: string, mid: string, end: string, body: string) => `${pre}${al}${esc(toEn)}${mid}${to}${end}${swapButtonBody(body, a, b)}`)
    .replace(/(<button type="button" name="md-form__select__country__button"(?:(?!aria-label=)[^>])*?data-value=")[A-Z]{2}(">)([\s\S]*?<\/button>)/g,
      (_m, pre: string, end: string, body: string) => `${pre}${to}${end}${swapButtonBody(body, a, b)}`)
    // current item of the lists
    .replaceAll(`<span class="md-form__select__country__list-link" aria-current="true" data-countryname="${a.name}"`, `<span class="md-form__select__country__list-link" data-countryname="${a.name}"`)
    .replaceAll(`<span class="md-form__select__country__list-link" data-countryname="${b.name}"`, `<span class="md-form__select__country__list-link" aria-current="true" data-countryname="${b.name}"`);
  out = out
    .replaceAll(`var mdApp_currentCountryCode = '${from}';`, `var mdApp_currentCountryCode = '${to}';`)
    .replaceAll(`var mdApp_currentCountryCodeName = '${fromEn.replace(/'/g, "\\'")}';`, `var mdApp_currentCountryCodeName = '${toEn.replace(/'/g, "\\'")}';`);
  return out;
}

function swapButtonBody(body: string, a: Item, b: Item): string {
  return body
    .replace(`<div class="${a.flag.trim()} " >`, `<div class="${b.flag.trim()} " >`)
    .replace(`<div class="${a.flag}" >`, `<div class="${b.flag}" >`)
    .replace(`>${a.name} (${a.currency})</span>`, `>${b.name} (${b.currency})</span>`)
    .replace(`>${a.name}</span>`, `>${b.name}</span>`);
}

/** Money formats of the default market's head -> the market's (pages a market reuses from the default market). */
export function localizeHeadMoney(html: string, market: Market): string {
  if (market.isDefault) return html;
  const g = market.group;
  return html
    .replaceAll("€{{amount_with_comma_separator}} EUR", g.moneyWithCurrencyFormat)
    .replaceAll("€{{amount_with_comma_separator}}", g.moneyFormat)
    .replaceAll("currency: 'EUR'", `currency: '${g.currency}'`);
}
