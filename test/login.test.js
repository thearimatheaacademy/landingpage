import test from 'node:test';
import assert from 'node:assert/strict';
import { DB, createClient } from './helpers/fake-supabase.mjs';
import { sendLoginEmail } from '../src/email.js';

const env = { SITE_URL: 'https://site.example', RESEND_API_KEY: 'x', EMAIL_FROM: 'a@b' };
let emails = [];
globalThis.fetch = async (url, init) => { const b = JSON.parse(init.body); emails.push(...b); return Response.json({ data: b.map((_, i) => ({ id: 'e' + i })) }); };
const reg = { id: 'R1', first_name: 'Grace', last_name: 'Johnson', email: 'grace@example.com' };

test('sign-in email carries the link and, for the phone app, the one-time code', async () => {
  for (const t of Object.keys(DB.tables)) DB.tables[t] = [];
  emails = [];
  await sendLoginEmail(env, createClient(), reg, 'https://auth.example/verify?x=1', '123456');
  assert.match(emails[0].html, /https:\/\/auth\.example\/verify\?x=1/);
  assert.match(emails[0].html, />123456</);
  // No code (or anything that isn't digits) means no code paragraph.
  emails = [];
  await sendLoginEmail(env, createClient(), reg, 'https://auth.example/verify?x=2', '<b>');
  assert.doesNotMatch(emails[0].html, /enter this code/);
});
