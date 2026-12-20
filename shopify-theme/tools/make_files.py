"""1) theme CSS assets that reference the store's Files (custom.css, product_bra.css) -> .css.liquid with file_url
2) copy every image / file the templates, settings and CSS reference into ../shopify-files/ (to upload in Content > Files)
Usage: python -I shopify-theme/tools/make_files.py"""
import os
import re
import shutil

THEME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(THEME)
LOCAL = os.path.join(ROOT, 'public', 'cdn', 'shop', 'files')
OUT = os.path.join(ROOT, 'shopify-files')
URL = re.compile(r"(?:https?:)?//(?:getfitcherries\.com/cdn/shop/files/|cdn\.shopify\.com/s/files/1/0921/0347/5547/files/)([\w.\-%]+?)(?:\?[^)\"'\s]*)?(?=[)\"'\s])|/cdn/shop/files/([\w.\-%]+?)(?:\?[^)\"'\s]*)?(?=[)\"'\s])")
names = set(open(os.path.join(THEME, 'tools', 'shopify-files.txt'), encoding='utf8').read().split())
names.update({'LibreCaslonCondensed-Regular.otf', 'Ontwerp_zonder_titel_6.png', 'blck-frday-b2g2-collection-banner.png',
              'streamline_delete-1-solid.png', 'weui_arrow-filled.png', 'cherries-payments_86f629e1-aee2-4bc9-bdf7-b7e4e86237e7.svg'})

for asset in ('custom.css', 'product_bra.css'):
    src = os.path.join(THEME, 'assets', asset)
    if not os.path.exists(src):
        continue
    css = open(src, encoding='utf8').read()

    def sub(m):
        name = m.group(1) or m.group(2)
        names.add(name)
        return "{{ '" + name + "' | file_url }}"
    css2 = URL.sub(sub, css)
    if css2 != css:
        # a literal '{{' or '{%' in the CSS would break Liquid: there is none in these files
        assert '{%' not in css
        open(src + '.liquid', 'w', encoding='utf8', newline='\n').write(css2)
        os.remove(src)
for snippet in ('theme-custom-styles.liquid',):
    text = open(os.path.join(THEME, 'snippets', snippet), encoding='utf8').read()
    names.update(re.findall(r"'([\w.\-]+)' \| file_url", text))

os.makedirs(OUT, exist_ok=True)
local = os.listdir(LOCAL)
missing = []
copied = 0
for name in sorted(names):
    src = os.path.join(LOCAL, name)
    if not os.path.exists(src):
        stem, ext = os.path.splitext(name)
        alt = [f for f in local if f.startswith(stem + '_') and f.endswith(ext) and re.match(r'_\d*x\d*' + re.escape(ext) + '$', f[len(stem):])]
        src = os.path.join(LOCAL, alt[0]) if alt else None
    if not src:
        missing.append(name)
        continue
    shutil.copyfile(src, os.path.join(OUT, name))
    copied += 1
print('copied', copied, 'missing', missing)
