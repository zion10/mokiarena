export const config = { runtime: 'edge' };

export default async function handler(req) {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'GET') return json({ error: 'Method not allowed' }, 405, cors);

  const path = new URL(req.url).searchParams.get('path');
  if (!path || !path.startsWith('/api/v1/')) {
    return json({ error: 'Missing or invalid Grand Arena API path' }, 400, cors);
  }

  const key = process.env.GRAND_ARENA_API_KEY;
  if (!key) {
    return json({ error: 'Grand Arena feed is temporarily unavailable while its API credentials are being rotated.' }, 503, cors);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const upstream = await fetch('https://api.grandarena.gg' + path, {
      headers: { Accept: 'application/json', 'x-api-key': key },
      signal: controller.signal,
    });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: { ...cors, 'Content-Type': upstream.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const timeout = error?.name === 'AbortError';
    return json({ error: timeout ? 'Grand Arena API timed out. Try again later.' : 'Grand Arena API is temporarily unreachable.' }, timeout ? 504 : 502, cors);
  } finally {
    clearTimeout(timer);
  }
}

function json(value, status, cors) {
  return new Response(JSON.stringify(value), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}