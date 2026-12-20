"""Parse every Liquid file of the theme with python-liquid (Shopify-only tags rewritten to standard ones first).
Usage: python -I shopify-theme/tools/parse_liquid.py  (exit 1 on a parse error)"""
import glob, os, re, sys
from liquid import Environment

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
env = Environment()


def prep(text):
    text = re.sub(r"{%-?\s*schema\s*-?%}.*?{%-?\s*endschema\s*-?%}", "", text, flags=re.S)
    text = re.sub(r"{%-?\s*raw\s*-?%}.*?{%-?\s*endraw\s*-?%}", "", text, flags=re.S)
    for tag in ("form", "paginate", "style", "javascript", "stylesheet"):
        text = re.sub(r"{%(-?)\s*" + tag + r"\b(.*?)(-?)%}", r"{%\1 if true \3%}", text, flags=re.S)
        text = re.sub(r"{%(-?)\s*end" + tag + r"\s*(-?)%}", r"{%\1 endif \2%}", text)
    text = re.sub(r"{%-?\s*(section|sections|layout)\b.*?-?%}", "", text, flags=re.S)
    text = re.sub(r"{%-?\s*render\s+block\s*-?%}", "", text)
    return text


if __name__ == "__main__":
    errors = count = 0
    for path in glob.glob(os.path.join(ROOT, "**", "*.liquid"), recursive=True):
        rel = os.path.relpath(path, ROOT)
        if rel.startswith("assets"):
            continue
        count += 1
        try:
            env.parse(prep(open(path, encoding="utf-8").read()))
        except Exception as exc:  # noqa: BLE001
            errors += 1
            print("PARSE ERROR", rel, "->", str(exc).splitlines()[0][:300])
    print(f"parsed {count} files, {errors} errors")
    sys.exit(1 if errors else 0)
