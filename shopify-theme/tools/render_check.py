"""Render home / group sections of the theme with python-liquid (mocked Shopify filters, settings from the generated
JSON templates) and compare their text tokens with the captured live markup (reference/html).
Usage: python -I shopify-theme/tools/render_check.py"""
import difflib
import html as htmllib
import json
import os
import re
import sys

from liquid import Environment
from liquid import DictLoader

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import raw  # noqa: E402
from parse_liquid import prep  # noqa: E402

THEME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOCALE = json.load(open(os.path.join(THEME, 'locales', 'en.default.json'), encoding='utf8'))


class Img(dict):
    def __init__(self, ref):
        super().__init__(src=ref, width=1200, height=1200, alt='', aspect_ratio=1)

    def __str__(self):
        return self['src']


def to_img(v):
    return Img(v.split('/')[-1]) if isinstance(v, str) and v.startswith('shopify://shop_images/') else v


def t_filter(key, **kw):
    node = LOCALE
    for part in key.split('.'):
        node = node.get(part, key) if isinstance(node, dict) else key
    if isinstance(node, dict):
        node = node.get('other', key)
    for k, v in kw.items():
        node = str(node).replace('{{ %s }}' % k, str(v))
    return node


def make_env(snippets):
    env = Environment(loader=DictLoader(snippets))
    f = env.filters
    f['asset_url'] = lambda s: '//shop/cdn/shop/t/1/assets/' + str(s)
    f['stylesheet_tag'] = lambda s: '<link href="%s" rel="stylesheet" type="text/css" media="all" />' % s
    f['image_url'] = lambda img, width=None, height=None, crop=None: '//shop/cdn/shop/files/%s?v=1%s' % (img, '&width=%s' % width if width else '')
    f['img_url'] = lambda img, size=None: '//shop/cdn/shop/files/%s' % img
    f['file_url'] = lambda s: '//shop/cdn/shop/files/' + str(s)
    f['image_tag'] = lambda url, **kw: '<img src="%s"%s>' % (url, ''.join(' %s="%s"' % (k.replace('_', '-'), v) for k, v in kw.items()))
    f['t'] = t_filter
    f['money'] = lambda c: '€' + ('%.2f' % (float(c or 0) / 100)).replace('.', ',')
    f['color_modify'] = lambda c, k, v: 'rgba(%s)' % v
    f['color_to_rgb'] = lambda c: c
    f['color_darken'] = lambda c, v: c
    f['color_lighten'] = lambda c, v: c
    f['handleize'] = lambda s: re.sub(r'[^a-z0-9]+', '-', str(s).lower()).strip('-')
    f['placeholder_svg_tag'] = lambda s, c='': '<svg class="%s"></svg>' % c
    f['json'] = lambda v: json.dumps(v)
    f['font_face'] = lambda *a, **k: ''
    f['font_modify'] = lambda *a, **k: ''
    f['payment_type_svg_tag'] = lambda s: '<svg/>'
    f['within'] = lambda u, c: u
    return env


def tokens(markup):
    markup = re.sub(r'<svg.*?</svg>', '<svg/>', markup, flags=re.S)
    markup = re.sub(r'<script.*?</script>|<style.*?</style>', '', markup, flags=re.S)
    markup = re.sub(r'(src|srcset|href|sizes|style)="[^"]*"', r'\1=""', markup)
    markup = re.sub(r'\s+', ' ', htmllib.unescape(markup))
    markup = re.sub(r'\s+>', '>', markup)
    markup = re.sub(r'(width|height)="\d+"', r'\1=""', markup)  # mocked images have no real size
    return [t for t in re.findall(r'<[^>]+>|[^<]+', markup) if t.strip()]


def main():
    snippets = {}
    for name in os.listdir(os.path.join(THEME, 'snippets')):
        snippets[name[:-7]] = prep(open(os.path.join(THEME, 'snippets', name), encoding='utf8').read())
    env = make_env(snippets)
    cases = [('index', 'templates/index.json', ['ntp_story_menu_Jrxgiw', 'ntp_why_cherries_xn4qxL', 'ntp_top_categories_6AGAPq', 'collapsible_row_list_zwjLdN']),
             ('pages__faq', 'templates/page.faq.json', ['rich-text-1', 'collapsible-row-list-1']),
             ('index', 'sections/header-group.json', ['announcement-bar']),
             ('collections__bhs', 'templates/collection.json', ['banner', 'headline', 'press'])]
    worst = 100.0
    for page, tpl, keys in cases:
        data = json.load(open(os.path.join(THEME, tpl), encoding='utf8'))
        for key in keys:
            sec = data['sections'][key]
            src = open(os.path.join(THEME, 'sections', sec['type'] + '.liquid'), encoding='utf8').read()
            schema = json.loads(re.search(r'{%-?\s*schema\s*-?%}(.*?){%-?\s*endschema', src, re.S).group(1))
            settings = {s['id']: (s.get('default') if s.get('default') is not None else '') for s in schema.get('settings', []) if s.get('id')}
            settings.update({k: to_img(v) for k, v in (sec.get('settings') or {}).items()})
            blocks = []
            for bid in sec.get('block_order', []):
                b = sec['blocks'][bid]
                bdef = next(x for x in schema['blocks'] if x['type'] == b['type'])
                bs = {s['id']: (s.get('default') if s.get('default') is not None else '') for s in bdef.get('settings', []) if s.get('id')}
                bs.update({k: to_img(v) for k, v in (b.get('settings') or {}).items()})
                blocks.append({'id': bid, 'type': b['type'], 'settings': bs, 'shopify_attributes': ''})
            live = raw.get(page, key)
            sid = re.search(r'id="shopify-section-([^"]+)"', live).group(1)
            out = env.from_string(prep(src)).render(section={'id': sid, 'settings': settings, 'blocks': blocks},
                                                    settings={'enable_animations': True}, template={'name': 'index'})
            a, b = tokens(live)[1:-1], tokens(out)  # [1:-1]: the shopify-section wrapper Shopify adds
            ratio = difflib.SequenceMatcher(None, a, b, autojunk=False).ratio() * 100
            worst = min(worst, ratio)
            print('%-22s %-32s %5.1f %% identical tokens' % (page, key, ratio))
            if '--diff' in sys.argv:
                for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
                    if op != 'equal':
                        print('   ', op, repr(''.join(a[i1:i2])[:220]), '=>', repr(''.join(b[j1:j2])[:220]))
    print('worst: %.1f %%' % worst)


if __name__ == '__main__':
    main()
