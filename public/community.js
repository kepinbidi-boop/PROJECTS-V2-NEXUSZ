(() => {
"use strict";
const $=id=>document.getElementById(id),status=$("status"),root=$("community");
let client,user,token,currentFriend=null,lastMessageId=null,lastMessageTime=null,pollTimer=null,presenceTimer=null;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function say(t,error=false){status.textContent=t;status.className="status"+(error?" error":"");}
async function api(path,method="GET",body){
 const r=await fetch("/api/community/"+path,{method,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
 const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||"Permintaan gagal.");return d;
}
function person(name,tag,id,actionLabel,action,statusText){
 const el=document.createElement("div");el.className="person";const info=document.createElement("div");info.innerHTML="<strong>"+esc(name)+"</strong><small>"+esc(tag)+"</small>"+(statusText?'<small class="presence '+(statusText==="Online"?'online':'offline')+'">'+(statusText==="Online"?'● ':'○ ')+esc(statusText)+'</small>':'');el.append(info);
 const btn=document.createElement("button");btn.textContent=actionLabel;btn.onclick=action;el.append(btn);return el;
}
function closeChat(message){
 if(pollTimer)clearInterval(pollTimer);pollTimer=null;currentFriend=null;lastMessageId=null;lastMessageTime=null;
 $("chatTitle").textContent="Pesan privat";$("messages").innerHTML='<p class="muted">'+esc(message||"Pilih teman untuk membuka chat.")+'</p>';
 $("messageInput").disabled=true;$("sendBtn").disabled=true;$("reportBtn").disabled=true;$("blockBtn").disabled=true;
}
async function loadRequests(){
 const d=await api("requests");$("incoming").replaceChildren();$("outgoing").replaceChildren();
 if(!d.incoming.length)$("incoming").innerHTML='<p class="muted">Belum ada permintaan.</p>';
 for(const r of d.incoming){const e=person(r.display_name,r.friend_tag,r.requester_id,"Terima",async()=>{try{await api("respond","POST",{id:r.id,accept:true});await loadRequests();await loadFriends();say("Teman berhasil ditambahkan.");}catch(e){say(e.message,true);}});const b=document.createElement("button");b.className="secondary";b.textContent="Tolak";b.onclick=async()=>{try{await api("respond","POST",{id:r.id,accept:false});await loadRequests();say("Permintaan ditolak.");}catch(e){say(e.message,true);}};e.append(b);$("incoming").append(e);}
 if(!d.outgoing.length)$("outgoing").innerHTML='<p class="muted">Belum ada permintaan.</p>';
 for(const r of d.outgoing)$("outgoing").append(person(r.display_name,r.friend_tag,r.id,"Batalkan",async()=>{try{await api("cancel","POST",{id:r.id});await loadRequests();say("Permintaan teman dibatalkan.");}catch(e){say(e.message,true);}}));
}
function renderFriends(d){
 $("friends").replaceChildren();
 if(!d.friends.length)$("friends").innerHTML='<p class="muted">Belum ada teman.</p>';
 for(const f of d.friends){
   const e=person(f.display_name,f.friend_tag,f.user_id,"Chat",()=>openChat(f),f.online?"Online":"Offline");
   const remove=document.createElement("button");remove.className="secondary";remove.textContent="Hapus";
   remove.onclick=async()=>{if(!confirm("Hapus "+f.display_name+" dari daftar teman? Akses percakapan akan dihentikan."))return;try{await api("remove","POST",{user_id:f.user_id});if(currentFriend?.user_id===f.user_id)closeChat("Pertemanan dihapus. Pilih teman lain untuk chat.");await loadFriends();await loadRequests();say("Pertemanan dihapus.");}catch(e){say(e.message,true);}};
   e.append(remove);$("friends").append(e);
 }
}
async function loadFriends(){renderFriends(await api("friends"));}
async function refreshPresence(){renderFriends(await api("heartbeat","POST",{}));}
async function openChat(f){
 currentFriend=f;$("chatTitle").textContent="Chat • "+f.display_name;$("messageInput").disabled=false;$("sendBtn").disabled=false;$("reportBtn").disabled=false;$("blockBtn").disabled=false;
 $("messages").replaceChildren();await loadMessages(true);if(pollTimer)clearInterval(pollTimer);pollTimer=setInterval(()=>loadMessages(false).catch(()=>{}),15000);
}
async function loadMessages(reset){
 if(!currentFriend)return;
 const d=await api("messages?conversation="+encodeURIComponent(currentFriend.conversation_id)+"&after="+encodeURIComponent(reset?"":lastMessageTime||""));
 if(reset){$("messages").replaceChildren();lastMessageId=null;lastMessageTime=null;}
 for(const m of d.messages){const e=document.createElement("div");e.className="message"+(m.sender_id===user.id?" mine":"");e.textContent=m.body;const s=document.createElement("small");s.textContent=new Date(m.created_at).toLocaleString("id-ID");e.append(s);$("messages").append(e);lastMessageId=m.id;lastMessageTime=m.created_at;}
 $("messages").scrollTop=$("messages").scrollHeight;
}
$("searchBtn").onclick=async()=>{try{const d=await api("search?tag="+encodeURIComponent($("searchTag").value.trim().toUpperCase()));$("searchResult").replaceChildren();if(!d.profile){$("searchResult").textContent="Tag tidak ditemukan atau pemilik tidak mengaktifkan penemuan.";return;}const e=person(d.profile.display_name,d.profile.friend_tag,d.profile.user_id,"Tambah teman",async()=>{try{await api("request","POST",{tag:d.profile.friend_tag});say("Permintaan teman dikirim.");await loadRequests();}catch(x){say(x.message,true);}});$("searchResult").append(e);}catch(e){say(e.message,true);}};
$("discoverable").onchange=async()=>{try{await api("discoverable","POST",{enabled:$("discoverable").checked});say($("discoverable").checked?"Tag dapat ditemukan dengan pencarian tepat.":"Tag kembali tersembunyi.");}catch(e){say(e.message,true);$("discoverable").checked=!$("discoverable").checked;}};
$("sendForm").onsubmit=async e=>{e.preventDefault();if(!currentFriend)return;const body=$("messageInput").value.trim();if(!body)return;try{await api("send","POST",{conversation:currentFriend.conversation_id,body});$("messageInput").value="";await loadMessages(false);say("Pesan terkirim.");}catch(x){say(x.message,true);}};
$("blockBtn").onclick=async()=>{if(!currentFriend||!confirm("Blokir teman ini? Pesan baru akan dihentikan."))return;try{await api("block","POST",{user_id:currentFriend.user_id});currentFriend=null;$("messageInput").disabled=true;$("sendBtn").disabled=true;$("reportBtn").disabled=true;closeChat("Teman diblokir. Pilih teman lain untuk chat.");await loadFriends();say("Teman diblokir.");}catch(e){say(e.message,true);}};
$("reportBtn").onclick=async()=>{const id=lastMessageId;if(!id){say("Belum ada pesan untuk dilaporkan.",true);return;}const reason=prompt("Alasan laporan (min. 3 karakter):");if(!reason)return;try{await api("report","POST",{message_id:id,reason});say("Laporan tersimpan untuk ditinjau.");}catch(e){say(e.message,true);}};
async function refreshXpBoard(){
 const root=$("xpBoard");root.replaceChildren();
 if(!$("xpShare").checked){root.innerHTML='<p class="muted">Berbagi XP mati. Aktifkan opsi di atas jika ingin ikut papan privat.</p>';return;}
 try{
   say("Memuat XP terverifikasi dari server…");
   const own=await api("sync-xp","POST",{});
   const d=await api("leaderboard");
   if(!d.enabled||!d.leaderboard.length){root.innerHTML='<p class="muted">Belum ada teman yang memilih berbagi XP. Papan hanya terlihat untuk teman yang saling menerima.</p>';say("XP akun berhasil disinkronkan.");return;}
   const rows=d.leaderboard;
   root.innerHTML=rows.map((r,i)=>'<div class="person"><div><strong>'+esc((i+1)+". "+r.display_name)+'</strong><small>'+esc(r.friend_tag)+'</small><small>'+Number(r.verified_xp||0).toLocaleString("id-ID")+' XP • diperbarui '+esc(r.xp_updated_at?new Date(r.xp_updated_at).toLocaleDateString("id-ID"):"belum")+'</small><small class="badges">'+(r.badges||[]).map(esc).join(" · ")+'</small></div><span class="rank">'+(i===0?"★":"#"+(i+1))+'</span></div>').join("");
   say("XP server berhasil disinkronkan. Papan hanya mencakup teman yang memilih berbagi.");
 }catch(e){root.innerHTML='<p class="muted">'+esc(e.message)+'</p>';say(e.message,true);}
}
$("xpShare").onchange=async()=>{try{await api("xp-visibility","POST",{enabled:$("xpShare").checked});say($("xpShare").checked?"Berbagi XP aktif untuk teman yang diterima.":"Berbagi XP dimatikan.");if(!$("xpShare").checked)$("xpBoard").innerHTML='<p class="muted">Berbagi XP mati. Papan privat tidak menampilkan XP kamu.</p>';}catch(e){say(e.message,true);$("xpShare").checked=!$("xpShare").checked;}};
$("xpRefresh").onclick=refreshXpBoard;
async function start(){
 if(!window.supabase||!window.NEXUS_ONLINE_CONFIG){say("Library akun belum siap. Muat ulang halaman.",true);return;}
 client=window.supabase.createClient(window.NEXUS_ONLINE_CONFIG.supabaseUrl,window.NEXUS_ONLINE_CONFIG.supabasePublishableKey);
 const {data,error}=await client.auth.getSession();if(error||!data.session){say("Masuk dulu ke Pembelajaran AI, lalu buka Komunitas.",true);return;}
 user=data.session.user;token=data.session.access_token;
 const d=await api("me");$("myTag").textContent=d.profile.friend_tag;$("discoverable").checked=Boolean(d.profile.discoverable);$("xpShare").checked=Boolean(d.profile.xp_public_to_friends);root.classList.remove("hidden");say("Akun terhubung. Tag privat secara default.");
 const presence=await api("heartbeat","POST",{});
 await loadRequests();renderFriends(presence);
 if(presenceTimer)clearInterval(presenceTimer);
 presenceTimer=setInterval(async()=>{if(document.hidden)return;try{await refreshPresence();}catch(e){console.warn("Presence refresh skipped:",e);}},180000);
}
start().catch(e=>say(e.message||"Gagal memuat komunitas.",true));
})();