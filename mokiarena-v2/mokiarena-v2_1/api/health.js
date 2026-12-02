export const config = { runtime: 'edge' };
export default function handler() {
  return new Response(JSON.stringify({
    ok: true,
    service: 'oath-of-dominion',
    release: 'fableborne-season-6',
    checkedAt: new Date().toISOString()
  }), { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}