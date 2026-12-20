"""Draft a Liquid section from a captured section (reference/html): the Shopify wrapper is removed (its tag/class are
printed for the schema), the section id becomes {{ section.id }}, theme asset URLs become asset_url, the Custom CSS
<style> Shopify appends is printed separately (it goes to the template's "custom_css").
Usage: python -I shopify-theme/tools/convert.py <page key> <section suffix> <out.liquid>"""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import raw  # noqa: E402

ASSET = re.compile(r"(?:https:)?//getfitcherries\.com/cdn/shop/t/137/assets/([\w.\-]+)\?v=\d+")


def convert(page, suffix):
    frag = raw.get(page, suffix)
    m = re.match(r'<(\w+) id="shopify-section-([^"]+)" class="([^"]*)">', frag)
    tag, sid, cls = m.group(1), m.group(2), m.group(3)
    body = frag[m.end(): frag.rfind("</")]
    custom = re.findall(r"<style> (#shopify-section-[^<]*?) </style>", body)
    body = re.sub(r"<style> #shopify-section-[^<]*? </style>", "", body)
    body = body.replace(sid, "{{ section.id }}")
    body = ASSET.sub(lambda a: "{{ '" + a.group(1) + "' | asset_url }}", body)
    extra = cls.replace("shopify-section", "").strip()
    return tag, extra, [c.replace("#shopify-section-" + sid, "").strip() for c in custom], body


if __name__ == "__main__":
    tag, extra, custom, body = convert(sys.argv[1], sys.argv[2])
    open(sys.argv[3], "w", encoding="utf-8").write(body)
    print("tag:", tag, "| class:", extra, "| custom_css:", custom)
