const test = require('node:test');
const assert = require('node:assert/strict');
const baseUrl = (process.env.STAGING_BASE_URL || 'https://nexus-tav-v3.nexus-tav-online.workers.dev').replace(/\/$/,'');
test('community API rejects unauthenticated requests', {timeout:60000}, async () => {
  for (const [path,init] of [
    ['/api/community/me',{}],
    ['/api/community/search?tag=PAI-1234567',{}],
    ['/api/community/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tag:'PAI-1234567'})}],
    ['/api/community/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:'request-id'})}],
    ['/api/community/remove',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({user_id:'other-user'})}],
    ['/api/community/heartbeat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({})}],
    ['/api/community/xp-visibility',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled:true})}],
    ['/api/community/sync-xp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({})}],
    ['/api/community/leaderboard',{}]
  ]) {
    const r=await fetch(baseUrl+path,{...init,signal:AbortSignal.timeout(20000)});
    assert.equal(r.status,401,path+' must require a valid Supabase account token');
    const body=await r.json();
    assert.equal(body.ok,false);
  }
});
