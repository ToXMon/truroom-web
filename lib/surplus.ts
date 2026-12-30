// Surplus proxy client. The key lives in server-side env only (AI spec; never
// client-side). OpenAI-compatible surfaces: /chat/completions and the teacher-tier
// edit endpoint (configurable model + path via env).
const BASE = process.env.SURPLUS_BASE_URL || 'https://api.surplus.ai/v1';
const KEY = process.env.SURPLUS_API_KEY;

export function surplusConfigured() { return Boolean(KEY); }

async function post(path: string, body: unknown) {
  if (!KEY) throw Object.assign(new Error('Surplus not configured: set SURPLUS_API_KEY server-side'), { status: 503 });
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw Object.assign(new Error(`Surplus ${res.status}: ${text.slice(0, 300)}`), { status: res.status });
  }
  return res.json();
}

export async function chatJSON(system: string, user: unknown, model = process.env.SURPLUS_CRITIC_MODEL || 'gpt-oss-120b') {
  const out = await post('/chat/completions', {
    model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: typeof user === 'string' ? user : JSON.stringify(user) },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.2,
  });
  const content = out?.choices?.[0]?.message?.content ?? '';
  try { return JSON.parse(content); } catch { throw new Error('judge/critic returned non-JSON'); }
}

// Teacher-tier edit: POST image + mask + prompt to the configured endpoint.
// Response shape normalized to { b64 } (b64_json or data[0].b64_json).
export async function editImage(opts: { imageB64: string; maskB64?: string; prompt: string }) {
  const endpoint = process.env.SURPLUS_EDIT_ENDPOINT || '/images/edits';
  const model = process.env.SURPLUS_EDIT_MODEL;
  if (!model) throw Object.assign(new Error('SURPLUS_EDIT_MODEL not set (teacher tier)'), { status: 503 });
  const out = await post(endpoint, {
    model,
    prompt: opts.prompt,
    image: opts.imageB64,
    ...(opts.maskB64 ? { mask: opts.maskB64 } : {}),
    response_format: 'b64_json',
    n: 1,
  });
  const b64 = out?.data?.[0]?.b64_json ?? out?.b64_json;
  if (!b64) throw new Error('edit model returned no image');
  return Buffer.from(b64, 'base64');
}
