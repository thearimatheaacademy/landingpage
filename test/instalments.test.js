import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DB, createClient } from './helpers/fake-supabase.mjs';
import { nextPayment, instalmentDueDate, paymentSummary, amountDueNow, addMonths, longDate } from '../src/plan.js';
import { runInstalmentReminders, dueKind, instalmentEmail } from '../src/instalments.js';
import { book, runRetreatReminders } from '../src/retreat.js';

const env = { SITE_URL: 'https://site.example', RESEND_API_KEY: 'x', EMAIL_FROM: 'a@b' };
let emails = [];
globalThis.fetch = async (_u, init) => { const b = JSON.parse(init.body); emails.push(...b); return Response.json({ data: b.map((_, i) => ({ id: 'e' + i })) }); };
beforeEach(() => { for (const t of Object.keys(DB.tables)) DB.tables[t] = []; emails = []; });

const DAY = 864e5;
const paidAt = '2026-11-12T10:00:00Z';
const reg = (o = {}) => ({ id: 'R1', first_name: 'Ada', last_name: 'Obi', email: 'ada@example.test', pay_token: 'tok', status: 'paid', payment_plan: 'instalments', amount_due: 15000, amount_paid: 5000, paid_at: paidAt, ...o });

test('plan: £50 now, then £50 a month later and two months later', () => {
  assert.deepEqual(nextPayment(reg({ status: 'pending', amount_paid: 0, paid_at: null })), { amount: 5000, instalment: 1, balance: 15000 });
  assert.deepEqual(nextPayment(reg()), { amount: 5000, instalment: 2, balance: 10000 });
  assert.deepEqual(nextPayment(reg({ amount_paid: 10000 })), { amount: 5000, instalment: 3, balance: 5000 });
  assert.equal(nextPayment(reg({ amount_paid: 15000 })), null);
  assert.equal(nextPayment(reg({ payment_plan: 'full', amount_paid: 15000 })), null);
  assert.deepEqual(nextPayment(reg({ payment_plan: 'full', status: 'pending', amount_paid: null })), { amount: 15000, instalment: null, balance: 15000 });
  assert.equal(longDate(instalmentDueDate(reg(), 2)), '12 December 2026');
  assert.equal(longDate(instalmentDueDate(reg(), 3)), '12 January 2027');
  assert.equal(addMonths('2027-01-31T12:00:00Z', 1).toISOString().slice(0, 10), '2027-02-28');
});

test('email wording follows the plan', () => {
  assert.equal(paymentSummary(reg({ payment_plan: 'full', amount_paid: 15000 })), 'your payment of £150 has been received');
  assert.match(paymentSummary(reg()), /first instalment of £50 has been received \(the remaining £50 instalments are due on 12 December 2026 and 12 January 2027\)/);
  assert.equal(amountDueNow(reg({ status: 'pending', amount_paid: 0 })), '£50');
  assert.equal(amountDueNow(reg({ payment_plan: 'full', status: 'pending', amount_paid: 0 })), '£150');
});

test('instalment emails: due on the date, reminder 3 days later, each once; nothing before the date or once paid', async () => {
  const due2 = Date.parse('2026-12-12T10:00:00Z');
  assert.equal(dueKind(reg(), new Set(), due2 - DAY), null);
  assert.equal(dueKind(reg(), new Set(), due2), 'due');
  assert.equal(dueKind(reg(), new Set(['R1:instalment_2_due']), due2 + DAY), null);
  assert.equal(dueKind(reg(), new Set(['R1:instalment_2_due']), due2 + 3 * DAY), 'reminder');

  const db = createClient();
  DB.tables.registrants.push(reg(), reg({ id: 'R2', email: 'full@example.test', payment_plan: 'full', amount_paid: 15000 }), reg({ id: 'R3', email: 'done@example.test', amount_paid: 15000 }));
  assert.equal((await runInstalmentReminders(env, db, due2)).sent, 1);
  assert.equal(emails[0].to[0], 'ada@example.test');
  assert.match(emails[0].subject, /due today/);
  assert.match(emails[0].html, /PAY INSTALMENT 2 OF 3 \(£50\)/);
  assert.match(emails[0].html, /https:\/\/site\.example\/api\/pay\?id=R1&amp;t=tok/);
  assert.equal((await runInstalmentReminders(env, db, due2 + DAY)).sent, 0);
  assert.equal((await runInstalmentReminders(env, db, due2 + 3 * DAY)).sent, 1);
  assert.match(emails[1].subject, /Reminder/);
  assert.equal((await runInstalmentReminders(env, db, due2 + 4 * DAY)).sent, 0);
});

test('retreat postponed: no bookings, no balance reminders', async () => {
  const db = createClient();
  const res = await book(new Request('https://x/', { method: 'POST', body: '{}' }), env, db);
  assert.equal(res.status, 410);
  assert.match((await res.json()).error, /postponed/);
  DB.tables.retreat_bookings.push({ id: 'B', reference: 'RT-1', first_name: 'A', last_name: 'B', email: 'a@x.test', status: 'deposit_paid', total_amount: 34500, amount_paid: 5000, deposit_paid_at: '2026-11-03T23:05:23Z', pay_token: 't' });
  assert.equal((await runRetreatReminders(env, db, Date.parse('2026-11-17T23:10:00Z'))).sent, 0);
  assert.equal(emails.length, 0);
});

test('a £100 discounted fee paid in two £50 parts: emails say 2 of 2, and the second £50 finishes it', () => {
  const r = { payment_plan: 'instalments', status: 'paid', amount_due: 10000, amount_paid: 5000, paid_at: '2026-11-03T00:00:00Z' };
  assert.deepEqual(nextPayment(r), { amount: 5000, instalment: 2, balance: 5000 });
  const due = instalmentEmail(r, 'due');
  assert.equal(due.subject, 'The rest of your Kingdom School fee');
  assert.doesNotMatch(due.subject + due.html, /due today|INSTALMENT 2 OF 3/i);
  assert.match(due.html, /PAY THE REMAINING £50/);
  assert.match(due.html, /Paid so far:<\/strong> £50 of £100/);
  assert.match(instalmentEmail(r, 'reminder').html, /remaining <strong>£50<\/strong> of your discounted bootcamp fee/);
  // An admin's manual link email for them says 2 of 2.
  assert.match(instalmentEmail(r, 'link').html, /PAY INSTALMENT 2 OF 2 \(£50\)/);
  // Reminder a week after the email, not 3 days.
  const DAYMS = 864e5, sentAt = Date.parse('2026-12-03T00:00:00Z');
  const done = new Set([`${r.id}:instalment_2_due`]);
  assert.equal(dueKind(r, done, sentAt + 4 * DAYMS), null);
  assert.equal(dueKind(r, done, sentAt + 7 * DAYMS), 'reminder');
  assert.match(instalmentEmail({ ...r, amount_paid: 10000 }, 'receipt').html, /£100 fee is now <strong>fully paid/);
  // The usual £150 plan still says 3.
  assert.match(instalmentEmail({ ...r, amount_due: 15000 }, 'due').html, /PAY INSTALMENT 2 OF 3/);
  assert.doesNotMatch(instalmentEmail({ ...r, amount_due: 15000 }, 'due').html, /discounted/);
});

test('custom agreed schedule: £20 now, £30 on 31 Dec, £50 on 31 Jan, £50 on 28 Feb', () => {
  const sched = [{ amount: 2000, due: '2026-12-04' }, { amount: 3000, due: '2026-12-31' }, { amount: 5000, due: '2027-01-31' }, { amount: 5000, due: '2027-02-28' }];
  const base = { payment_plan: 'instalments', amount_due: 15000, instalment_schedule: sched };
  // Before paying: £20 now.
  assert.deepEqual(nextPayment({ ...base, status: 'pending', amount_paid: 0 }), { amount: 2000, instalment: 1, balance: 15000 });
  const r = { ...base, status: 'paid', amount_paid: 2000, paid_at: '2026-12-04T15:00:00Z' };
  assert.deepEqual(nextPayment(r), { amount: 3000, instalment: 2, balance: 13000 });
  assert.equal(instalmentDueDate(r, 2).toISOString(), '2026-12-31T09:00:00.000Z');
  assert.equal(instalmentDueDate(r, 4).toISOString(), '2027-02-28T09:00:00.000Z');
  assert.equal(paymentSummary(r), 'your first payment of £20 has been received (the rest is due as agreed: £30 on 31 December 2026, £50 on 31 January 2027 and £50 on 28 February 2027)');
  assert.match(instalmentEmail(r, 'due').html, /PAY INSTALMENT 2 OF 4 \(£30\)/);
  // Nothing goes out before 31 December; the "due" email goes on the day.
  assert.equal(dueKind(r, new Set(), Date.parse('2026-12-30T12:00:00Z')), null);
  assert.equal(dueKind(r, new Set(), Date.parse('2026-12-31T09:05:00Z')), 'due');
  // After £50 in total: £50 due 31 Jan; after everything: nothing.
  assert.deepEqual(nextPayment({ ...r, amount_paid: 5000 }), { amount: 5000, instalment: 3, balance: 10000 });
  assert.equal(nextPayment({ ...r, amount_paid: 15000 }), null);
  // A short payment leaves the rest of that instalment due.
  assert.deepEqual(nextPayment({ ...r, amount_paid: 4000 }), { amount: 1000, instalment: 2, balance: 11000 });
  // Without a schedule nothing changes.
  assert.deepEqual(nextPayment({ ...r, instalment_schedule: null }), { amount: 5000, instalment: 1, balance: 13000 });
});

test('deferred start: given a place now, first agreed payment falls due on its own date', () => {
  const plan = [{ amount: 5000, due: '2027-01-08' }, { amount: 5000, due: '2027-02-08' }, { amount: 5000, due: '2027-03-08' }];
  const r = reg({ amount_paid: 0, paid_at: '2026-12-11T16:00:00Z', instalment_schedule: plan });
  assert.deepEqual(nextPayment(r), { amount: 5000, instalment: 1, balance: 15000 });
  assert.equal(longDate(instalmentDueDate(r, 1)), '8 January 2027');
  assert.equal(paymentSummary(r), 'your payment plan has been agreed (£50 on 8 January 2027, £50 on 8 February 2027 and £50 on 8 March 2027, with a payment link emailed on each date)');
  const jan8 = Date.parse('2027-01-08T09:00:00Z');
  assert.equal(dueKind(r, new Set(), jan8 - DAY), null);
  assert.equal(dueKind(r, new Set(), jan8), 'due');
  assert.equal(dueKind(r, new Set(['R1:instalment_1_due']), jan8 + 3 * DAY), 'reminder');
  assert.match(instalmentEmail(r, 'due').html, /PAY INSTALMENT 1 OF 3 \(£50\)/);
  // After the first £50, instalment 2 is due on 8 February.
  const after = { ...r, amount_paid: 5000 };
  assert.equal(longDate(instalmentDueDate(after, 2)), '8 February 2027');
  assert.match(paymentSummary(after), /£50 on 8 February 2027 and £50 on 8 March 2027/);
  // A normal custom schedule (first payment taken at registration) is unchanged.
  const normal = { ...r, amount_paid: 5000, paid_at: '2026-12-08T10:00:00Z' };
  assert.equal(dueKind(normal, new Set(), jan8), null);
});
