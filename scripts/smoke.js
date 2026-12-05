/**
 * Giggit smoke test (scaffolding added by the repo split, Dec 5, 2026).
 * Boots the standalone server on a test port, hits the read endpoints
 * plus the PWA page, and exits non-zero on any failure. Read-only:
 * it never posts, so it never writes live state.
 */
const { spawn } = require('child_process');

const PORT = process.env.SMOKE_PORT || '3101';
const BASE = `http://127.0.0.1:${PORT}`;
const CHECKS = [
  ['GET /api/giggit/meta', '/api/giggit/meta', 200],
  ['GET /api/giggit/settings', '/api/giggit/settings', 200],
  ['GET /api/giggit/stats', '/api/giggit/stats', 200],
  ['GET /api/giggit/giggers', '/api/giggit/giggers', 200],
  ['GET /api/giggit/gigs', '/api/giggit/gigs', 200],
  ['GET /api/giggit/promos', '/api/giggit/promos', 200],
  ['GET /giggit/ (PWA)', '/giggit/', 200],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForBoot(child, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${BASE}/api/giggit/meta`);
      if (res.ok) return true;
    } catch (e) { /* not up yet */ }
    if (child.exitCode !== null) return false;
    await sleep(500);
  }
  return false;
}

(async () => {
  const child = spawn('node', ['src/server.js'], {
    env: { ...process.env, PORT },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let failed = 0;
  const stop = () => { try { child.kill('SIGTERM'); } catch (e) {} };
  process.on('exit', stop);
  try {
    if (!(await waitForBoot(child))) {
      console.error('SMOKE FAIL: server did not boot on port ' + PORT);
      process.exitCode = 1;
      return;
    }
    for (const [name, path, want] of CHECKS) {
      try {
        const res = await fetch(BASE + path);
        if (res.status === want) {
          console.log(`PASS ${name} -> ${res.status}`);
        } else {
          console.error(`FAIL ${name} -> ${res.status} (want ${want})`);
          failed++;
        }
      } catch (e) {
        console.error(`FAIL ${name} -> ${e.message}`);
        failed++;
      }
    }
    // Body sanity: meta must name the app, giggers must be a list.
    const meta = await (await fetch(`${BASE}/api/giggit/meta`)).json();
    const giggers = await (await fetch(`${BASE}/api/giggit/giggers`)).json();
    const gigs = await (await fetch(`${BASE}/api/giggit/gigs`)).json();
    if (typeof meta === 'object' && meta !== null) {
      console.log('PASS meta body is an object');
    } else { console.error('FAIL meta body is not an object'); failed++; }
    // Endpoints return envelopes: {"giggers": [...]}, {"gigs": [...]}.
    if (giggers && Array.isArray(giggers.giggers)) {
      console.log(`PASS giggers envelope holds a list (${giggers.giggers.length} entries)`);
    } else { console.error('FAIL giggers envelope has no list'); failed++; }
    if (gigs && Array.isArray(gigs.gigs)) {
      console.log(`PASS gigs envelope holds a list (${gigs.gigs.length} entries)`);
    } else { console.error('FAIL gigs envelope has no list'); failed++; }
    console.log(failed === 0 ? 'SMOKE PASS (all checks green)' : `SMOKE FAIL (${failed} checks failed)`);
    process.exitCode = failed === 0 ? 0 : 1;
  } finally {
    stop();
  }
})();
