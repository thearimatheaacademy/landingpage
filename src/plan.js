// Bootcamp payment plans. The server is the only place amounts and dates come from.
//   full:        £150 in one payment
//   instalments: £50 now, £50 one month later, £50 two months later (dates count from the first payment)
//   custom:      an admin-agreed `instalment_schedule` on the registrant, [{ amount: pence, due: 'YYYY-MM-DD' }, …];
//                entry 1 is paid at registration, later entries on their dates (migration 0011). If an admin marks the
//                student as paid before any money comes in, entry 1 also falls due on its own date (a deferred start).

export const FEE = 15000;
export const INSTALMENT = 5000;
export const INSTALMENTS = 3;

// A custom schedule, when an admin has set one (ignored unless the registrant is on instalments).
export const schedule = (r) => (r.payment_plan === 'instalments' && Array.isArray(r.instalment_schedule) && r.instalment_schedule.length ? r.instalment_schedule : null);

// A student given their place now, with the first agreed payment still to come on a later date.
export const deferredStart = (r) => !!schedule(r)?.[0]?.due && r.status === 'paid' && !(r.amount_paid > 0);

// How many instalments: the custom schedule's length, else £50 parts (3 for £150; 2 for a £100 discounted fee).
export const instalmentCount = (r) => schedule(r)?.length ?? Math.ceil((r.amount_due || FEE) / INSTALMENT);

export const gbp = (pence) => `£${(pence / 100).toLocaleString('en-GB', { minimumFractionDigits: pence % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

// Same day of the month, n months later (31 Jan + 1 month = 28/29 Feb).
export function addMonths(when, n) {
  const d = new Date(when);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d;
}

export const longDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });

// What this registrant should pay next, or null if nothing is owed.
export function nextPayment(r) {
  const due = r.amount_due || FEE;
  if (r.payment_plan !== 'instalments') return r.status === 'paid' ? null : { amount: due, instalment: null, balance: due };
  const paid = r.amount_paid || 0;
  const balance = due - paid;
  if (balance <= 0) return null;
  const plan = schedule(r);
  if (plan) {
    // The first entry not yet covered by what has been paid (a short payment leaves the rest of it due).
    let cum = 0;
    for (let i = 0; i < plan.length; i++) {
      cum += plan[i].amount;
      if (cum > paid) return { amount: Math.min(cum - paid, balance), instalment: i + 1, balance };
    }
    return { amount: balance, instalment: plan.length, balance };
  }
  return { amount: Math.min(INSTALMENT, balance), instalment: Math.floor(paid / INSTALMENT) + 1, balance };
}

// Due date of instalment n (1-based). Instalment 1 is the day they first paid (or today, before they pay).
// A custom schedule's later entries (and a deferred first one) fall due at 9am UTC on their date.
export function instalmentDueDate(r, n, now = Date.now()) {
  const plan = schedule(r);
  if (plan && plan[n - 1]?.due && (n > 1 || deferredStart(r))) return new Date(`${plan[n - 1].due}T09:00:00Z`);
  return addMonths(r.paid_at || now, n - 1);
}

// Text for the "{{payment_summary}}" merge tag in the confirmation email.
export function paymentSummary(r) {
  if (r.payment_plan !== 'instalments') return `your payment of ${gbp(r.amount_due || FEE)} has been received`;
  const paid = r.amount_paid || 0;
  const due = r.amount_due || FEE;
  if (paid >= due) return `your final instalment has been received, so your ${gbp(due)} fee is fully paid,`;
  const next = nextPayment(r);
  if (schedule(r)) {
    const rest = schedule(r).map((x, i) => ({ amount: i + 1 === next.instalment ? next.amount : x.amount, n: i + 1 })).filter((x) => x.n >= next.instalment)
      .map((x) => `${gbp(x.amount)} on ${longDate(instalmentDueDate(r, x.n))}`);
    const list = rest.length > 1 ? `${rest.slice(0, -1).join(', ')} and ${rest.at(-1)}` : rest[0];
    if (!paid) return `your payment plan has been agreed (${list}, with a payment link emailed on each date)`;
    return `your first payment of ${gbp(paid)} has been received (the rest is due as agreed: ${list})`;
  }
  const remaining = [];
  for (let n = next.instalment; n <= instalmentCount(r); n++) remaining.push(longDate(instalmentDueDate(r, n)));
  return `your first instalment of ${gbp(paid)} has been received (the remaining ${gbp(INSTALMENT)} instalments are due on ${remaining.join(' and ')})`;
}

// Text for "{{amount_due_now}}" in the unpaid-registration reminders.
export const amountDueNow = (r) => gbp(nextPayment(r)?.amount ?? (r.amount_due || FEE));
