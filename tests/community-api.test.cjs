const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const pathModule = require('node:path');
const baseUrl = (process.env.STAGING_BASE_URL || 'https://nexus-tav-v3.nexus-tav-online.workers.dev').replace(/\/$/,'');
test('community API rejects unauthenticated requests', {timeout:60000}, async () => {
  for (const [path,init] of [
    ['/api/community/me',{}],
    ['/api/community/search?tag=PAI-1234567',{}],
    ['/api/community/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tag:'PAI-1234567'})}],
    ['/api/community/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:'request-id'})}],
    ['/api/community/remove',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({user_id:'other-user'})}],
    ['/api/community/heartbeat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({})}],
    ['/api/community/block',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({user_id:'00000000-0000-4000-8000-000000000001'})}],
    ['/api/community/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message_id:'message-id',reason:'abuse'})}],
    ['/api/community/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({conversation:'conversation-id',body:'hello'})}],
    ['/api/community/messages?conversation=conversation-id',{}],
    ['/api/community/friends',{}],
    ['/api/community/requests',{}],
    ['/api/community/respond',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:'request-id',accept:true})}],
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

test('community Worker enforces abuse limits, presence minimization, and report-safe deletion', () => {
  const workerPath = pathModule.join(__dirname, '..', 'cloudflare', 'worker-v3-social.js');
  const source = fs.readFileSync(workerPath, 'utf8');

  assert.match(source, /INSERT INTO rate_limits\(user_id,action,created_at\) SELECT \?,\?,\? WHERE \(SELECT COUNT\(\*\) FROM rate_limits/);
  assert.match(source, /rate\(db,user\.id,"block",10\)/);
  assert.match(source, /rate\(db,user\.id,"report",5\)/);
  assert.match(source, /rate\(db,user\.id,"heartbeat",10\)/);
  assert.match(source, /rate\(db,user\.id,"friend_search",30\)/);
  assert.match(source, /Access-Control-Allow-Origin":"https:\/\/nexus-tav-v3\.nexus-tav-online\.workers\.dev/);
  assert.match(source, /DELETE FROM presence WHERE last_seen < \?/);
  assert.match(source, /SELECT COUNT\(\*\) AS total FROM message_reports r JOIN messages m ON m\.id=r\.message_id WHERE m\.conversation_id=\?/);
  assert.match(source, /DELETE FROM conversation_members WHERE conversation_id=\?/);
  assert.match(source, /DELETE FROM conversations WHERE id=\?/);
});
