export const config = { runtime: 'nodejs' };

const BRIEF = `FABLEBORNE SEASON 6 — status checked 2 December 2026

LAUNCH STATUS
The original November 30 launch was delayed. Fableborne's latest official update says servers are expected to open tomorrow, December 3, 2026. Check the official game client for confirmation before scheduling guild activity.

COMPETITIVE FORMAT
Season 6 is focused on individual player competition for $POWER rewards. Guild competition has been removed for this season while the guild system is redesigned. Do not advertise a Season 6 guild leaderboard or guild prize pool.

SEASON CONTENT
Season 6 introduces Reaper, new defense units and Arena, an enhanced PvE Survival mode. The official account has announced three premium events with seeded prize pools that can grow through player webshop spend. Verify current event rules, eligibility, entry costs and reward distributions in the official Fableborne documentation before participating.

GUILD ROLE
Oath of Dominion can still help members share builds, practice, compare runs and coordinate community activity. This is community support, not an official Fableborne guild competition.`;

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
    return res.end();
  }
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const question = String(body?.question || body?.prompt || '').trim();
  if (!question) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Add a Season 6 question.' }));
  }
  const q = question.toLowerCase();
  let extra = 'NEXT STEP\nCheck the official Fableborne client and current documentation for the latest event state. Share your own run notes with the guild so members can compare results.';
  if (q.includes('reaper') || q.includes('hero')) extra = 'REAPER PREPARATION\nTest Reaper in lower-risk runs, record ability timing and survivability, then compare against your current hero. Build recommendations should be validated in-game.';
  else if (q.includes('arena') || q.includes('survival')) extra = 'ARENA PREPARATION\nTrack the stage reached, enemy types, damage taken and where a run becomes unsafe. Change one variable at a time when testing builds.';
  else if (q.includes('guild') || q.includes('team')) extra = 'GUILD PLAN\nThere is no official Season 6 guild competition. Use the guild for practice, build reviews, route notes and accountability.';
  else if (q.includes('premium') || q.includes('event') || q.includes('power') || q.includes('reward')) extra = 'EVENT SAFETY\nBefore entering, verify the live entry cost, prize pool, schedule, eligibility and reward claim rules in the official Fableborne app. Do not rely on old season figures.';
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  return res.end(JSON.stringify({
    response: BRIEF + '\n\n' + extra,
    mode: 'season-guide',
    note: 'This is a rules-based guild guide, not a live AI assistant or live game-data feed.',
    checkedAt: '2026-12-02'
  }));
}