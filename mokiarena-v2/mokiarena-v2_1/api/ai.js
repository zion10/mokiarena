export const config = { runtime: 'edge' };

const SEASON_BRIEF = `FABLEBORNE SEASON 6 — checked 2 December 2026
Season 6 launched on 30 November 2026.
The new season introduces Reaper, a new legendary hero, and Arena, an enhanced PvE Survival mode.
The developer's 30 November update changed the competitive structure to solo-player competition. Guild competition is not part of Season 6 while the guild system is being redesigned.
The developer announced three premium events. Always verify current entry costs, event rules, eligibility and prize details in the official Fableborne app before entering.
Oath of Dominion can still coordinate practice, share builds and support members, but must not imply that an official guild leaderboard is running this season.`;

export default async function handler(req) {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, cors);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'Send a JSON body.' }, 400, cors); }
  const question = String(body.question || body.prompt || '').trim();
  if (!question) return json({ error: 'Add a question about Season 6.' }, 400, cors);

  const q = question.toLowerCase();
  let response = SEASON_BRIEF;
  if (q.includes('reaper') || q.includes('hero')) {
    response += '\n\nHERO PREPARATION\nTest Reaper in lower-risk runs first, record ability timing and survivability, then compare the build against your usual hero. Do not assume a single community build is optimal for every encounter.';
  } else if (q.includes('arena') || q.includes('survival')) {
    response += '\n\nARENA PREPARATION\nTreat each run as a progression test: record the stage reached, enemy types, damage taken and the point where the run becomes unsafe. Improve one variable at a time and compare repeat runs.';
  } else if (q.includes('guild') || q.includes('team')) {
    response += '\n\nGUILD PLAN\nSeason 6 is solo-competition focused, not guild-ranked. Use the guild for practice groups, build reviews, route notes and accountability. Avoid promising guild rewards or a guild leaderboard.';
  } else if (q.includes('premium') || q.includes('event') || q.includes('power') || q.includes('reward')) {
    response += '\n\nEVENT SAFETY\nCheck the official event page for the current entry fee, prize pool, eligibility, schedule and claim rules. Do not rely on old season figures or screenshots.';
  } else {
    response += '\n\nPRACTICAL NEXT STEP\nTell me which hero, Arena stage or premium event you are preparing for, and compare your own run notes against the official current rules.';
  }

  return json({ response, source: 'season6-guild-brief', checkedAt: '2026-12-02' }, 200, cors);
}

function json(data, status, cors) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}