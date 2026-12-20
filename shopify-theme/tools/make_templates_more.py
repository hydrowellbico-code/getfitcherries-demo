"""Collection, product and page templates (called by make_templates.py)."""
import html as htmllib
import json
import os
import re

M = None  # make_templates module (helpers)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGES = json.load(open(os.path.join(ROOT, 'src', 'data', 'pages.json'), encoding='utf8'))
PRODUCTS = {p['id']: p for p in json.load(open(os.path.join(ROOT, 'reference', 'products.json'), encoding='utf8'))['products']}
HANDLES = {p['handle']: p for p in PRODUCTS.values()}


def secs(page):
    return [s['type'] for s in PAGES[page]['sections'] if not s.get('group')]


# ---------------------------------------------------------------- collections

def promo_banner(page, suffix):
    s = M.sec(page, suffix)
    bg = re.findall(r"background-image: url\('([^']+)'\)", s)
    feats = re.findall(r'<div>\s*<img loading="lazy" src="([^"]+)">\s*<h4>(.*?)</h4>', s, re.S)
    top = M.first(r'collection-banner_label-inner_line top">(.*?)</span>', s)
    label = M.first(r'collection-banner_label-inner_line bottom">(.*?)</span>', s) if top else M.first(r'<p class="collection-banner_label">\s*<span>(.*?)</span>', s)
    footer = M.first(r'<p class="collection-banner_footer">\s*<span>(.*?)</span>', s)
    return M.section('collection-promo-banner', {
        'label_top': top, 'label': label, 'label_border': M.img(M.first(r'class="collection-banner_border" loading="lazy" src="([^"]+)"', s)),
        'headline': M.first(r'<p class="collection-banner_headline[^"]*">(.*?)</p>', s), 'offer': M.first(r'<div class="collection-banner_offer[^"]*">(.*?)</div>\s*<p class="collection-banner_text', s),
        'text': M.first(r'<p class="collection-banner_text[^"]*">(.*?)</p>', s), 'narrower': 'collection-banner_headline narrower' in s,
        'footer': footer, 'footer_icon': M.img(M.first(r'<p class="collection-banner_footer">.*?<img src="([^"]+)"', s)) if footer else None,
        'image': M.img(bg[0]) if bg else None, 'image_mobile': M.img(bg[1]) if len(bg) > 1 else None},
        [('feature_%d' % i, M.block('feature', {'icon': M.img(a), 'title': htmllib.unescape(b)})) for i, (a, b) in enumerate(feats)])


def press_logos(page, suffix):
    s = M.sec(page, suffix)
    logos = re.findall(r'<img src="([^"]+)" alt="logo" class="press_logo"', s)
    unique = []
    for l in logos:
        if l in unique:
            break
        unique.append(l)
    return M.section('press-logos', {'title': M.text(M.first(r'<h3 class="title_wrap">(.*?)</h3>', s)), 'repeat': len(logos) // max(1, len(unique)),
                                     'speed': M.num(M.first(r'animation: logo_scroll (\d+)s', s)), 'color_background': M.first(r'section_holder \{[^}]*background: (#[0-9a-fA-F]+)', s)},
                     [('logo_%d' % i, M.block('logo', {'logo': M.img(u)})) for i, u in enumerate(unique)])


def tabs_grid(page, suffix):
    s = M.sec(page, suffix)
    nav = re.findall(r'<div class="collections-grid-nav_block[^"]*" data-id="([^"]+)" >(.*?)<p>(.*?)</p>', s, re.S)
    grids = dict(re.findall(r'data-id="([^"]+)"\s+data-collection="([^"]*)"', s))
    blocks = []
    for bid, body, label in nav:
        icon = M.first(r'<img\s+src="([^"]+)"', body)
        blocks.append((bid, M.block('tab', {'label': htmllib.unescape(label), 'icon': M.img(icon) if icon else None, 'collection': grids.get(bid)})))
    first_grid = s[s.find('data-collection="'):]
    first_grid = first_grid[:first_grid.find('<div\n              class="collection-grid ', 10) if '<div\n              class="collection-grid ' in first_grid[10:] else len(first_grid)]
    usps = re.findall(r'<div class="collection-usp-card">(.*?)</picture>', first_grid, re.S)
    for i, u in enumerate(usps):
        blocks.append(('usp_%d' % i, M.block('usp', {
            'subtitle': M.text(M.first(r'<p class="collection-usp-card__subtitle">(.*?)</p>', u) or ''),
            'title': htmllib.unescape(M.first(r'<span class="collection-usp-card__title-text">(.*?)</span>', u) or ''),
            'title_underline': M.text(M.first(r'collection-usp-card__title-underline-inner">(.*?)</span>', u) or ''),
            'title_size': M.first(r'--desktop-title-font-size: ([^;"]+);', u),
            'description': M.text(M.first(r'<p class="collection-usp-card__description">(.*?)</p>', u) or ''),
            'image': M.img(M.first(r'<img src="([^"]+)"', u)), 'image_mobile': M.img(M.first(r'<source\s+media="\(max-width: 678px\)"\s+srcset="\s*(\S+)', u)),
            'image_bottom': M.num(M.first(r'--desktop-image-bottom: (-?\d+)px', u))})))
    return M.section('collection-tabs-grid', {'story_icons': 'story-icons-enabled' in s, 'products_per_tab': 50, 'quick_add': 'collection-grid-card__quickadd' in s}, blocks)


def headline(page, suffix):
    s = M.sec(page, suffix)
    return M.section('collection-headline', {'image': M.img(M.first(r'<img src="([^"]+)"', s)), 'headline': M.text(M.first(r'<h3 class="section_headline">(.*?)</h3>', s))})


def video_slider(page, suffix):
    s = M.sec(page, suffix)
    vids = re.findall(r'<video data-src="([^"]+)"', s)
    unique = []
    for v in vids:
        if v in unique:
            break
        unique.append(v)
    for i, v in enumerate(unique):
        M.VIDEOS.append((page + ' / video slider / video_%d' % i, v))
    return M.section('ss-video-slider', {'color_background': M.first(r'background-color:(#[0-9a-fA-F]+); background-image', s), 'repeat': len(vids) // max(1, len(unique)),
                                         'padding_top': M.num(M.first(r'-settings \{[^}]*padding-top: (\d+)px', s)), 'padding_bottom': M.num(M.first(r'-settings \{[^}]*padding-bottom: (\d+)px', s))},
                     [('video_%d' % i, M.block('video', {})) for i in range(len(unique))])


def reviews_carousel(page, suffix):
    s = M.sec(page, suffix)
    items = re.findall(r"<div class='jdgm-carousel-item ' data-review-id='[^']*'>(.*?)</a>  </div>", s, re.S)
    blocks = []
    for i, it in enumerate(items):
        blocks.append(('review_%d' % i, M.block('review', {
            'rating': len(re.findall(r'jdgm--on', M.first(r"jdgm-carousel-item__review-rating'[^>]*>(.*?)</div>", it) or '')) or 5,
            'title': htmllib.unescape(M.first(r"jdgm-carousel-item__review-title'>(.*?)</div>", it) or ''),
            'body': (M.first(r"jdgm-carousel-item__review-body'>(.*?)</div>", it) or '').strip(),
            'author': M.text(M.first(r"jdgm-carousel-item__reviewer-name jdgm-ellipsis'>(.*?)</div>", it) or ''),
            'date': M.first(r"data-time='([^']*)'", it), 'product_url': M.first(r"href='([^']*)'", it),
            'product_title': M.text(M.first(r"jdgm-carousel-item__product-title jdgm-ellipsis'>(.*?)</div>", it) or '')})))
    return M.section('judgeme-reviews-carousel', {'title': M.text(M.first(r"<h2 class='jdgm-carousel-title'>(.*?)</h2>", s)), 'rating': '4.78', 'count': 7561, 'shop_count': 152}, blocks)


def stiletto_collection_banner(page, suffix):
    s = M.sec(page, suffix)
    return M.section('collection-banner', {'text_position': M.first(r'collection-banner--text-(left|center|right)', s),
                                          'text_position_mobile': M.first(r'collection-banner--text-mobile-(left|center|right)', s),
                                          'color_text': M.css_var('color-text', s), 'overlay_opacity': int(float(M.css_var('overlay-opacity', s)) * 100)})


def feature_icons(page, suffix):
    s = M.sec(page, suffix)
    body = s[s.find('feature-body-'):s.find('feature-slider-', s.find('feature-body-'))]
    items = re.findall(r'<img src="([^"]+)" alt="" loading="lazy">.*?<div class="feature-heading-[^"]*">\s*(.*?)\s*</div>', body, re.S)
    return M.section('feature-icons', {'color_background': M.first(r'background-color:(#[0-9a-fA-F]+); background-image', s)},
                     [('feature_%d' % i, M.block('feature', {'icon': M.img(a), 'heading': b})) for i, (a, b) in enumerate(items)])


def collection_templates():
    builders = {'banner': promo_banner, 'press': press_logos, 'collection': tabs_grid, 'headline': headline}
    variants = {'collection': 'collections__bhs', 'collection.bundles': 'collections__bundles', 'collection.lounge': 'collections__lounge',
                'collection.underwear': 'collections__underwear', 'collection.swimwear': 'collections__swimwear'}
    for name, page in variants.items():
        out = []
        for key in secs(page):
            if key in builders:
                out.append((key, builders[key](page, key)))
            elif key.startswith('ss_video_slider'):
                out.append((key, video_slider(page, key)))
            elif key.startswith('collapsible_row_list'):
                out.append((key, M.collapsible(page, key)))
            elif key == 'reviews':
                out.append((key, M.section('judgeme-reviews', {'layout': 'plain', 'title': 'Customer Reviews'})))
            else:
                out.append((key, reviews_carousel(page, key)))
        M.write('templates/%s.json' % name, M.template(out))
    page = 'collections__briefs'
    M.write('templates/collection.grid.json', M.template([
        ('banner', stiletto_collection_banner(page, 'banner')),
        ('feature_section_bUJFed', feature_icons(page, 'feature_section_bUJFed')),
        ('product-grid', M.section('main-collection', {'per_page': 16, 'columns_desktop': 4, 'columns_mobile': 2})),
    ]))


# ---------------------------------------------------------------- products

def main_product(page):
    s = M.sec(page, 'main')
    blocks = []
    left = M.first(r'<div class="product_left-badge">\s*<img src="([^"]+)"', s)
    blocks.append(('rating_badge', M.block('rating_badge', {})))
    blocks.append(('header', M.block('header', {})))
    if 'class="product__price-and-ratings' in s:
        blocks.append(('price', M.block('price', {
            'divider': 'product__price-and-ratings product__block--with-divider' in s,
            'discount_text': M.text(M.first(r'<div id="product-price-discount-text"[^>]*>\s*<span>(.*?)</span>', s) or ''),
            'discount_color': M.first(r'id="product-price-discount-text" style="color: (#\w+)', s),
            'discount_background': M.first(r'id="product-price-discount-text" style="[^"]*background-color: (#\w+)', s)})))
    if 'shipping-info-wrapper' in s:
        blocks.append(('free_shipping', M.block('free_shipping', {'color': M.first(r'--free-shipping-color: (#\w+)', s)})))
    if 'class="sales-points"' in s:
        sp = s[s.find('class="sales-points"'):]
        sp = sp[:sp.find('globo-product-groups-detail')]
        points = [htmllib.unescape(p) for p in re.findall(r'<span><strong>(.*?)</strong></span>', sp)]
        blocks.append(('sales_points', M.block('sales_points', {'icon': M.img(M.first(r'class="selluxe-icon-image" src="([^"]+)"', sp)), 'points': '\n'.join(points),
                                                               'color': M.first(r'style="color:(#\w+)" class="selluxe-text-container"', sp)})))
    blocks.append(('variant_picker', M.block('variant_picker', {})))
    if 'id="product-stock-alert"' in s:
        blocks.append(('stock_alert', M.block('stock_alert', {'text': M.text(M.first(r'<span class="green-text">(.*?)</span>', s)),
                                                             'dot_color': M.first(r'\.green-dot \{\s*background: (#\w+)', s)})))
    if 'class="size-chart"' in s:
        sc = s[s.find('class="size-calculator-block"'):]
        blocks.append(('size_chart_modal_H8MYmc', M.block('size_chart', {
            'icon': M.img(M.first(r'product__information-popup-custom-icon.*?src="([^"]+)"', sc)),
            'label': M.text(M.first(r'<!-- Link text -->(.*?)</a>', sc) or ''), 'heading': M.text(M.first(r'<h2 class="ff-heading fs-heading-2-base">(.*?)</h2>', sc)),
            'show_calculator': 'sizing-calculator' in sc, 'page': (M.first(r'href="/pages/([^"]+)"', sc) or '')})))
    blocks.append(('buy_buttons', M.block('buy_buttons', {'button_label': M.text(M.first(r'<span data-add-to-cart-text>(.*?)</span>', s)),
                                                         'show_bundle_deal': page in BUNDLE_DEAL_PAGES, 'sticky_mobile': 'new-sticky-container"' in s})))
    if 'product_form-shipping-widget' in s:
        blocks.append(('shipping_widget', M.block('shipping_widget', {'text': 'Free shipping to'})))
    if 'class="ctl-module"' in s:
        blocks.append(('complete_the_look_CP7LXm', M.block('complete_the_look', {'heading': M.text(M.first(r'<h2 class="ctl-heading">(.*?)</h2>', s)),
                                                                             'product': M.first(r'data-ctl-block data-handle="([^"]+)"', s)})))
    sa = re.search(r'<div class="(selluxe_sale_announcement_\w+)--custom-container">.*?<h1>(.*?)</h1>\s*<span>(.*?)</span>', s, re.S)
    if sa:
        blocks.append((sa.group(1), M.block('sale_announcement', {'heading': M.text(sa.group(2)), 'text': M.text(sa.group(3)),
                                                                   'background': M.first(r'--custom-container \{\s*background: (#\w+)', s),
                                                                   'color': M.first(r'--custom-container \{[^}]*?\bcolor: (#\w+)', s)})))
    if 'class="product__description' in s:
        blocks.append(('description', M.block('description', {})))
    desk = s[s.find('left-side-blocks for-desktop'):s.find('product__details product__primary-right')]
    accs = re.findall(r'<h3 class="ff-heading fs-heading-5-base">\s*(.*?)\s*</h3>.*?id="accordion-content-([\w-]+)"\s*>\s*(.*?)\s*</div>\s*</div>\s*</div>', desk, re.S)
    show_desc = False
    for i, (head, cid, content) in enumerate(accs):
        if cid == 'description':
            show_desc = True
            continue
        blocks.append(('collapsible_tab_%d' % i, M.block('collapsible_tab', {'heading': htmllib.unescape(head), 'content': content.strip()})))
    if page in BUNDLE_DEAL_PAGES:
        blocks += DEAL_BARS
    return M.section('main-product', {'left_badge': M.img(left) if left else None, 'show_description_tab': show_desc, 'description_open': True,
                                      'hide_sizekick': '#sizekickWidget' in s, 'deal_title': '★ BLACK FRIDAY SALE ★', 'deal_unit_label': '/Bra',
                                      'deal_collection': '1-1', 'deal_choose_image': M.img('Kaching-Bundles-Google_Gemini_Generated_Image_300x300.png'),
                                      'deal_badge_image': M.img('BFCM_Kaching_300x300.png')}, blocks)


def deal_bars():
    d = json.load(open(os.path.join(ROOT, 'reference', 'states', 'pdp-rendered.json'), encoding='utf8'))
    cfg = json.loads(re.search(r'<script class="kaching-bundles-deal-block-settings"[^>]*>(.*?)</script>', d['kaching'][1], re.S).group(1))
    out = []
    for bar in cfg['dealBars']:
        gifts = [(PRODUCTS.get(int(g['productGID'].split('/')[-1]), {}).get('handle'), g['text']) for g in bar['freeGifts']]
        st = {'title': bar['title'], 'subtitle': bar['subtitle'], 'buy': bar.get('buyQuantity') or bar.get('quantity') or 1, 'get': bar.get('getQuantity') or 0,
              'preselected': bar['id'] == cfg['preselectedDealBarId'], 'badge_text': bar['badgeText'].replace('{{new_total}}', '[total]') if bar['badgeText'] else None,
              'badge_size': 55 if bar['badgeText'] and 'total' in bar['badgeText'] else 65}
        for i, (handle, gift_text) in enumerate(gifts[:2]):
            st['gift_%d' % (i + 1)] = handle
            st['gift_%d_text' % (i + 1)] = gift_text
        if not gifts:
            st['gift_1_text'] = None
        out.append(('deal_' + bar['id'].split('-')[0], M.block('deal_bar', st)))
    return out


def text_block(page, suffix):
    s = M.sec(page, suffix)
    items = re.findall(r'\.countdown-banner-richtext-[^{]*-(\w+) \{\s*font-size: (\d+)px;.*?font-size: (\d+)px;.*?color: (#\w+);.*?>\s*(.*?)\s*</div>', s, re.S)
    return M.section('ss-text-block', {'color_background': M.first(r'<div style="background-color:(#\w+);">', s)},
                     [(bid, M.block('text', {'font_size_mobile': int(a), 'font_size': int(b), 'color': c, 'text': t})) for bid, a, b, c, t in items])


def image_compare(page, suffix):
    s = M.sec(page, suffix)
    imgs = re.findall(r'class="image__img"\s+loading="lazy"\s+width="\d+"\s+height="\d+"\s+src="([^"]+)"', s)
    labels = re.findall(r'section-blocks__text">\s*(.*?)\s*</div>', s, re.S)
    ops = re.findall(r'--overlay-opacity: ([\d.]+);', s)
    return M.section('image-compare', {'heading': M.text(M.first(r'section-introduction__heading">(.*?)</h2>', s) or ''),
                                       'image_before': M.img(imgs[0]), 'image_after': M.img(imgs[1]), 'label_before': labels[0], 'label_after': labels[1],
                                       'overlay_before': int(float(ops[0]) * 100), 'overlay_after': int(float(ops[1]) * 100),
                                       'image_max_width': M.num(M.css_var('image-max-width', s))})


def press_slider(page, suffix):
    s = M.sec(page, suffix)
    logos = re.findall(r'<img\s+src="([^"]+)"\s+alt="logo"', s)
    unique = []
    for l in logos:
        if l in unique:
            break
        unique.append(l)
    return M.section('press-slider', {'title': M.text(M.first(r'<p>(.*?)</p>', s)), 'repeat': len(logos) // max(1, len(unique)),
                                      'color_background': M.first(r'background-color: (#\w+);', s)},
                     [('logo_%d' % i, M.block('logo', {'logo': M.img(u)})) for i, u in enumerate(unique)])


def featured_grid(page, suffix):
    s = M.sec(page, suffix)
    return M.section('featured-collection-grid', {'heading': M.text(M.first(r'featured-collection-grid__heading[^>]*>(.*?)</h2>', s)),
                                                  'collection': M.first(r'href="/collections/([^"]+)"', s), 'button_label': M.text(M.first(r'<span>(.*?)</span>\s*</a>', s)),
                                                  'products_to_show': len(re.findall(r'featured-collection-grid__product carousel_slide', s)), 'per_view': 5, 'mobile_per_view': 2},
                     css=M.custom_css(s))


def product_section(page, key):
    if key == 'main':
        return main_product(page)
    if key.startswith('ss_text_block'):
        return text_block(page, key)
    if key.startswith('ss_video_slider'):
        return video_slider(page, key)
    if key.startswith('image_compare'):
        return image_compare(page, key)
    if key.startswith('selluxe_also_in'):
        return press_slider(page, key)
    if key.startswith('collapsible_row_list'):
        return M.collapsible(page, key)
    if key == 'recently-viewed-products':
        s = M.sec(page, key)
        return M.section('recently-viewed-products', {'heading': M.text(M.first(r'recently-viewed-products__heading[^>]*>(.*?)</h2>', s))})
    if key.startswith('custom_liquid'):
        s = M.sec(page, key)
        return M.section('custom-liquid', {'custom_liquid': M.first(r'section--vertical-padding-none\s*"\s*>\s*(.*?)\s*</div>\s*</section>', s)})
    if key.startswith('featured_collection_grid'):
        return featured_grid(page, key)
    if key == 'recommendations':
        return M.section('judgeme-reviews', {'layout': 'plain', 'title': 'Customer Reviews'})
    s = M.sec(page, key)
    return M.section('judgeme-reviews', {'layout': 'apps', 'padding': M.first(r'section--vertical-padding-([\w-]+)', s), 'title': 'Customer Reviews'})


BUNDLE_DEAL_PAGES = set()
DEAL_BARS = []
PRODUCT_TEMPLATES = {}
FRIENDLY = {'boy-short': 'underwear', 'all-lift-no-limits': 'bundle', 'ava-lift-up-bikini-top-and-bottom': 'swimwear', 'ava-lift-up-bikini-top-and-bottom-copy': 'swimwear',
            'eternal-classic-lounge-set': 'lounge', '24-7-lift-cotton-edition': 'bra-size-chart'}


def product_templates():
    groups = {}
    for key, page in PAGES.items():
        if not key.startswith('products__'):
            continue
        h = M.sec(key, 'main')
        sig = (tuple(secs(key)), 'class="size-chart"' in h, 'ctl-module' in h, 'selluxe_sale_announcement' in h, 'product_left-badge' in h,
               'class="sales-points"' in h, 'product__description' in h)
        groups.setdefault(sig, []).append(key)
    ordered = sorted(groups.values(), key=len, reverse=True)
    for pages in ordered:
        first_page = pages[0]
        handle = first_page.split('__', 1)[1]
        tags = HANDLES.get(handle, {}).get('tags', [])
        if 'bras' in tags:
            BUNDLE_DEAL_PAGES.update(pages)
    DEAL_BARS.extend(deal_bars())
    used = set()
    for i, pages in enumerate(ordered):
        first_page = pages[0]
        handle = first_page.split('__', 1)[1]
        short = re.sub(r'-(eu|copy)$', '', handle)
        name = 'product' if any(x.endswith('__office-elegance-eu') for x in pages) else 'product.' + FRIENDLY.get(short, short)
        while name in used:
            name += '-2'
        used.add(name)
        M.write('templates/%s.json' % name, M.template([(k, product_section(first_page, k)) for k in secs(first_page)]))
        for p in pages:
            PRODUCT_TEMPLATES[p.split('__', 1)[1]] = name


# ---------------------------------------------------------------- pages

def rich_text(page, suffix):
    s = M.sec(page, suffix)
    inner = s[s.find('rich-text__inner'):]
    blocks = []
    for i, m in enumerate(re.finditer(r'<h2 class="rich-text__heading ff-heading fs-heading-(\d)-base[^"]*">\s*(.*?)\s*</h2>|<div class="section-blocks__spacer" style="height: (\d+)px"></div>|<div class="rich-text__text[^"]*">\s*(.*?)\s*</div>|<a\s+href="([^"]*)"\s+class="\s*btn\s+btn--(\w+)"\s*>\s*<span>(.*?)</span>', inner, re.S)):
        if m.group(1):
            blocks.append(('heading_%d' % i, M.block('heading', {'heading': htmllib.unescape(m.group(2)), 'size': m.group(1)})))
        elif m.group(3):
            blocks.append(('spacer_%d' % i, M.block('spacer', {'height': int(m.group(3))})))
        elif m.group(4) is not None:
            blocks.append(('text_%d' % i, M.block('text', {'text': m.group(4)})))
        else:
            blocks.append(('button_%d' % i, M.block('button', {'link': M.rel(m.group(5)), 'style': m.group(6), 'label': M.text(m.group(7))})))
    return M.section('rich-text', {'color_background': M.first(r'\.rich-text-background \{\s*background: (#\w+);', s),
                                   'content_width': M.num(M.css_var('content-width', s)), 'alignment': M.css_var('content-alignment', s),
                                   'padding': M.first(r'section--vertical-padding-([\w-]+)', s)}, blocks, M.custom_css(s))


def contact_form(page, suffix):
    s = M.sec(page, suffix)
    fields = re.findall(r'<div\s+class="\s*contact-form__input-wrapper\s+animation--item\s*(contact-form__item--full-width)?\s*"\s*>\s*<label for="[^"]*">\s*(.*?)\s*(<span aria-hidden="true">\*</span>)?\s*</label>\s*<(input|textarea)([^>]*)>', s, re.S)
    blocks = []
    for i, (full, label, req, tag, attrs) in enumerate(fields):
        kind = 'email' if 'type="email"' in attrs else ('textarea' if tag == 'textarea' else 'text')
        st = {'label': M.text(label), 'is_required': bool(req), 'full_width': bool(full)}
        if kind == 'textarea':
            st['placeholder'] = M.first(r'placeholder="([^"]*)"', attrs)
        blocks.append(('%s_%d' % (kind, i), M.block(kind, st)))
    return M.section('contact-form', {'heading': M.text(M.first(r'contact-form__heading[^>]*>(.*?)</h2>', s)),
                                      'text': (M.first(r'<div class="contact-form__text[^"]*">\s*(.*?)\s*</div>', s) or '').strip(),
                                      'button_label': M.text(M.first(r'contact-form__button--full-width\s*"\s*>(.*?)</button>', s)),
                                      'content_width': M.num(M.css_var('content-width', s))}, blocks)


def image_hero(page, suffix):
    s = M.sec(page, suffix)
    blocks = []
    head = M.first(r'image-hero__text-container-heading[^>]*>\s*(.*?)\s*</h2>', s)
    if head:
        blocks.append(('heading', M.block('heading', {'heading': htmllib.unescape(head)})))
    txt = M.first(r'image-hero__text-container-text[^>]*>\s*(.*?)\s*</div>', s)
    if txt:
        blocks.append(('text', M.block('text', {'text': txt})))
    return M.section('image-hero', {'image': M.img(M.first(r'class="image__img"\s+fetchpriority="high"\s+width="\d+"\s+height="\d+"\s+src="([^"]+)"', s)),
                                    'height': M.num(M.css_var('custom-height', s)), 'height_mobile': M.num(M.css_var('custom-height-mobile', s)),
                                    'overlay_opacity': int(round(float(M.css_var('overlay-opacity', s)) * 100)), 'color_text': M.css_var('color-text', s)}, blocks)


def image_with_text(page, suffix):
    s = M.sec(page, suffix)
    blocks = []
    head = M.first(r'image-with-text__text-container-heading[^>]*>\s*(.*?)\s*</h2>', s)
    if head:
        blocks.append(('heading', M.block('heading', {'heading': htmllib.unescape(head)})))
    txt = M.first(r'image-with-text__text-container-text[^>]*>\s*(.*?)\s*</div>', s)
    if txt:
        blocks.append(('text', M.block('text', {'text': txt})))
    return M.section('image-with-text', {'image': M.img(M.first(r'class="image__img"\s+loading="lazy"\s+width="\d+"\s+height="\d+"\s+src="([^"]+)"', s)),
                                         'image_position': M.first(r'image-with-text--image-(left|right)', s), 'divider': M.first(r'section--divider-(\w+)', s),
                                         'padding': M.first(r'section--vertical-padding-([\w-]+)', s)}, blocks)


def quote(page, suffix):
    s = M.sec(page, suffix)
    items = re.findall(r'<h4 class="quote__item-text[^"]*">\s*<span>(.*?)</span>\s*</h4>.*?<span>(.*?)</span>', s, re.S)
    return M.section('quote', {'heading': M.text(M.first(r'<h1 class="review-heading">(.*?)</h1>', s)), 'star_color': M.first(r'\.reviews-stars \.star \{[^}]*color: (#\w+)', s),
                               'autoplay': True, 'autoplay_delay': 7},
                     [('quote_%d' % i, M.block('quote', {'quote': q, 'author': M.text(a)})) for i, (q, a) in enumerate(items)])


def customer_reviews(page, suffix):
    s = M.sec(page, suffix)
    revs = re.findall(r"<div class='jdgm-rev jdgm-divider-top'(.*?)<div class='jdgm-rev__actions'>", s, re.S)
    blocks = []
    for i, r in enumerate(revs[:50]):
        blocks.append(('review_%d' % i, M.block('review', {
            'rating': M.num(M.first(r"data-score='(\d)'", r), 5), 'title': htmllib.unescape(M.first(r"<b class='jdgm-rev__title'>(.*?)</b>", r) or ''),
            'body': (M.first(r"<div class='jdgm-rev__body'>(.*?)</div>", r) or '').strip() or '<p></p>',
            'author': M.text(M.first(r"<span class='jdgm-rev__author'>(.*?)</span>", r) or 'Anonymous'),
            'verified': "data-verified-buyer='true'" in r, 'date': M.first(r"data-content='(\d{4}-\d\d-\d\d)", r),
            'product_title': htmllib.unescape(M.first(r"data-product-title='([^']*)'", r) or ''), 'product_url': M.first(r"data-product-url='([^']*)'", r)})))
    for _, b in blocks:
        d = b['settings'].get('date')
        if d:
            y, mth, day = d.split('-')
            b['settings']['date'] = '%s/%s/%s' % (mth, day, y)
    return M.section('judgeme-reviews', {'layout': 'apps', 'padding': 'top-bottom', 'title': 'Customer Reviews', 'average': '4.78', 'count': 7561,
                                         'show_product': True}, blocks)


def html_section(page, suffix, type_='custom-html'):
    s = M.sec(page, suffix)
    return M.section(type_, {'html': M.to_liquid_html(s)}, css=M.custom_css(s))


def page_templates():
    M.write('templates/page.json', M.template([('main', M.section('main-page', {'content_width': 700}))]))
    p = 'pages__faq'
    M.write('templates/page.faq.json', M.template([(k, rich_text(p, k) if k.startswith('rich-text') else M.collapsible(p, k)) for k in secs(p)]))
    p = 'pages__contact'
    out = []
    for k in secs(p):
        out.append((k, rich_text(p, k) if k.startswith('rich-text') else contact_form(p, k) if k == 'contact-form' else M.collapsible(p, k)))
    M.write('templates/page.contact.json', M.template(out))
    p = 'pages__fit-guide'
    M.write('templates/page.fit-guide.json', M.template([(k, html_section(p, k, 'fit-guide-finder' if k == 'finder' else 'custom-html')) for k in secs(p)]))
    p = 'pages__bundles'
    M.write('templates/page.bundles.json', M.template([
        ('image_hero_by7tbL', image_hero(p, 'image_hero_by7tbL')),
        ('calculate_cherries_size_C3Ei9e', M.section('calculate-size', {'shop_link': '/collections/bras'})),
        ('rich_text_nF8xPE', rich_text(p, 'rich_text_nF8xPE')),
        ('custom_liquid_8VLdXK', html_section(p, 'custom_liquid_8VLdXK', 'custom-html-section')),
        ('rich_text_gDdEkm', rich_text(p, 'rich_text_gDdEkm')),
    ]))
    p = 'pages__customer-reviews'
    M.write('templates/page.customer-reviews.json', M.template([
        ('image_hero_by7tbL', image_hero(p, 'image_hero_by7tbL')),
        ('1749222641e552f2e4', customer_reviews(p, '1749222641e552f2e4')),
    ]))
    M.write('templates/page.size-quiz.json', M.template([('1762538582d76b578c', html_section('pages__size-quiz', '1762538582d76b578c'))]))
    p = 'pages__track-your-order'
    M.write('templates/page.track-your-order.json', M.template([
        ('track_your_order_heading', html_section(p, 'track_your_order_heading', 'html-area')),
        ('main', html_section(p, 'main')),
    ]))
    p = 'pages__sustainability'
    out = []
    for k in secs(p):
        out.append((k, rich_text(p, k) if k.startswith('rich-text') else image_with_text(p, k) if k.startswith('image-with-text') else quote(p, k)))
    M.write('templates/page.sustainability.json', M.template(out))
    M.write('templates/page.size-chart.json', M.template([
        ('calculate_cherries_size_g4eMUh', M.section('calculate-size', {'shop_link': '/collections/bras'})),
        ('placeholder', M.section('main-page', {'show_title': False, 'content_width': 1000})),
    ]))
    M.write('templates/page.affiliate.json', M.template([('17303181725ff8d1e3', html_section('pages__become-a-cherries-affiliate', '17303181725ff8d1e3'))]))


def misc_templates():
    M.write('templates/cart.json', M.template([('main', M.section('main-cart', {}))]))
    M.write('templates/search.json', M.template([('main', M.section('main-search', {}))]))
    M.write('templates/list-collections.json', M.template([('main', M.section('main-list-collections', {'heading': 'Collections'}))]))
    M.write('templates/blog.json', M.template([('main', M.section('main-blog', {}))]))
    M.write('templates/article.json', M.template([('main', M.section('main-article', {}))]))
    M.write('templates/404.json', M.template([('main', M.section('main-404', {}))]))
    M.write('templates/password.json', {"layout": "password", "sections": {"main": {"type": "main-password"}}, "order": ["main"]})
    for name in ('login', 'register', 'account', 'order', 'addresses', 'activate_account', 'reset_password'):
        M.write('templates/customers/%s.json' % name, M.template([('main', M.section('main-customer', {}))]))


def run(module):
    global M
    M = module
    collection_templates()
    product_templates()
    page_templates()
    misc_templates()
    M.write('tools/product-templates.json', PRODUCT_TEMPLATES)
