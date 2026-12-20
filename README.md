# Cherries — reproduction de getfitcherries.com (Next.js + thème Shopify Liquid)

**Démo en ligne : https://hydrowellbico-code.github.io/getfitcherries-demo/**

![Accueil](docs/home.jpg)

> Reproduction réalisée à des fins de portfolio ; la marque « Cherries », les textes, photos et vidéos appartiennent à leurs propriétaires. Ce n'est pas le site officiel : aucun achat n'est possible (paiement, comptes clients et formulaires désactivés), aucune donnée n'est envoyée.

## Ce qui a été fait

Reproduction fidèle d'une boutique Shopify de lingerie (thème **Stiletto 3.2.1** personnalisé, Shopify Markets) en deux livrables :

### 1. Le site en Next.js (`src/`)
- Les pages servent le **balisage original des sections** et exécutent le **JavaScript d'origine du thème** (theme.js et ses chunks, custom.js, product_bra.js, collection_script.js…) : header, menu mobile, recherche rapide, onglets et quick add des grilles, galerie produit, sélecteur de variantes, barre d'ajout collante, accordéons, sliders.
- Derrière, un **mini backend compatible Shopify** écrit en Next.js répond aux appels du thème : panier AJAX (`/cart.js`, `/cart/add.js`, `change`, `update`, `clear`) avec les remises de la boutique (offres Kaching « Buy 2 Get 2 / Buy 3 Get 3 », paliers de récompenses AMP 5 % / 15 %), Section Rendering API (`?section_id=` : tri et filtres de collection, recherche prédictive, produits récemment vus, recommandations), `/products/<handle>.js`.
- **Shopify Markets** : pays → devise, prix et catalogue (11 groupes de marchés, cookie `localization`, sélecteur de pays Orbe).
- Les apps tierces sont reconstruites localement : tiroir panier **AMP** (paliers, upsells), widget d'offres **Kaching Bundles**, swatches **Globo**, avis **Judge.me**, galerie **ProductWiz Rio**, popup **Alia**.
- 123 produits, 31 collections, ~100 pages capturées (accueil, collections, fiches produit, guide des tailles, FAQ, pages légales…).

### 2. Le thème Shopify Liquid installable (`shopify-theme/`)
Thème **Online Store 2.0** qui reproduit le site directement dans Shopify (`CHERRIES-1.0.0.zip`, détails dans [`shopify-theme/README.md`](shopify-theme/README.md)) :
- **59 sections** dont `main-product`, `main-collection`, `main-cart`, `header`, `footer`, `slider-banner`, `bestsellers-carousel`, `collection-tabs-grid`, `image-compare`, `press-slider`, `ss-video-slider`, `ntp-review-video-slider`, `fit-guide-*` (guide des tailles interactif), `calculate-size`, `size-chart-tables`, `judgeme-reviews(-carousel)`, `amp-cart` (tiroir panier), `predictive-search`, `recently-viewed-products`, `order-tracking` ; groupes de sections `header-group`, `footer-group`, `overlay-group`.
- **44 snippets** : cartes produit (`product-item`, badges, quick add), filtres et tri (`filters`, `filter-price`, `filter-sort-list`, `filter-drawer`), `kaching-deal` / `kaching-quantity-deal` (offres groupées), `rio-gallery`, `size-calculator`, `complete-the-look`, `judgeme-*`, `market-geolocation` et `orbe-footer-selector` (marchés), `amp-money`, `amp-upsells-edits`, `pagination`, `quick-view-modal`…
- **43 templates JSON** : 14 templates produit (soutiens-gorge, bundles, maillots, culottes, loungewear, carte cadeau…), 8 templates collection, 12 templates page (FAQ, fit guide, size quiz, affiliation, suivi de commande…), panier, recherche, blog, article, comptes clients.
- `config/settings_schema.json` + `settings_data.json` (réglages = valeurs du site), `layout/theme.liquid`, locale `en.default.json`, et les outils Python de génération / validation dans `shopify-theme/tools/`.
- Les apps de la boutique sont réécrites en code de thème (aucune app requise) : tiroir panier AMP, offres Kaching, Judge.me.

## Stack
Next.js 16 (App Router, rendu serveur), React 19, TypeScript, Shopify Liquid (Online Store 2.0, sections et blocs, templates JSON, metafields), JavaScript du thème Stiletto, Python (scripts de capture / génération du thème).

## Version GitHub Pages
GitHub Pages n'exécute pas de serveur : `static-export/export.mjs` pré-rend le site (marché par défaut Pays-Bas / EUR) à partir de `next start` — toutes les pages, le JSON produit et les fragments de sections demandés par le thème — et `static-export/shim.js` joue le backend dans le navigateur : panier en `localStorage` avec les mêmes réponses `/cart.js` (même logique de remises que `src/lib/cart.ts`), Section Rendering API servie depuis les fragments pré-rendus, paiement et formulaires désactivés.

```bash
npm ci
npm run dev                                   # version complète (serveur), http://localhost:3000
npx next build && npx next start -p 3977      # puis, dans un autre terminal :
npm run export:static                         # -> out/ (site statique)
```

Les données capturées (`src/data/sections`, `src/data/markets`, ~160 Mo) et les médias (`public/`, ~550 Mo) ne sont pas versionnés dans cette branche ; le site complet est publié sur la branche `gh-pages`.
