// Session times for students outside the UK. The bootcamp runs at a UK time (settings.session_time, e.g.
// "7:00pm UK time"); emails add the same moment in a few cities. Times follow each place's clock changes,
// worked out for the next Friday session (or the first one, before the start date).

const CITIES = [
  ['Lagos', 'Africa/Lagos'],
  ['Johannesburg', 'Africa/Johannesburg'],
  ['Dubai', 'Asia/Dubai'],
  ['New York', 'America/New_York'],
];

// Minutes the zone is ahead of UTC at this instant.
function offsetMinutes(zone, at) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(at).map((x) => [x.type, x.value]));
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(at.getTime() / 60000) * 60000) / 60000;
}

// "7:00pm UK time" → { hour: 19, minute: 0 }; null if it can't be read.
export function parseUkTime(text) {
  const m = /(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)/i.exec(String(text || ''));
  if (!m) return null;
  let hour = +m[1] % 12;
  if (m[3].toLowerCase() === 'pm') hour += 12;
  return { hour, minute: +(m[2] || 0) };
}

// The UTC instant of the next Friday session at this UK wall-clock time, on or after `from`
// (and not before the start date, if one can be read from e.g. "Friday, 11 December 2026").
export function nextSessionInstant(time, startDate, now = new Date()) {
  const start = Date.parse(String(startDate || '').replace(/^[A-Za-z]+,\s*/, '') + ' 00:00 UTC');
  const from = new Date(Math.max(now.getTime(), Number.isNaN(start) ? 0 : start));
  for (let i = 0; i < 8; i++) {
    const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate() + i));
    if (d.getUTCDay() !== 5) continue;
    const guess = new Date(d.getTime() + (time.hour * 60 + time.minute) * 60000);
    const at = new Date(guess.getTime() - offsetMinutes('Europe/London', guess) * 60000);
    if (at >= now) return at;
  }
  return null;
}

const fmtTime = (zone, at) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: 'numeric', minute: '2-digit', hour12: true })
  .format(at).replace(/\s/g, '').toLowerCase();
const fmtDay = (zone, at) => new Intl.DateTimeFormat('en-GB', { timeZone: zone, weekday: 'long' }).format(at);

// "7:00pm UK time" → "7:00pm UK time (8:00pm Lagos, 9:00pm Johannesburg, 11:00pm Dubai, 2:00pm New York)".
// Unreadable text is returned unchanged.
export function withWorldTimes(sessionTime, startDate, now = new Date()) {
  const time = parseUkTime(sessionTime);
  const at = time && nextSessionInstant(time, startDate, now);
  if (!at) return sessionTime || '';
  const ukDay = fmtDay('Europe/London', at);
  const list = CITIES.map(([name, zone]) => {
    const day = fmtDay(zone, at);
    return `${fmtTime(zone, at)}${day === ukDay ? '' : ` ${day}`} ${name}`;
  });
  return `${sessionTime} (${list.join(', ')})`;
}
