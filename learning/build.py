#!/usr/bin/env python3
"""Build the weekly learning materials.

    python3 learning/build.py && node learning/render.cjs          (every week)
    python3 learning/build.py 02 && node learning/render.cjs      (one week)

For each learning/weekNN/content.py, writes HTML (then PDFs, via render.cjs) and Word templates to
learning/out/weekNN/, plus portal-description.txt: the text for that session's description in the dashboard.
"""
import glob, html, importlib.util, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from tools import TOOLS  # noqa: E402

CSS = os.path.join(HERE, 'style.css')
e = html.escape

WEEK1_SMALL = ('Everything in this guide is also in the student portal: the takeaways on the Week {w} session page, and the '
               'workbook and challenge in your Arimathea Blueprint (Workbook › Session {w}), where your answers save as you type. '
               'Use whichever suits you.')


def load(week):
    spec = importlib.util.spec_from_file_location(f'content_week{week}', os.path.join(HERE, f'week{week}', 'content.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def doc(title, body):
    return (f'<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>{e(title)}</title>'
            f'<link rel="stylesheet" href="file://{CSS}"></head><body>{body}</body></html>')


def band(eyebrow, title, sub, meta=''):
    return (f'<div class="band"><div class="eyebrow">{eyebrow}</div><h1>{title}</h1><div class="sub">{sub}</div>'
            f'{f"<div class=meta>{meta}</div>" if meta else ""}</div>')


def two_tone(a, b):
    return f'<h2 class="sec">{a} <b>{b}</b></h2>'


def framework_block(fw):
    cells = ''.join(f'<div><span class="n">{n}</span><h4>{e(t)}</h4><p class="fq">{e(q)}</p><p>{e(d)}</p></div>'
                    for n, t, q, d in fw['items'])
    return (f'<div class="eyebrow">{fw["eyebrow"]}</div><div class="bar"></div>'
            f'{two_tone(fw["a"], fw["b"])}'
            f'<p class="lead">{fw["lead"]}</p>'
            f'<div class="fw">{cells}</div>'
            f'<div class="arrow">{fw["arrow"]}</div>'
            f'{fw.get("note", "")}')


def workbook_html(sections):
    out = ''
    for letter, name, qs in sections:
        out += f'<div class="part">Section {letter} · {e(name)}</div>'
        for q, kind in qs:
            extra = ('<div class="choices"><span>Survival</span><span>Personal success</span><span>Impact</span>'
                     '<span>Influence</span></div>') if kind == 'choices' else ''
            out += f'<div class="q"><label>{e(q)}</label>{extra}<div class="lines {"s" if kind else ""}"></div></div>'
    return out


def days_html(items):
    out = ''
    for item in items:
        if isinstance(item, str):  # a note between days, e.g. a break
            out += item
            continue
        d, n, title, task, deliverable, tool = item[:6]
        when = item[6] if len(item) > 6 else ''
        body = (f'<ul class="tight" style="margin:0">{"".join(f"<li>{e(x)}</li>" for x in task)}</ul>' if isinstance(task, list)
                else f'<p style="margin:0">{e(task)}</p>')
        out += (f'<div class="day"><div class="d"><span>{d}</span><b>{n}</b></div><div class="c">'
                f'{f"<div class=eyebrow>{e(when)}</div>" if when else ""}<h3>{e(title)}</h3>'
                f'{body}<div class="del"><b>Deliverable</b>{e(deliverable)}'
                f'{f" &nbsp;·&nbsp; <b>Tool</b>{e(tool)}" if tool else ""}</div></div></div>')
    return out


def tools_box(c):
    items = ''.join(f'<li><b>{e(TOOLS[t]["name"])}</b>: {e(TOOLS[t]["intro"].split(".")[0])}.</li>' for t in c.WEEK_TOOLS)
    items += ''.join(f'<li>{x}</li>' for x in getattr(c, 'EARLIER_TOOLS', []))
    return ('<div class="box"><h3>Your tools this week</h3><p style="margin:0">In the portal under Resources › The Kingdom '
            'Builder’s Toolkit, as printable PDFs and editable Word documents:</p><ul class="tight" style="margin-top:4px">'
            + items + '</ul></div>')


def guide(c):
    s = c.SESSION
    cycle = ''.join(f'<div><span>{w}</span><b>{t}</b><p>{d}</p></div>' for w, t, d in c.CYCLE)
    takeaways = ''.join(f'<div class="tk"><div class="n">{i}</div><div><h3>{e(h)}</h3><p>{b}</p></div></div>'
                        for i, (h, b) in enumerate(c.TAKEAWAYS, 1))
    extra = getattr(c, 'EXTRA_BOX', None)
    page1 = (band('The Arimathea Academy · Weekly Learning &amp; Application Guide', f'Session {s["number"]}',
                  e(s['title']), f'Faculty: {e(s["faculty"])} · {e(s["date"])}')
             + '<div class="eyebrow">Your week at a glance</div><div class="bar"></div>'
             + f'<div class="cycle">{cycle}</div>'
             + f'<p class="small">{WEEK1_SMALL.format(w=s["week"])}</p>'
             + '<div class="eyebrow" style="margin-top:12px">Part 1 · Understand</div><div class="bar"></div>'
             + two_tone('Key', 'takeaways')
             + f'<div class="box cream"><h3>The big idea</h3><p style="margin:0">{e(c.BIG_IDEA)}</p></div>'
             + takeaways
             + f'<div class="quote">“{e(c.QUOTE[0])}”<br><span class="ref">{e(c.QUOTE[1])}</span></div>'
             + (f'<div class="box"><h3>{extra[0]}</h3><ul class="tight">' + ''.join(f'<li>{e(x)}</li>' for x in extra[1]) + '</ul></div>'
                if extra else ''))
    pages_fw = ''.join(f'<div class="page">{framework_block(fw)}</div>' for fw in c.FRAMEWORKS)
    wb = c.WORKBOOK_PAGE
    page_wb = (f'<div class="page"><div class="eyebrow">{wb["eyebrow"]}</div><div class="bar"></div>'
               + two_tone(wb['a'], wb['b']) + f'<p>{wb["intro"]}</p>' + workbook_html(c.WORKBOOK)
               + wb.get('after', '') + '</div>')
    ch = c.CHALLENGE_PAGE
    page_ch = (f'<div class="page"><div class="eyebrow">{ch["eyebrow"]}</div><div class="bar"></div>'
               + two_tone(ch['a'], ch['b'])
               + f'<p class="lead">{ch["lead"]}</p>' + ch.get('before', '') + days_html(c.CHALLENGE)
               + ch['after'] + tools_box(c) + '</div>')
    rec = getattr(c, 'RECORD', None)
    page_rec = ''
    if rec:
        page_rec = (f'<div class="page"><div class="eyebrow">{rec["eyebrow"]}</div><div class="bar"></div>'
                    + two_tone(rec['a'], rec['b']) + f'<p>{rec["intro"]}</p>' + workbook_html(rec['sections'])
                    + rec.get('after', '') + '</div>')
    order = getattr(c, 'GUIDE_ORDER', ['wb', 'ch'])
    parts = {'wb': page_wb, 'ch': page_ch, 'rec': page_rec}
    return doc(f'Session {s["number"]} Learning & Application Guide',
               f'<div class="page">{page1}</div>{pages_fw}' + ''.join(parts[p] for p in order))


def framework_page(c):
    def one(fw):
        return band(fw['page_eyebrow'], fw['page_title'], fw['page_sub']) + framework_block(fw).split('<div class="bar"></div>', 1)[1].split('</h2>', 1)[1]
    if len(c.FRAMEWORKS) == 1:
        return doc(c.FRAMEWORK_FILE[1], one(c.FRAMEWORKS[0]))
    return doc(c.FRAMEWORK_FILE[1], ''.join(f'<div class="page">{one(fw)}</div>' for fw in c.FRAMEWORKS))


def tool_page(key):
    t = TOOLS[key]
    head = band(f'The Kingdom Builder’s Toolkit · {e(t["group"])}', e(t['name']), 'A working template, yours to keep and reuse')
    cols = ''.join(f'<th>{e(c)}</th>' for c in t['columns'])
    rows = ''.join(f'<tr><td class="label">{e(a)}</td><td class="ex">{e(b)}</td><td class="write"></td></tr>' for a, b in t['rows'])
    body = head + f'<p class="lead">{e(t["intro"])}</p><table><tr>{cols}</tr>{rows}</table>'
    if t.get('row_height'):  # a tighter sheet, so it fits on one page
        body = f'<style>td.write {{ height: {t["row_height"]}px; }}</style>' + body
    if t.get('tracker'):
        tcols = ''.join(f'<th>{e(c)}</th>' for c in t['tracker'])
        trows = ''.join('<tr>' + ''.join('<td style="height:30px"></td>' for _ in t['tracker']) + '</tr>' for _ in range(t.get('tracker_rows', 6)))
        body += f'<h3 style="margin-top:12px">{e(t.get("tracker_title", "Relationship tracker"))}</h3><table><tr>{tcols}</tr>{trows}</table>'
    body += '<div class="box cream"><h3>Tips</h3><ul class="tight" style="margin:0">' + ''.join(f'<li>{e(x)}</li>' for x in t['tips']) + '</ul></div>'
    return doc(t['name'], body)


def tool_docx(key, path):
    from docx import Document
    from docx.enum.section import WD_ORIENT
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn
    from docx.shared import Pt, RGBColor, Mm

    t = TOOLS[key]
    d = Document()
    sec = d.sections[0]
    sec.orientation = WD_ORIENT.LANDSCAPE
    sec.page_width, sec.page_height = Mm(297), Mm(210)
    for side in ('left_margin', 'right_margin', 'top_margin', 'bottom_margin'):
        setattr(sec, side, Mm(15))
    st = d.styles['Normal']
    st.font.name, st.font.size = 'Calibri', Pt(10.5)
    green, brown = RGBColor(0x23, 0x57, 0x1F), RGBColor(0x8A, 0x64, 0x20)

    def shade(cell, hex_):
        tc = cell._tc.get_or_add_tcPr()
        s = OxmlElement('w:shd'); s.set(qn('w:val'), 'clear'); s.set(qn('w:color'), 'auto'); s.set(qn('w:fill'), hex_); tc.append(s)

    p = d.add_paragraph(); r = p.add_run(f'THE KINGDOM BUILDER’S TOOLKIT · {t["group"].upper()}'); r.font.size = Pt(8.5); r.font.color.rgb = brown; r.bold = True
    p = d.add_paragraph(); r = p.add_run(t['name']); r.font.size = Pt(20); r.bold = True; r.font.color.rgb = green
    d.add_paragraph(t['intro'])

    def table(headers, rows, widths, height=None):
        tb = d.add_table(rows=1, cols=len(headers)); tb.style = 'Table Grid'
        for i, h in enumerate(headers):
            c = tb.rows[0].cells[i]; c.text = ''; run = c.paragraphs[0].add_run(h.upper()); run.bold = True
            run.font.size = Pt(8.5); run.font.color.rgb = RGBColor(0xFB, 0xF5, 0xE3); shade(c, '1E3A1B')
        for row in rows:
            cells = tb.add_row().cells
            for i, v in enumerate(row):
                cells[i].text = v
                if i == 0 and v:
                    cells[i].paragraphs[0].runs[0].bold = True; cells[i].paragraphs[0].runs[0].font.color.rgb = green
                if i == 1 and len(row) == 3:
                    for run in cells[i].paragraphs[0].runs: run.italic = True; run.font.color.rgb = RGBColor(0x5B, 0x58, 0x4C)
        for row in tb.rows:
            for i, w in enumerate(widths): row.cells[i].width = Mm(w)
            if height and row is not tb.rows[0]:
                tr = row._tr.get_or_add_trPr(); h = OxmlElement('w:trHeight'); h.set(qn('w:val'), str(height)); tr.append(h)
        return tb

    table(t['columns'], [(a, b, '') for a, b in t['rows']], [60, 95, 112], height=620)
    if t.get('tracker'):
        p = d.add_paragraph(); p.paragraph_format.space_before = Pt(10); r = p.add_run(t.get('tracker_title', 'Relationship tracker')); r.bold = True; r.font.color.rgb = green
        n = len(t['tracker'])
        widths = t.get('tracker_widths') or ([55, 65, 55, 60, 32] if n == 5 else [round(267 / n)] * n)
        table(t['tracker'], [[''] * n for _ in range(t.get('tracker_rows', 8))], widths, height=480)
    p = d.add_paragraph(); p.paragraph_format.space_before = Pt(10); r = p.add_run('Tips'); r.bold = True; r.font.color.rgb = green
    for x in t['tips']:
        d.add_paragraph(x, style='List Bullet')
    p = d.add_paragraph(); r = p.add_run('The Arimathea Academy · Kingdom School of Business & Ministry'); r.font.size = Pt(8); r.font.color.rgb = brown
    d.save(path)


def portal_text(c):
    s = c.SESSION
    lines = [f'Session {s["number"]} with {s["faculty"]} · {s["date"]}', '', 'THE BIG IDEA', c.BIG_IDEA, '', 'KEY TAKEAWAYS']
    for i, (h, b) in enumerate(c.TAKEAWAYS, 1):
        plain = re.sub(r'<[^>]+>', '', b)
        lines += [f'{i}. {h}', plain, '']
    lines += [f'“{c.QUOTE[0]}” {c.QUOTE[1].replace(" (lightly edited)", ", lightly edited")}', '', c.PORTAL_HEADING]
    lines += c.PORTAL_WEEK + ['', c.PORTAL_FILES]
    return '\n'.join(lines)


def build(week):
    c = load(week)
    out = os.path.join(HERE, 'out', f'week{week}')
    os.makedirs(out, exist_ok=True)
    files = {f'Session-{c.SESSION["number"]}-Learning-and-Application-Guide.html': guide(c),
             f'{c.FRAMEWORK_FILE[0]}.html': framework_page(c)}
    for k in c.WEEK_TOOLS:
        files[f'{TOOLS[k]["name"].replace(" ", "-")}.html'] = tool_page(k)
        tool_docx(k, os.path.join(out, f'{TOOLS[k]["name"].replace(" ", "-")}.docx'))
    for name, content in files.items():
        open(os.path.join(out, name), 'w', encoding='utf-8').write(content)
    open(os.path.join(out, 'portal-description.txt'), 'w', encoding='utf-8').write(portal_text(c))
    print('\n'.join(f'week{week}/{f}' for f in sorted(os.listdir(out))))


def main():
    weeks = sys.argv[1:] or sorted(os.path.basename(p)[4:] for p in glob.glob(os.path.join(HERE, 'week[0-9][0-9]')))
    for w in weeks:
        build(w.zfill(2))


if __name__ == '__main__':
    main()
