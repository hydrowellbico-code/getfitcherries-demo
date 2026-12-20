"""Check JSON template / section-group setting values against Shopify's server-side rules
(richtext/inline_richtext tags, range bounds+step, select options, url format, booleans).
Usage: python -I tools/validate_values.py templates/product.json [...]"""
import json, re, sys

BLOCK_TAGS = re.compile(r"<(p|ul|ol|h[1-6]|div|table|blockquote)\b", re.I)


def schema_of(section_type):
    src = open(f"sections/{section_type}.liquid", encoding="utf-8").read()
    return json.loads(re.search(r"{%-?\s*schema\s*-?%}(.*?){%-?\s*endschema", src, re.S).group(1))


def check(settings, defs, where):
    for key, value in (settings or {}).items():
        d = defs.get(key)
        if not d:
            print(f"{where}: unknown setting {key}")
            continue
        t = d["type"]
        if t == "inline_richtext" and isinstance(value, str) and BLOCK_TAGS.search(value):
            print(f"{where}.{key}: inline_richtext contains block tag: {value[:60]}")
        if t == "richtext" and isinstance(value, str) and value and not re.match(r"\s*<(p|ul|ol|h[1-6])\b", value):
            print(f"{where}.{key}: richtext must start with <p>/<ul>/<ol>/<h*>: {value[:60]}")
        if t == "range":
            if not isinstance(value, (int, float)) or value < d["min"] or value > d["max"] or \
                    round((value - d["min"]) / d.get("step", 1), 6) % 1:
                print(f"{where}.{key}: range {value} not in {d['min']}..{d['max']} step {d.get('step', 1)}")
        if t in ("select", "radio") and value not in [o["value"] for o in d["options"]]:
            print(f"{where}.{key}: select value {value!r} not in options")
        if t == "checkbox" and not isinstance(value, bool):
            print(f"{where}.{key}: checkbox not boolean: {value!r}")
        if t == "url" and isinstance(value, str) and value and not re.match(r"(/|https?://|shopify://|mailto:|tel:|#)", value):
            print(f"{where}.{key}: bad url {value!r}")
        if t == "number" and not isinstance(value, (int, float)):
            print(f"{where}.{key}: number not numeric {value!r}")
        if t in ("text", "textarea", "html", "liquid") and not isinstance(value, str):
            print(f"{where}.{key}: {t} not string {value!r}")
        if t == "product_list" and isinstance(value, list) and d.get("limit") and len(value) > d["limit"]:
            print(f"{where}.{key}: product_list over limit")


for path in sys.argv[1:]:
    data = json.loads(re.sub(r"/\*.*?\*/", "", open(path, encoding="utf-8").read(), flags=re.S))
    for sid, sec in data["sections"].items():
        sch = schema_of(sec["type"])
        check(sec.get("settings"), {s["id"]: s for s in sch.get("settings", []) if "id" in s}, f"{path}:{sid}")
        btypes = {b["type"]: b for b in sch.get("blocks", [])}
        for bid, blk in sec.get("blocks", {}).items():
            bd = btypes.get(blk["type"])
            if not bd:
                if not blk["type"].startswith("@"):
                    print(f"{path}:{sid}.{bid}: unknown block type {blk['type']}")
                continue
            check(blk.get("settings"), {s["id"]: s for s in bd.get("settings", []) if "id" in s}, f"{path}:{sid}.{bid}")
    print(path, "checked")
