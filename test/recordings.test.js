import test from 'node:test';
import assert from 'node:assert/strict';
import { signedVideoPath, streamVideo, recordingLink, adminRecordings, isValidKey } from '../src/recordings.js';

const KEY = 'week-2/1797700000000-Kingdom-School-Session-02.mp4';
const DATA = new TextEncoder().encode('0123456789abcdefghij'); // a 20-byte "video"

// Just enough of R2 for these tests: get with a range, and multipart uploads.
function fakeR2() {
  const objects = new Map([[KEY, DATA]]), uploads = new Map();
  const obj = (bytes, range) => {
    let offset = 0, length = bytes.length;
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      if (m[1] === '') { length = Number(m[2]); offset = bytes.length - length; }
      else { offset = Number(m[1]); length = (m[2] === '' ? bytes.length - 1 : Number(m[2])) - offset + 1; }
    }
    return { size: bytes.length, httpEtag: '"e1"', range: range ? { offset, length } : undefined, body: bytes.slice(offset, offset + length), writeHttpMetadata(h) { h.set('content-type', 'video/mp4'); } };
  };
  return {
    objects,
    async get(key, { range } = {}) { const b = objects.get(key); return b ? obj(b, range?.get?.('range')) : null; },
    async delete(key) { objects.delete(key); },
    async createMultipartUpload(key) { const id = 'up' + uploads.size; uploads.set(id, { key, parts: {} }); return { uploadId: id }; },
    resumeMultipartUpload(key, id) {
      const u = uploads.get(id);
      return {
        async uploadPart(n, body) { u.parts[n] = new Uint8Array(await new Response(body).arrayBuffer()); return { partNumber: n, etag: 'p' + n }; },
        async complete(parts) { objects.set(key, Buffer.concat(parts.map((p) => u.parts[p.partNumber]))); },
        async abort() { uploads.delete(id); },
      };
    },
  };
}

const env = () => ({ SUPABASE_SERVICE_ROLE_KEY: 'service-secret', SUPABASE_URL: 'https://x.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_pub', RECORDINGS: fakeR2() });
const open = async (e, path, headers = {}, now) => {
  const url = new URL('https://lms.example' + path);
  const key = url.pathname.replace('/landing/api/lms/video/', '');
  return streamVideo(new Request(url, { headers }), e, url, key, now);
};

test('only well-formed video keys are accepted', () => {
  assert.ok(isValidKey(KEY));
  for (const bad of ['../secret.mp4', 'week-2/../../x.mp4', 'week-2/1797700000000-notes.pdf', 'other/1797700000000-a.mp4', '', null]) assert.ok(!isValidKey(bad), String(bad));
});

test('a signed link plays the video, and lets the player skip about (Range requests)', async () => {
  const e = env();
  const path = await signedVideoPath(e, KEY, '/landing/api/lms');
  const full = await open(e, path);
  assert.equal(full.status, 200);
  assert.equal(full.headers.get('content-length'), '20');
  assert.equal(full.headers.get('cache-control'), 'private, no-store');
  const part = await open(e, path, { range: 'bytes=5-9' });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get('content-range'), 'bytes 5-9/20');
  assert.equal(await part.text(), '56789');
});

test('expired, tampered or borrowed links are refused', async () => {
  const e = env();
  const path = await signedVideoPath(e, KEY, '/landing/api/lms');
  assert.equal((await open(e, path, {}, Date.now() + 5 * 3600e3)).status, 403, 'expired after 4 hours');
  assert.equal((await open(e, path.replace(/sig=(.)/, (_, c) => 'sig=' + (c === '0' ? '1' : '0')))).status, 403, 'changed signature');
  const other = 'week-3/1797700000000-Session-03.mp4';
  assert.equal((await open(e, path.replace(KEY, other))).status, 403, 'signature for a different video');
  assert.equal((await open(e, `/landing/api/lms/video/${KEY}`)).status, 403, 'no signature');
  const otherSecret = { ...e, SUPABASE_SERVICE_ROLE_KEY: 'different' };
  assert.equal((await open(otherSecret, path)).status, 403, 'signed with another key');
});

test('asking for a link needs a signed-in student and a real session id', async () => {
  const e = env();
  const ask = (q, headers = {}) => { const url = new URL('https://lms.example/landing/api/lms/recording' + q); return recordingLink(new Request(url, { headers }), e, url, '/landing/api/lms'); };
  assert.equal((await ask('?session=6c1f0f3e-1d2a-4b5c-8d9e-0a1b2c3d4e5f')).status, 401);
  assert.equal((await ask('?session=not-a-uuid', { authorization: 'Bearer t' })).status, 404);
});

test('admin upload in pieces, then delete', async () => {
  const e = env();
  const call = (action, body, method = 'POST', q = '') => {
    const url = new URL(`https://dashboard.example/landing/api/admin/recordings/${action}${q}`);
    return adminRecordings(`/admin/recordings/${action}`, new Request(url, { method, body: method === 'PUT' ? body : JSON.stringify(body) }), e, url).then((r) => r.json());
  };
  const bad = await call('start', { week: 2, filename: 'notes.pdf' });
  assert.match(bad.error, /mp4/);
  const up = await call('start', { week: 2, filename: 'Kingdom School Session 02 - Henry Obot.mp4', type: 'video/mp4' });
  assert.match(up.key, /^week-2\/\d+-Kingdom-School-Session-02-Henry-Obot\.mp4$/);
  const p1 = await call('part', 'hello ', 'PUT', `?key=${encodeURIComponent(up.key)}&upload=${up.uploadId}&n=1`);
  const p2 = await call('part', 'world', 'PUT', `?key=${encodeURIComponent(up.key)}&upload=${up.uploadId}&n=2`);
  const done = await call('complete', { key: up.key, uploadId: up.uploadId, parts: [p1, p2] });
  assert.equal(done.recording_url, 'private:' + up.key);
  assert.equal(Buffer.from(e.RECORDINGS.objects.get(up.key)).toString(), 'hello world');
  await call('delete', { key: up.key });
  assert.ok(!e.RECORDINGS.objects.has(up.key));
  assert.match((await call('delete', { key: '../x' })).error, /Bad video/);
});

test('without the bucket, uploads explain that private recordings are not switched on', async () => {
  const e = { ...env(), RECORDINGS: undefined };
  const url = new URL('https://dashboard.example/landing/api/admin/recordings/start');
  const res = await adminRecordings('/admin/recordings/start', new Request(url, { method: 'POST', body: '{}' }), e, url);
  assert.equal(res.status, 503);
});
