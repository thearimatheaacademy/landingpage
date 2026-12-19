# Weekly learning materials

Every resource should serve at least one of three purposes: **understanding, application or transformation**.

Each week follows one cycle: **Learn** (the Friday session) → **Reflect** (key takeaways and a short workbook, at the
weekend) → **Apply** (a 4-day challenge, Monday to Thursday) → **Share & build** (the next Friday).

## Files

- `weekNN/content.py`: that week's words (takeaways, frameworks, workbook questions, challenge) and the few layout
  choices that differ by week (the cycle, the challenge page, extra boxes). Edit here; copy the latest week to start a new one.
- `tools.py`: the Kingdom Builder's Toolkit templates, released in the week each is first used.
- `build.py`, then `render.cjs`: make the PDFs and Word templates in `out/weekNN/`, plus `portal-description.txt`
  (the text for that session's description in the dashboard).

```bash
python3 learning/build.py && node learning/render.cjs        # every week
python3 learning/build.py 02 && node learning/render.cjs     # just Week 2
```

Rebuilding changes the Word files' internal timestamps even when nothing else changed; restore earlier weeks with
`git checkout learning/out/week01/` if you only meant to rebuild one.

The interactive version of each week's workbook and challenge lives in the portal's Blueprint
(`public/landing/lms/workbook.js`, e.g. `week1Pages()`, `week2Pages()`). Keep the questions in step with `content.py`.

## Putting a week live

1. In the dashboard, open the session under **Sessions** and paste `portal-description.txt` into the description.
2. Upload the guide and the framework as **Learning guide** files.
3. Upload each tool (PDF and Word) as a **Toolkit template**. Tools also appear in the Kingdom Builder's Toolkit on the
   students' Resources page.
