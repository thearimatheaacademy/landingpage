// Renders the replay graphics for every session from sessions.json into graphics/.
// Run from the repo root:  node scripts/replay/render-graphics.cjs   (needs Playwright + internet for Google Fonts)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const dir = __dirname;
const out = path.join(dir, 'graphics');
const { sessions, time } = JSON.parse(fs.readFileSync(path.join(dir, 'sessions.json'), 'utf8'));
const page_url = 'file://' + path.join(dir, 'graphics.html');
const photos = path.join(dir, '..', '..', 'public', 'assets', 'img', 'speakers');
const posters = path.join(dir, '..', '..', 'public', 'landing', 'img', 'replays');
const long = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const short = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

(async () => {
  fs.mkdirSync(out, { recursive: true });
  fs.mkdirSync(posters, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const shot = async (params, file, opts = {}) => {
    await page.setViewportSize(opts.size || { width: 1920, height: 1080 });
    await page.goto(page_url + '?' + new URLSearchParams(params));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(out, file), omitBackground: !!opts.transparent, type: file.endsWith('.jpg') ? 'jpeg' : 'png', ...(file.endsWith('.jpg') ? { quality: 90 } : {}) });
  };
  await shot({ view: 'bug' }, 'bug.png', { transparent: true });
  for (const [i, s] of sessions.entries()) {
    const n = String(s.week).padStart(2, '0');
    const next = sessions[i + 1];
    const base = { week: s.week, date: long(s.date), speaker: s.speaker || '', role: s.role || '' };
    await shot({ ...base, view: 'title' }, `week${n}-title.png`);
    if (s.speaker) await shot({ ...base, view: 'name' }, `week${n}-name.png`, { transparent: true });
    await shot({ ...base, view: 'end', next: next ? `Next: Session ${String(next.week).padStart(2, '0')} · ${short(next.date)} · ${time}` : '' }, `week${n}-end.png`);
    // A photo in scripts/replay/photos/ (e.g. a better portrait for thumbnails) wins over the website one.
    const own = s.photo && path.join(dir, 'photos', `${s.photo}.jpg`);
    const photo = s.photo && (fs.existsSync(own) ? own : path.join(photos, `${s.photo}.png`));
    await shot({ ...base, view: 'thumb', photo: photo && fs.existsSync(photo) ? 'file://' + photo : '' }, `week${n}-thumbnail.jpg`, { size: { width: 1280, height: 720 } });
    // The student portal shows the same picture on the video player before a private recording starts.
    fs.copyFileSync(path.join(out, `week${n}-thumbnail.jpg`), path.join(posters, `week${n}.jpg`));
    console.log('week', n, s.speaker || '(speaker TBC)');
  }
  await browser.close();
})();
