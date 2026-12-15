/* Westfield University shared application logic */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var taka=function(n){return "৳"+Number(n||0).toLocaleString("en-IN")};
var qs=new URLSearchParams(location.search);
var D=window.WU_DATA||{programs:[],faculty:[],events:[],news:[],gallery:[],faqs:[]};
function load(k,f){try{var v=localStorage.getItem(k);return v?JSON.parse(v):f}catch(e){return f}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var K={users:"wu_users",session:"wu_session",apps:"wu_applications",visits:"wu_visits",rsvps:"wu_rsvps",saved:"wu_saved",compare:"wu_compare",notifs:"wu_notifications",msgs:"wu_messages",news:"wu_newsletter",seeded:"wu_seeded_v1",estimates:"wu_estimates"};
function hashPw(pw,salt){var h1=0x811c9dc5,h2=0x01000193,s=salt+"::"+pw+"::westfield";for(var r=0;r<400;r++){for(var i=0;i<s.length;i++){h1^=s.charCodeAt(i);h1=Math.imul(h1,0x01000193);h2=Math.imul(h2^s.charCodeAt(i),0x85ebca6b)}}return ("0000000"+(h1>>>0).toString(16)).slice(-8)+("0000000"+(h2>>>0).toString(16)).slice(-8)}
function notify(title,body){var l=load(K.notifs,[]);l.unshift({id:Date.now(),title:title,body:body,at:new Date().toISOString(),read:false});save(K.notifs,l.slice(0,40))}
if(!localStorage.getItem(K.seeded)){
  var apps=load(K.apps,[]);
  if(!apps.some(function(a){return a.ref==="WU-2027-1042"})){
    var sub=new Date(Date.now()-4*864e5);
    apps.unshift({ref:"WU-2027-1042",name:"Ayesha Rahman",email:"",phone:"01712-345678",programId:"bsc-cs",intake:"Spring 2027",gpa:"5.00",prev:"Dhaka College",statement:"I built a flood-alert app for my home district and want to study computer science properly.",status:"Interview invited",owner:"",submittedAt:sub.toISOString(),history:[{stage:"Application received",at:sub.toISOString(),note:"We have your application and transcripts."},{stage:"Under review",at:new Date(sub.getTime()+2*864e5).toISOString(),note:"The CSE admissions committee is reviewing your file."},{stage:"Interview invited",at:new Date(sub.getTime()+3*864e5).toISOString(),note:"Please come to the CSE Building on Saturday at 11 AM. Bring your HSC transcript."}]});
    save(K.apps,apps);
  }
  localStorage.setItem(K.seeded,"1");
}
var theme=localStorage.getItem("wu_theme")||"light";
document.documentElement.setAttribute("data-theme",theme);
function toast(msg,isErr){var box=$("#toasts");if(!box){box=document.createElement("div");box.id="toasts";document.body.appendChild(box)}var t=document.createElement("div");t.className="toast"+(isErr?" err":"");t.textContent=msg;box.appendChild(t);setTimeout(function(){t.remove()},4600)}
window.wuToast=toast;
function currentUser(){var email=load(K.session,"");if(!email)return null;return load(K.users,[]).find(function(u){return u.email===email})||null}
function renderAuth(){var slot=$("#auth-slot");if(!slot)return;var u=currentUser();
  if(u){slot.innerHTML='<a class="btn small gold" href="dashboard.html">'+esc(u.name.split(" ")[0])+' · Portal</a> <button class="icon-btn" id="logout-btn" type="button">Log out</button>';
    $("#logout-btn").addEventListener("click",function(){save(K.session,"");toast("You have been logged out.");renderAuth();if(/dashboard\.html/.test(location.pathname))location.href="index.html"})}
  else{slot.innerHTML='<a class="icon-btn hide-m" href="login.html" style="text-decoration:none">Student log in</a> <a class="btn small gold" href="apply.html">Apply now</a>'}
}
renderAuth();
var themeBtn=$("#theme-btn");if(themeBtn)themeBtn.addEventListener("click",function(){theme=theme==="dark"?"light":"dark";localStorage.setItem("wu_theme",theme);document.documentElement.setAttribute("data-theme",theme);toast(theme==="dark"?"Dark theme on.":"Light theme on.")});
var burger=$("#burger");if(burger)burger.addEventListener("click",function(){$("#main-nav").classList.toggle("open")});
var page=location.pathname.split("/").pop()||"index.html";
$$("nav.main a").forEach(function(a){if(a.getAttribute("href")===page)a.classList.add("active")});
$$("[data-count]").forEach(function(el){var target=+el.getAttribute("data-count"),suffix=el.getAttribute("data-suffix")||"",start=null;
  function step(ts){if(!start)start=ts;var p=Math.min((ts-start)/1400,1);el.textContent=Math.round(target*p).toLocaleString("en-IN")+suffix;if(p<1)requestAnimationFrame(step)}requestAnimationFrame(step)});
function savedList(){return load(K.saved,[])}
function isSaved(id){return savedList().indexOf(id)>-1}
function toggleSaved(id,label){var l=savedList(),i=l.indexOf(id);if(i>-1){l.splice(i,1);toast("Removed from your saved list.")}else{l.push(id);toast(label+" saved to your portal list.")}save(K.saved,l);return i===-1}
document.addEventListener("click",function(e){var b=e.target.closest("[data-save]");if(!b)return;var on=toggleSaved(b.getAttribute("data-save"),b.getAttribute("data-label")||"Item");b.classList.toggle("saved",on);b.textContent=on?"♥":"♡";b.setAttribute("aria-label",on?"Remove from saved":"Save")});
function heart(id,label){var on=isSaved(id);return '<button class="heart'+(on?" saved":"")+'" type="button" data-save="'+esc(id)+'" data-label="'+esc(label)+'" aria-label="'+(on?"Remove from saved":"Save")+'">'+(on?"♥":"♡")+"</button>"}
function fmtDate(iso){var d=new Date(iso+"T00:00:00");return d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}
function progById(id){return D.programs.find(function(p){return p.id===id})}
function compareList(){return load(K.compare,[])}
function renderCompareBar(){var bar=$("#compare-bar");if(!bar)return;var l=compareList();
  bar.classList.toggle("show",l.length>0);
  var names=l.map(function(id){var p=progById(id);return p?p.name:id}).join(" · ");
  bar.innerHTML="<span><b>Compare ("+l.length+"/3):</b> "+esc(names)+'</span><button class="btn small gold" type="button" id="compare-open">Compare now</button><button class="icon-btn" type="button" id="compare-clear">Clear</button>';
  var open=$("#compare-open"),clear=$("#compare-clear");
  if(clear)clear.addEventListener("click",function(){save(K.compare,[]);renderCompareBar();$$("[data-compare]").forEach(function(b){b.textContent="⇄ Compare"})});
  if(open)open.addEventListener("click",function(){
    if(l.length<2){toast("Add at least two programmes to compare.",true);return}
    var rows=[["Faculty","faculty"],["Level","level"],["Duration",function(p){return p.years+" years · "+p.credits+" credits"}],["Tuition / year",function(p){return taka(p.tuition)}],["Intakes","intake"],["Entry requirement","entry"],["Graduates employed",function(p){return p.employ+"% within 6 months"}],["Careers","careers"]];
    var html="<h2>Compare programmes</h2><div style='overflow-x:auto'><table><tr><th></th>"+l.map(function(id){return "<th>"+esc(progById(id).name)+"</th>"}).join("")+"</tr>"+
      rows.map(function(r){return "<tr><td><b>"+r[0]+"</b></td>"+l.map(function(id){var p=progById(id);return "<td>"+esc(typeof r[1]==="function"?r[1](p):p[r[1]])+"</td>"}).join("")+"</tr>"}).join("")+"</table></div>"+
      '<p style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">'+l.map(function(id){return '<a class="btn small" href="apply.html?program='+id+'">Apply: '+esc(progById(id).name)+"</a>"}).join("")+"</p>";
    showModal(html);
  });
}
document.addEventListener("click",function(e){var b=e.target.closest("[data-compare]");if(!b)return;var id=b.getAttribute("data-compare");var l=compareList();var i=l.indexOf(id);
  if(i>-1){l.splice(i,1);b.textContent="⇄ Compare"}else{if(l.length>=3){toast("You can compare up to three programmes. Clear one first.",true);return}l.push(id);b.textContent="✓ Comparing";toast(progById(id).name+" added to comparison.")}
  save(K.compare,l);renderCompareBar()});
function progCard(p){var inCmp=compareList().indexOf(p.id)>-1;
  return '<article class="prog-card"><img src="'+p.img+'" alt="'+esc(p.alt)+'"><div class="card-body"><div class="meta"><span class="pill gold">'+esc(p.level)+'</span><span>'+esc(p.faculty)+'</span><span>'+p.years+" years</span></div><h3>"+esc(p.name)+"</h3><p>"+esc(p.desc)+'</p><div class="meta"><span>🎓 '+p.employ+'% employed</span><span>🗓 '+esc(p.intake)+'</span></div><div class="card-foot"><span class="price">'+taka(p.tuition)+"<small> / year</small></span><span style=\"display:flex;gap:6px;align-items:center\">"+heart("prog:"+p.id,p.name)+'<button class="icon-btn" type="button" data-compare="'+p.id+'">'+(inCmp?"✓ Comparing":"⇄ Compare")+'</button><a class="btn small" href="program.html?id='+p.id+'">Explore</a></span></div></div></article>'}
function eventCard(ev){var rsvps=load(K.rsvps,[]),going=rsvps.some(function(r){return r.eventId===ev.id});
  return '<article class="event-card"><img src="'+ev.img+'" alt="'+esc(ev.title)+'"><div class="card-body"><div class="meta"><span class="pill wine">'+esc(ev.cat)+"</span><span>"+fmtDate(ev.date)+"</span><span>"+esc(ev.time)+"</span></div><h3>"+esc(ev.title)+"</h3><p>"+esc(ev.desc)+'</p><p class="meta">📍 '+esc(ev.venue)+'</p><div class="card-foot"><span>'+heart("event:"+ev.id,ev.title)+'</span><button class="btn small '+(going?"ghost":"gold")+'" type="button" data-rsvp="'+ev.id+'">'+(going?"✓ You're going":"RSVP — free")+"</button></div></div></article>"}
document.addEventListener("click",function(e){var b=e.target.closest("[data-rsvp]");if(!b)return;var id=b.getAttribute("data-rsvp");var ev=D.events.find(function(x){return x.id===id});var l=load(K.rsvps,[]);var i=l.findIndex(function(r){return r.eventId===id});
  if(i>-1){l.splice(i,1);toast("RSVP cancelled for "+(ev?ev.title:"event")+".")}else{l.push({eventId:id,title:ev?ev.title:id,date:ev?ev.date:"",at:new Date().toISOString(),owner:(currentUser()||{}).email||""});toast("You're on the list for "+(ev?ev.title:"the event")+". See you there!");notify("Event RSVP confirmed",(ev?ev.title:id)+" — "+(ev?fmtDate(ev.date):""))}
  save(K.rsvps,l);b.textContent=i>-1?"RSVP — free":"✓ You're going";b.classList.toggle("ghost",i===-1);b.classList.toggle("gold",i>-1)});
function faqHtml(list){return list.map(function(f){return "<details><summary>"+esc(f.q)+"</summary><p>"+esc(f.a)+"</p></details>"}).join("")}
function validField(input,test){var f=input.closest(".field");var ok=test(input.value.trim());if(f)f.classList.toggle("invalid",!ok);return ok}
var emailOk=function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)};
var phoneOk=function(v){return v.replace(/\D/g,"").length>=10};
function showModal(html){var bg=$("#modal-bg");if(!bg){bg=document.createElement("div");bg.id="modal-bg";bg.className="modal-bg";bg.innerHTML='<div class="modal" role="dialog" aria-modal="true"><button class="icon-btn" id="modal-close" type="button" style="float:right">✕ Close</button><div id="modal-body"></div></div>';document.body.appendChild(bg);
  bg.addEventListener("click",function(e){if(e.target===bg||e.target.id==="modal-close")bg.classList.remove("show")})}
  $("#modal-body").innerHTML=html;bg.classList.add("show")}
window.wuModal=showModal;
renderCompareBar();

/* ---------- home ---------- */
if($("#home-programs")){$("#home-programs").innerHTML=D.programs.slice(0,3).map(progCard).join("")}
if($("#home-events")){$("#home-events").innerHTML=D.events.slice(0,3).map(eventCard).join("")}
if($("#home-news")){$("#home-news").innerHTML=D.news.slice(0,3).map(function(n){return '<article class="card"><img src="'+n.img+'" alt="'+esc(n.title)+'"><div class="card-body"><div class="meta"><span class="pill gold">'+esc(n.cat)+"</span><span>"+fmtDate(n.date)+"</span></div><h3>"+esc(n.title)+"</h3><p>"+esc(n.body.slice(0,130))+'…</p><div class="card-foot"><a class="btn small ghost" href="news.html?id='+n.id+'">Read story</a>'+heart("news:"+n.id,n.title)+"</div></div></article>"}).join("")}
if($("#home-faq")){$("#home-faq").innerHTML=faqHtml(D.faqs.slice(0,4))}
var hs=$("#hero-search");if(hs)hs.addEventListener("submit",function(e){e.preventDefault();var q=$("#hero-q").value.trim();location.href="programs.html"+(q?"?q="+encodeURIComponent(q):"")});
$$(".newsletter-form").forEach(function(nl){nl.addEventListener("submit",function(e){e.preventDefault();var em=nl.querySelector("input[type=email]");if(!emailOk(em.value.trim())){toast("Please enter a valid email address.",true);return}
  var l=load(K.news,[]);if(l.indexOf(em.value.trim())>-1){toast("That email is already subscribed.");return}l.push(em.value.trim());save(K.news,l);toast("Subscribed! Westfield news arrives every fortnight.");em.value=""})});

/* ---------- programs ---------- */
if($("#prog-grid")){
  var levels=["All","Undergraduate","Postgraduate","Research"];
  var facs=["All"].concat(Array.from(new Set(D.programs.map(function(p){return p.faculty}))));
  var activeLevel=qs.get("level")||"All",activeFac=qs.get("faculty")||"All";
  function chips(el,items,active,attr){el.innerHTML=items.map(function(l){return '<button class="chip'+(l===active?" active":"")+'" type="button" data-'+attr+'="'+esc(l)+'">'+esc(l)+"</button>"}).join("")}
  chips($("#level-chips"),levels,activeLevel,"level");chips($("#faculty-chips"),facs,activeFac,"faculty");
  var q0=qs.get("q")||"";if(q0)$("#prog-q").value=q0;
  function renderProgs(){var q=$("#prog-q").value.trim().toLowerCase(),sort=$("#prog-sort").value;
    var list=D.programs.filter(function(p){return (activeLevel==="All"||p.level===activeLevel)&&(activeFac==="All"||p.faculty===activeFac)&&(!q||(p.name+" "+p.faculty+" "+p.desc+" "+p.careers).toLowerCase().indexOf(q)>-1)});
    if(sort==="fee-asc")list.sort(function(a,b){return a.tuition-b.tuition});if(sort==="fee-desc")list.sort(function(a,b){return b.tuition-a.tuition});
    if(sort==="name")list.sort(function(a,b){return a.name.localeCompare(b.name)});if(sort==="employ")list.sort(function(a,b){return b.employ-a.employ});
    $("#prog-grid").innerHTML=list.length?list.map(progCard).join(""):'<div class="empty" style="grid-column:1/-1">No programmes match that search yet. Try “computer”, “law” or clear the filters.</div>';
    $("#prog-count").textContent=list.length+" of "+D.programs.length+" programmes"}
  $("#prog-q").addEventListener("input",renderProgs);$("#prog-sort").addEventListener("change",renderProgs);
  $("#level-chips").addEventListener("click",function(e){var b=e.target.closest("[data-level]");if(!b)return;activeLevel=b.getAttribute("data-level");chips($("#level-chips"),levels,activeLevel,"level");renderProgs()});
  $("#faculty-chips").addEventListener("click",function(e){var b=e.target.closest("[data-faculty]");if(!b)return;activeFac=b.getAttribute("data-faculty");chips($("#faculty-chips"),facs,activeFac,"faculty");renderProgs()});
  renderProgs();
}
/* ---------- program detail ---------- */
if($("#program-detail")){
  var p=progById(qs.get("id"))||D.programs[0];
  document.title=p.name+" — Westfield University";
  var sem=Math.round(p.tuition/2);
  $("#program-detail").innerHTML='<div class="split"><div class="img-band"><img src="'+p.img+'" alt="'+esc(p.alt)+'"></div><div><span class="pill gold">'+esc(p.level)+'</span> <span class="pill">'+esc(p.faculty)+'</span><h1 style="margin:14px 0 8px">'+esc(p.name)+"</h1><p style='color:var(--muted)'>"+esc(p.desc)+"</p>"+
  '<div class="kv"><span>Duration</span><b>'+p.years+" years · "+p.credits+' credits</b></div><div class="kv"><span>Tuition</span><b>'+taka(p.tuition)+" / year ("+taka(sem)+' per semester)</b></div><div class="kv"><span>Intakes</span><b>'+esc(p.intake)+'</b></div><div class="kv"><span>Entry requirement</span><b>'+esc(p.entry)+'</b></div><div class="kv"><span>Graduates employed</span><b>'+p.employ+'% within 6 months</b></div><div class="kv"><span>Career paths</span><b>'+esc(p.careers)+"</b></div>"+
  "<h3>Core modules</h3><p>"+p.modules.map(function(m){return '<span class="pill" style="margin:0 6px 8px 0">'+esc(m)+"</span>"}).join("")+"</p>"+
  '<p style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><a class="btn gold" href="apply.html?program='+p.id+'">Apply for this programme</a><a class="btn ghost" href="tuition.html?program='+p.id+'">Calculate total cost</a><button class="icon-btn" type="button" data-compare="'+p.id+'">'+(compareList().indexOf(p.id)>-1?"✓ Comparing":"⇄ Compare")+"</button>"+heart("prog:"+p.id,p.name)+"</p></div></div>";
  var rel=D.programs.filter(function(x){return x.id!==p.id&&(x.faculty===p.faculty||x.level===p.level)}).slice(0,3);
  if($("#related-programs"))$("#related-programs").innerHTML=rel.map(progCard).join("");
}
/* ---------- faculty ---------- */
if($("#faculty-grid")){
  var depts=["All"].concat(Array.from(new Set(D.faculty.map(function(f){return f.dept}))));
  var activeDept="All";
  $("#dept-chips").innerHTML=depts.map(function(d){return '<button class="chip'+(d==="All"?" active":"")+'" type="button" data-dept="'+esc(d)+'">'+esc(d)+"</button>"}).join("");
  function initials(n){return n.replace(/^(Prof\.|Dr\.)\s*/g,"").split(" ").map(function(w){return w[0]}).slice(0,2).join("")}
  function renderFaculty(){var q=$("#faculty-q").value.trim().toLowerCase(),sort=$("#faculty-sort").value;
    var list=D.faculty.filter(function(f){return (activeDept==="All"||f.dept===activeDept)&&(!q||(f.name+" "+f.title+" "+f.bio).toLowerCase().indexOf(q)>-1)});
    if(sort==="name")list.sort(function(a,b){return a.name.localeCompare(b.name)});
    $("#faculty-grid").innerHTML=list.length?list.map(function(f){return '<article class="card"><div class="card-body"><div class="who"><span class="avatar" style="width:58px;height:58px;font-size:1.15rem">'+initials(f.name)+'</span><div><h3 style="font-size:1.12rem">'+esc(f.name)+'</h3><div class="meta">'+esc(f.title)+"</div></div></div><p>"+esc(f.bio)+'</p><div class="card-foot"><span class="pill">'+esc(f.dept)+'</span><span style="display:flex;gap:6px;align-items:center">'+heart("fac:"+f.email,f.name)+'<a class="btn small ghost" href="mailto:'+esc(f.email)+'">Email</a></span></div></div></article>'}).join(""):'<div class="empty" style="grid-column:1/-1">No faculty match that search.</div>';
    $("#faculty-count").textContent=list.length+" of "+D.faculty.length+" faculty leaders"}
  $("#faculty-q").addEventListener("input",renderFaculty);$("#faculty-sort").addEventListener("change",renderFaculty);
  $("#dept-chips").addEventListener("click",function(e){var b=e.target.closest("[data-dept]");if(!b)return;activeDept=b.getAttribute("data-dept");$$("#dept-chips .chip").forEach(function(c){c.classList.toggle("active",c===b)});renderFaculty()});
  renderFaculty();
}
/* ---------- events ---------- */
if($("#event-grid")){
  var cats=["All"].concat(Array.from(new Set(D.events.map(function(e){return e.cat}))));
  var activeCat="All";
  $("#cat-chips").innerHTML=cats.map(function(c){return '<button class="chip'+(c==="All"?" active":"")+'" type="button" data-cat="'+esc(c)+'">'+esc(c)+"</button>"}).join("");
  function renderEvents(){var q=$("#event-q").value.trim().toLowerCase(),sort=$("#event-sort").value;
    var list=D.events.filter(function(e){return (activeCat==="All"||e.cat===activeCat)&&(!q||(e.title+" "+e.desc+" "+e.venue).toLowerCase().indexOf(q)>-1)});
    list.sort(function(a,b){return sort==="title"?a.title.localeCompare(b.title):a.date.localeCompare(b.date)});
    $("#event-grid").innerHTML=list.length?list.map(eventCard).join(""):'<div class="empty" style="grid-column:1/-1">No events match. Try another category.</div>';
    $("#event-count").textContent=list.length+" upcoming events"}
  $("#event-q").addEventListener("input",renderEvents);$("#event-sort").addEventListener("change",renderEvents);
  $("#cat-chips").addEventListener("click",function(e){var b=e.target.closest("[data-cat]");if(!b)return;activeCat=b.getAttribute("data-cat");$$("#cat-chips .chip").forEach(function(c){c.classList.toggle("active",c===b)});renderEvents()});
  renderEvents();
}
/* ---------- news ---------- */
if($("#news-grid")){
  var nid=qs.get("id");
  if(nid){var n=D.news.find(function(x){return x.id===nid});
    if(n){document.title=n.title+" — Westfield University";
      $("#news-article").innerHTML='<span class="pill gold">'+esc(n.cat)+'</span> <span class="meta">'+fmtDate(n.date)+"</span><h1>"+esc(n.title)+'</h1><img src="'+n.img+'" alt="'+esc(n.title)+'" style="width:100%;border-radius:16px;margin:14px 0 22px"><p style="font-size:1.08rem">'+esc(n.body)+'</p><p style="display:flex;gap:10px;align-items:center"><a class="btn ghost" href="news.html">← All news</a>'+heart("news:"+n.id,n.title)+"</p>";
      $("#news-list-wrap").style.display="none";
    }
  }
  $("#news-grid").innerHTML=D.news.map(function(x){return '<article class="card"><img src="'+x.img+'" alt="'+esc(x.title)+'"><div class="card-body"><div class="meta"><span class="pill gold">'+esc(x.cat)+"</span><span>"+fmtDate(x.date)+"</span></div><h3>"+esc(x.title)+"</h3><p>"+esc(x.body.slice(0,140))+'…</p><div class="card-foot"><a class="btn small ghost" href="news.html?id='+x.id+'">Read story</a>'+heart("news:"+x.id,x.title)+"</div></div></article>"}).join("");
}
/* ---------- gallery ---------- */
if($("#gallery-grid")){
  $("#gallery-grid").innerHTML=D.gallery.map(function(g,i){return '<figure data-gal="'+i+'" tabindex="0" role="button" aria-label="'+esc(g.cap)+'"><img src="'+g.img+'" alt="'+esc(g.cap)+'" loading="lazy"><figcaption>'+esc(g.cap)+"</figcaption></figure>"}).join("");
  $("#gallery-grid").addEventListener("click",function(e){var f=e.target.closest("[data-gal]");if(!f)return;var g=D.gallery[+f.getAttribute("data-gal")];
    showModal("<h2>"+esc(g.cap)+'</h2><img src="'+g.img+'" alt="'+esc(g.cap)+'"><p style="color:var(--muted)">Westfield University campus, Dhaka. Book a campus visit to see it in person.</p><p><a class="btn gold" href="visit.html">Book a campus visit</a></p>')});
}
/* ---------- faq page ---------- */
if($("#faq-list")){$("#faq-list").innerHTML=faqHtml(D.faqs)}

/* ---------- tuition calculator ---------- */
if($("#calc-form")){
  var sel=$("#calc-program");
  sel.innerHTML=D.programs.map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+" — "+taka(p.tuition)+"/year</option>"}).join("");
  if(qs.get("program")&&progById(qs.get("program")))sel.value=qs.get("program");
  function calc(){var p=progById(sel.value);var waiver=+$("#calc-waiver").value;var housing=$("#calc-housing").checked;var transport=$("#calc-transport").checked;var instal=$("#calc-instalments").checked;
    var tuitionYear=Math.round(p.tuition*(1-waiver/100));
    var housingYear=housing?96000:0, transportYear=transport?24000:0, feesYear=18000;
    var totalYear=tuitionYear+housingYear+transportYear+feesYear;
    var sem=Math.round(totalYear/2), monthly=Math.round(sem/3);
    var degreeTotal=totalYear*p.years;
    $("#calc-result").innerHTML="<h3>"+esc(p.name)+"</h3>"+
      '<div class="kv"><span>Tuition after '+waiver+'% waiver</span><b>'+taka(tuitionYear)+" / year</b></div>"+
      '<div class="kv"><span>Student services & library fee</span><b>'+taka(feesYear)+" / year</b></div>"+
      (housing?'<div class="kv"><span>Residence hall (twin-share, meals included)</span><b>'+taka(housingYear)+" / year</b></div>":"")+
      (transport?'<div class="kv"><span>University bus pass</span><b>'+taka(transportYear)+" / year</b></div>":"")+
      '<div class="kv"><span>Total per year</span><b>'+taka(totalYear)+"</b></div>"+
      '<div class="kv"><span>Per semester</span><b>'+taka(sem)+"</b></div>"+
      (instal?'<div class="kv"><span>Monthly instalment (3 per semester, no extra charge)</span><b>'+taka(monthly)+"</b></div>":"")+
      '<div class="kv"><span>Estimated full degree ('+p.years+' years, before future fee reviews)</span><b>'+taka(degreeTotal)+"</b></div>"+
      '<p style="color:var(--muted);font-size:.9rem">Waivers are confirmed in your offer letter. Need-based aid can cover up to 100% of tuition plus a stipend.</p>'+
      '<p style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn gold" href="apply.html?program='+p.id+'">Apply now</a><button class="btn ghost" type="button" id="calc-save">Save this estimate</button></p>';
    $("#calc-save").addEventListener("click",function(){var l=load(K.estimates,[]);l.unshift({program:p.name,waiver:waiver,totalYear:totalYear,sem:sem,at:new Date().toISOString(),owner:(currentUser()||{}).email||""});save(K.estimates,l.slice(0,20));toast("Estimate saved — find it in your portal.");notify("Tuition estimate saved",p.name+": "+taka(totalYear)+" per year")});
  }
  ["calc-program","calc-waiver","calc-housing","calc-transport","calc-instalments"].forEach(function(id){$("#"+id).addEventListener("change",calc)});
  calc();
}

/* ---------- apply ---------- */
if($("#apply-form")){
  var psel=$("#apply-program");
  psel.innerHTML='<option value="">Choose a programme…</option>'+D.programs.map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+" ("+esc(p.level)+")</option>"}).join("");
  if(qs.get("program")&&progById(qs.get("program")))psel.value=qs.get("program");
  var u=currentUser();if(u){$("#apply-name").value=u.name;$("#apply-email").value=u.email;if(u.phone)$("#apply-phone").value=u.phone}
  $("#apply-form").addEventListener("submit",function(e){e.preventDefault();
    var ok=true;
    ok=validField($("#apply-name"),function(v){return v.length>=3})&&ok;
    ok=validField($("#apply-email"),emailOk)&&ok;
    ok=validField($("#apply-phone"),phoneOk)&&ok;
    ok=validField(psel,function(v){return !!v})&&ok;
    ok=validField($("#apply-gpa"),function(v){var n=parseFloat(v);return !isNaN(n)&&n>=1&&n<=5})&&ok;
    ok=validField($("#apply-prev"),function(v){return v.length>=3})&&ok;
    if(!ok){toast("Please fix the highlighted fields and try again.",true);return}
    var ref="WU-2027-"+Math.floor(1000+Math.random()*9000);
    var app={ref:ref,name:$("#apply-name").value.trim(),email:$("#apply-email").value.trim().toLowerCase(),phone:$("#apply-phone").value.trim(),programId:psel.value,intake:$("#apply-intake").value,gpa:$("#apply-gpa").value.trim(),prev:$("#apply-prev").value.trim(),statement:$("#apply-statement").value.trim(),status:"Application received",owner:(currentUser()||{}).email||"",submittedAt:new Date().toISOString(),history:[{stage:"Application received",at:new Date().toISOString(),note:"We have your application. The admissions committee will review it within five working days."}]};
    var l=load(K.apps,[]);l.unshift(app);save(K.apps,l);
    notify("Application submitted",ref+" — "+progById(psel.value).name);
    showModal("<h2>Application submitted 🎓</h2><p>Thank you, "+esc(app.name.split(" ")[0])+". Your application for <b>"+esc(progById(psel.value).name)+"</b> ("+esc(app.intake)+") is with the admissions committee.</p><p>Your reference number is <b style='font-size:1.25rem'>"+ref+"</b>. Keep it safe — use it below or in your portal to track every stage.</p><p><a class='btn gold' href='dashboard.html'>Open my portal</a></p>");
    toast("Application submitted. Reference "+ref);
    e.target.reset();if(u){$("#apply-name").value=u.name;$("#apply-email").value=u.email}
    renderTrack(ref);
  });
  function renderTrack(ref){
    var app=load(K.apps,[]).find(function(a){return a.ref.toUpperCase()===String(ref).trim().toUpperCase()});
    var box=$("#track-result");
    if(!app){box.innerHTML='<div class="empty">No application found with that reference. Check the number (for example WU-2027-1042) and try again.</div>';return}
    var p=progById(app.programId);
    box.innerHTML='<div class="form-card"><div class="meta"><span class="pill wine">'+esc(app.ref)+'</span><span class="pill gold">'+esc(app.status)+"</span></div><h3>"+esc(p?p.name:app.programId)+" · "+esc(app.intake)+"</h3><p style='color:var(--muted)'>Applicant: "+esc(app.name)+" · Submitted "+new Date(app.submittedAt).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})+'</p><ul class="timeline">'+app.history.map(function(h){return "<li><b>"+esc(h.stage)+"</b><small>"+new Date(h.at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})+"</small>"+esc(h.note)+"</li>"}).join("")+"</ul></div>";
  }
  $("#track-form").addEventListener("submit",function(e){e.preventDefault();var v=$("#track-ref").value.trim();if(!v){toast("Enter your reference number first.",true);return}renderTrack(v)});
  if(qs.get("ref")){$("#track-ref").value=qs.get("ref");renderTrack(qs.get("ref"))}
}

/* ---------- visit booking ---------- */
if($("#visit-form")){
  var dateInput=$("#visit-date");
  var min=new Date(Date.now()+864e5);dateInput.min=min.toISOString().slice(0,10);
  var u2=currentUser();if(u2){$("#visit-name").value=u2.name;$("#visit-email").value=u2.email;if(u2.phone)$("#visit-phone").value=u2.phone}
  $("#visit-form").addEventListener("submit",function(e){e.preventDefault();
    var ok=true;
    ok=validField($("#visit-name"),function(v){return v.length>=3})&&ok;
    ok=validField($("#visit-email"),emailOk)&&ok;
    ok=validField($("#visit-phone"),phoneOk)&&ok;
    ok=validField(dateInput,function(v){return !!v&&new Date(v+"T00:00:00")>new Date()})&&ok;
    if(!ok){toast("Please fix the highlighted fields.",true);return}
    var ref="VISIT-"+Math.floor(1000+Math.random()*9000);
    var visit={ref:ref,name:$("#visit-name").value.trim(),email:$("#visit-email").value.trim().toLowerCase(),phone:$("#visit-phone").value.trim(),date:dateInput.value,time:$("#visit-time").value,interest:$("#visit-interest").value,guests:$("#visit-guests").value,owner:(currentUser()||{}).email||"",at:new Date().toISOString()};
    var l=load(K.visits,[]);l.unshift(visit);save(K.visits,l);
    notify("Campus visit booked",fmtDate(visit.date)+" at "+visit.time+" ("+ref+")");
    showModal("<h2>Campus visit booked 🏛️</h2><p>See you on <b>"+fmtDate(visit.date)+"</b> at <b>"+esc(visit.time)+"</b>, "+esc(visit.name.split(" ")[0])+".</p><p>Booking reference <b>"+ref+"</b>. Please arrive at the Main Gate welcome desk 10 minutes early — your student ambassador will meet you there. A confirmation has been added to your portal notifications.</p>");
    toast("Visit booked for "+fmtDate(visit.date)+".");
    e.target.reset();
  });
}

/* ---------- contact ---------- */
if($("#contact-form")){
  $("#contact-form").addEventListener("submit",function(e){e.preventDefault();
    var ok=true;
    ok=validField($("#contact-name"),function(v){return v.length>=3})&&ok;
    ok=validField($("#contact-email"),emailOk)&&ok;
    ok=validField($("#contact-message"),function(v){return v.length>=10})&&ok;
    if(!ok){toast("Please fix the highlighted fields.",true);return}
    var l=load(K.msgs,[]);l.unshift({name:$("#contact-name").value.trim(),email:$("#contact-email").value.trim(),topic:$("#contact-topic").value,message:$("#contact-message").value.trim(),at:new Date().toISOString()});save(K.msgs,l);
    toast("Message sent. We reply within two working days.");notify("Message sent to Westfield","Topic: "+$("#contact-topic").value);
    e.target.reset();
  });
}

/* ---------- auth ---------- */
if($("#signup-form")){
  $("#signup-form").addEventListener("submit",function(e){e.preventDefault();
    var ok=true;
    ok=validField($("#su-name"),function(v){return v.length>=3})&&ok;
    ok=validField($("#su-email"),emailOk)&&ok;
    ok=validField($("#su-phone"),phoneOk)&&ok;
    ok=validField($("#su-password"),function(v){return v.length>=8})&&ok;
    ok=validField($("#su-confirm"),function(v){return v===$("#su-password").value})&&ok;
    if(!ok){toast("Please fix the highlighted fields.",true);return}
    var email=$("#su-email").value.trim().toLowerCase();
    var users=load(K.users,[]);
    if(users.some(function(x){return x.email===email})){toast("An account with that email already exists. Try logging in.",true);return}
    var salt=Math.random().toString(36).slice(2,10);
    users.push({name:$("#su-name").value.trim(),email:email,phone:$("#su-phone").value.trim(),role:$("#su-role").value,salt:salt,passHash:hashPw($("#su-password").value,salt),createdAt:new Date().toISOString()});
    save(K.users,users);save(K.session,email);
    notify("Welcome to Westfield","Your student portal account is ready.");
    toast("Account created. Welcome to Westfield, "+$("#su-name").value.trim().split(" ")[0]+"!");
    setTimeout(function(){location.href="dashboard.html"},700);
  });
}
if($("#login-form")){
  $("#login-form").addEventListener("submit",function(e){e.preventDefault();
    var ok=true;
    ok=validField($("#li-email"),emailOk)&&ok;
    ok=validField($("#li-password"),function(v){return v.length>=1})&&ok;
    if(!ok){toast("Enter your email and password.",true);return}
    var email=$("#li-email").value.trim().toLowerCase();
    var user=load(K.users,[]).find(function(x){return x.email===email});
    if(!user){toast("No account found with that email. Create one first.",true);return}
    if(hashPw($("#li-password").value,user.salt)!==user.passHash){toast("That password does not match. Try again or reset it.",true);return}
    save(K.session,email);toast("Welcome back, "+user.name.split(" ")[0]+"!");
    setTimeout(function(){location.href="dashboard.html"},600);
  });
}
if($("#forgot-form")){
  $("#forgot-form").addEventListener("submit",function(e){e.preventDefault();
    if(!validField($("#fp-email"),emailOk)){toast("Enter a valid email address.",true);return}
    var email=$("#fp-email").value.trim().toLowerCase();
    var users=load(K.users,[]);var user=users.find(function(x){return x.email===email});
    if(!user){toast("No account found with that email.",true);return}
    $("#forgot-step1").style.display="none";$("#forgot-step2").style.display="block";
    toast("Identity confirmed for this device. Set a new password below.");
  });
  $("#reset-form").addEventListener("submit",function(e){e.preventDefault();
    var ok=true;
    ok=validField($("#fp-password"),function(v){return v.length>=8})&&ok;
    ok=validField($("#fp-confirm"),function(v){return v===$("#fp-password").value})&&ok;
    if(!ok){toast("Password must be at least 8 characters and match.",true);return}
    var email=$("#fp-email").value.trim().toLowerCase();
    var users=load(K.users,[]);var user=users.find(function(x){return x.email===email});
    user.salt=Math.random().toString(36).slice(2,10);user.passHash=hashPw($("#fp-password").value,user.salt);
    save(K.users,users);notify("Password changed","Your Westfield portal password was reset.");
    toast("Password updated. Log in with your new password.");
    setTimeout(function(){location.href="login.html"},800);
  });
}

/* ---------- dashboard ---------- */
if($("#dashboard")){
  var me=currentUser();
  if(!me){$("#dashboard").innerHTML='<div class="empty"><h2>Log in to your student portal</h2><p>Track applications, campus visits, saved programmes and event RSVPs in one place.</p><p><a class="btn gold" href="login.html">Log in</a> <a class="btn ghost" href="signup.html">Create account</a></p></div>'}
  else{
    var myApps=load(K.apps,[]).filter(function(a){return a.owner===me.email||a.email===me.email});
    var myVisits=load(K.visits,[]).filter(function(v){return v.owner===me.email||v.email===me.email});
    var myRsvps=load(K.rsvps,[]).filter(function(r){return !r.owner||r.owner===me.email});
    var myEstimates=load(K.estimates,[]).filter(function(x){return !x.owner||x.owner===me.email});
    var notifs=load(K.notifs,[]);
    var saved=savedList();
    function savedLabel(id){var parts=id.split(":");var kind=parts[0],key=parts.slice(1).join(":");
      if(kind==="prog"){var p=progById(key);return p?{t:p.name,href:"program.html?id="+key}:null}
      if(kind==="event"){var ev=D.events.find(function(x){return x.id===key});return ev?{t:ev.title+" — "+fmtDate(ev.date),href:"events.html"}:null}
      if(kind==="news"){var n=D.news.find(function(x){return x.id===key});return n?{t:n.title,href:"news.html?id="+key}:null}
      if(kind==="fac"){var f=D.faculty.find(function(x){return x.email===key});return f?{t:f.name+" ("+f.title+")",href:"faculty.html"}:null}
      return null}
    $("#dashboard").innerHTML=
    '<div class="sec-head"><div><h2>Welcome, '+esc(me.name)+'</h2><p>'+esc(me.role||"Student")+" · "+esc(me.email)+"</p></div><span style='display:flex;gap:10px;flex-wrap:wrap'><a class='btn gold' href='apply.html'>New application</a><a class='btn ghost' href='visit.html'>Book a visit</a></span></div>"+
    '<div class="dash-grid">'+
    '<div class="form-card"><h3>🎓 My applications ('+myApps.length+")</h3>"+(myApps.length?myApps.map(function(a){var p=progById(a.programId);return '<div class="kv"><span><b>'+esc(p?p.name:a.programId)+"</b><br><small>"+esc(a.ref)+" · "+esc(a.intake)+'</small></span><span class="pill gold">'+esc(a.status)+'</span></div><p><a href="apply.html?ref='+esc(a.ref)+'">Track this application →</a></p>'}).join(""):'<p style="color:var(--muted)">No applications yet. <a href="programs.html">Explore programmes</a> and apply in five minutes.</p>')+"</div>"+
    '<div class="form-card"><h3>🏛️ Campus visits ('+myVisits.length+")</h3>"+(myVisits.length?myVisits.map(function(v){return '<div class="kv"><span><b>'+fmtDate(v.date)+"</b><br><small>"+esc(v.time)+" · "+esc(v.ref)+'</small></span><button class="icon-btn" type="button" data-cancel-visit="'+esc(v.ref)+'">Cancel</button></div>'}).join(""):'<p style="color:var(--muted)">No visits booked. <a href="visit.html">Book a campus tour</a>.</p>')+"</div>"+
    '<div class="form-card"><h3>📅 Event RSVPs ('+myRsvps.length+")</h3>"+(myRsvps.length?myRsvps.map(function(r){return '<div class="kv"><span><b>'+esc(r.title)+"</b><br><small>"+(r.date?fmtDate(r.date):"")+'</small></span><a href="events.html">View</a></div>'}).join(""):'<p style="color:var(--muted)">No RSVPs yet. <a href="events.html">See upcoming events</a>.</p>')+"</div>"+
    '<div class="form-card"><h3>♥ Saved items ('+saved.length+")</h3>"+(saved.length?saved.map(function(id){var s=savedLabel(id);return s?'<div class="kv"><a href="'+s.href+'">'+esc(s.t)+'</a><button class="icon-btn" type="button" data-unsave="'+esc(id)+'">Remove</button></div>':""}).join(""):'<p style="color:var(--muted)">Tap the heart on any programme, event or story to save it here.</p>')+"</div>"+
    '<div class="form-card"><h3>🧮 Tuition estimates ('+myEstimates.length+")</h3>"+(myEstimates.length?myEstimates.map(function(x){return '<div class="kv"><span><b>'+esc(x.program)+"</b><br><small>"+x.waiver+'% waiver</small></span><b>'+taka(x.totalYear)+"/yr</b></div>"}).join(""):'<p style="color:var(--muted)">No saved estimates. <a href="tuition.html">Open the tuition calculator</a>.</p>')+"</div>"+
    '<div class="form-card"><h3>🔔 Notifications ('+notifs.length+")</h3>"+(notifs.length?notifs.slice(0,6).map(function(n){return '<div class="kv"><span><b>'+esc(n.title)+"</b><br><small>"+esc(n.body)+"</small></span><small>"+new Date(n.at).toLocaleDateString("en-GB",{day:"numeric",month:"short"})+"</small></div>"}).join("")+'<p><button class="icon-btn" type="button" id="clear-notifs">Clear notifications</button></p>':'<p style="color:var(--muted)">Nothing new right now.</p>')+"</div>"+
    "</div>"+
    '<div class="form-card" style="margin-top:22px"><h3>Profile</h3><form id="profile-form"><div class="grid2"><div class="field"><label for="pf-name">Full name</label><input id="pf-name" value="'+esc(me.name)+'"><div class="err-msg">Enter your full name.</div></div><div class="field"><label for="pf-phone">Phone</label><input id="pf-phone" value="'+esc(me.phone||"")+'"><div class="err-msg">Enter a valid phone number.</div></div></div><div class="field"><label>I am a…</label><select id="pf-role">'+["Prospective student","Current student","Parent / guardian","Alumni","Faculty / staff"].map(function(r){return '<option'+(me.role===r?" selected":"")+">"+r+"</option>"}).join("")+'</select></div><button class="btn" type="submit">Save profile</button></form></div>';
    $("#dashboard").addEventListener("click",function(e){
      var cv=e.target.closest("[data-cancel-visit]");if(cv){save(K.visits,load(K.visits,[]).filter(function(v){return v.ref!==cv.getAttribute("data-cancel-visit")}));toast("Campus visit cancelled.");location.reload();return}
      var us=e.target.closest("[data-unsave]");if(us){save(K.saved,savedList().filter(function(id){return id!==us.getAttribute("data-unsave")}));toast("Removed from saved items.");location.reload();return}
      if(e.target.id==="clear-notifs"){save(K.notifs,[]);toast("Notifications cleared.");location.reload()}
    });
    $("#profile-form").addEventListener("submit",function(e){e.preventDefault();
      var ok=true;ok=validField($("#pf-name"),function(v){return v.length>=3})&&ok;ok=validField($("#pf-phone"),phoneOk)&&ok;
      if(!ok){toast("Please fix the highlighted fields.",true);return}
      var users=load(K.users,[]);var user=users.find(function(x){return x.email===me.email});
      user.name=$("#pf-name").value.trim();user.phone=$("#pf-phone").value.trim();user.role=$("#pf-role").value;save(K.users,users);
      toast("Profile saved.");renderAuth();
    });
  }
}
})();
