// Pembelajaran AI V3 staging: pinned asset proxy + free D1 community API.
const SUPABASE_URL = "https://fxvbvyhxtprfxwgocnnn.supabase.co";
const SUPABASE_KEY = "sb_publishable_RlvFkykEZqlTmmwmcsRNPQ_xV5ieVjl";
const json = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Vary":"Origin","Access-Control-Allow-Origin":"https://nexus-tav-v3.nexus-tav-online.workers.dev","Access-Control-Allow-Headers":"Authorization,Content-Type","Access-Control-Allow-Methods":"GET,POST,OPTIONS"}});
const uid = ()=>crypto.randomUUID();
const xpBadges = (xp)=>[{id:"xp-100",title:"100 XP",min:100},{id:"xp-500",title:"500 XP",min:500},{id:"xp-1000",title:"1.000 XP",min:1000},{id:"xp-5000",title:"5.000 XP",min:5000}].filter(b=>xp>=b.min).map(b=>b.title);
const cleanName = (v)=>String(v||"Pelajar").replace(/[<>\u0000-\u001f]/g,"").trim().slice(0,32)||"Pelajar";
async function auth(request){
  const token=request.headers.get("Authorization")||"";
  if(!/^Bearer\s+\S+/.test(token)) return null;
  const r=await fetch(SUPABASE_URL+"/auth/v1/user",{headers:{apikey:SUPABASE_KEY,Authorization:token}});
  if(!r.ok) return null;
  const u=await r.json();
  return typeof u.id==="string"&&u.id?u:null;
}
async function rate(db,user,action,limit=20,windowSeconds=60){
  const now=Math.floor(Date.now()/1000),cut=now-windowSeconds;
  await db.prepare("DELETE FROM rate_limits WHERE created_at < ?").bind(cut-60).run();
  // Enforce the limit in one write statement so concurrent requests cannot all
  // pass a separate COUNT check before any of them inserts its rate row.
  const result=await db.prepare("INSERT INTO rate_limits(user_id,action,created_at) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM rate_limits WHERE user_id=? AND action=? AND created_at>?) < ?").bind(user,action,now,user,action,cut,limit).run();
  return Number(result.meta?.changes||0)===1;
}
async function profile(db,user){
  let p=await db.prepare("SELECT user_id,friend_tag,display_name,discoverable,xp_public_to_friends,verified_xp,xp_updated_at FROM community_profiles WHERE user_id=?").bind(user.id).first();
  if(!p){
    let tag;
    for(let i=0;i<5;i++){
      tag="PAI-"+crypto.randomUUID().replace(/-/g,"").slice(0,7).toUpperCase();
      try{await db.prepare("INSERT INTO community_profiles(user_id,friend_tag,display_name,discoverable) VALUES(?,?,?,0)").bind(user.id,tag,cleanName(user.user_metadata?.display_name||user.user_metadata?.name)).run();break;}
      catch(e){if(i===4)throw e;}
    }
    p=await db.prepare("SELECT user_id,friend_tag,display_name,discoverable FROM community_profiles WHERE user_id=?").bind(user.id).first();
  }
  return p;
}
async function closeConversation(db,conversationId){
  if(!conversationId) return false;
  const reports=await db.prepare("SELECT COUNT(*) AS total FROM message_reports r JOIN messages m ON m.id=r.message_id WHERE m.conversation_id=?").bind(conversationId).first();
  if(Number(reports?.total||0)>0){
    // Keep reported evidence for moderation, but revoke both participants' chat access.
    await db.prepare("DELETE FROM conversation_members WHERE conversation_id=?").bind(conversationId).run();
    return true;
  }
  // With no reports to preserve, erase the private chat through FK cascades.
  await db.prepare("DELETE FROM conversations WHERE id=?").bind(conversationId).run();
  return false;
}
async function social(request,env,url){
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":"https://nexus-tav-v3.nexus-tav-online.workers.dev","Vary":"Origin","Access-Control-Allow-Headers":"Authorization,Content-Type","Access-Control-Allow-Methods":"GET,POST,OPTIONS"}});
  const user=await auth(request); if(!user) return json({ok:false,error:"Login akun diperlukan."},401);
  const db=env.COMMUNITY_DB;
  if(!db) return json({ok:false,error:"Community DB belum terhubung."},503);
  const path=url.pathname.replace(/^\/api\/community\/?/,"");
  const method=request.method;
  try{
    if(path==="heartbeat"&&method==="POST"){
      if(!await rate(db,user.id,"heartbeat",10)) return json({ok:false,error:"Heartbeat terlalu sering. Coba lagi sebentar."},429);
      const now=Math.floor(Date.now()/1000);
      await db.prepare("INSERT INTO presence(user_id,last_seen) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET last_seen=excluded.last_seen WHERE presence.last_seen <= excluded.last_seen - 120").bind(user.id,now).run();
      // Presence is short-lived metadata, not an activity history. Retain at
      // most one day and use the last_seen index for bounded cleanup.
      await db.prepare("DELETE FROM presence WHERE last_seen < ?").bind(now-86400).run();
      const onlineCutoff=now-300;
      const rows=await db.prepare("SELECT p.user_id,p.friend_tag,p.display_name,c.id conversation_id,CASE WHEN pr.last_seen>=? THEN 1 ELSE 0 END online FROM friend_requests r JOIN community_profiles p ON p.user_id=CASE WHEN r.requester_id=? THEN r.recipient_id ELSE r.requester_id END JOIN conversations c ON c.pair_key=CASE WHEN r.requester_id < r.recipient_id THEN r.requester_id || ':' || r.recipient_id ELSE r.recipient_id || ':' || r.requester_id END LEFT JOIN presence pr ON pr.user_id=p.user_id WHERE r.status='accepted' AND (r.requester_id=? OR r.recipient_id=?) AND NOT EXISTS(SELECT 1 FROM blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=?)) ORDER BY online DESC,p.display_name LIMIT 100").bind(onlineCutoff,user.id,user.id,user.id,user.id,user.id).all();
      return json({ok:true,friends:rows.results||[],heartbeatIntervalSeconds:180,onlineWindowSeconds:300});
    }
    if(path==="xp-visibility"&&method==="POST"){
      if(!await rate(db,user.id,"xp_visibility",5)) return json({ok:false,error:"Terlalu banyak percobaan."},429);
      const b=await request.json(),enabled=b?.enabled===true?1:0;
      await profile(db,user);
      await db.prepare("UPDATE community_profiles SET xp_public_to_friends=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE user_id=?").bind(enabled,user.id).run();
      return json({ok:true,enabled:Boolean(enabled)});
    }
    if(path==="sync-xp"&&method==="POST"){
      if(!await rate(db,user.id,"sync_xp",6)) return json({ok:false,error:"Batas sinkron XP tercapai. Coba lagi beberapa menit."},429);
      const response=await fetch(SUPABASE_URL+"/rest/v1/rpc/get_user_xp_total",{method:"POST",headers:{apikey:SUPABASE_KEY,Authorization:request.headers.get("Authorization")||"", "Content-Type":"application/json"},body:"{}"});
      if(!response.ok) return json({ok:false,error:"XP server tidak dapat dibaca. Coba lagi nanti."},503);
      const payload=await response.json();
      const total=Number(Array.isArray(payload)?payload[0]:payload);
      if(!Number.isSafeInteger(total)||total<0) return json({ok:false,error:"Format XP server tidak valid."},502);
      await profile(db,user);
      await db.prepare("UPDATE community_profiles SET verified_xp=?,xp_updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE user_id=?").bind(total,user.id).run();
      return json({ok:true,verifiedXp:total,updatedAt:new Date().toISOString()});
    }
    if(path==="leaderboard"&&method==="GET"){
      const own=await db.prepare("SELECT user_id,friend_tag,display_name,xp_public_to_friends,verified_xp,xp_updated_at FROM community_profiles WHERE user_id=?").bind(user.id).first();
      if(!own?.xp_public_to_friends) return json({ok:true,enabled:false,leaderboard:[],message:"Aktifkan berbagi XP ke teman untuk melihat papan progres privat."});
      const rows=await db.prepare("SELECT p.user_id,p.friend_tag,p.display_name,p.verified_xp,p.xp_updated_at FROM community_profiles p WHERE p.xp_public_to_friends=1 AND (p.user_id=? OR p.user_id IN (SELECT CASE WHEN r.requester_id=? THEN r.recipient_id ELSE r.requester_id END FROM friend_requests r WHERE r.status='accepted' AND (r.requester_id=? OR r.recipient_id=?))) ORDER BY p.verified_xp DESC,p.display_name LIMIT 50").bind(user.id,user.id,user.id,user.id).all();
      return json({ok:true,enabled:true,leaderboard:(rows.results||[]).map(row=>({...row,badges:xpBadges(Number(row.verified_xp||0))}))});
    }
    if(path==="me"&&method==="GET") return json({ok:true,profile:await profile(db,user)});
    if(path==="search"&&method==="GET"){
      if(!await rate(db,user.id,"friend_search",30)) return json({ok:false,error:"Batas pencarian tag tercapai. Coba lagi nanti."},429);
      const tag=String(url.searchParams.get("tag")||"").trim().toUpperCase();
      if(!/^PAI-[A-F0-9]{7}$/.test(tag)) return json({ok:false,error:"Format tag tidak valid."},400);
      const p=await db.prepare("SELECT user_id,friend_tag,display_name FROM community_profiles WHERE friend_tag=? AND discoverable=1 AND user_id<>?").bind(tag,user.id).first();
      return json({ok:true,profile:p||null});
    }
    if(path==="discoverable"&&method==="POST"){
      if(!await rate(db,user.id,"settings",8)) return json({ok:false,error:"Terlalu banyak percobaan."},429);
      const body=await request.json(); const enabled=body?.enabled===true?1:0;
      await profile(db,user);
      await db.prepare("UPDATE community_profiles SET discoverable=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE user_id=?").bind(enabled,user.id).run();
      return json({ok:true,discoverable:Boolean(enabled)});
    }
    if(path==="request"&&method==="POST"){
      if(!await rate(db,user.id,"friend_request",5)) return json({ok:false,error:"Batas permintaan teman per menit tercapai."},429);
      const body=await request.json(); const tag=String(body?.tag||"").trim().toUpperCase();
      if(!/^PAI-[A-F0-9]{7}$/.test(tag)) return json({ok:false,error:"Tag teman tidak valid."},400);
      const target=await db.prepare("SELECT user_id FROM community_profiles WHERE friend_tag=? AND discoverable=1").bind(tag).first();
      if(!target||target.user_id===user.id) return json({ok:false,error:"Tag tidak ditemukan atau tidak dapat ditambahkan."},404);
      const blocked=await db.prepare("SELECT 1 FROM blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)").bind(user.id,target.user_id,target.user_id,user.id).first();
      if(blocked) return json({ok:false,error:"Permintaan tidak dapat dilakukan."},403);
      const prior=await db.prepare("SELECT id,status FROM friend_requests WHERE (requester_id=? AND recipient_id=?) OR (requester_id=? AND recipient_id=?)").bind(user.id,target.user_id,target.user_id,user.id).first();
      if(prior?.status==="accepted") return json({ok:false,error:"Kalian sudah berteman."},409);
      if(prior?.status==="pending") return json({ok:false,error:"Permintaan teman sudah ada."},409);
      if(prior) await db.prepare("UPDATE friend_requests SET requester_id=?,recipient_id=?,status='pending',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(user.id,target.user_id,prior.id).run();
      else await db.prepare("INSERT INTO friend_requests(id,requester_id,recipient_id) VALUES(?,?,?)").bind(uid(),user.id,target.user_id).run();
      return json({ok:true,message:"Permintaan teman dikirim."});
    }
    if(path==="requests"&&method==="GET"){
      const rows=await db.prepare("SELECT r.id,r.requester_id,r.recipient_id,r.status,r.created_at,p.friend_tag,p.display_name FROM friend_requests r JOIN community_profiles p ON p.user_id=r.requester_id WHERE r.recipient_id=? AND r.status='pending' ORDER BY r.created_at DESC LIMIT 30").bind(user.id).all();
      const sent=await db.prepare("SELECT r.id,r.status,r.created_at,p.friend_tag,p.display_name FROM friend_requests r JOIN community_profiles p ON p.user_id=r.recipient_id WHERE r.requester_id=? AND r.status='pending' ORDER BY r.created_at DESC LIMIT 30").bind(user.id).all();
      return json({ok:true,incoming:rows.results||[],outgoing:sent.results||[]});
    }
    if(path==="respond"&&method==="POST"){
      if(!await rate(db,user.id,"respond",15)) return json({ok:false,error:"Terlalu banyak percobaan."},429);
      const b=await request.json(),id=String(b?.id||""),accept=b?.accept===true;
      const r=await db.prepare("SELECT requester_id,recipient_id,status FROM friend_requests WHERE id=? AND recipient_id=? AND status='pending'").bind(id,user.id).first();
      if(!r) return json({ok:false,error:"Permintaan tidak ditemukan."},404);
      await db.prepare("UPDATE friend_requests SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(accept?"accepted":"declined",id).run();
      if(accept){
        const pair=[user.id,r.requester_id].sort().join(":");
        const cid=uid();
        await db.prepare("INSERT OR IGNORE INTO conversations(id,pair_key) VALUES(?,?)").bind(cid,pair).run();
        const conversation=await db.prepare("SELECT id FROM conversations WHERE pair_key=?").bind(pair).first();
        await db.prepare("INSERT OR IGNORE INTO conversation_members(conversation_id,user_id) VALUES(?,?),(?,?)").bind(conversation.id,user.id,conversation.id,r.requester_id).run();
      }
      return json({ok:true,status:accept?"accepted":"declined"});
    }
    if(path==="cancel"&&method==="POST"){
      if(!await rate(db,user.id,"cancel_request",10)) return json({ok:false,error:"Terlalu banyak percobaan."},429);
      const b=await request.json(),id=String(b?.id||"");
      const result=await db.prepare("UPDATE friend_requests SET status='cancelled',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND requester_id=? AND status='pending'").bind(id,user.id).run();
      if(!result.meta?.changes) return json({ok:false,error:"Permintaan tidak ditemukan atau sudah diproses."},404);
      return json({ok:true,message:"Permintaan dibatalkan."});
    }
    if(path==="remove"&&method==="POST"){
      if(!await rate(db,user.id,"remove_friend",10)) return json({ok:false,error:"Terlalu banyak percobaan."},429);
      const b=await request.json(),peer=String(b?.user_id||"");
      if(!peer||peer===user.id) return json({ok:false,error:"Teman tidak valid."},400);
      const relation=await db.prepare("SELECT id FROM friend_requests WHERE status='accepted' AND ((requester_id=? AND recipient_id=?) OR (requester_id=? AND recipient_id=?))").bind(user.id,peer,peer,user.id).first();
      if(!relation) return json({ok:false,error:"Pertemanan tidak ditemukan."},404);
      const pair=[user.id,peer].sort().join(":");
      const conversation=await db.prepare("SELECT id FROM conversations WHERE pair_key=?").bind(pair).first();
      await db.prepare("UPDATE friend_requests SET status='declined',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(relation.id).run();
      // Unreported chat is erased. If a message was reported, preserve the
      // evidence for moderation but immediately revoke both members' access.
      const retainedForReview=conversation ? await closeConversation(db,conversation.id) : false;
      return json({ok:true,retainedForReview,message:retainedForReview?"Pertemanan dihapus. Akses chat dihentikan; percakapan yang dilaporkan disimpan untuk peninjauan.":"Pertemanan dihapus. Riwayat chat tanpa laporan ikut dihapus."});
    }
    if(path==="friends"&&method==="GET"){
      const onlineCutoff=Math.floor(Date.now()/1000)-300;
      const rows=await db.prepare("SELECT p.user_id,p.friend_tag,p.display_name,c.id conversation_id,CASE WHEN pr.last_seen>=? THEN 1 ELSE 0 END online FROM friend_requests r JOIN community_profiles p ON p.user_id=CASE WHEN r.requester_id=? THEN r.recipient_id ELSE r.requester_id END JOIN conversations c ON c.pair_key=CASE WHEN r.requester_id < r.recipient_id THEN r.requester_id || ':' || r.recipient_id ELSE r.recipient_id || ':' || r.requester_id END LEFT JOIN presence pr ON pr.user_id=p.user_id WHERE r.status='accepted' AND (r.requester_id=? OR r.recipient_id=?) AND NOT EXISTS(SELECT 1 FROM blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=?)) ORDER BY online DESC,p.display_name LIMIT 100").bind(onlineCutoff,user.id,user.id,user.id,user.id,user.id).all();
      return json({ok:true,friends:rows.results||[]});
    }
    if(path==="messages"&&method==="GET"){
      const cid=String(url.searchParams.get("conversation")||""),after=String(url.searchParams.get("after")||"");
      const member=await db.prepare("SELECT 1 FROM conversation_members WHERE conversation_id=? AND user_id=?").bind(cid,user.id).first();
      if(!member) return json({ok:false,error:"Akses percakapan ditolak."},403);
      const peer=await db.prepare("SELECT user_id FROM conversation_members WHERE conversation_id=? AND user_id<>?").bind(cid,user.id).first();
      const blocked=peer?await db.prepare("SELECT 1 FROM blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)").bind(user.id,peer.user_id,peer.user_id,user.id).first():null;
      if(blocked) return json({ok:false,error:"Akses percakapan dibatasi."},403);
      const rows=await db.prepare("SELECT id,sender_id,body,created_at FROM messages WHERE conversation_id=? AND created_at>? ORDER BY created_at ASC LIMIT 50").bind(cid,after||"1970-01-01").all();
      return json({ok:true,messages:rows.results||[]});
    }
    if(path==="send"&&method==="POST"){
      if(!await rate(db,user.id,"message",20)) return json({ok:false,error:"Batas pesan tercapai. Coba lagi sebentar."},429);
      const b=await request.json(),cid=String(b?.conversation||""),body=String(b?.body||"").trim();
      if(!body||body.length>500) return json({ok:false,error:"Pesan harus 1–500 karakter."},400);
      const member=await db.prepare("SELECT 1 FROM conversation_members WHERE conversation_id=? AND user_id=?").bind(cid,user.id).first();
      if(!member) return json({ok:false,error:"Akses percakapan ditolak."},403);
      const peer=await db.prepare("SELECT user_id FROM conversation_members WHERE conversation_id=? AND user_id<>?").bind(cid,user.id).first();
      if(!peer) return json({ok:false,error:"Percakapan tidak valid."},404);
      const blocked=await db.prepare("SELECT 1 FROM blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)").bind(user.id,peer.user_id,peer.user_id,user.id).first();
      if(blocked) return json({ok:false,error:"Pesan tidak dapat dikirim."},403);
      await db.prepare("INSERT INTO messages(id,conversation_id,sender_id,body) VALUES(?,?,?,?)").bind(uid(),cid,user.id,body).run();
      return json({ok:true});
    }
    if(path==="block"&&method==="POST"){
      if(!await rate(db,user.id,"block",10)) return json({ok:false,error:"Batas blokir tercapai. Coba lagi sebentar."},429);
      const b=await request.json(),target=String(b?.user_id||"");
      if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target)||target===user.id) return json({ok:false,error:"Target blokir tidak valid."},400);
      await db.prepare("INSERT OR IGNORE INTO blocks(blocker_id,blocked_id) VALUES(?,?)").bind(user.id,target).run();
      await db.prepare("UPDATE friend_requests SET status='declined',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE status IN ('pending','accepted') AND ((requester_id=? AND recipient_id=?) OR (requester_id=? AND recipient_id=?))").bind(user.id,target,target,user.id).run();
      const pair=[user.id,target].sort().join(":");
      const conversation=await db.prepare("SELECT id FROM conversations WHERE pair_key=?").bind(pair).first();
      // A block immediately revokes chat access. Preserve conversations only
      // when reports exist so abuse evidence is not destroyed by blocking.
      const retainedForReview=conversation ? await closeConversation(db,conversation.id) : false;
      return json({ok:true,retainedForReview});
    }
    if(path==="report"&&method==="POST"){
      if(!await rate(db,user.id,"report",5)) return json({ok:false,error:"Batas laporan tercapai. Coba lagi sebentar."},429);
      const b=await request.json(),message=String(b?.message_id||""),reason=String(b?.reason||"").trim().slice(0,300);
      const m=await db.prepare("SELECT conversation_id FROM messages WHERE id=?").bind(message).first();
      if(!m) return json({ok:false,error:"Pesan tidak ditemukan."},404);
      const member=await db.prepare("SELECT 1 FROM conversation_members WHERE conversation_id=? AND user_id=?").bind(m.conversation_id,user.id).first();
      if(!member||reason.length<3) return json({ok:false,error:"Laporan tidak valid."},400);
      await db.prepare("INSERT OR IGNORE INTO message_reports(id,reporter_id,message_id,reason) VALUES(?,?,?,?)").bind(uid(),user.id,message,reason).run();
      return json({ok:true,message:"Laporan tersimpan."});
    }
    return json({ok:false,error:"Endpoint tidak ditemukan."},404);
  }catch(e){return json({ok:false,error:"Permintaan gagal diproses."},500);}
}
async function handle(request,env){
  const url=new URL(request.url);
  if(url.pathname.startsWith("/api/community/")) return social(request,env,url);
  if(request.method!=="GET"&&request.method!=="HEAD") return new Response("Method Not Allowed",{status:405,headers:{Allow:"GET, HEAD"}});

  // The login/workspace fix is deployed independently from the large legacy
  // static bundle. Pin this one gateway asset to the reviewed V3 branch commit;
  // all other assets continue to use the existing ASSETS binding.
  if(url.pathname==="/online.js"){
    try{
      const source="https://raw.githubusercontent.com/kepinbidi-boop/PROJECTS-V2-NEXUSZ/4578dceaa2c344ec368cd1a26e94d85b45b503b3/public/online.js";
      const upstream=await fetch(source,{cf:{cacheEverything:true,cacheTtl:30}});
      if(upstream.ok){
        return new Response(upstream.body,{status:200,headers:{
          "Content-Type":"application/javascript; charset=utf-8",
          "Cache-Control":"public, max-age=30, s-maxage=60"
        }});
      }
      console.error("Pinned online.js source returned",upstream.status);
    }catch(error){
      console.error("Pinned online.js source unavailable:",error);
    }
  }

  if(!env.ASSETS||typeof env.ASSETS.fetch!=="function") return new Response("Static asset binding unavailable",{status:503,headers:{"Cache-Control":"no-store"}});
  const assetRequest=url.pathname==="/" ? new Request(new URL("/index.html",request.url),request) : request;
  return env.ASSETS.fetch(assetRequest);
}
const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdn.tailwindcss.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https: wss:; frame-src 'self' https:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self' https:; frame-ancestors 'self'"
};
async function fetchWithSecurityHeaders(request, env) {
  const response = await handle(request, env);
  const headers = new Headers(response.headers);
  // Worker-first root routing rewrites "/" to "/index.html". Preserve a
  // browser-readable MIME type even if the assets binding omits it.
  if (!headers.has("Content-Type")) {
    const pathname = new URL(request.url).pathname;
    const extension = pathname.split(".").pop()?.toLowerCase();
    const fallbackTypes = {
      html: "text/html; charset=utf-8",
      css: "text/css; charset=utf-8",
      js: "application/javascript; charset=utf-8",
      svg: "image/svg+xml",
      json: "application/json; charset=utf-8",
      txt: "text/plain; charset=utf-8"
    };
    const fallbackType = pathname === "/" ? fallbackTypes.html : fallbackTypes[extension];
    if (fallbackType) headers.set("Content-Type", fallbackType);
  }
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
export default {fetch:fetchWithSecurityHeaders};