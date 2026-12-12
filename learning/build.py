#!/usr/bin/env python3
"""Build the Week 1 learning materials.

    python3 learning/build.py && node learning/render.cjs

Writes HTML (then PDFs, via render.cjs) and Word templates to learning/out/week01/, plus portal-description.txt:
the text for the Week 1 session's description in the dashboard.
"""
import html, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, 'week01'))
from content import SESSION, BIG_IDEA, TAKEAWAYS, QUOTE, START_HERE, FRAMEWORK, WORKBOOK, CHALLENGE  # noqa: E402
from tools import TOOLS, WEEK1_TOOLS  # noqa: E402

OUT = os.path.join(HERE, 'out', 'week01')
CSS = os.path.join(HERE, 'style.css')
e = html.escape


def doc(title, body):
    return (f'<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>{e(title)}</title>'
            f'<link rel="stylesheet" href="file://{CSS}"></head><body>{body}</body></html>')


def band(eyebrow, title, sub, meta=''):
    return (f'<div class="band"><div class="eyebrow">{eyebrow}</div><h1>{title}</h1><div class="sub">{sub}</div>'
            f'{f"<div class=meta>{meta}</div>" if meta else ""}</div>')


def two_tone(a, b):
    return f'<h2 class="sec">{a} <b>{b}</b></h2>'


def framework_block():
    cells = ''.join(f'<div><span class="n">{n}</span><h4>{e(t)}</h4><p class="fq">{e(q)}</p><p>{e(d)}</p></div>'
                    for n, t, q, d in FRAMEWORK)
    return (f'<div class="eyebrow">An Arimathea Academy framework</div><div class="bar"></div>'
            f'{two_tone("The Kingdom", "Positioning Framework")}'
            '<p class="lead">From divine purpose to meaningful Kingdom contribution. Six elements you will keep coming back to '
            'throughout Kingdom School.</p>'
            f'<div class="fw">{cells}</div>'
            '<div class="arrow">Purpose → Positioning → Capacity → Impact → Influence → Kingdom contribution</div>'
            '<div class="box cream"><h3>How the programme builds it</h3><p>Each faculty session strengthens one or more '
            'elements. A session on funding builds <b>capacity</b>; business strategy builds <b>positioning</b> and '
            '<b>impact</b>; leadership builds <b>influence</b>. By Week 15 you will see how all six work together in your '
            'own life, work and calling.</p><p style="margin:0">Week 1 laid the foundation: <b>purpose</b>, <b>positioning</b>, '
            'and the difference between <b>impact</b> and <b>influence</b>.</p></div>')


def guide():
    s = SESSION
    cycle = ''.join(f'<div><span>{w}</span><b>{t}</b><p>{d}</p></div>' for w, t, d in [
        ('Friday 11 Dec', 'Learn', 'The live session. Rewatch the replay any time.'),
        ('Weekend', 'Reflect', 'Read the takeaways (10 mins) and complete the workbook (20–30 mins).'),
        ('Mon 14 – Thu 17', 'Apply', 'The 4-day challenge: 15–30 minutes a day, using the tools.'),
        ('Friday 18 Dec', 'Share & build', 'Share one discovery, then build on it in Session 2.'),
    ])
    takeaways = ''.join(f'<div class="tk"><div class="n">{i}</div><div><h3>{e(h)}</h3><p>{b}</p></div></div>'
                        for i, (h, b) in enumerate(TAKEAWAYS, 1))
    page1 = (band('The Arimathea Academy · Weekly Learning &amp; Application Guide', f'Session {s["number"]}',
                  e(s['title']), f'Faculty: {e(s["faculty"])} · {e(s["date"])}')
             + '<div class="eyebrow">Your week at a glance</div><div class="bar"></div>'
             + f'<div class="cycle">{cycle}</div>'
             + '<p class="small">Everything in this guide is also in the student portal: the takeaways on the Week 1 session '
               'page, and the workbook and challenge in your Arimathea Blueprint (Workbook › Session 1), where your answers save '
               'as you type. Use whichever suits you.</p>'
             + '<div class="eyebrow" style="margin-top:12px">Part 1 · Understand</div><div class="bar"></div>'
             + two_tone('Key', 'takeaways')
             + f'<div class="box cream"><h3>The big idea</h3><p style="margin:0">{e(BIG_IDEA)}</p></div>'
             + takeaways
             + f'<div class="quote">“{e(QUOTE[0])}”<br><span class="ref">{e(QUOTE[1])}</span></div>'
             + '<div class="box"><h3>Where to start, from the Q&amp;A</h3><ul class="tight">'
             + ''.join(f'<li>{e(x)}</li>' for x in START_HERE) + '</ul></div>')
    page_fw = f'<div class="page">{framework_block()}</div>'
    wb = ''
    for letter, name, qs in WORKBOOK:
        wb += f'<div class="part">Section {letter} · {e(name)}</div>'
        for q, kind in qs:
            extra = ('<div class="choices"><span>Survival</span><span>Personal success</span><span>Impact</span>'
                     '<span>Influence</span></div>') if kind == 'choices' else ''
            wb += f'<div class="q"><label>{e(q)}</label>{extra}<div class="lines {"s" if kind else ""}"></div></div>'
    page_wb = ('<div class="page"><div class="eyebrow">Part 2 · Reflect · about 20–30 minutes</div><div class="bar"></div>'
               + two_tone('Practical', 'student workbook')
               + '<p>These questions build on the pre-assessment you have already done, so they focus only on this session. '
                 'Write honestly: no one marks this.</p>' + wb + '</div>')
    days = ''
    for d, n, title, task, deliverable, tool in CHALLENGE:
        days += (f'<div class="day"><div class="d"><span>{d}</span><b>{n}</b></div><div class="c"><h3>{e(title)}</h3>'
                 f'<p style="margin:0">{e(task)}</p><div class="del"><b>Deliverable</b>{e(deliverable)}'
                 f'{f" &nbsp;·&nbsp; <b>Tool</b>{e(tool)}" if tool else ""}</div></div></div>')
    page_ch = ('<div class="page"><div class="eyebrow">Part 3 · Apply · 14–17 December 2026</div><div class="bar"></div>'
               + two_tone('The Kingdom', 'Positioning Challenge')
               + '<p class="lead">Four days, 15–30 minutes a day. Keep praying throughout, not just on Monday.</p>' + days
               + '<div class="box cream"><h3>Friday: share and build</h3><p style="margin:0">At the start of Session 2 on '
                 'Friday 18 December, a few students will share what they discovered or did. Come ready to share one thing, in a '
                 'sentence or two. There are no wrong answers: this is about progress, not performance.</p></div>'
               + '<div class="box"><h3>Your tools this week</h3><p style="margin:0">In the portal under Resources › The Kingdom '
                 'Builder’s Toolkit, as printable PDFs and editable Word documents:</p><ul class="tight" style="margin-top:4px">'
               + ''.join(f'<li><b>{e(TOOLS[t]["name"])}</b>: {e(TOOLS[t]["intro"].split(".")[0])}.</li>' for t in WEEK1_TOOLS)
               + '</ul></div></div>')
    return doc(f'Session {s["number"]} Learning & Application Guide',
               f'<div class="page">{page1}</div>{page_fw}{page_wb}{page_ch}')


def framework_page():
    return doc('The Kingdom Positioning Framework',
               band('The Arimathea Academy · Kingdom School', 'The Kingdom Positioning Framework',
                    'From divine purpose to meaningful Kingdom contribution') + framework_block().split('<div class="bar"></div>', 1)[1]
               .split('</h2>', 1)[1])


def tool_page(key):
    t = TOOLS[key]
    head = band(f'The Kingdom Builder’s Toolkit · {e(t["group"])}', e(t['name']), 'A working template, yours to keep and reuse')
    cols = ''.join(f'<th>{e(c)}</th>' for c in t['columns'])
    rows = ''.join(f'<tr><td class="label">{e(a)}</td><td class="ex">{e(b)}</td><td class="write"></td></tr>' for a, b in t['rows'])
    body = head + f'<p class="lead">{e(t["intro"])}</p><table><tr>{cols}</tr>{rows}</table>'
    if t.get('tracker'):
        tcols = ''.join(f'<th>{e(c)}</th>' for c in t['tracker'])
        trows = ''.join('<tr>' + ''.join('<td style="height:30px"></td>' for _ in t['tracker']) + '</tr>' for _ in range(6))
        body += f'<h3 style="margin-top:12px">Relationship tracker</h3><table><tr>{tcols}</tr>{trows}</table>'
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
        p = d.add_paragraph(); p.paragraph_format.space_before = Pt(10); r = p.add_run('Relationship tracker'); r.bold = True; r.font.color.rgb = green
        table(t['tracker'], [[''] * len(t['tracker']) for _ in range(8)], [55, 65, 55, 60, 32], height=480)
    p = d.add_paragraph(); p.paragraph_format.space_before = Pt(10); r = p.add_run('Tips'); r.bold = True; r.font.color.rgb = green
    for x in t['tips']:
        d.add_paragraph(x, style='List Bullet')
    p = d.add_paragraph(); r = p.add_run('The Arimathea Academy · Kingdom School of Business & Ministry'); r.font.size = Pt(8); r.font.color.rgb = brown
    d.save(path)


def portal_text():
    s = SESSION
    lines = [f'Session {s["number"]} with {s["faculty"]} · {s["date"]}', '', 'THE BIG IDEA', BIG_IDEA, '', 'KEY TAKEAWAYS']
    import re
    for i, (h, b) in enumerate(TAKEAWAYS, 1):
        plain = re.sub(r'<[^>]+>', '', b)
        lines += [f'{i}. {h}', plain, '']
    lines += [f'“{QUOTE[0]}” {QUOTE[1].replace(" (lightly edited)", ", lightly edited")}', '', 'THIS WEEK',
              'Weekend: complete Session 1 in your workbook (about 20–30 minutes).',
              'Monday 14 to Thursday 17 December: the Kingdom Positioning Challenge, 15–30 minutes a day (in your workbook).',
              'Friday 18 December: come ready to share one thing you discovered or did.', '',
              'The Learning & Application Guide, the Kingdom Positioning Framework and this week’s tools are below, and in Resources.']
    return '\n'.join(lines)


def main():
    os.makedirs(OUT, exist_ok=True)
    files = {'Session-01-Learning-and-Application-Guide.html': guide(),
             'Kingdom-Positioning-Framework.html': framework_page()}
    for k in WEEK1_TOOLS:
        files[f'{TOOLS[k]["name"].replace(" ", "-")}.html'] = tool_page(k)
        tool_docx(k, os.path.join(OUT, f'{TOOLS[k]["name"].replace(" ", "-")}.docx'))
    for name, content in files.items():
        open(os.path.join(OUT, name), 'w', encoding='utf-8').write(content)
    open(os.path.join(OUT, 'portal-description.txt'), 'w', encoding='utf-8').write(portal_text())
    print('\n'.join(sorted(os.listdir(OUT))))


if __name__ == '__main__':
    main()
