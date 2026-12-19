// Private session recordings: videos stored in Cloudflare R2 (binding RECORDINGS), watchable only inside the
// student portal by signed-in students. A session's recording_url is "private:<key>" for these.
//
// How a student watches: the portal asks /api/lms/recording?session=<id> (with their sign-in token). We read the
// session through Supabase AS THAT STUDENT, so the same rule as the rest of the portal applies (paid student or
// admin, session published). If they can see it, we return a link to /api/lms/video/<key> signed with an expiry.
// A copied link stops working when it expires, and never works for a different video.
//
// How an admin uploads: the dashboard sends the file in 25 MB pieces (R2 multipart upload), because a Worker
// request body is limited to 100 MB and the Cloudflare dashboard's own upload only takes files up to 300 MB.
import { createClient } from '@supabase/supabase-js';

export const PRIVATE_PREFIX = 'private:';
const LINK_HOURS = 4; // long enough to watch a 2-hour session with pauses; the portal asks again if it runs out
const KEY_RE = /^week-\d{1,2}\/\d{10,16}-[\w.-]{1,100}\.(mp4|m4v|mov|webm)$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const noBucket = () => json({ error: 'Private recordings are not switched on yet (the RECORDINGS bucket is missing).' }, 503);

export const isValidKey = (key) => typeof key === 'string' && KEY_RE.test(key);

// Signing key: derived from the service role secret, so there is no extra secret to set up.
async function hmac(env, text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(`recordings-v1:${env.SUPABASE_SERVICE_ROLE_KEY}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function signedVideoPath(env, key, base, now = Date.now()) {
  const exp = Math.floor(now / 1000) + LINK_HOURS * 3600;
  return `${base}/video/${key}?exp=${exp}&sig=${await hmac(env, `${key}|${exp}`)}`;
}

async function validSignature(env, key, exp, sig, now = Date.now()) {
  if (!/^\d{10}$/.test(exp || '') || Number(exp) * 1000 < now || !/^[0-9a-f]{64}$/.test(sig || '')) return false;
  const want = await hmac(env, `${key}|${exp}`);
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

// GET /lms/recording?session=<id>: a signed link for a student who is allowed to see that session.
export async function recordingLink(request, env, url, base) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  const id = url.searchParams.get('session') || '';
  if (!token) return json({ error: 'Please sign in again.' }, 401);
  if (!UUID_RE.test(id)) return json({ error: 'Session not found' }, 404);
  const asStudent = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { authorization: `Bearer ${token}` } },
  });
  const { data, error } = await asStudent.from('sessions').select('recording_url').eq('id', id).maybeSingle();
  if (error) return json({ error: 'Please sign in again.' }, 401);
  const rec = data?.recording_url || '';
  if (!rec.startsWith(PRIVATE_PREFIX)) return json({ error: 'Session not found' }, 404);
  const key = rec.slice(PRIVATE_PREFIX.length);
  if (!isValidKey(key)) return json({ error: 'Session not found' }, 404);
  return json({ url: await signedVideoPath(env, key, base) });
}

// GET /lms/video/<key>?exp=…&sig=…: streams the video, with Range support so students can skip about.
export async function streamVideo(request, env, url, key, now = Date.now()) {
  if (!isValidKey(key) || !(await validSignature(env, key, url.searchParams.get('exp'), url.searchParams.get('sig'), now))) {
    return new Response('This video link has expired. Go back to the portal and open the session again.', { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  if (!env.RECORDINGS) return noBucket();
  let obj;
  try {
    obj = await env.RECORDINGS.get(key, { range: request.headers });
  } catch {
    return new Response(null, { status: 416 });
  }
  if (!obj) return new Response('Not found', { status: 404 });
  const headers = new Headers();
  obj.writeHttpMetadata?.(headers);
  if (!headers.get('content-type')) headers.set('content-type', 'video/mp4');
  headers.set('accept-ranges', 'bytes');
  headers.set('cache-control', 'private, no-store');
  headers.set('content-disposition', 'inline');
  headers.set('x-content-type-options', 'nosniff');
  headers.set('etag', obj.httpEtag);
  if (request.headers.has('range') && obj.range) {
    const length = obj.range.suffix ?? obj.range.length ?? obj.size - (obj.range.offset || 0);
    const offset = obj.range.suffix != null ? obj.size - obj.range.suffix : obj.range.offset || 0;
    headers.set('content-range', `bytes ${offset}-${offset + length - 1}/${obj.size}`);
    headers.set('content-length', String(length));
    return new Response(obj.body, { status: 206, headers });
  }
  headers.set('content-length', String(obj.size));
  return new Response(obj.body, { status: 200, headers });
}

// Admin: /admin/recordings/{start,part,complete,abort,delete}. The caller has already checked they are an admin.
export async function adminRecordings(api, request, env, url) {
  if (!env.RECORDINGS) return noBucket();
  const action = api.slice('/admin/recordings/'.length);
  if (action === 'part' && request.method === 'PUT') {
    const key = url.searchParams.get('key'), uploadId = url.searchParams.get('upload') || '', n = Number(url.searchParams.get('n'));
    if (!isValidKey(key) || !uploadId || !(n >= 1 && n <= 10000)) return json({ error: 'Bad upload piece' }, 400);
    const part = await env.RECORDINGS.resumeMultipartUpload(key, uploadId).uploadPart(n, request.body);
    return json({ partNumber: part.partNumber, etag: part.etag });
  }
  if (request.method !== 'POST') return json({ error: 'Not found' }, 404);
  const body = await request.json().catch(() => ({}));
  if (action === 'start') {
    const week = Number(body.week);
    if (!(week >= 1 && week <= 99)) return json({ error: 'Set the week number first' }, 400);
    const name = String(body.filename || 'recording.mp4').replace(/[^\w.]+/g, '-').replace(/-+/g, '-').replace(/^-+/, '').slice(-100);
    const key = `week-${week}/${Date.now()}-${name}`;
    if (!isValidKey(key)) return json({ error: 'Upload an .mp4, .m4v, .mov or .webm video' }, 400);
    const type = /^video\/[\w.+-]+$/.test(body.type || '') ? body.type : 'video/mp4';
    const mpu = await env.RECORDINGS.createMultipartUpload(key, { httpMetadata: { contentType: type } });
    return json({ key, uploadId: mpu.uploadId });
  }
  if (!isValidKey(body.key)) return json({ error: 'Bad video' }, 400);
  if (action === 'complete') {
    const parts = Array.isArray(body.parts) ? body.parts.map((p) => ({ partNumber: Number(p.partNumber), etag: String(p.etag) })) : [];
    if (!parts.length) return json({ error: 'Nothing was uploaded' }, 400);
    await env.RECORDINGS.resumeMultipartUpload(body.key, String(body.uploadId || '')).complete(parts);
    return json({ recording_url: PRIVATE_PREFIX + body.key });
  }
  if (action === 'abort') {
    await env.RECORDINGS.resumeMultipartUpload(body.key, String(body.uploadId || '')).abort().catch(() => {});
    return json({ ok: true });
  }
  if (action === 'delete') {
    await env.RECORDINGS.delete(body.key);
    return json({ ok: true });
  }
  return json({ error: 'Not found' }, 404);
}
