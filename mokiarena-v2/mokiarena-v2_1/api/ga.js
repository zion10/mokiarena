export const config = { runtime: 'nodejs', maxDuration: 10 };

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Cache-Control': 'no-store',
};

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors);
    return res.end();
  }
  if (req.method !== 'GET') {
    res.writeHead(405, { ...cors, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  const path = typeof req.query?.path === 'string' ? req.query.path : '';
  if (!/^\/api\/v1\/[a-zA-Z0-9/_-]+$/.test(path) || path.includes('..')) {
    res.writeHead(400, { ...cors, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Invalid Grand Arena API path' }));
  }

  const key = process.env.GRAND_ARENA_API_KEY;
  if (!key) {
    res.writeHead(503, { ...cors, 'Content-Type': 'application/json', 'Retry-After': '3600' });
    return res.end(JSON.stringify({
      error: 'Grand Arena integration is paused: add a newly rotated GRAND_ARENA_API_KEY in Vercel to reconnect it.',
      code: 'GRAND_ARENA_CREDENTIALS_MISSING'
    }));
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const upstream = await fetch('https://api.grandarena.gg' + path, {
      method: 'GET',
      headers: { Accept: 'application/json', 'x-api-key': key },
      signal: controller.signal,
    });
    const body = await upstream.text();
    res.writeHead(upstream.status, {
      ...cors,
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
      'Cache-Control': 'no-store',
    });
    return res.end(body);
  } catch (error) {
    const timedOut = error?.name === 'AbortError';
    res.writeHead(timedOut ? 504 : 502, { ...cors, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      error: timedOut ? 'Grand Arena API did not respond within five seconds.' : 'Grand Arena API is temporarily unreachable.',
      code: timedOut ? 'GRAND_ARENA_TIMEOUT' : 'GRAND_ARENA_UPSTREAM_ERROR'
    }));
  } finally {
    clearTimeout(timeout);
  }
}