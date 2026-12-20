# CHERRIES — Shopify Online Store 2.0 theme

Installable reproduction of **getfitcherries.com** (Shopify theme *Stiletto 3.2.1* by Fluorescent, customised by the
store's agency). The theme ships the original Stiletto runtime (`theme.js` ES module + its chunks, `theme.css`,
`theme-deferred.css`) and the store's own assets (`custom.js/css`, `collection_script.js`, `product_bra.js/css`,
`slider-banner.js`, `fit-guide.js`, `custom-size.js`, `free-shipping.js`, the NTP section stylesheets…), and every Liquid
file outputs the markup of the live store. Header, mobile drawer menu, quick search, tabs + quick add of the collection
grids, product gallery / variant picker / sticky add to cart, accordions, sliders and reveal animations therefore behave
like the original, without a build step. The third-party apps of the store are rebuilt as theme code (no app needed):
**AMP cart drawer**, **Kaching Bundles deal picker**, **Judge.me** badges / review widget / reviews carousel.

Package: **`CHERRIES-1.0.0.zip`** (theme folders at the root of the zip). No upload was made to any store.

---

## 1. Install

1. Shopify admin → **Online Store → Themes → Add theme → Upload zip file** → `CHERRIES-1.0.0.zip`.
2. **Content → Files → Upload files**: everything in `../shopify-files/` (143 files, keep the names — templates reference
   them as `shopify://shop_images/<name>`, CSS / custom HTML as `{{ '<name>' | file_url }}`; includes the heading font
   `LibreCaslonCondensed-Regular.otf`).
3. Videos (Shopify-hosted on the live store, local copies in `../public/cdn/shop/videos/c/vp/<id>/`): upload them in
   Content → Files and pick them in the sections listed in `tools/videos.txt` (slider banner video slide = desktop +
   mobile video, review video slider = 5 videos, video sliders = 5 videos each; video settings cannot be pre-filled).
4. Create the catalogue, collections, menus, pages and metafields below, then **Customize** → **Publish**.
5. Store settings: currency **EUR**, money format `€{{amount_with_comma_separator}}` (shows `€29,95`), market
   Netherlands, language English.

## 2. Products and product templates

The 123 products are in `../reference/products.json` (`/products.json` export: options, variants, prices, images).
Assign the product templates (`tools/product-templates.json`):

| Template | Products |
| --- | --- |
| `product` (default) | `24-7-lift-eu`, `date-night-lace-eu`, `office-elegance-eu`, `weekend-charm-racerback-eu` |
| `product.all-you` | `all-you-eu` |
| `product.anytime-seamless` | `anytime-seamless-eu` |
| `product.anytime-strapless` | `anytime-strapless-eu` |
| `product.bra-size-chart` | `24-7-lift-cotton-edition-eu` |
| `product.smooth-silhouette` | `smooth-silhouette-eu` |
| `product.soft-scoop-bralette` | `soft-scoop-bralette` |
| `product.sunday-lounge-plunge-bra` | `sunday-lounge-plunge-bra` |
| `product.bundle` | `all-lift-no-limits-eu`, `anytime-seamless-bundle-eu`, `anytime-strapless-bundle-eu`, `bestseller-bundle-eu`, `cherries-bra-washing-bag`, `date-night-bundle-eu`, `office-elegance-bundle-eu`, `seamless-classy-eu`, `vip-care-kit`, `weekend-confidence-eu` |
| `product.swimwear` | the 9 bikinis (`ava-…`, `bella-…`, `rosa-…`, `bikini-1/2/4`) |
| `product.underwear` | `boy-short`, `classic-thong-copy`, `cotton-string-cu`, `essential-high-waist`, `essential-lace-thong`, `essential-thong`, `high-waisted-thong`, `lace-boyshort`, `lace-string(-copy)`, `lu-underwear` |
| `product.lounge` | `eternal-classic-lounge-set`, `freedom-fit-loungeset`, `lush-lace-set`, `second-skin-lounge-set` |
| `product.shaping-crop-top` / `product.gift-card` | `shaping-crop-top` / `gift-card` |

Every product template has the live blocks in the live order (promo image above the gallery, title, price + promo label
*Buy 2, Get 1 Free*, free shipping, sales points, variant picker with image swatches, *Black Friday Sale: Low Stock*,
size chart popup, bundle deal + Add to Bag + mobile sticky bar, *Free shipping to [country]*, *Complete the look*, sale
announcement, Description + Shipping / Returns & Exchange / Materials / Thoughtfully made tabs), then the live sections
(text block, video slider, image compare, press slider, FAQ rows, recently viewed, custom liquid, Judge.me reviews).

**Product metafields** (Settings → Custom data → Products):

| Namespace.key | Type | Used for | Live values |
| --- | --- | --- | --- |
| `custom.card_badge` | Single line text | Badge on the collection / bestsellers cards | `BESTSELLER` (Office Elegance, 24/7 Lift, Anytime Seamless, Date Night Lace), `NOW TRENDING` (All You, Anytime Strapless, Smooth Silhouette, Weekend Charm, 24/7 Cotton), `NEW` (lounge sets, Soft Scoop, Sunday Lounge, washing bag, VIP care kit), `PERFECT GIFT` (gift card) |
| `custom.card_badge_color` | Color | Badge background | `#c12236`, `#faa600`, `#00bfff` (lounge / bralettes), `#00a103` (washing bag, kit), `#d84c4c` |
| `reviews.rating` / `reviews.rating_count` | Rating / Integer (Shopify standard, also written by Judge.me) | Judge.me-style star badges | Office Elegance 4.85 (848), shaping crop top 4.59 (51), gift card 5.00 (2)… |
| `judgeme.badge` / `judgeme.widget` | written by Judge.me | printed as-is when present (exact Judge.me markup) | |

The promo image badge on cards (`blck-frday-b2g2-collection-banner.png`) shows on products tagged **bras** (Theme
settings → Product cards).

## 3. Collections

Handles used by the templates: `all-products`, `bestsellers`, `push-up`, `lace`, `wireless-push-up`, `strapless`,
`seamless`, `bundles`, `swimwear`, `underwear`, `briefs`, `thongs`, `lace-underwear`, `underwear-bestsellers`, `lounge`,
`1-1` (products customers can choose in the bundle deal), plus every captured collection (`bhs`, `bras`, `sale`,
`new-arrivals`, `gifting-collection`, `office-elegance-wireless-push-up-bra`, `24-7-lift-push-up-bra`,
`date-night-lace-push-up-bra`, `period`, `comfort`, `shaping-crop-top`, …; list in `../reference/collections.json`).

| Collection template | Collections |
| --- | --- |
| `collection.bras` (with the USP cards) | `bhs`, `bras` |
| `collection` (default) | `all`, `bestsellers`, `push-up`, `lace`, `wireless-push-up`, `strapless`, `seamless`, `sale`, `new-arrivals`, `gifting-collection`, the 3 bra collections |
| `collection.bundles` / `collection.lounge` | `bundles` / `lounge` |
| `collection.underwear` / `collection.period` (no USP cards) | `underwear` / `period` |
| `collection.swimwear` | `swimwear` |
| `collection.grid` (Stiletto banner + feature icons + filterable grid) | `briefs`, `thongs`, `comfort`, `lace-underwear`, `underwear-bestsellers`, `shaping-crop-top` |

The default collection page = promo banner, *As seen in* logos, story-icon tabs (one tab per collection) with the USP
cards after the 2nd / 5th / 8th product and the *ADD +* quick add popups, *Loved By 120.000+ Women*, video slider, FAQ
rows and the Judge.me reviews carousel (14 reviews as blocks).

## 4. Menus

| Handle | Links (live) |
| --- | --- |
| `main-menu` | Home `/`, Bras `/collections/bhs`, Underwear `/collections/underwear`, Bundles `/collections/bundles`, Swimwear `/collections/swimwear`, Crop Top `/products/shaping-crop-top`, Loungewear `/collections/lounge`, Fit Guide `/pages/fit-guide`, About Us `/pages/about-us`, Contact `/pages/contact`, FAQ `/pages/faq` |
| `footer` (Company) | Sustainability, Return Policy, Terms of Service, Privacy Policy, Track your order `/apps/parcelpanel`, International Shipping |
| `footer-links` (Links) | Search, FAQ, Shop Bras `/collections/bras`, Shop Bundles, Shop Underwear, About us, Contact |
| `search-suggestions` | Office Elegance Wireless Push-up Bra, 24/7 Lift Push up bra, Date Night Lace Push up bra (collections) |
| `popular-searches` | Push up `/search?q=push+up`, Wireless `/search?q=wireless`, Strapless `/search?q=strapless` |

The mobile drawer menu (6 categories with images + Size Quiz / Fit Guide / About Us / Contact / FAQ / Register / Login
with icons) is made of blocks of the header section.

## 5. Pages and page templates

| Template | Pages |
| --- | --- |
| `page` | about-us, international-shipping, privacy-policy, return-exchange, return-policy, size-charts, terms-of-service |
| `page.faq` / `page.contact` / `page.sustainability` | faq / contact / sustainability |
| `page.fit-guide` | fit-guide (sections *Fit guide hero*, *Fit guide size finder* (`fit-guide.js`), *Size conversion chart*, *Fit guide FAQ*, *Fit guide contact*) |
| `page.bundles` | bundles, data-sharing-opt-out, tracking |
| `page.customer-reviews` | customer-reviews (hero + Judge.me widget with the 50 latest captured reviews as blocks; the home review slider reads its 5-star reviews from this page) |
| `page.size-chart` | loungewear-size-charts-v2, swimwear-size-charts-v3, underwear-size-charts-v3 (size calculator + page content) |
| `page.size-quiz` / `page.track-your-order` / `page.affiliate` | size-quiz / track-your-order / become-a-cherries-affiliate |

Page bodies (size chart tables, policies…) are the page content of the live pages (`../src/data/pages.json` /
`../reference/html/pages__*.html`). The product size chart popup shows the content of the page `size-chart-v2`.

## 6. Rebuilt apps (no app required)

- **Cart drawer (AMP look)** — `sections/amp-cart.liquid` + `assets/amp-cart.js` (overlay group): header + count,
  rewards bar (tiers = blocks: Free Shipping €27.62, 5% OFF €101.28, 15% OFF €184.14 — the live AMP thresholds),
  lines with quantity selector / remove, *Buy more & save!* upsell (washing bag), footer (shipping, savings, subtotal,
  Checkout → `/checkout`, payment icons, *Easy Size Exchanges*). Opens on the header cart icon and after every
  `/cart/add` (fetch or XHR, any script), re-renders through the Section Rendering API, exposes
  `window.AMP_API.OPEN_CART()` (used by the store's *Upsells Edits* script, kept in `snippets/amp-upsells-edits`).
  Stiletto's own quick cart is not used (it was hidden behind AMP on the live store).
- **Kaching Bundles** — `snippets/kaching-deal.liquid` + `assets/kaching-deal.js`, inside the buy buttons of the bra
  templates: ★ BLACK FRIDAY SALE ★, *Buy 1* / *Buy 2 Get 2 Free* (preselected, + Free Washing Bag) / *Buy 3 Get 3 Free*
  (+ washing bag + €20 gift card), per-item price `/Bra`, "Choose" slots (picker = collection `1-1`), Add to Bag adds
  every item + the gifts (`/cart/add.js`, line property `__kaching_bundles`). Deal options are blocks of the product
  section. Create the automatic discounts in Shopify (Buy 2 Get 2 Free on bras, 100 % off the gifts).
- **Judge.me** — star badges on cards / product title (`snippets/judgeme-badge`), review widget (`sections/judgeme-reviews`:
  summary, histogram filter, sort, pagination, Write a review form with a local thank-you), reviews carousel, all
  reviews text (`assets/judgeme-static.js`, Judge.me CSS shipped as `judgeme-shopify-v2.css`).

Not rebuilt (apps): Alia popup, Globo swatches app runtime, Orbe country selector, Weglot, Klaviyo, Parcel Panel tracking
page content (the page keeps the live heading markup).

## 7. Theme settings (defaults = live values)

Colours of the Stiletto `:root` settings, Halant logo / Playfair Display headings (+ *ITC Stepp* custom font file) /
Instrument Sans body, uppercase transforms, product card promo badge, quick add popup badge *2 + 3 FREE* and icons,
search suggestions, social links (Facebook, Instagram), favicon. Section *Custom CSS* of the live store is kept in the
templates (`custom_css`).

## 7b. Markets (country, currency, catalogue)

The live store sells in 112 countries through **Shopify Markets** (same domain, no subfolders): the market of a visitor
is Shopify's `localization` (country) and sets the currency, the prices and the product catalogue. Captured live data:
`../reference/markets/countries.json` (country -> market / currency / rate / money format / catalogue).

**Admin setup required** (Settings → Markets; Settings → Store currency **USD**, the store's base currency):

| Market (catalogue) | Countries | Currency | Prices |
| --- | --- | --- | --- |
| EU (`-eu` products) | NL (primary), AT, BE, BG, HR, CZ, DE, DK, EE, FI, GR, HU, IE, LV, LT, LU, MT, PT, RO, SK, SI, ES, MK, MD, UA, RS, MC, IS | EUR | fixed price list (€29,95 / €69,95…) |
| Switzerland / Sweden / Norway / Poland (`-eu`) | CH / SE / NO / PL | CHF / SEK / NOK / PLN | converted (local currency enabled) |
| France (`-fr`) / Italy (`-it`) | FR / IT | EUR | fixed price list |
| United States (`-us`) | US + every other selector country (Asia, Americas, Africa, Middle East…) | USD | fixed price list ($39.95 / $79.95…) |
| United Kingdom / Canada (`-us`) | GB / CA | GBP / CAD | price lists |
| Australia (`-au`) | AU, NZ | AUD | price list |

Each market gets its **catalogue** (Markets → Catalogs: publish the `-eu`, `-us`, `-fr`, `-it`, `-au` products and the
unsuffixed ones to the matching market) and its **price list**. The theme prints prices with `money` /
`money_with_currency`, so set the money formats per currency as on the live store (Settings → General → Currency
formatting): `€{{amount_with_comma_separator}}`, `${{amount}}`, `£{{amount}}`, `CHF {{amount}}`,
`{{amount_with_space_separator}} kr` (SEK), `{{amount_with_comma_separator}} kr` (NOK), `{{amount_with_comma_separator}} zł`.

**Visitor geolocation** (`snippets/market-geolocation.liquid`, rendered by `layout/theme.liquid`; the live store does it with
the Orbe app): on the first page of a session, unless the visitor already picked a country, it reads Shopify's
`/browsing_context_suggestions.json?country[enabled]=true&currency[enabled]=true`; if the detected country has a market and
differs from `localization.country`, the `localization` form is submitted for it (the page reloads in that market).
A country without a market (e.g. Benin) opens the Orbe modal **"We don’t ship to <country>"** with the country select
(`localization.available_countries`, Shopify flags) and **Shop now** (submits the `localization` form). Modal markup and
styles are Orbe's (`assets/md-app-modal.css` + the store's Orbe settings), image `Cherries_White_Removed_Straps.png`
(in `../shopify-files/`). Closing it keeps it closed for 7 days (`mdApp_cookieModalTime`, as Orbe).

## 8. Validation

```
python -I shopify-theme/check-theme.py shopify-theme          # static checks (exit 1 on error)
python -I shopify-theme/tools/parse_liquid.py                 # parse every Liquid file with python-liquid
python -I shopify-theme/tools/validate_values.py templates/*.json sections/*-group.json   # from shopify-theme/
python -I shopify-theme/tools/render_check.py                 # render-diff against the live capture
```
- `check-theme.py` (adapted from the CHERRY theme): Liquid tag balance, schema JSON, setting / block labels ≤ 70 chars,
  section / block names ≤ 25 chars, `theme_author` ≤ 25 chars, block ids not starting with `-`, `url` defaults only
  `/collections` or `/collections/all`, select / range defaults, file sizes ≤ 256 KB, render / section targets, template
  and section-group types, settings and block types, translation keys, `asset_url` targets, no Liquid in JSON outside
  `liquid` settings, `settings_data.json` ids.
- `render_check.py` renders the home sections (story menu, why Cherries, top categories, FAQ rows), FAQ page rich text
  and rows, announcement bar, collection promo banner, headline and press logos with mocked Shopify filters and the
  generated settings: **100 %** identical markup tokens versus the live HTML (Shopify's section wrapper, image URLs and
  sizes ignored).

Templates and section groups are generated from the capture: `python -I shopify-theme/tools/make_templates.py`
(texts, links, images, colours and custom CSS = live values), `tools/make_files.py` (CSS file URLs → `file_url`, copy
of `shopify-files/`), `tools/make_config.py` (settings schema / data, locale).

## 9. Approximations / notes

- Markup the capture does not contain is written with Stiletto classes: classic customer account pages (the live store
  uses Shopify's new customer accounts), cart page with items, 404, password, article, store availability.
- Section ids differ from the live store (`template--…__<key>`) but the template keys are the live ones.
- The agency's one-off blocks are real sections with settings and blocks (no raw-HTML settings): fit guide sections,
  *Size chart tables* (bundles / fit guide pages, one block per table, per-country tables), *Image banner with button*
  (size quiz, True Fit button), *Page heading* + *Order tracking* (track your order, look of the Wonderment app; the form
  opens the customer account), *Apps* (affiliate page, app block area).
- The collection quick add popups are printed once per card (the live page printed 54 for 58 cards).
- The Kaching "Choose" picker is a simple list of the deal collection (the app's modal had search / sort).
- `api.country.is` (free shipping country line) and Google Fonts / jsDelivr (Swiper, vanilla-lazyload) / cdnjs (Font
  Awesome) are loaded like on the live store.

## 10. Rework 2026-11-16 (phone rendering + theme editor)

Compared section by section with the clone / captures at 390 and 1440 (texts, fonts, colours, positions, images):
- Missing template content restored: collection.grid banner image + 3 feature icons; single tabs of collection.bundles /
  collection.lounge (grids were empty), the 2 swimwear tabs; Judge.me carousels: each page's own reviews, runtime title
  "Let Cherries customers speak for us", item-step autoslide / title + body clamps / shop reviews without product line;
  customer reviews page titles / products; calculator heading; Measuring Guide images (rich text *Image* block);
  customer reviews hero mobile image + 3 badges (image hero *Mobile image* + *Image* blocks); gift card payment icons
  (product *Image* block); swimwear *Second item offer* block (Prime Deals, Buy 1 Get 1 50% OFF); size chart page title.
- Section custom CSS of the live store added where missing (promo banners, tabs grids, product main sections, reviews hero).
- USP cards only on bhs / bras (`collection.bras`) and underwear (not period): live templates.
- Swimwear collection hides the card colour swatches (tabs grid setting), empty Judge.me widget as on the live page.
- Judge.me: legacy `shopify_v2` stylesheet only in `<noscript>` (as live), widget_v3 CSS + the shop's runtime settings
  CSS where a widget is shown, BOM removed from the concatenated CSS (first rule was dropped: histogram counts too big).
- Kaching app CSS loaded after the store's kaching-bundles.css (as the app appends it), cart page *Remove* = button.
- Quick search: 3 products as the live predictive search, catalogue collections only (`search_collection_prefix`).
