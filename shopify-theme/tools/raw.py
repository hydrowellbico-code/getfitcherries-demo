"""Print / save the raw captured outerHTML of one shopify-section of a reference page.
Usage: python -I shopify-theme/tools/raw.py <page key> <section id suffix> [out]"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SECTION_OPEN = re.compile(r'<(div|section|header|footer|aside)\b[^>]*\bid="shopify-section-([^"]+)"[^>]*>')


def sections(h):
    out = []
    for m in SECTION_OPEN.finditer(h):
        tag = m.group(1)
        depth = 0
        for t in re.finditer(rf"<{tag}(?=[\s>])|</{tag}>", h[m.start():]):
            depth += -1 if t.group(0).startswith("</") else 1
            if depth == 0:
                out.append((m.group(2), h[m.start(): m.start() + t.end()]))
                break
    return out


def get(page, suffix):
    h = open(os.path.join(ROOT, "reference", "html", page + ".html"), encoding="utf-8").read()
    for sid, frag in sections(h):
        if sid.endswith("__" + suffix):
            return frag
    raise KeyError(suffix)


if __name__ == "__main__":
    frag = get(sys.argv[1], sys.argv[2])
    if len(sys.argv) > 3:
        open(sys.argv[3], "w", encoding="utf-8").write(frag)
    else:
        sys.stdout.reconfigure(encoding="utf-8")
        print(frag)
