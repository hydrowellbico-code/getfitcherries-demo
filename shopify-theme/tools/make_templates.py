"""Build the JSON templates and section groups of the theme from the live capture (reference/html), so every text, link
and image setting is the live value. Also lists the image files the templates reference (shopify-files.txt).
Usage: python -I shopify-theme/tools/make_templates.py"""
import html as htmllib
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import raw  # noqa: E402

THEME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = set()
VIDEOS = []


def write(rel, data):
    path = os.path.join(THEME, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf8', newline='\n') as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write('\n')


def fname(url):
    """'//getfitcherries.com/cdn/shop/files/X_500x.png?v=1&width=2' -> 'X.png'"""
    url = htmllib.unescape(url)
    name = url.split('?')[0].rstrip('/').split('/')[-1]
    name = re.sub(r'_(\d+x\d*|\d*x\d+|master|small|medium|large|grande|compact)(?=\.\w+$)', '', name)
    return name


def img(url):
    if not url:
        return None
    name = fname(url)
    FILES.add(name)
    return 'shopify://shop_images/' + name


def rel(url):
    url = htmllib.unescape(url or '')
    return re.sub(r'^https?://(?:www\.)?getfitcherries\.com', '', url) or '/'


def text(s):
    s = re.sub(r'<[^>]+>', '', s or '')
    return htmllib.unescape(re.sub(r'\s+', ' ', s)).strip()


def inner(s):
    return (s or '').strip()


def first(pattern, s, group=1, flags=re.S):
    m = re.search(pattern, s, flags)
    return m.group(group) if m else None


def css_var(name, s):
    return first(r'--' + re.escape(name) + r':\s*([^;"\r\n]*)', s)


def num(v, default=0):
    m = re.match(r'-?[\d.]+', (v or '').strip())
    if not m:
        return default
    f = float(m.group(0))
    return int(f) if f.is_integer() else f


def sec(page, suffix):
    return raw.get(page, suffix)


def custom_css(frag):
    sid = first(r'id="shopify-section-([^"]+)"', frag)
    return [c.replace('#shopify-section-' + sid, '').strip() for c in re.findall(r'<style> (#shopify-section-[^<]*?) </style>', frag)]


def section(type_, settings=None, blocks=None, css=None, disabled=False):
    out = {"type": type_}
    if settings:
        out["settings"] = {k: v for k, v in settings.items() if v is not None and v != ''}
    if blocks:
        out["blocks"] = {k: v for k, v in blocks}
        out["block_order"] = [k for k, _ in blocks]
    if css:
        out["custom_css"] = css
    if disabled:
        out["disabled"] = True
    return out


def block(type_, settings):
    return {"type": type_, "settings": {k: v for k, v in settings.items() if v is not None and v != ''}}


def template(sections_list):
    return {"sections": {k: v for k, v in sections_list}, "order": [k for k, _ in sections_list]}


ASSET = re.compile(r"(?:https:)?//getfitcherries\.com/cdn/shop/t/137/assets/([\w.\-]+)\?v=\d+")
FILEURL = re.compile(r"(?:https:)?(?://getfitcherries\.com/cdn/shop/files/|//cdn\.shopify\.com/s/files/1/0921/0347/5547/files/|https://cdn\.shopify\.com/s/files/1/0921/0347/5547/files/)([\w.\-%]+?)(?:\?[^\"'\s)<>]*)?(?=[\"'\s)<>])")


def to_liquid_html(frag):
    """Captured section markup (Shopify wrapper removed) -> value of a `liquid` setting."""
    m = re.match(r'<(\w+) id="shopify-section-[^"]+" class="[^"]*">', frag)
    body = frag[m.end(): frag.rfind('</')]
    body = re.sub(r"<style> #shopify-section-[^<]*? </style>", "", body)
    body = ASSET.sub(lambda a: "{{ '" + a.group(1) + "' | asset_url }}", body)

    def f(mm):
        name = fname(mm.group(1))
        FILES.add(name)
        return "{{ '" + name + "' | file_url }}"
    body = FILEURL.sub(f, body)
    body = re.sub(r'(href|action)="https?://(?:www\.)?getfitcherries\.com(/[^"]*)"', r'\1="\2"', body)
    return body.strip('\n')


# ---------------------------------------------------------------- groups

def header_group():
    a = sec('index', 'announcement-bar')
    ann = re.findall(r'<a class="announcement-bar__link color-inherit" href="([^"]*)">\s*(.*?)\s*</a>', a.split('swiper-wrapper')[1], re.S)
    ann_blocks = [('announcement_%d' % i, block('announcement', {'text': t.strip(), 'link': rel(l)})) for i, (l, t) in enumerate(ann)]
    h = sec('index', 'header')
    items = re.findall(r'href="([^"]+)"\s*><img src="([^"]+)"[^>]*class="mnav__(image|icon)">\s*<span class="mnav__label">([^<]*)</span>', h)
    hb = []
    for i, (link, src, kind, label) in enumerate(items):
        if kind == 'image':
            hb.append(('mnav_category_%d' % i, block('mnav_category', {'label': label, 'link': link, 'image': img(src)})))
        else:
            hb.append(('mnav_utility_%d' % i, block('mnav_utility', {'label': label, 'link': link, 'icon': img(src)})))
    data = {
        "type": "header", "name": "Header group",
        "sections": {
            "announcement-bar": section('announcement-bar', {
                'sticky': first(r'data-enable-sticky-announcement-bar="([^"]+)"', a), 'autoplay': False, 'autoplay_delay': 4,
                'color_background': css_var('color-background', a), 'color_text': css_var('color-text', a)}, ann_blocks, custom_css(a)),
            "header": section('header', {'menu': 'main-menu', 'sticky_header': True, 'logo_width': num(css_var('logo-width', h)),
                                          'mobile_logo_width': num(css_var('mobile-logo-width', h)),
                                          'color_text_transparent': css_var('color-text-transparent', h),
                                          'color_cart_count_transparent': css_var('color-cart-count-transparent', h)}, hb),
        },
        "order": ["announcement-bar", "header"],
    }
    write('sections/header-group.json', data)


def overlay_group():
    tiers = [('tier_free_shipping', block('tier', {'title': 'Free Shipping', 'threshold': 2762})),
             ('tier_5_off', block('tier', {'title': '5% OFF', 'threshold': 10128})),
             ('tier_15_off', block('tier', {'title': '15% OFF', 'threshold': 18414}))]
    data = {"type": "overlay", "name": "Overlay group", "sections": {
        "cart-drawer": section('amp-cart', {
            'heading': 'Cart', 'upsell_heading': 'Buy more & save!', 'upsell_products': ['cherries-bra-washing-bag'],
            'payment_icons': img('cherries-payments_86f629e1-aee2-4bc9-bdf7-b7e4e86237e7.svg'), 'guarantee': 'Easy Size Exchanges'}, tiers)},
        "order": ["cart-drawer"]}
    write('sections/overlay-group.json', data)


def footer_group():
    f = sec('index', 'footer')
    groups = re.split(r'<div\s+class="\s+footer__group\s', f)[1:]
    blocks = []
    for i, g in enumerate(groups):
        kind = first(r'footer__group--(text|spacer|links|newsletter)', g)
        width = num(css_var('desktop-width', g))
        pad = css_var('desktop-padding', g)
        hide = 'hide-title-on-desktop' in g.split('>')[0]
        title = text(first(r'<span class="footer__heading fs-accent">([^<]*)</span>', g) or '')
        if kind == 'text':
            blocks.append(('text_logo', block('text', {'hide_title_on_desktop': hide, 'image': img(first(r'src="([^"]+)"', g)),
                                                   'image_max_width': num(css_var('image-max-width', g)), 'desktop_width': width, 'desktop_padding': num(pad)})))
        elif kind == 'spacer':
            blocks.append(('spacer', block('spacer', {'hide_title_on_desktop': hide, 'desktop_width': width})))
        elif kind == 'links':
            menu = 'footer' if title == 'Company' else 'footer-links'
            blocks.append(('links_' + title.lower(), block('links', {'title': title, 'menu': menu, 'collapse': 'footer__group--collapse' in g.split('>')[0],
                                                                    'hide_title_on_desktop': hide, 'desktop_width': width, 'desktop_padding': num(pad)})))
        elif kind == 'newsletter':
            blocks.append(('newsletter', block('newsletter', {'title': title, 'show_social': True, 'desktop_width': width, 'desktop_padding': num(pad)})))
    data = {"type": "footer", "name": "Footer group", "sections": {
        "footer": section('footer', {'credits': 'All rights reserved.\nSee our terms of use and privacy notice.', 'show_payment_icons': True}, blocks)},
        "order": ["footer"]}
    write('sections/footer-group.json', data)


# ---------------------------------------------------------------- home

def slider_banner(page, suffix):
    s = sec(page, suffix)
    blocks = []
    for sl in re.split(r'<div\s+class="slider-banner__slide ', s)[1:]:
        bid = first(r'data-block-id="([^"]+)"', sl)
        lines = re.findall(r'<div class="slider-banner__line">(.*?)</div>', sl, re.S)
        heading_html = first(r'<div class="slider-banner__heading"[^>]*>(.*?)</div>\s*</div>', sl) or ''
        heading = '\n'.join(re.findall(r'<div class="slider-banner__line">(.*?)</div>', heading_html, re.S))
        sub_html = first(r'<div class="slider-banner__subheading">(.*?)</div></div>', sl) or ''
        sub = '\n'.join(re.findall(r'<div class="slider-banner__line">(.*?)</div>', sub_html + '</div>', re.S))
        st = {
            'duration': num(first(r'data-duration="([^"]+)"', sl)), 'heading': heading, 'subheading': sub,
            'cta_label': text(first(r'class="slider-banner__cta"[^>]*>(.*?)</a>', sl)), 'cta_link': rel(first(r'class="slider-banner__cta" href="([^"]+)"', sl)),
            'overlay_opacity': int(round(float(css_var('slider-banner-overlay', sl)) * 100)), 'color_text': css_var('slider-banner-text', sl),
            'color_cta_background': css_var('slider-banner-cta-bg', sl), 'color_cta_text': css_var('slider-banner-cta-text', sl),
            'position_x': num(css_var('slider-banner-pos-x', sl)), 'position_y': num(css_var('slider-banner-pos-y', sl)),
            'position_x_mobile': num(css_var('slider-banner-pos-x-m', sl)), 'position_y_mobile': num(css_var('slider-banner-pos-y-m', sl)),
            'content_width': num(css_var('slider-banner-content-w', sl)), 'content_width_mobile': num(css_var('slider-banner-content-w-m', sl)),
            'align': css_var('slider-banner-align', sl), 'align_mobile': css_var('slider-banner-align-m', sl),
        }
        if 'video_slide' in sl.split('"')[0]:
            for key in ('data-src-desktop', 'data-src-mobile'):
                VIDEOS.append((page + ' / slider banner / ' + bid + ' / ' + key, first(key + r'="([^"]+)"', sl)))
            blocks.append((bid, block('video_slide', st)))
        else:
            st['image'] = img(first(r'<img\s+class="slider-banner__image"\s+src="([^"]+)"', sl))
            st['image_mobile'] = img(first(r'<source\s+media="\(max-width: 768px\)"\s+srcset="\s*(\S+)', sl))
            blocks.append((bid, block('image_slide', st)))
    return section('slider-banner', {
        'autoplay': first(r'data-autoplay="([^"]+)"', s) == 'true', 'speed': num(first(r'data-speed="([^"]+)"', s)),
        'ratio_desktop': num(css_var('slider-banner-ratio-d', s)), 'ratio_mobile': num(css_var('slider-banner-ratio-m', s)),
        'max_height': num(css_var('slider-banner-max-h', s)), 'color_dot': css_var('slider-banner-dot', s),
        'color_dot_active': css_var('slider-banner-dot-active', s)}, blocks)


def story_menu(page, suffix):
    s = sec(page, suffix)
    items = re.findall(r'<a\s+class="ntp-story-menu__item"\s+href="([^"]*)".*?<img\s+src="([^"]+)".*?<p class="ntp-story-menu__label">([^<]*)</p>', s, re.S)
    blocks = [('item_%d' % i, block('item', {'link': l, 'image': img(src), 'label': htmllib.unescape(lab)})) for i, (l, src, lab) in enumerate(items)]
    return section('ntp-story-menu', {
        'color_background': css_var('ntp-sm-bg', s), 'color_text': css_var('ntp-sm-text-color', s), 'color_text_active': css_var('ntp-sm-text-active-color', s),
        'color_active_border': css_var('ntp-sm-active-border', s), 'font_size': num(css_var('ntp-sm-font-size', s)), 'font_size_mobile': num(css_var('ntp-sm-font-size-mobile', s)),
        'padding_top': num(css_var('ntp-sm-pt', s)), 'padding_bottom': num(css_var('ntp-sm-pb', s)),
        'padding_top_mobile': num(css_var('ntp-sm-pt-mobile', s)), 'padding_bottom_mobile': num(css_var('ntp-sm-pb-mobile', s))}, blocks)


def why_cherries(page, suffix):
    s = sec(page, suffix)
    cards = re.findall(r'<div class="ntp-why-cherries__card" >.*?<img\s+src="([^"]+)".*?<div class="ntp-why-cherries__card-icon">\s*<img\s+src="([^"]+)".*?<p class="ntp-why-cherries__card-title">(.*?)</p>.*?<p class="ntp-why-cherries__card-description">(.*?)</p>', s, re.S)
    blocks = [('card_%d' % i, block('card', {'image': img(a), 'icon': img(b), 'title': htmllib.unescape(t), 'description': htmllib.unescape(d)})) for i, (a, b, t, d) in enumerate(cards)]
    g = lambda n: css_var('ntp-wc-' + n, s)
    return section('ntp-why-cherries', {
        'title': text(first(r'<h2 class="ntp-why-cherries__title">(.*?)</h2>', s)), 'color_background': g('bg'), 'color_title': g('title-color'),
        'title_size': num(g('title-size')), 'title_size_mobile': num(g('title-size-mobile')), 'color_heading': g('heading-color'),
        'heading_size': num(g('heading-size')), 'heading_size_mobile': num(g('heading-size-mobile')), 'color_description': g('desc-color'),
        'description_size': num(g('desc-size')), 'description_size_mobile': num(g('desc-size-mobile')), 'padding_top': num(g('pt')),
        'padding_bottom': num(g('pb')), 'padding_top_mobile': num(g('pt-mobile')), 'padding_bottom_mobile': num(g('pb-mobile'))}, blocks)


def top_categories(page, suffix):
    s = sec(page, suffix)
    cards = re.findall(r'<a\s+class="ntp-top-categories__card"\s+href="([^"]*)".*?<img\s+src="([^"]+)".*?<div class="ntp-top-categories__card-btn">\s*<span>(.*?)</span>', s, re.S)
    blocks = [('category_%d' % i, block('category', {'link': l, 'image': img(src), 'label': htmllib.unescape(lab)})) for i, (l, src, lab) in enumerate(cards)]
    g = lambda n: css_var('ntp-tc-' + n, s)
    return section('ntp-top-categories', {
        'title': text(first(r'<h2 class="ntp-top-categories__title">(.*?)</h2>', s)), 'color_background': g('bg'), 'color_cta_background': g('cta-bg'),
        'color_cta_text': g('cta-text'), 'padding_top': num(g('pt')), 'padding_bottom': num(g('pb')), 'padding_top_mobile': num(g('pt-mobile')),
        'padding_bottom_mobile': num(g('pb-mobile'))}, blocks)


def review_video_slider(page, suffix):
    s = sec(page, suffix)
    vids = re.findall(r'<video data-src="([^"]+)"', s)
    blocks = []
    for i, v in enumerate(vids):
        VIDEOS.append((page + ' / review video slider / video_%d' % i, v))
        blocks.append(('video_%d' % i, block('video', {})))
    return section('ntp-review-video-slider', {'heading': text(first(r'<h2 class="ntp-rv-heading-[^"]*">(.*?)</h2>', s)),
                                               'rating': 4.78, 'reviews_page': 'customer-reviews', 'show_reviews': True}, blocks)


def collapsible(page, suffix):
    s = sec(page, suffix)
    rows = re.findall(r'<span class="collapsible-row-list-item__heading">\s*(.*?)\s*</span>.*?<div class="collapsible-row-list-item__text fs-body-100 rte">\s*(.*?)\s*</div>\s*</div></div>', s, re.S)
    blocks = [('row_%d' % i, block('collapsible_row', {'heading': htmllib.unescape(h), 'content': c})) for i, (h, c) in enumerate(rows)]
    width = css_var('content-width', s)
    head = first(r'<h2 class="collapsible-row-list__heading[^"]*">\s*(.*?)\s*</h2>', s)
    return section('collapsible-row-list', {
        'heading': htmllib.unescape(head) if head else '', 'heading_alignment': css_var('heading-alignment', s),
        'title_style': 'heading' if 'collapsible-row-list-item__trigger ff-heading' in s else 'body',
        'content_width': str(num(width)) if width else 'full',
        'padding': first(r'section--vertical-padding-([\w-]+)', s), 'divider': first(r'section--divider-(\w+)', s),
        'animate': 'animation--collapsible-row-list' in s}, blocks, custom_css(s))


def bestsellers(page, suffix):
    s = sec(page, suffix)
    arrows = re.findall(r'<img class="collection_Carousel-arrow" src="([^"]+)"', s)
    return section('bestsellers-carousel', {'title': text(first(r'<h2 class="bestsellers-carousel__title">(.*?)</h2>', s)), 'collection': 'bestsellers',
                                            'products_to_show': len(re.findall(r'swiper-slide collection-grid_card', s)),
                                            'hide_swatches': 'bestsellers-carousel-section--hide-swatches' in s,
                                            'arrow_prev': img(arrows[0]), 'arrow_next': img(arrows[1])})


def index():
    p = 'index'
    write('templates/index.json', template([
        ('slider_banner_69fCct', slider_banner(p, 'slider_banner_69fCct')),
        ('ntp_story_menu_Jrxgiw', story_menu(p, 'ntp_story_menu_Jrxgiw')),
        ('bestsellers_carousel_3YGjxh', bestsellers(p, 'bestsellers_carousel_3YGjxh')),
        ('ntp_why_cherries_xn4qxL', why_cherries(p, 'ntp_why_cherries_xn4qxL')),
        ('ntp_top_categories_6AGAPq', top_categories(p, 'ntp_top_categories_6AGAPq')),
        ('ntp_review_video_slider_FFHiTT', review_video_slider(p, 'ntp_review_video_slider_FFHiTT')),
        ('collapsible_row_list_zwjLdN', collapsible(p, 'collapsible_row_list_zwjLdN')),
    ]))


if __name__ == '__main__':
    header_group()
    overlay_group()
    footer_group()
    index()
    import make_templates_more  # noqa: E402,F401  (collection, product and page templates)
    make_templates_more.run(sys.modules[__name__])
    with open(os.path.join(THEME, 'tools', 'shopify-files.txt'), 'w', encoding='utf8', newline='\n') as fh:
        fh.write('\n'.join(sorted(FILES)) + '\n')
    with open(os.path.join(THEME, 'tools', 'videos.txt'), 'w', encoding='utf8', newline='\n') as fh:
        for where, url in VIDEOS:
            fh.write(where + '\t' + (url or '') + '\n')
    print('files:', len(FILES), 'videos:', len(VIDEOS))
