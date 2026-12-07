"""Post-processing for the thesis PDF.

find   <pdf>                      -> prints JSON {marker: page_index}
finish <pdf> <body_index> <out>   -> draws the double frame and page numbers
"""
import json
import re
import sys

import pymupdf

NASKH = "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf"
LETTERS = "أبجدهوزحطيكلمنسعفصقرشتثخذضظغ"


def find(path):
    doc = pymupdf.open(path)
    res = {}
    for i, page in enumerate(doc):
        for m in re.findall(r"QQ([A-Z0-9]+)QQ", page.get_text()):
            res.setdefault(m, i)
    print(json.dumps(res))


def arabic_digits(n):
    return "".join("٠١٢٣٤٥٦٧٨٩"[int(d)] for d in str(n))


def finish(path, body, out):
    doc = pymupdf.open(path)
    for i, page in enumerate(doc):
        r = page.rect
        outer = pymupdf.Rect(r.x0 + 26, r.y0 + 26, r.x1 - 26, r.y1 - 26)
        inner = pymupdf.Rect(outer.x0 + 4, outer.y0 + 4, outer.x1 - 4, outer.y1 - 4)
        page.draw_rect(outer, color=(0, 0, 0), width=1.6)
        page.draw_rect(inner, color=(0, 0, 0), width=0.6)

        if i >= body:
            label = arabic_digits(i - body + 1)
        elif i >= 2:
            label = LETTERS[i - 2]
        else:
            continue
        page.insert_font(fontname="naskh", fontfile=NASKH)
        font = pymupdf.Font(fontfile=NASKH)
        size = 12
        w = font.text_length(label, fontsize=size)
        page.insert_text(((r.width - w) / 2, r.height - 42), label,
                         fontname="naskh", fontsize=size)
    meta = doc.metadata
    meta["title"] = "إزالة الصبغات والملوثات من المياه باستخدام المستخلصات النباتية والمخلفات الزراعية"
    doc.set_metadata(meta)
    doc.save(out, garbage=3, deflate=True)
    print(f"saved {out}: {len(doc)} pages")


if __name__ == "__main__":
    if sys.argv[1] == "find":
        find(sys.argv[2])
    else:
        finish(sys.argv[2], int(sys.argv[3]), sys.argv[4])
