// 1) Paste your Supabase project URL and anon key here (see README).
const SUPABASE_URL = "PASTE_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "PASTE_SUPABASE_ANON_KEY";
const configured = !SUPABASE_URL.startsWith("PASTE_") && !SUPABASE_ANON_KEY.startsWith("PASTE_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let matches = [];
let hls = null;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateText = value => value ? new Date(value).toLocaleString([], {day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}) : "Time TBA";
function message(t){$("adminMessage").textContent=t;}
function sampleData(){
 return [
  {id:"demo1",team_a:"Melbourne Stars",team_b:"Brisbane Heat",title:"BBL · Match 08",status:"live",match_time:new Date().toISOString(),venue:"Melbourne",score:"Live match updates will appear here",stream_url:"",poster_url:""},
  {id:"demo2",team_a:"Sydney Sixers",team_b:"Melbourne Renegades",title:"BBL · Match 09",status:"upcoming",match_time:new Date(Date.now()+86400000).toISOString(),venue:"Sydney",score:"",stream_url:"",poster_url:""}
 ];
}
async function loadMatches(){
 if(!db){matches=sampleData();render();return;}
 const {data,error}=await db.from("matches").select("*").order("match_time",{ascending:true});
 if(error){console.error(error);matches=sampleData();$("liveGrid").innerHTML='<div class="empty-state">Could not load database. Check Supabase setup in README.</div>';return;}
 matches=data||[];render();
}
function render(){
 const live=matches.filter(m=>m.status==="live");
 const upcoming=matches.filter(m=>m.status==="upcoming");
 const done=matches.filter(m=>m.status==="completed").slice(0,6);
 $("liveGrid").innerHTML=live.length?live.map(card).join(""):'<div class="empty-state">No live matches right now. Check the upcoming fixtures below.</div>';
 $("fixtureList").innerHTML=upcoming.length?upcoming.map(m=>`<div class="fixture-row"><div class="fixture-date">${esc(dateText(m.match_time))}</div><div class="fixture-teams">${esc(m.team_a)} <span class="vs">VS</span> ${esc(m.team_b)}</div><div class="fixture-venue">${esc(m.venue||"Venue TBA")}</div></div>`).join(""):'<div class="empty-state">No upcoming fixtures added yet.</div>';
 $("resultGrid").innerHTML=done.length?done.map(m=>`<div class="result-card"><strong>${esc(m.team_a)} vs ${esc(m.team_b)}</strong><p>${esc(m.score||"Result not entered")} · ${esc(m.venue||"")}</p></div>`).join(""):'<div class="empty-state">Recent results will appear here after matches are marked completed.</div>';
 if(!$("dashboard").classList.contains("hidden")) renderAdmin();
}
function card(m){return `<article class="match-card"><div class="card-top"><span>${esc(m.title||"CRICKET MATCH")}</span><span class="tag-live">● LIVE</span></div><div class="teams"><div class="team">${esc(m.team_a)}<span>${esc(m.score||"Score updating")}</span></div><div class="team">${esc(m.team_b)}<span>${esc(m.venue||"Live match")}</span></div></div><div class="match-foot"><span>${esc(dateText(m.match_time))}</span><button class="watch-btn" data-watch="${esc(m.id)}" ${m.stream_url?"":"disabled"}>${m.stream_url?"Watch live":"Stream unavailable"}</button></div></article>`;}
document.addEventListener("click",e=>{const b=e.target.closest("[data-watch]");if(b){const m=matches.find(x=>String(x.id)===b.dataset.watch);if(m)openStream(m);}const close=e.target.closest("[data-close]");if(close)$(close.dataset.close).classList.remove("open");});
function openStream(m){$("streamTitle").textContent=`${m.team_a} vs ${m.team_b}`;$("streamModal").classList.add("open");const v=$("video");if(hls){hls.destroy();hls=null;}v.pause();v.removeAttribute("src");v.classList.remove("ready");$("videoMessage").style.display="block";$("videoMessage").textContent="Loading authorized stream…";if(!m.stream_url)return;const url=m.stream_url;if(v.canPlayType("application/vnd.apple.mpegurl")){v.src=url;v.classList.add("ready");$("videoMessage").style.display="none";v.play().catch(()=>{});}else if(window.Hls&&Hls.isSupported()){hls=new Hls();hls.loadSource(url);hls.attachMedia(v);hls.on(Hls.Events.MANIFEST_PARSED,()=>{v.classList.add("ready");$("videoMessage").style.display="none";v.play().catch(()=>{});});hls.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal){$("videoMessage").textContent="Unable to play this stream. Check the URL, CORS settings and stream availability.";}});}else{$("videoMessage").textContent="This browser cannot play this stream format.";}}
$("streamModal").addEventListener("click",e=>{if(e.target===$("streamModal"))$("streamModal").classList.remove("open");});
$("adminOpen").onclick=()=>{$("adminModal").classList.add("open");};
$("adminModal").addEventListener("click",e=>{if(e.target===$("adminModal"))$("adminModal").classList.remove("open");});
async function refreshAuth(){if(!db)return;const {data:{session}}=await db.auth.getSession();$("authPanel").classList.toggle("hidden",!!session);$("dashboard").classList.toggle("hidden",!session);if(session){$("adminEmail").textContent=session.user.email;renderAdmin();}}
$("loginBtn").onclick=async()=>{if(!db){message("Add Supabase URL and anon key in app.js first.");return;}const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});message(error?error.message:"Signed in.");await refreshAuth();};
$("logoutBtn").onclick=async()=>{await db.auth.signOut();await refreshAuth();};
function renderAdmin(){$("adminMatches").innerHTML=matches.map(m=>`<div class="admin-match"><span>${esc(m.team_a)} vs ${esc(m.team_b)} · ${esc(m.status)}</span><span><button data-edit="${esc(m.id)}">Edit</button> <button class="delete" data-delete="${esc(m.id)}">Delete</button></span></div>`).join("")||"No matches yet.";}
document.addEventListener("click",async e=>{const edit=e.target.closest("[data-edit]");if(edit){const m=matches.find(x=>String(x.id)===edit.dataset.edit);if(!m)return;$("matchId").value=m.id;$("teamA").value=m.team_a;$("teamB").value=m.team_b;$("matchTitle").value=m.title||"";$("status").value=m.status;$("matchTime").value=new Date(m.match_time).toISOString().slice(0,16);$("venue").value=m.venue||"";$("score").value=m.score||"";$("streamUrl").value=m.stream_url||"";$("poster").value=m.poster_url||"";window.scrollTo({top:0,behavior:"smooth"});}
 const del=e.target.closest("[data-delete]");if(del&&confirm("Delete this match?")){const {error}=await db.from("matches").delete().eq("id",del.dataset.delete);message(error?error.message:"Match deleted.");await loadMatches();}});
$("matchForm").onsubmit=async e=>{e.preventDefault();if(!db){message("Connect Supabase first.");return;}const row={team_a:$("teamA").value.trim(),team_b:$("teamB").value.trim(),title:$("matchTitle").value.trim(),status:$("status").value,match_time:new Date($("matchTime").value).toISOString(),venue:$("venue").value.trim(),score:$("score").value.trim(),stream_url:$("streamUrl").value.trim()||null,poster_url:$("poster").value.trim()||null};const id=$("matchId").value;const q=id?db.from("matches").update(row).eq("id",id):db.from("matches").insert(row);const {error}=await q;message(error?error.message:"Match saved.");if(!error){$("matchForm").reset();$("matchId").value="";await loadMatches();}};
$("resetForm").onclick=()=>{$("matchForm").reset();$("matchId").value="";message("");};
$("year").textContent=new Date().getFullYear();
loadMatches();if(db){refreshAuth();db.auth.onAuthStateChange(()=>refreshAuth());}
