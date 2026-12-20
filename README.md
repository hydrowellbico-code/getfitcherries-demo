# Cherries — rebuild of getfitcherries.com (Next.js + Shopify Liquid theme)

**Live demo: https://hydrowellbico-code.github.io/getfitcherries-demo/**

![Home](docs/home.jpg)

> Rebuilt for portfolio purposes only; the brand and its content belong to their respective owners (brand "Cherries", texts, photos and videos). This is not the official site: no purchase is possible (checkout, customer accounts and forms are disabled) and no data is sent.

## What was done

Faithful rebuild of a Shopify lingerie store (customized **Stiletto 3.2.1** theme, Shopify Markets) delivered in two parts:

### 1. The Next.js site (`src/`)
- The pages serve the **original section markup** and run the theme's **original JavaScript** (theme.js and its chunks, custom.js, product_bra.js, collection_script.js…): header, mobile menu, quick search, grid tabs and quick add, product gallery, variant picker, sticky add-to-cart bar, accordions, sliders.
- Behind it, a **Shopify-compatible mini backend** written in Next.js answers the theme's calls: AJAX cart (`/cart.js`, `/cart/add.js`, `change`, `update`, `clear`) with the store's discounts (Kaching "Buy 2 Get 2 / Buy 3 Get 3" offers, AMP reward tiers at 5% / 15%), Section Rendering API (`?section_id=`: collection sorting and filters, predictive search, recently viewed products, recommendations), `/products/<handle>.js`.
- **Shopify Markets**: country → currency, prices and catalog (11 market groups, `localization` cookie, Orbe country selector).
- Third-party apps are rebuilt locally: **AMP** cart drawer (tiers, upsells), **Kaching Bundles** offer widget, **Globo** swatches, **Judge.me** reviews, **ProductWiz Rio** gallery, **Alia** popup.
- 123 products, 31 collections, ~100 captured pages (home, collections, product pages, size guide, FAQ, legal pages…).

### 2. The installable Shopify Liquid theme (`shopify-theme/`)
An **Online Store 2.0** theme that reproduces the site directly in Shopify (`CHERRIES-1.0.0.zip`, details in [`shopify-theme/README.md`](shopify-theme/README.md)):
- **59 sections** including `main-product`, `main-collection`, `main-cart`, `header`, `footer`, `slider-banner`, `bestsellers-carousel`, `collection-tabs-grid`, `image-compare`, `press-slider`, `ss-video-slider`, `ntp-review-video-slider`, `fit-guide-*` (interactive size guide), `calculate-size`, `size-chart-tables`, `judgeme-reviews(-carousel)`, `amp-cart` (cart drawer), `predictive-search`, `recently-viewed-products`, `order-tracking`; section groups `header-group`, `footer-group`, `overlay-group`.
- **44 snippets**: product cards (`product-item`, badges, quick add), filters and sorting (`filters`, `filter-price`, `filter-sort-list`, `filter-drawer`), `kaching-deal` / `kaching-quantity-deal` (bundle offers), `rio-gallery`, `size-calculator`, `complete-the-look`, `judgeme-*`, `market-geolocation` and `orbe-footer-selector` (markets), `amp-money`, `amp-upsells-edits`, `pagination`, `quick-view-modal`…
- **43 JSON templates**: 14 product templates (bras, bundles, swimwear, panties, loungewear, gift card…), 8 collection templates, 12 page templates (FAQ, fit guide, size quiz, affiliate program, order tracking…), cart, search, blog, article, customer accounts.
- `config/settings_schema.json` + `settings_data.json` (settings = the site's values), `layout/theme.liquid`, `en.default.json` locale, and the Python generation / validation tools in `shopify-theme/tools/`.
- The store's apps are rewritten as theme code (no app required): AMP cart drawer, Kaching offers, Judge.me.

## Stack
Next.js 16 (App Router, server rendering), React 19, TypeScript, Shopify Liquid (Online Store 2.0, sections and blocks, JSON templates, metafields), Stiletto theme JavaScript, Python (capture / theme generation scripts).

## GitHub Pages version
GitHub Pages doesn't run a server: `static-export/export.mjs` pre-renders the site (default market Netherlands / EUR) from `next start` — all the pages, the product JSON and the section fragments requested by the theme — and `static-export/shim.js` plays the backend in the browser: cart in `localStorage` with the same `/cart.js` responses (same discount logic as `src/lib/cart.ts`), Section Rendering API served from the pre-rendered fragments, checkout and forms disabled.

```bash
npm ci
npm run dev                                   # full version (server), http://localhost:3000
npx next build && npx next start -p 3977      # then, in another terminal:
npm run export:static                         # -> out/ (static site)
```

The captured data (`src/data/sections`, `src/data/markets`, ~160 MB) and the media (`public/`, ~550 MB) are not versioned in this branch; the complete site is published on the `gh-pages` branch.
