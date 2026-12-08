# -*- coding: utf-8 -*-
import sys, os, re, html, base64
sys.path.insert(0, os.path.dirname(__file__))
import content as C

OUT = "/home/user/landingpage/docs/documents-omra-2027"
BLUE = "#003878"
LOGO = "/home/user/landingpage/public/logo.png"
DATE = "8 ديسمبر 2026"

DOCS_PRICE = lambda k: C.OFFERS[k]["prices"]

# ------------------------------------------------------------------ HTML
LTR_RE = re.compile(r"([A-Za-z][A-Za-z0-9 \-]*[A-Za-z0-9]|[0-9][0-9,\.%]*)")


def esc(s):
    s = html.escape(s)
    # isole chiffres/noms latins pour qu'ils ne soient pas inversés
    return LTR_RE.sub(r'<bdi dir="ltr">\1</bdi>', s)


CSS = f"""
@page {{ size: A4; margin: 22mm 18mm 22mm 18mm; }}
:root {{ --blue:{BLUE}; --soft:#eef3fa; --line:#c9d6e8; }}
* {{ box-sizing:border-box; }}
html {{ direction:rtl; }}
body {{ font-family:'DejaVu Sans','Noto Naskh Arabic','Amiri',sans-serif; font-size:11.5pt; line-height:1.95; color:#16202e; margin:0; }}
h1 {{ color:var(--blue); font-size:21pt; margin:0 0 10pt; padding-bottom:6pt; border-bottom:3px solid var(--blue); page-break-after:avoid; line-height:1.5; }}
h2 {{ color:var(--blue); font-size:15pt; margin:16pt 0 6pt; page-break-after:avoid; line-height:1.5; }}
p {{ margin:0 0 8pt; text-align:right; }}
ul,ol {{ margin:0 0 10pt; padding:0 22pt 0 0; }}
li {{ margin-bottom:4pt; }}
table {{ width:100%; border-collapse:collapse; margin:8pt 0 12pt; page-break-inside:avoid; font-size:10.5pt; line-height:1.7; }}
th {{ background:var(--blue); color:#fff; padding:6pt 8pt; text-align:right; border:1px solid var(--blue); }}
td {{ padding:5pt 8pt; border:1px solid var(--line); vertical-align:top; text-align:right; }}
tr:nth-child(even) td {{ background:var(--soft); }}
td:first-child {{ font-weight:bold; }}
.callout {{ border-right:6px solid var(--blue); background:var(--soft); padding:8pt 12pt; margin:10pt 0 14pt; border-radius:4pt; page-break-inside:avoid; }}
.callout b.t {{ display:block; color:var(--blue); margin-bottom:3pt; font-size:12pt; }}
.callout.warn {{ border-right-color:#b45309; background:#fff6e8; }} .callout.warn b.t {{ color:#9a4a07; }}
.callout.legal {{ border-right-color:#991b1b; background:#fdecec; }} .callout.legal b.t {{ color:#991b1b; }}
.callout.key {{ border-right-color:#0b6b3a; background:#e9f6ee; }} .callout.key b.t {{ color:#0b6b3a; }}
.callout.ex {{ background:#f4f7fb; }}
.cards {{ display:flex; gap:10pt; margin:8pt 0 8pt; page-break-inside:avoid; }}
.card {{ flex:1; border:2px solid var(--blue); border-radius:8pt; text-align:center; padding:10pt 4pt; background:#fff; }}
.card .l {{ color:#334155; font-size:11pt; }} .card .p {{ color:var(--blue); font-size:20pt; font-weight:bold; line-height:1.5; }} .card .u {{ font-size:9.5pt; color:#475569; }}
.faq {{ margin-bottom:11pt; page-break-inside:avoid; border:1px solid var(--line); border-radius:6pt; overflow:hidden; }}
.faq .q {{ background:var(--blue); color:#fff; padding:5pt 10pt; font-weight:bold; }}
.faq .a {{ padding:6pt 10pt; }}
.pb {{ page-break-before:always; }}
.cover {{ height:245mm; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; page-break-after:always; border:6px double var(--blue); padding:20mm; }}
.cover img {{ width:62mm; margin-bottom:16mm; }}
.cover .k {{ color:var(--blue); font-size:30pt; font-weight:bold; line-height:1.6; }}
.cover .s {{ font-size:15pt; color:#334155; margin-top:8pt; }}
.cover .d {{ margin-top:22mm; font-size:11pt; color:#475569; }}
.toc {{ page-break-after:always; }}
.toc li {{ margin-bottom:7pt; font-size:12.5pt; }}
bdi {{ unicode-bidi:isolate; }}
"""


def b64logo():
    return "data:image/png;base64," + base64.b64encode(open(LOGO, "rb").read()).decode()


def price_cards(k):
    s = '<div class="cards">'
    for label, p in DOCS_PRICE(k):
        s += f'<div class="card"><div class="l">{esc(label)}</div><div class="p"><bdi dir="ltr">{C.fmt(p)}</bdi></div><div class="u">دينار تونسي للشخص</div></div>'
    return s + "</div>"


def blocks_html(blocks, with_toc_ids=None):
    out = []
    for b in blocks:
        t = b[0]
        if t == "h1":
            hid = f"h{len(with_toc_ids)}" if with_toc_ids is not None else ""
            if with_toc_ids is not None:
                with_toc_ids.append(b[1])
            out.append(f'<h1 id="{hid}">{esc(b[1])}</h1>')
        elif t == "h2":
            out.append(f"<h2>{esc(b[1])}</h2>")
        elif t == "p":
            out.append(f"<p>{esc(b[1])}</p>")
        elif t in ("ul", "ol"):
            out.append(f"<{t}>" + "".join(f"<li>{esc(x)}</li>" for x in b[1]) + f"</{t}>")
        elif t == "table":
            heads, rows, widths = b[1], b[2], b[3]
            h = "<tr>" + "".join(f'<th style="width:{int(w*100)}%">{esc(x)}</th>' for x, w in zip(heads, widths)) + "</tr>"
            r = "".join("<tr>" + "".join(f"<td>{esc(c)}</td>" for c in row) + "</tr>" for row in rows)
            out.append(f"<table>{h}{r}</table>")
        elif t == "callout":
            out.append(f'<div class="callout {b[1]}"><b class="t">{esc(b[2])}</b>{esc(b[3])}</div>')
        elif t == "pagebreak":
            out.append('<div class="pb"></div>')
        elif t == "price":
            out.append(price_cards(b[1]))
        elif t == "faq":
            out.append(f'<div class="faq"><div class="q">{b[1]}. {esc(b[2])}</div><div class="a">{esc(b[3])}</div></div>')
    return "\n".join(out)


def full_html(title, subtitle, blocks, toc=True):
    ids = []
    body = blocks_html(blocks, ids)
    tocs = ""
    if toc:
        tocs = '<div class="toc"><h1>فهرس المحتويات</h1><ol>' + "".join(f"<li>{esc(t)}</li>" for t in ids) + "</ol></div>"
    cover = f'<div class="cover"><img src="{b64logo()}"><div class="k">{esc(title)}</div><div class="s">{esc(subtitle)}</div><div class="d">Easy2Book · وثيقة للمراجعة والمصادقة · {esc(DATE)}</div></div>'
    return f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{esc(title)}</title><style>{CSS}</style></head><body>{cover}{tocs}{body}</body></html>'


def render_pdf(htmltext, path, landscape=False):
    import json
    base = os.path.dirname(__file__)
    tmp = os.path.join(base, os.path.basename(path).replace(".pdf", ".html"))
    open(tmp, "w", encoding="utf-8").write(htmltext)
    q = os.path.join(base, "queue.json")
    lst = json.load(open(q)) if os.path.exists(q) else []
    lst.append([tmp, path, landscape])
    json.dump(lst, open(q, "w"))


# ------------------------------------------------------------------ DOCX
def render_docx(title, subtitle, blocks, path, toc=True):
    from docx import Document
    from docx.shared import Pt, RGBColor, Cm
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement

    d = Document()
    sec = d.sections[0]
    sec.right_margin = sec.left_margin = Cm(2)
    sec.top_margin = sec.bottom_margin = Cm(2)
    FONT = "Arial"
    st = d.styles["Normal"]
    st.font.name = FONT
    st.font.size = Pt(12)
    st.element.rPr.rFonts.set(qn("w:cs"), FONT)
    blue = RGBColor(0x00, 0x38, 0x78)

    def rtl(par, align=WD_ALIGN_PARAGRAPH.RIGHT):
        pPr = par._p.get_or_add_pPr()
        bidi = OxmlElement("w:bidi")
        pPr.append(bidi)
        par.alignment = align

    def run(par, text, bold=False, size=None, color=None):
        r = par.add_run(text)
        r.bold = bold
        r.font.name = FONT
        rPr = r._r.get_or_add_rPr()
        rPr.rFonts.set(qn("w:cs"), FONT)
        cs = OxmlElement("w:rtl")
        rPr.append(cs)
        if bold:
            b = OxmlElement("w:bCs")
            rPr.append(b)
        if size:
            r.font.size = Pt(size)
            sz = OxmlElement("w:szCs")
            sz.set(qn("w:val"), str(int(size * 2)))
            rPr.append(sz)
        if color:
            r.font.color.rgb = color
        return r

    def para(text, bold=False, size=None, color=None, style=None, align=WD_ALIGN_PARAGRAPH.RIGHT, space=6):
        p = d.add_paragraph(style=style)
        rtl(p, align)
        p.paragraph_format.space_after = Pt(space)
        run(p, text, bold, size, color)
        return p

    def shade(cell, hexcolor):
        tcPr = cell._tc.get_or_add_tcPr()
        sh = OxmlElement("w:shd")
        sh.set(qn("w:val"), "clear")
        sh.set(qn("w:color"), "auto")
        sh.set(qn("w:fill"), hexcolor)
        tcPr.append(sh)

    def table(heads, rows, widths):
        t = d.add_table(rows=1, cols=len(heads))
        t.style = "Table Grid"
        tblPr = t._tbl.tblPr
        bv = OxmlElement("w:bidiVisual")
        tblPr.append(bv)
        total = 17.0
        for i, h in enumerate(heads):
            c = t.rows[0].cells[i]
            c.width = Cm(total * widths[i])
            shade(c, "003878")
            c.paragraphs[0].text = ""
            rtl(c.paragraphs[0])
            run(c.paragraphs[0], h, True, 11, RGBColor(255, 255, 255))
        # entête répétée
        trPr = t.rows[0]._tr.get_or_add_trPr()
        th = OxmlElement("w:tblHeader"); th.set(qn("w:val"), "true"); trPr.append(th)
        for ri, row in enumerate(rows):
            cells = t.add_row().cells
            cs = OxmlElement("w:cantSplit"); cs.set(qn("w:val"), "true"); t.rows[-1]._tr.get_or_add_trPr().append(cs)
            for i, v in enumerate(row):
                cells[i].width = Cm(total * widths[i])
                rtl(cells[i].paragraphs[0])
                run(cells[i].paragraphs[0], v, i == 0, 11)
                if ri % 2 == 1:
                    shade(cells[i], "EEF3FA")
        d.add_paragraph()

    def box(kind, ttl, text):
        fills = {"info": "EEF3FA", "warn": "FFF6E8", "legal": "FDECEC", "key": "E9F6EE", "ex": "F4F7FB"}
        cols = {"info": blue, "warn": RGBColor(0x9A, 0x4A, 0x07), "legal": RGBColor(0x99, 0x1B, 0x1B), "key": RGBColor(0x0B, 0x6B, 0x3A), "ex": blue}
        t = d.add_table(rows=1, cols=1)
        t.style = "Table Grid"
        t._tbl.tblPr.append(OxmlElement("w:bidiVisual"))
        c = t.rows[0].cells[0]
        shade(c, fills[kind])
        rtl(c.paragraphs[0])
        run(c.paragraphs[0], ttl, True, 12, cols[kind])
        p2 = c.add_paragraph(); rtl(p2); run(p2, text, False, 11.5)
        d.add_paragraph()

    # couverture
    d.add_picture(LOGO, width=Cm(5))
    d.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    for _ in range(4):
        d.add_paragraph()
    para(title, True, 28, blue, align=WD_ALIGN_PARAGRAPH.CENTER)
    para(subtitle, False, 15, align=WD_ALIGN_PARAGRAPH.CENTER)
    para("Easy2Book · وثيقة للمراجعة والمصادقة · " + DATE, False, 11, align=WD_ALIGN_PARAGRAPH.CENTER)
    d.add_page_break()

    heads_list = [b[1] for b in blocks if b[0] == "h1"]
    if toc:
        para("فهرس المحتويات", True, 20, blue)
        for i, h in enumerate(heads_list, 1):
            para(f"{i}. {h}", size=12.5)
        d.add_page_break()

    # numéros de page
    fp = sec.footer.paragraphs[0]
    rtl(fp, WD_ALIGN_PARAGRAPH.CENTER)
    def fld(par, instr):
        r = par.add_run()
        a = OxmlElement("w:fldChar"); a.set(qn("w:fldCharType"), "begin")
        i = OxmlElement("w:instrText"); i.set(qn("xml:space"), "preserve"); i.text = instr
        e = OxmlElement("w:fldChar"); e.set(qn("w:fldCharType"), "end")
        r._r.append(a); r._r.append(i); r._r.append(e)
    run(fp, "Easy2Book · صفحة ", False, 9)
    fld(fp, "PAGE")

    for b in blocks:
        t = b[0]
        if t == "h1":
            p = para(b[1], True, 20, blue, style="Heading 1", space=8)
            p.paragraph_format.keep_with_next = True
        elif t == "h2":
            p = para(b[1], True, 15, blue, style="Heading 2", space=4)
            p.paragraph_format.keep_with_next = True
        elif t == "p":
            para(b[1])
        elif t in ("ul", "ol"):
            for i, x in enumerate(b[1], 1):
                para(("• " if t == "ul" else f"{i}. ") + x, space=3)
        elif t == "table":
            table(b[1], b[2], b[3])
        elif t == "callout":
            box(b[1], b[2], b[3])
        elif t == "pagebreak":
            d.add_page_break()
        elif t == "price":
            table(["نوع الغرفة", "السعر للشخص (دينار تونسي)"], [[l, C.fmt(p)] for l, p in DOCS_PRICE(b[1])], [0.6, 0.4])
        elif t == "faq":
            p = para(f"{b[1]}. {b[2]}", True, 12.5, blue, space=2)
            p.paragraph_format.keep_with_next = True
            para(b[3], space=10)
    # style titres : couleur/police arabes
    for sname in ("Heading 1", "Heading 2"):
        s = d.styles[sname]
        s.font.name = FONT
        s.element.rPr.rFonts.set(qn("w:cs"), FONT)
        s.element.rPr.rFonts.set(qn("w:ascii"), FONT)
        s.element.rPr.rFonts.set(qn("w:hAnsi"), FONT)
    d.save(path)


# ------------------------------------------------------------------ jeux de documents
def main():
    import json
    qp=os.path.join(os.path.dirname(__file__),'queue.json')
    if os.path.exists(qp): os.remove(qp)
    os.makedirs(OUT, exist_ok=True)
    main_blocks = C.build_blocks()
    T1 = "الوثيقة التجارية الرسمية لعروض العمرة 2027"
    S1 = "وثيقة مرجعية شاملة · عمرة العشر الأواخر من رمضان وعمرة رمضان لمدة 25 يوماً"
    render_pdf(full_html(T1, S1, main_blocks), f"{OUT}/01-document-officiel-omra-2027.pdf")
    render_docx(T1, S1, main_blocks, f"{OUT}/02-document-officiel-omra-2027-modifiable.docx")

    comp = [("h1", "جدول مقارنة العرضين"),
            ("p", "جدول واحد يجمع الفروق والعناصر المشتركة بين العرضين. الأسعار للشخص الواحد بالدينار التونسي."),
            ("table", ["البند", "عمرة العشر الأواخر", "عمرة 25 يوماً"], C.comparison_rows(), [0.2, 0.4, 0.4]),
            ("callout", "warn", "ما لم يُؤكَّد بعد", "العدد الدقيق لليالي في كل فندق، وأوقات الدخول والخروج، والتفاصيل النهائية للرحلات: غير مؤكدة بعد."),
            ]
    T2 = "جدول مقارنة عروض العمرة 2027"
    render_pdf(full_html(T2, "عمرة العشر الأواخر مقابل عمرة 25 يوماً", comp, toc=False).replace('class="cover"', 'class="cover" style="height:200mm"'), f"{OUT}/03-tableau-comparatif-omra-2027.pdf")
    render_docx(T2, "عمرة العشر الأواخر مقابل عمرة 25 يوماً", comp, f"{OUT}/03-tableau-comparatif-omra-2027.docx", toc=False)

    wt = C.website_texts()
    T3 = "النصوص التجارية الجاهزة لصفحات Easy2Book"
    render_pdf(full_html(T3, "مسودات للمراجعة · لم تُنشر على الموقع", wt), f"{OUT}/04-textes-commerciaux-pages-omra-2027.pdf")
    render_docx(T3, "مسودات للمراجعة · لم تُنشر على الموقع", wt, f"{OUT}/04-textes-commerciaux-pages-omra-2027.docx")

    fq = [("h1", "أسئلة العملاء وأجوبتها"),
          ("p", "أجوبة جاهزة لفريق المبيعات، بلغة بسيطة، مطابقة لما أكده صاحب المشروع.")] + [("faq", i, q, a) for i, (q, a) in enumerate(C.FAQ, 1)]
    T4 = "أسئلة العملاء وأجوبتها · عمرة 2027"
    render_pdf(full_html(T4, "أربعة عشر سؤالاً وجواباً", fq, toc=False), f"{OUT}/05-questions-reponses-clients-omra-2027.pdf")
    render_docx(T4, "أربعة عشر سؤالاً وجواباً", fq, f"{OUT}/05-questions-reponses-clients-omra-2027.docx", toc=False)


main()
print("ok")
