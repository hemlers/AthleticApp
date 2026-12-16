(function(){
/* =========================================================
   Athletik U15 – Version 2
   Rollen: Spieler (Vorname), Eltern (Ansicht ohne Speichern),
   Trainer (Passwort): Spieler, Nachrichten, Einheiten, Übungen,
   Fotos, Import/Export. Daten in Supabase, Kopie auf dem Gerät.
   ========================================================= */
var CFG=window.APP_CONFIG||{};
var CONFIGURED=!!window.DEMO_RPC||!!(CFG.url&&CFG.key&&CFG.url.indexOf('DEIN-PROJEKT')<0&&CFG.key.indexOf('DEIN-')<0);
var MODE=null, PLAYER=null, TPW=null, SYNC='ok', COACH={}, FROMTRAINER=false;
var DEV='kst-u15-device', CKEY='kst-u15-content', MKEY='kst-u15-media';

function dev(){try{return JSON.parse(localStorage.getItem(DEV))||{};}catch(e){return {};}}
function setDev(o){try{localStorage.setItem(DEV,JSON.stringify(o));}catch(e){}}
function clone(o){return JSON.parse(JSON.stringify(o));}
function blankS(){return {area:'basis',focus:'basis',lv3:true,lv4:true,eq:{kh:false,band:false},levels:{},log:[],tests:[],ch:{},t:0,coachLt:0};}
function norm(o){
  var s=blankS(); if(!o||typeof o!=='object') return s;
  s.focus=o.focus==='explo'?'explo':'basis';
  s.levels=(o.levels&&typeof o.levels==='object')?o.levels:{};
  s.eq=(o.eq&&typeof o.eq==='object')?{kh:o.eq.kh===true,band:o.eq.band===true}:{kh:false,band:false};
  s.log=Array.isArray(o.log)?o.log:[]; s.tests=Array.isArray(o.tests)?o.tests:[];
  s.ch=(o.ch&&typeof o.ch==='object'&&!Array.isArray(o.ch))?o.ch:{};
  if(o.run) s.run=o.run; s.t=+o.t||0; s.coachLt=+o.coachLt||0; return s;
}
var S=blankS();
function lk(n){return 'kst-u15-p:'+String(n||PLAYER).toLowerCase();}
function pending(){try{return !!PLAYER&&localStorage.getItem(lk()+':pending')==='1';}catch(e){return false;}}
function save(){
  if(MODE!=='player') return;
  S.lv3=true;S.lv4=true;S.t=Date.now();
  try{localStorage.setItem(lk(),JSON.stringify(S));localStorage.setItem(lk()+':pending','1');}catch(e){}
  queueSync();
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function unesc(s){return String(s==null?'':s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');}
function escT(s){return esc(String(s==null?'':s).trim());}
function nl2br(s){return String(s||'').replace(/\n/g,'<br>');}
/* ---------- Symbole als SVG: sitzen auf jedem Handy exakt mittig ---------- */
function svgI(d,cls){return '<svg class="ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';}
var IC={
  hourglass:svgI('<path d="M6.5 3h11M6.5 21h11M7.5 3c0 4.5 4.5 6 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 6-4.5 9s4.5 4.5 4.5 9"/><path d="M9.5 18.5h5"/>'),
  bolt:svgI('<path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12l1-8Z"/>'),
  clock:svgI('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  pause:svgI('<path d="M9 6v12M15 6v12"/>'),
  back:svgI('<path d="M15 5l-7 7 7 7"/>'), chev:svgI('<path d="M9 5l7 7-7 7"/>'),
  up:svgI('<path d="M12 19V5M6 11l6-6 6 6"/>'), down:svgI('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  x:svgI('<path d="M6 6l12 12M18 6L6 18"/>'), plus:svgI('<path d="M12 5v14M5 12h14"/>'), minus:svgI('<path d="M5 12h14"/>'),
  check:svgI('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), list:svgI('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.1"/><circle cx="4.5" cy="12" r="1.1"/><circle cx="4.5" cy="18" r="1.1"/>'),
  more:svgI('<circle cx="5.5" cy="12" r="1.6" class="f"/><circle cx="12" cy="12" r="1.6" class="f"/><circle cx="18.5" cy="12" r="1.6" class="f"/>'),
  spark:svgI('<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5L3.5 12l6.5-2z"/>'), copy:svgI('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/>'),
  edit:svgI('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>')
};
var toastT; function toast(t,err){[].forEach.call(document.querySelectorAll('.btn.busy'),function(x){x.classList.remove('busy');});var el=document.getElementById('toast'); el.textContent=t; el.className='on'+(err?' err':''); clearTimeout(toastT); toastT=setTimeout(function(){el.className='';},2800);}

/* ---------- Supabase ---------- */
function rpc(fn,args){
  if(window.DEMO_RPC) return window.DEMO_RPC(fn,args||{});   /* nur in der Vorschau */
  if(!CONFIGURED){var e=new Error('Die App ist noch nicht mit Supabase verbunden (config.js).');e.server=true;return Promise.reject(e);}
  var h={'apikey':CFG.key,'Content-Type':'application/json'};
  if(CFG.key.indexOf('sb_')!==0) h.Authorization='Bearer '+CFG.key;
  return fetch(CFG.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:h,body:JSON.stringify(args||{})})
    .then(function(r){return r.text().then(function(t){
      var j=null; try{j=t?JSON.parse(t):null;}catch(e){}
      if(!r.ok){var err=new Error((j&&(j.message||j.msg||j.error))||('Fehler '+r.status));err.server=true;throw err;}
      return j;});});
}
var syncT=null;
function setSync(s){SYNC=s;renderModebar();if(MODE==='player')renderMe();}
function queueSync(){setSync('wait');clearTimeout(syncT);syncT=setTimeout(pushSync,1200);}
function pushSync(){
  if(MODE!=='player') return;
  if(!pending()){setSync('ok');return;}
  var name=PLAYER, snap=JSON.stringify(S);
  rpc('player_save',{p_name:name,p_data:JSON.parse(snap)}).then(function(ok){
    if(MODE!=='player'||PLAYER!==name) return;
    if(ok===false){profileGone();return;}
    if(JSON.stringify(S)===snap){try{localStorage.removeItem(lk()+':pending');}catch(e){} setSync('ok');}
    else queueSync();
  }).catch(function(){ if(MODE==='player') setSync('off'); });
}
function refreshFromServer(){
  if(MODE!=='player') return;
  var name=PLAYER;
  rpc('player_get',{p_name:name}).then(function(r){
    if(MODE!=='player'||PLAYER!==name) return;
    if(r===null){profileGone();return;}
    if(!pending()){
      var srv=norm(r.data);
      if((srv.t||0)>(S.t||0)&&!RUN){S=srv;try{localStorage.setItem(lk(),JSON.stringify(S));}catch(e){} RUN=null; S.run=null; renderAll();}
    }
    applyCoach(r.coach); renderBanner(); renderNotes();
    if(pending()) pushSync(); else setSync('ok');
  }).catch(function(){ if(MODE==='player') setSync('off'); });
}
window.addEventListener('online',function(){ if(MODE==='player') refreshFromServer(); fetchContent(); });
document.addEventListener('visibilitychange',function(){ if(document.visibilityState!=='visible') return; if(MODE==='player') refreshFromServer(); if(MODE==='player'||MODE==='parent') fetchContent(); });

function profileGone(){
  var n=PLAYER;
  try{localStorage.removeItem(lk());localStorage.removeItem(lk()+':pending');localStorage.removeItem(lk()+':coach');}catch(e){}
  setDev({deleted:n}); PLAYER=null; S=blankS(); RUN=null; COACH={};
  goStart('player','Dein Profil „'+n+'“ wurde vom Trainer gelöscht. Bitte gib einen neuen Namen ein.');
}

/* ---------- Trainer-Vorgaben für einen Spieler (Nachricht, Level) ---------- */
function applyCoach(c){
  if(c&&typeof c==='object') COACH=c;
  if(MODE!=='player') return;
  try{localStorage.setItem(lk()+':coach',JSON.stringify(COACH));}catch(e){}
  if(COACH.lt&&COACH.lt>(S.coachLt||0)&&COACH.levels){
    Object.keys(COACH.levels).forEach(function(k){S.levels[k]=+COACH.levels[k]||1;});
    S.coachLt=COACH.lt; save(); renderSessions(); renderEx();
  }
}
function renderBanner(){
  var el=document.getElementById('banner'), h='';
  if(MODE==='player'&&COACH.note){
    var hid=null; try{hid=localStorage.getItem(lk()+':hidemsg');}catch(e){}
    if(String(COACH.nt||'')!==hid) h='<div class="banner-wrap"><div><div class="banner"><small>Nachricht von deinem Trainer</small><p>'+nl2br(COACH.note)+'</p><button class="x" data-hidemsg="1" aria-label="Nachricht ausblenden">'+IC.x+'</button></div></div></div>';
  }
  el.innerHTML=h;
}
document.getElementById('banner').addEventListener('click',function(e){
  if(!e.target.closest('[data-hidemsg]')) return;
  try{localStorage.setItem(lk()+':hidemsg',String(COACH.nt||''));}catch(x){}
  var w=document.querySelector('.banner-wrap'); if(!w){renderBanner();return;}
  w.classList.add('closing'); setTimeout(renderBanner,200);
});

/* ---------- Inhalte: Standard + Änderungen des Trainers ---------- */
var EX0=clone(EX), SESS0=clone(AREAS.basis.sess), CONTENT={}, CUPD=null, MEDIA={};
var DEFLAB={b1:'Pflicht',b2:'Optional',b3:'Flexibel'};
SESS0.forEach(function(s){ if(!s.lab) s.lab=DEFLAB[s.id]||''; s.active=s.active!==false; delete s.tag; delete s.area; });
/* Extra-Workouts aus dem Grundplan einmalig in einen schon gespeicherten Plan übernehmen (xseed merkt sich das) */
function seedX(c){ if(!c||c.xseed||!Array.isArray(c.sessions)) return; SESS0.forEach(function(x){ if(x.extra&&!c.sessions.some(function(s){return s.id===x.id;})) c.sessions.push(clone(x)); }); }
function TB(s){return s&&s.tb?s.tb:null;}
function tbMin(tb){return Math.max(1,Math.round((tb.rounds*(tb.work+tb.rest)+tb.pause)/60));}
function stMin(s,st){return st.ex&&TB(s)?tbMin(s.tb):(parseInt(st.min,10)||0);}
try{MEDIA=JSON.parse(localStorage.getItem(MKEY))||{};}catch(e){MEDIA={};}
function applyContent(c){
  CONTENT=(c&&typeof c==='object')?c:{}; seedX(CONTENT);
  Object.keys(EX).forEach(function(k){delete EX[k];});
  Object.keys(EX0).forEach(function(k){EX[k]=clone(EX0[k]);});
  var ce=CONTENT.exercises||{};
  Object.keys(ce).forEach(function(k){var x=ce[k]; if(x&&x.name&&Array.isArray(x.stufen)&&x.stufen.length) EX[k]=x;});
  AREAS.basis.sess=clone(Array.isArray(CONTENT.sessions)?CONTENT.sessions:SESS0);
  Object.keys(ALLSESS).forEach(function(k){delete ALLSESS[k];});
  SESS0.forEach(function(s){ALLSESS[s.id]=s;});
  AREAS.basis.sess.forEach(function(s){s.area='basis';ALLSESS[s.id]=s;});
  computeAmp();
}
function storeContent(c,t){try{localStorage.setItem(CKEY,JSON.stringify({content:c,updated_at:t}));}catch(e){}}
(function(){var o=null; try{o=JSON.parse(localStorage.getItem(CKEY));}catch(e){} if(o){CUPD=o.updated_at;applyContent(o.content);} else applyContent({});})();
function PSESS(){return AREAS.basis.sess.filter(function(s){return s.active!==false;});}
function sessAll(){return Array.isArray(CONTENT.sessions)?CONTENT.sessions:SESS0;}
function fetchContent(){
  if(!CONFIGURED) return Promise.resolve();
  return rpc('content_get',{}).then(function(r){
    if(!r) return;
    if(r.updated_at!==CUPD){CUPD=r.updated_at; storeContent(r.content,r.updated_at); applyContent(r.content); rerender();}
    loadMedia();
  }).catch(function(){});
}
function rerender(){
  if(MODE==='player'||MODE==='parent'){ if(RUN&&!ALLSESS[RUN.sid]) RUN=null; renderAll(); }
  else if(MODE==='trainer'&&!ED) renderTrainer();
}
function mediaIds(){var ids=[]; Object.keys(EX).forEach(function(k){(EX[k].img||[]).forEach(function(i){if(ids.indexOf(i)<0) ids.push(i);});}); return ids;}
function storeMedia(){try{localStorage.setItem(MKEY,JSON.stringify(MEDIA));}catch(e){}}
function loadMedia(){
  var ids=mediaIds(), keep=ED&&ED.obj&&ED.obj.img?ED.obj.img:[];
  Object.keys(MEDIA).forEach(function(k){if(ids.indexOf(k)<0&&keep.indexOf(k)<0) delete MEDIA[k];});
  var need=ids.filter(function(i){return !MEDIA[i];});
  if(!need.length||!CONFIGURED){storeMedia();return;}
  rpc('media_get',{p_ids:need}).then(function(m){Object.keys(m||{}).forEach(function(k){MEDIA[k]=m[k];}); storeMedia(); rerender();}).catch(function(){});
}
function photosHTML(e){
  var a=(e.img||[]).filter(function(i){return MEDIA[i];}); if(!a.length) return '';
  return '<div class="photos">'+a.map(function(i){return '<img src="'+MEDIA[i]+'" alt="'+esc(unesc(e.name))+'" loading="lazy">';}).join('')+'</div>'+
    (a.length>1?'<p class="note" style="text-align:center;margin:-4px 0 8px">'+a.length+' Fotos – zur Seite wischen</p>':'');
}
function figHTML(id,tag,n){var p=photosHTML(EX[id]); if(p) return p; var sk=skFor(id,tag,n); return sk?'<div class="fig">'+sk+'</div>':'';}
/* ----- 5-Sekunden-Videos: liegen in der Tabelle media, werden im Gerät (IndexedDB) zwischengespeichert ----- */
var VIDURL={}, VIDPEND={}, IDBP=null;
function idb(){ if(IDBP) return IDBP; IDBP=new Promise(function(res,rej){ try{ var r=indexedDB.open('kst-vid',1); r.onupgradeneeded=function(){r.result.createObjectStore('v');}; r.onsuccess=function(){res(r.result);}; r.onerror=function(){rej(r.error);}; }catch(e){rej(e);} }); return IDBP; }
function idbGet(k){ return idb().then(function(db){ return new Promise(function(res){ var q=db.transaction('v').objectStore('v').get(k); q.onsuccess=function(){res(q.result||null);}; q.onerror=function(){res(null);}; }); }).catch(function(){return null;}); }
function idbPut(k,v){ return idb().then(function(db){ db.transaction('v','readwrite').objectStore('v').put(v,k); }).catch(function(){}); }
function dataToBlob(d){ var i=d.indexOf(','), head=d.slice(5,i), mime=head.split(';')[0], bin=atob(d.slice(i+1)), a=new Uint8Array(bin.length); for(var j=0;j<bin.length;j++) a[j]=bin.charCodeAt(j); return new Blob([a],{type:mime}); }
function vidURL(id){
  if(VIDURL[id]) return Promise.resolve(VIDURL[id]); if(VIDPEND[id]) return VIDPEND[id];
  VIDPEND[id]=idbGet(id).then(function(d){ if(d) return d; return rpc('media_get',{p_ids:[id]}).then(function(m){ var x=m&&m[id]; if(x) idbPut(id,x); return x; }); })
    .then(function(d){ delete VIDPEND[id]; if(!d) return null; VIDURL[id]=URL.createObjectURL(dataToBlob(d)); return VIDURL[id]; })
    .catch(function(){ delete VIDPEND[id]; return null; });
  return VIDPEND[id];
}
/* Videos laufen wie ein GIF: stumm, in Schleife, ohne Bedienelemente. Jedes Video gibt es nur einmal als Element (VIDEL);
   beim Neuzeichnen wird dasselbe Element wieder eingesetzt, so springt und flackert nichts zwischen den Sätzen.
   Bis das Video bereit ist, steht die Skizze da, dann blendet das Video weich darüber. */
var VIDEL={}, VIO=null, REDUCE=false; try{ REDUCE=window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
function vidPlay(v){ if(!v||REDUCE) return; v.muted=true; var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
function vidEl(id,u){
  var v=VIDEL[id]; if(v) return v;
  v=document.createElement('video'); v.muted=true; v.defaultMuted=true; v.loop=true; v.playsInline=true; v.autoplay=!REDUCE; v.preload='auto';
  v.setAttribute('muted',''); v.setAttribute('playsinline',''); v.setAttribute('webkit-playsinline',''); v.setAttribute('disablepictureinpicture',''); v.setAttribute('aria-hidden','true');
  v.addEventListener('loadeddata',function(){ v.dataset.ok='1'; if(v.videoWidth&&v.videoHeight) v.dataset.ar=(v.videoWidth/v.videoHeight).toFixed(4); var box=v.parentNode; if(box&&box.classList) vidReady(box,v); });
  if(REDUCE) v.addEventListener('click',function(){ if(v.paused) v.play(); else v.pause(); });
  v.src=u; VIDEL[id]=v; return v; }
function vidReady(box,v){ if(v.dataset.ar) box.style.setProperty('--ar',v.dataset.ar); box.classList.add('ready'); if(!VIO) vidPlay(v); else VIO.observe(box); }
if(window.IntersectionObserver) VIO=new IntersectionObserver(function(en){ en.forEach(function(x){ var v=x.target.querySelector('video'); if(!v) return; if(x.isIntersecting) vidPlay(v); else v.pause(); }); },{threshold:.2});
function exMedia(id,tag,n){ var e=EX[id], f=figHTML(id,tag,n); if(!e||!e.vid) return f; var v=VIDEL[e.vid], ok=v&&v.dataset.ok;
  return '<div class="exmedia'+(ok?' ready':'')+'" data-vid="'+e.vid+'"'+(ok&&v.dataset.ar?' style="--ar:'+v.dataset.ar+'"':'')+'><div class="exm-fig">'+f+'</div></div>'; }
function loadVids(){ [].forEach.call(document.querySelectorAll('.exmedia[data-vid]'),function(box){ if(box.querySelector('video')||!box.getClientRects().length) return; var id=box.dataset.vid;
  function put(u){ if(!box.isConnected||!u) return; var v=vidEl(id,u); box.appendChild(v); if(v.dataset.ok) vidReady(box,v); }
  if(VIDURL[id]) put(VIDURL[id]); else vidURL(id).then(put); }); }
/* Beim Wechsel zwischen Training, Übungen und Ich das Video in den sichtbaren Bereich holen */
window.addEventListener('hashchange',function(){ setTimeout(loadVids,60); });
document.addEventListener('toggle',function(e){ if(e.target&&e.target.tagName==='DETAILS'&&e.target.open) setTimeout(loadVids,30); },true);
/* Videos der nächsten Übungen schon vorab laden, damit sie im Workout sofort laufen */
function prefetchVids(s){ STEPS(s).forEach(function(st){ var e=st.ex&&EX[st.ex]; if(e&&e.vid) vidURL(e.vid).then(function(u){ if(u) vidEl(e.vid,u); }); }); }
/* Videos nach jedem Neuzeichnen nachladen */
(function(){ var a=renderTrainer, b=renderEx; renderTrainer=function(){ a.apply(this,arguments); loadVids(); }; renderEx=function(){ b.apply(this,arguments); loadVids(); }; })();
/* Video auswählen, 5 Sekunden festlegen, verkleinern, hochladen */
function pickClip(file){
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){ toast('Dieser Browser kann Videos nicht verkleinern. Bitte am Handy mit aktuellem Safari oder Chrome versuchen.',1); return; }
  var url=URL.createObjectURL(file);
  openSheet('<h3 class="sh-t">5 Sekunden auswählen</h3><div class="clipbox"><video id="clipv" src="'+url+'" muted playsinline loop preload="auto"></video></div>'+
    '<label class="f" for="clip-s">Start</label><input type="range" id="clip-s" min="0" max="0" step="0.1" value="0"><p class="note" id="clip-t" style="margin:4px 0 0">0,0 s bis 5,0 s</p>'+
    '<div class="clipbar" hidden><i></i></div><p class="note" id="clip-msg" style="margin:8px 0 0">Schieb den Regler, bis die Bewegung gut zu sehen ist. Das Video läuft zur Kontrolle in Schleife.</p>'+
    '<div class="sheet-acts"><button class="btn" data-sclose="1">Abbrechen</button><button class="btn primary" id="clip-go" disabled>Diese 5 Sekunden nehmen</button></div>',{onClose:function(){ try{URL.revokeObjectURL(url);}catch(e){} }});
  var v=document.getElementById('clipv'), r=document.getElementById('clip-s'), tt=document.getElementById('clip-t'), go=document.getElementById('clip-go'), st=0, busy=false;
  function lab(){ tt.textContent=st.toFixed(1).replace('.',',')+' s bis '+Math.min(v.duration||5,st+5).toFixed(1).replace('.',',')+' s'; }
  v.addEventListener('loadedmetadata',function(){ r.max=Math.max(0,(v.duration||0)-5).toFixed(1); go.disabled=false; v.currentTime=0; var p=v.play(); if(p&&p.catch) p.catch(function(){}); lab(); });
  v.addEventListener('error',function(){ document.getElementById('clip-msg').textContent='Dieses Video kann der Browser nicht öffnen. Bitte ein anderes wählen (MP4 oder MOV vom Handy).'; });
  v.addEventListener('timeupdate',function(){ if(!busy&&v.currentTime>=st+5){ v.currentTime=st; } });
  r.addEventListener('input',function(){ st=+r.value; v.currentTime=st; lab(); });
  go.addEventListener('click',function(){ if(busy) return; busy=true; go.disabled=true; r.disabled=true; document.getElementById('clip-msg').textContent='Video wird verkleinert … (5 Sekunden)';
    encodeClip(v,st).then(function(d){ document.getElementById('clip-msg').textContent='Wird hochgeladen …';
      var id=newId('v'); return rpc('trainer_media_put',{p_pw:TPW,p_id:id,p_data:d}).then(function(){ idbPut(id,d); VIDURL[id]=URL.createObjectURL(dataToBlob(d)); ED.obj.vid=id; ED.uploaded.push(id); ED.dirty=true;
        closeSheet(); renderTrainer(); toast('Video hinzugefügt ('+Math.round(d.length*0.75/1024)+' KB) – Speichern nicht vergessen'); }); })
    .catch(function(e){ busy=false; go.disabled=false; r.disabled=false; document.getElementById('clip-msg').textContent=(e&&e.server?e.message:(e&&e.message)||'Das hat nicht geklappt.'); });
  });
}
function encodeClip(v,start){
  return new Promise(function(res,rej){
    var types=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'], mime=types.filter(function(t){try{return MediaRecorder.isTypeSupported(t);}catch(e){return false;}})[0];
    if(!mime){ rej(new Error('Dieser Browser kann keine Videos aufnehmen.')); return; }
    var W=v.videoWidth||480, H=v.videoHeight||360, sc=Math.min(1,480/Math.max(W,H)), cw=Math.round(W*sc/2)*2, ch=Math.round(H*sc/2)*2;
    var cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; var cx=cv.getContext('2d');
    var stream=cv.captureStream(24), rec, chunks=[], bar=document.querySelector('.clipbar'), bi=bar&&bar.querySelector('i'), stopAt=start+Math.min(5,(v.duration||5)-start), raf=0, done=false;
    try{ rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:550000}); }catch(e){ rej(new Error('Video konnte nicht verkleinert werden.')); return; }
    rec.ondataavailable=function(ev){ if(ev.data&&ev.data.size) chunks.push(ev.data); };
    rec.onstop=function(){ var b=new Blob(chunks,{type:mime.split(';')[0]}); if(!b.size){ rej(new Error('Video ist leer. Bitte noch einmal versuchen.')); return; }
      if(b.size>1100000){ rej(new Error('Das Video ist auch verkleinert noch zu groß. Bitte einen ruhigeren Ausschnitt wählen.')); return; }
      var fr=new FileReader(); fr.onload=function(){ res(String(fr.result).replace(/^data:([^;,]+)[^,]*,/,'data:$1;base64,')); }; fr.onerror=function(){ rej(new Error('Video konnte nicht gelesen werden.')); }; fr.readAsDataURL(b); };
    function draw(){ if(done) return; cx.drawImage(v,0,0,cw,ch); if(bi) bi.style.transform='scaleX('+Math.min(1,(v.currentTime-start)/(stopAt-start)).toFixed(3)+')';
      if(v.currentTime>=stopAt-0.02||v.ended){ done=true; v.pause(); setTimeout(function(){ try{rec.stop();}catch(e){} },80); return; } raf=requestAnimationFrame(draw); }
    if(bar) bar.hidden=false;
    v.pause(); v.loop=false;
    v.addEventListener('seeked',function once(){ v.removeEventListener('seeked',once); cx.drawImage(v,0,0,cw,ch); rec.start(250); var p=v.play(); if(p&&p.catch) p.catch(function(){}); raf=requestAnimationFrame(draw); });
    v.currentTime=start+0.001;
  });
}
function videoHTML(e){return e.video&&/^https?:\/\//.test(e.video)?'<p><a href="'+esc(e.video)+'" target="_blank" rel="noopener">▶ Video zur Übung ansehen</a></p>':'';}

/* ---------- Kopfzeile ---------- */
function renderModebar(){
  var el=document.getElementById('modebar'),h='';
  if(MODE==='parent'){
    h=FROMTRAINER?'<div class="modebar parent"><span><b>Vorschau.</b> So sehen Spieler die App. Nichts wird gespeichert.</span><button class="lnk" data-logout="1">Zurück</button></div>'
                 :'<div class="modebar parent"><span><b>Eltern-Ansicht.</b> Hier wird nichts gespeichert.</span><button class="lnk" data-logout="1">Beenden</button></div>';
  }
  el.innerHTML=h;
}
document.getElementById('modebar').addEventListener('click',function(e){
  if(e.target.closest('[data-logout]')) logout();
  else if(e.target.closest('[data-preview]')){ if(ED&&ED.dirty&&!confirm('Ungespeicherte Änderungen verwerfen?')) return; dropEdit(); FROMTRAINER=true; startParent(); }
});
function logout(){
  if(MODE==='parent'&&FROMTRAINER&&TPW){FROMTRAINER=false; clearInterval(CLK); S=blankS(); RUN=null; trainerLoad(TPW).catch(function(){goStart('trainer');}); return;}
  if(MODE==='player'){
    if(pending()&&!confirm('Noch nicht alles ist hochgeladen. Trotzdem abmelden? Die Einträge bleiben auf diesem Gerät und werden beim nächsten Anmelden hochgeladen.')) return;
    setDev({});
  }
  if(MODE==='trainer'){ if(ED&&ED.dirty&&!confirm('Ungespeicherte Änderungen verwerfen?')) return; dropEdit(); TPW=null; try{sessionStorage.removeItem('kst-tpw');}catch(e){} }
  clearInterval(CLK); closeSheet(); PLAYER=null; S=blankS(); RUN=null; COACH={}; FROMTRAINER=false; goStart(null);
}

/* ---------- Startbildschirm ---------- */
var roleSel=null;
function goStart(role,msg){
  LAY=[]; GUARD=false;
  MODE=null; document.documentElement.dataset.focus='basis'; document.body.className='m-start'; renderModebar(); renderBanner();
  roleSel=role||null; renderRoles(msg); window.scrollTo(0,0);
}
function msgEl(el,t,err){ if(el) el.innerHTML=t?'<p class="msg '+(err?'err':'ok')+'">'+esc(t)+'</p>':''; }
function renderRoles(msg){
  var warn=!CONFIGURED&&roleSel&&roleSel!=='parent'?'<p class="msg err">Die App ist noch nicht mit der Datenbank verbunden. Siehe Anleitung, Schritt 3.</p>':'', h='';
  if(roleSel==='player') h='<h1 class="st-h">Wie heißt du?</h1><p class="st-p">Bist du neu, legt die App dein Profil an. Warst du schon mal da, geht es mit deinen Einheiten weiter.</p>'+
    '<input class="st-in" type="text" id="p-name" maxlength="24" autocomplete="given-name" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Dein Vorname">'+
    '<button class="btn primary st-go" id="p-go">Los geht’s</button><div id="p-msg"></div>'+warn+
    '<p class="st-hint">Gibt es deinen Vornamen zweimal im Team? Dann häng den ersten Buchstaben vom Nachnamen an, zum Beispiel „Max M.“.</p>';
  else if(roleSel==='trainer') h='<h1 class="st-h">Trainer</h1><p class="st-p">Mit dem Trainer-Passwort siehst du alle Spieler und verwaltest Einheiten, Übungen und Challenges.</p>'+
    '<input class="st-in" type="password" id="t-pw" autocomplete="current-password" enterkeyhint="go" placeholder="Passwort">'+
    '<button class="btn primary st-go" id="t-go">Anmelden</button>'+warn+'<div id="tr-msg"></div>';
  else if(roleSel==='parent') h='<h1 class="st-h">Für Eltern</h1><p class="st-p">Sie sehen die App so, wie die Spieler sie sehen, und können alles ausprobieren. Gespeichert wird nichts. Nach dem Schließen ist alles wieder weg.</p>'+
    '<button class="btn primary st-go" id="par-go">App ansehen</button>';
  document.getElementById('v-start').classList.toggle('form',!!roleSel);
  document.getElementById('role-form').innerHTML=roleSel?'<button class="back" data-roleback="1">'+IC.back+'Zurück</button><div class="st-form qa">'+h+'</div>':'';
  if(msg) msgEl(document.getElementById(roleSel==='trainer'?'tr-msg':'p-msg'),msg,true);
  window.scrollTo(0,0);
}
/* Eingabefeld beim Öffnen der Tastatur sichtbar halten */
if(window.visualViewport) visualViewport.addEventListener('resize',function(){ var a=document.activeElement; if(a&&a.matches&&a.matches('#role-form input')){ var g=document.querySelector('#role-form .st-go'); (g||a).scrollIntoView({block:'nearest'}); } });
document.getElementById('role-form').addEventListener('focusin',function(e){ if(e.target.matches('input')) setTimeout(function(){ e.target.scrollIntoView({block:'center',behavior:'smooth'}); },300); });
document.getElementById('v-start').addEventListener('click',function(e){var b=e.target.closest('button[data-role]'); if(!b) return; roleSel=b.dataset.role; renderRoles(); var f=document.querySelector('#role-form input'); if(f) f.focus();});
document.getElementById('role-form').addEventListener('click',function(e){
  if(e.target.closest('#p-go')) joinPlayer();
  else if(e.target.closest('#par-go')) startParent();
  else if(e.target.closest('#t-go')) loginTrainer();
  else if(e.target.closest('[data-roleback]')){ roleSel=null; renderRoles(); }
});
document.getElementById('role-form').addEventListener('keydown',function(e){
  if(e.key!=='Enter') return;
  if(e.target.id==='p-name') joinPlayer(); else if(e.target.id==='t-pw') loginTrainer();
});

function joinPlayer(){
  var inp=document.getElementById('p-name'),btn=document.getElementById('p-go'),m=document.getElementById('p-msg');
  var n=inp.value.trim().replace(/\s+/g,' ');
  if(n.length<2){msgEl(m,'Bitte gib deinen Vornamen ein (mindestens 2 Buchstaben).',1);return;}
  var d=dev(); if(d.deleted&&d.deleted.toLowerCase()===n.toLowerCase()){msgEl(m,'Dieses Profil wurde gelöscht. Bitte nimm einen anderen Namen.',1);return;}
  btn.disabled=true; msgEl(m,'Einen Moment …');
  rpc('player_login',{p_name:n}).then(function(r){
    if(!r.created){
      var known=null; try{known=localStorage.getItem(lk(r.name));}catch(e){}
      if(!known&&!confirm('Den Namen „'+r.name+'“ gibt es schon im Team. Bist du das?')){
        btn.disabled=false; msgEl(m,'Dann nimm bitte einen anderen Namen, zum Beispiel mit dem ersten Buchstaben vom Nachnamen.',1); return;
      }
    }
    startPlayer(r.name,r.data,r.coach);
  }).catch(function(e){
    btn.disabled=false; msgEl(m,e.server?e.message:'Keine Internetverbindung. Für die erste Anmeldung brauchst du Internet.',1);
  });
}
function startPlayer(name,data,coach){
  PLAYER=name; MODE='player'; setDev({mode:'player',name:name});
  var local=null; try{local=JSON.parse(localStorage.getItem(lk()));}catch(e){}
  var l=local?norm(local):null, s=data?norm(data):null;
  S=(l&&(!s||pending()||(l.t||0)>=(s.t||0)))?l:(s||blankS());
  try{localStorage.setItem(lk(),JSON.stringify(S));}catch(e){}
  COACH=coach||{}; bootApp(); applyCoach(COACH); renderBanner();
  if(pending()) pushSync(); else setSync('ok');
  fetchContent();
}
function startParent(){ MODE='parent'; PLAYER=null; S=blankS(); COACH={}; bootApp(); fetchContent(); }
function bootApp(){
  document.body.className='m-app';
  RUN=null; if(S.run){ S.run=null; save(); } loadA(); pendingOpen=null; LOGALL=false; EXQ=''; var q=document.getElementById('exq'); if(q) q.value='';
  renderModebar(); renderBanner(); renderAll();
  if(VIEWS.indexOf(location.hash.replace('#',''))<0) location.hash='training';
  show(); loadMedia();
}

/* =========================================================
   TRAINER
   ========================================================= */
var TLOGALL=null, TVIEW='liste', VSORT={k:'w4',dir:-1}, CHED=null, CHOPEN=null;
var TL=[], TSEL=null, TSTAMP=null, TTAB='spieler', ED=null, IMP=null, SHARE=null;
var NEEDL={g:'Beine intensiv – nur bei Grün',y:'Beine leicht – bei Grün oder Gelb',o:'Oberkörper & Rumpf – fast immer'};
var NEEDS={g:'Beine intensiv',y:'Beine leicht',o:'Oberkörper & Rumpf'};
function loginTrainer(){
  var pw=document.getElementById('t-pw').value, m=document.getElementById('tr-msg'), b=document.getElementById('t-go');
  if(!pw){msgEl(m,'Bitte Passwort eingeben.',1);return;}
  b.disabled=true; msgEl(m,'Einen Moment …');
  trainerLoad(pw).then(function(){ b.disabled=false; }).catch(function(e){ b.disabled=false; msgEl(m,e.server?e.message:'Keine Internetverbindung.',1); });
}
function trainerLoad(pw){
  return rpc('trainer_list',{p_pw:pw}).then(function(list){
    TPW=pw; try{sessionStorage.setItem('kst-tpw',pw);}catch(e){}
    MODE='trainer'; TL=list||[]; TSTAMP=new Date();
    if(TSEL&&!TL.some(function(p){return p.id===TSEL;})) TSEL=null;
    document.body.className='m-trainer'; setFocusAttr(); renderModebar(); renderBanner(); renderTrainer();
    return fetchContent();
  });
}
function stuFor(id,eq){return EX[id].stufen.filter(function(z){return !z[4]||(eq&&eq[z[4]]);});}
function usedEx(){var ids=[]; sessAll().forEach(function(s){s.steps.forEach(function(st){if(st.ex&&EX[st.ex]&&ids.indexOf(st.ex)<0) ids.push(st.ex);});}); return ids;}
function daysAgo(d){return Math.floor((new Date(today())-new Date(d))/864e5);}
function painRecent(data){return (data.log||[]).some(function(x){return x.pain&&daysAgo(x.d)<=14;});}
function lastPainNote(d){for(var i=d.log.length-1;i>=0;i--){var x=d.log[i]; if(x.pain&&x.painNote&&daysAgo(x.d)<=14) return x.painNote;} return '';}
function exName(id){return EX[id]?unesc(EX[id].name):id;}
function exOptions(sel){
  return Object.keys(EX).sort(function(a,b){return exName(a).localeCompare(exName(b),'de');})
    .map(function(id){return '<option value="'+id+'"'+(id===sel?' selected':'')+'>'+esc(exName(id))+'</option>';}).join('');
}
function autosize(el){ el.style.height='auto'; el.style.height=(el.scrollHeight+2)+'px'; }
function autosizeAll(){ requestAnimationFrame(function(){ [].forEach.call(document.querySelectorAll('textarea.as'),autosize); }); }
document.addEventListener('input',function(e){ if(e.target.matches&&e.target.matches('textarea.as')){ if(/\n/.test(e.target.value)) e.target.value=e.target.value.replace(/\n+/g,' '); autosize(e.target);} });
var NAVFX=null;
function renderTrainer(){
  if(NAVFX){var dir=NAVFX; NAVFX=null; fly(dir,renderTrainer); return;}
  syncFocusNames();
  var h=ED?(ED.kind==='ex'?edExHTML():edSessHTML()):{spieler:tPlayers,einheiten:tSessions,challenge:tChallenge,uebungen:tExercises,team:tTeam}[TTAB]();
  document.getElementById('v-trainer').innerHTML=h; autosizeAll(); syncBack();
  document.body.classList.toggle('editing',!!ED);
  [].forEach.call(document.querySelectorAll('#tnav a'),function(a){a.classList.toggle('on',a.dataset.ttab===TTAB); a.setAttribute('aria-current',a.dataset.ttab===TTAB?'true':'false');});
}
function switchTab(t){
  if(t===TTAB&&!ED&&!TSEL){window.scrollTo(0,0);return;}
  if(ED&&ED.dirty&&!confirm('Ungespeicherte Änderungen verwerfen?')) return;
  var TT=['spieler','einheiten','challenge','uebungen','team'], dir=t===TTAB?null:(TT.indexOf(t)>TT.indexOf(TTAB)?'fwd':'back');
  fly(dir,function(){ dropEdit(); TTAB=t; TSEL=null; SHARE=null; renderTrainer(); window.scrollTo(0,0); });
}
document.getElementById('tnav').addEventListener('click',function(e){var a=e.target.closest('a[data-ttab]'); if(!a) return; e.preventDefault(); switchTab(a.dataset.ttab);});

/* ----- Challenge und Vergleich ----- */
/* „Heute“: das Wichtigste für den Trainer auf einen Blick, jeweils mit direktem Weg dorthin */
function todayHTML(){
  var rows=[], all=sessAll(), vis=all.filter(function(x){return x.active!==false;}).length;
  TL.forEach(function(p){ var d=norm(p.data); if(painRecent(d)){ var pn=lastPainNote(d);
    rows.push('<button class="todo bad" data-tp="'+p.id+'"><span class="ti">!</span><span class="tt"><b>'+esc(p.name)+' hat Schmerzen gemeldet</b>'+(pn?'<small>„'+esc(pn).slice(0,70)+'“</small>':'<small>Kurz nachfragen, bevor es weitergeht.</small>')+'</span>'+IC.chev+'</button>'); } });
  var act=chActive();
  if(act.length){ var c=act[0], rk=chRank(c);
    rows.push('<button class="todo" data-gotab="challenge"><span class="ti">'+svgI('<path d="M7 4h10v4a5 5 0 0 1-10 0V4Z"/><path d="M12 13v3.5M8.5 20h7"/>')+'</span><span class="tt"><b>'+(c.title||'Tages-Challenge')+' läuft</b><small>'+rk.length+' von '+TL.length+' haben mitgemacht'+(typeof c.goal==='number'?' · '+rk.filter(function(x){return chMet(c,x.v);}).length+' geschafft':' · noch kein Ziel eingetragen')+'</small></span>'+IC.chev+'</button>');
  } else rows.push('<button class="todo" data-gochnew="1"><span class="ti">'+IC.plus+'</span><span class="tt"><b>Heute keine Tages-Challenge</b><small>Jetzt eine starten</small></span>'+IC.chev+'</button>');
  if(ampMode()!=='on') rows.push('<button class="todo" data-gotab="team"><span class="ti">!</span><span class="tt"><b>Ampel ist '+(ampMode()==='off'?'aus':'nur Hinweis')+'</b><small>'+(ampMode()==='off'?'Die Spieler sehen keine Ampel.':'Die Ampel sperrt keine Einheiten.')+' Ändern unter Mehr.</small></span>'+IC.chev+'</button>');
  rows.push('<button class="todo" data-gotab="einheiten"><span class="ti">'+IC.list+'</span><span class="tt"><b>'+vis+' von '+all.length+' Einheiten sichtbar</b><small>Einheiten einblenden, ausblenden oder bearbeiten</small></span>'+IC.chev+'</button>');
  return '<h2 class="sh">Heute</h2><div class="card todos">'+rows.join('')+'</div>';
}
function chRank(c){
  var L=TL.map(function(p){var d=norm(p.data),r=d.ch[c.id]; return r&&typeof r.v==='number'?{id:p.id,name:p.name,v:r.v}:null;}).filter(Boolean).sort(chCmp(c));
  L.forEach(function(x,i){x.rank=(i>0&&L[i-1].v===x.v)?L[i-1].rank:i+1;}); return L;
}
function cmpRows(){
  var ws=weekStart(), d28=new Date(Date.now()-27*864e5).toISOString().slice(0,10), CL=chList(), R={};
  CL.forEach(function(c){chRank(c).forEach(function(x){(R[x.id]=R[x.id]||[]).push(chMet(c,x.v)?1:0);});});
  return TL.map(function(p){var d=norm(p.data), rk=R[p.id]||[];
    return {id:p.id,name:p.name,wk:d.log.filter(function(x){return x.d>=ws;}).length,w4:d.log.filter(function(x){return x.d>=d28;}).length,
      ch:rk.length,av:rk.reduce(function(a,b){return a+b;},0),pain:painRecent(d),last:lastDay(d)};});
}
function cmpHTML(){
  var rows=cmpRows(), k=VSORT.k, dir=VSORT.dir, CL=chList().length;
  rows.sort(function(a,b){var x=a[k],y=b[k];
    if(k==='name') return dir*String(x).localeCompare(String(y),'de');
    if(x==null&&y==null) return 0; if(x==null) return 1; if(y==null) return -1;
    if(typeof x==='boolean'){x=+x;y=+y;} return x<y?-dir:x>y?dir:a.name.localeCompare(b.name,'de');});
  var max4=Math.max(1,Math.max.apply(null,rows.map(function(r){return r.w4;})));
  function th(key,lab,def){return '<th><button data-vsort="'+key+'" data-vdef="'+def+'"'+(k===key?' class="on"':'')+'>'+lab+(k===key?(dir<0?' ↓':' ↑'):'')+'</button></th>';}
  var h='<div class="card cmp"><div class="scroll"><table class="cmpt"><thead><tr>'+th('name','Spieler',1)+th('wk','Woche',-1)+th('w4','4 Wochen',-1)+th('ch','Challenges',-1)+th('av','Geschafft',-1)+th('last','Zuletzt',-1)+'</tr></thead><tbody>';
  rows.forEach(function(r,i){
    h+='<tr><td><button class="pn" data-tp="'+r.id+'">'+esc(r.name)+(r.pain?' <span class="rec stop">!</span>':'')+'</button></td><td class="n">'+r.wk+'</td>'+
      '<td class="n"><span class="minibar"><i style="width:'+Math.round(r.w4/max4*100)+'%"></i></span>'+r.w4+'</td><td class="n">'+r.ch+'<small>/'+CL+'</small></td><td class="n">'+(r.av||0)+'</td><td class="n">'+(r.last?fmtD(r.last).slice(0,6):'–')+'</td></tr>';});
  return h+'</tbody></table></div></div>';
}
function tChallenge(){
  var t=today(), all=chList().slice(), h='<h1 class="lt">Challenge</h1>';
  var L=all.filter(function(c){return c.from===t;}).concat(all.filter(function(c){return c.from>t;}).sort(function(a,b){return a.from<b.from?-1:1;}), all.filter(function(c){return c.from<t;}).sort(function(a,b){return a.from<b.from?1:-1;}));
  var nPlan=all.filter(function(c){return c.from>t;}).length, lastSec='';
  if(CHED) h+=chEdHTML();
  else h+='<div class="addrow one"><button class="btn" data-chnew="1">+ Neue Challenge</button></div>';
  if(!L.length&&!CHED) h+='<div class="card restday"><b>Noch keine Challenge</b><span class="note">Zwei- oder dreimal pro Woche eine kurze Aufgabe stellen, zum Beispiel „So viele Liegestütze wie möglich in 2 Minuten“. Die Spieler sehen sie oben im Training und tragen ihr Ergebnis ein.</span></div>';
  L.forEach(function(c){
    var rk=chRank(c), on=c.from===t, fut=c.from>t, hasG=typeof c.goal==='number', ended=c.from<t;
    var sec=on?'Heute':fut?'Geplant <small>'+nPlan+'</small>':'Vorbei'; if(sec!==lastSec){ h+='<h2 class="sh">'+sec+'</h2>'; lastSec=sec; }
    var met=rk.filter(function(x){return chMet(c,x.v)===true;}).length;
    /* Nach dem Ende zählt, wer nicht mitgemacht hat, als nicht geschafft */
    var notN=ended?TL.length-(hasG?met:0)-(hasG?0:rk.length):(hasG?rk.length-met:null);
    h+='<div class="card tch'+(on?' live':'')+'"><div class="ts-h"><div class="ts-t"><span class="kick">'+(on?'Läuft heute':fut?'Geplant':'Vorbei')+' · '+wdD(c.from)+'</span>'+(c.title?'<h3 class="ch-title">'+c.title+'</h3>':'')+'<p class="ch-text'+(c.title?' sub':'')+'">'+nl2br(c.text)+'</p>'+
      '<p class="tag">'+(c.type==='time'?'Zeit':'Anzahl'+(c.unit?' ('+c.unit+')':''))+(hasG?' · Ziel: '+chGoalTxt(c):'')+'</p></div><button class="ibtn" data-chmenu="'+c.id+'" aria-label="Weitere Aktionen">'+IC.more+'</button></div>';
    if(fut){ h+='</div>'; return; }
    h+='<div class="chstats"><div><b>'+rk.length+'<small>/'+TL.length+'</small></b><span>mitgemacht</span></div><div><b class="okc">'+(hasG?met:'–')+'</b><span>geschafft</span></div><div><b class="noc">'+(notN==null?'–':notN)+'</b><span>nicht geschafft</span></div></div>';
    if(!hasG) h+='<div class="chgoal"><label class="f" for="chg-'+c.id+'">Ziel eintragen</label><div class="chg-row"><input type="'+(c.type==='time'?'text':'number')+'" id="chg-'+c.id+'" inputmode="numeric" placeholder="'+(c.type==='time'?'z. B. 2:30':'z. B. 40')+'"><button class="btn primary" data-chgoal="'+c.id+'">Speichern</button></div><p class="hint">Ohne Ziel sehen die Spieler nicht, ob sie es geschafft haben.</p></div>';
    if(rk.length){
      var open=CHOPEN===c.id, top=open?rk:rk.slice(0,8);
      h+='<ol class="chres-l">'+top.map(function(x){var m=chMet(c,x.v); return '<li class="'+(m===true?'ok':m===false?'no':'')+'"><span class="crn">'+x.rank+'.</span><span class="nm">'+esc(x.name)+'</span><b>'+chFmt(c,x.v)+'</b><span class="cri" aria-label="'+(m===true?'geschafft':m===false?'nicht geschafft':'kein Ziel')+'">'+(m===true?IC.check:m===false?'–':'')+'</span></li>';}).join('')+'</ol>';
      var miss=TL.filter(function(p){return !rk.some(function(x){return x.id===p.id;});}).map(function(p){return esc(p.name);});
      if(open&&miss.length) h+='<p class="note" style="margin:8px 0 0">'+(ended?'Nicht mitgemacht, zählt als nicht geschafft: ':'Noch nicht dabei: ')+miss.join(', ')+'</p>';
      if(rk.length>8||miss.length) h+='<button class="lnk" data-chopen="'+c.id+'">'+(open?'Weniger anzeigen':'Alle '+rk.length+' Ergebnisse'+(miss.length?' und wer fehlt':''))+'</button>';
    }
    h+='</div>';
  });
  return h;
}
function chEdHTML(){
  var c=CHED;
  return '<div class="card ed chedit"><h3 style="margin:0 0 4px">'+(c.id?'Challenge bearbeiten':'Neue Challenge')+'</h3>'+
    '<label class="f" for="ch-title">Name</label><input type="text" id="ch-title" maxlength="40" value="'+esc(unesc(c.title||''))+'" placeholder="z. B. Liegestütz-Challenge">'+
    '<label class="f" for="ch-text">Aufgabe</label><textarea id="ch-text" maxlength="300" placeholder="z. B. So viele Liegestütze wie möglich in 2 Minuten">'+esc(unesc(c.text||''))+'</textarea>'+
    '<label class="f">Die Spieler tragen ein</label><div class="tseg full" role="group"><button data-chtype="count" aria-pressed="'+(c.type!=='time')+'">Anzahl</button><button data-chtype="time" aria-pressed="'+(c.type==='time')+'">Zeit</button></div>'+
    (c.type==='time'?'<p class="hint">Minuten und Sekunden. Schneller ist besser.</p>':'<label class="f" for="ch-unit">Was wird gezählt?</label><input type="text" id="ch-unit" maxlength="20" value="'+esc(unesc(c.unit||''))+'" placeholder="z. B. Liegestütze"><p class="hint">Mehr ist besser.</p>')+
    '<label class="f" for="ch-goal">Ziel '+(c.type==='time'?'(Zeit, so schnell oder schneller)':'(so viele oder mehr)')+'</label>'+(c.type==='time'?
      '<div class="ch-time ed-goal"><label><input type="number" min="0" max="300" inputmode="numeric" id="ch-gm" value="'+(typeof c.goal==='number'?Math.floor(c.goal/60):'')+'" placeholder="0"><span>Min</span></label><b class="ch-sep" aria-hidden="true">:</b><label><input type="number" min="0" max="59" inputmode="numeric" id="ch-gs" value="'+(typeof c.goal==='number'?('0'+c.goal%60).slice(-2):'')+'" placeholder="00"><span>Sek</span></label></div>'
      :'<input type="number" id="ch-goal" min="0" max="99999" inputmode="numeric" value="'+(typeof c.goal==='number'?c.goal:'')+'" placeholder="z. B. 40">')+
    '<p class="hint">Wer das Ziel erreicht, hat die Challenge geschafft. Die Spieler sehen es am Tag danach. Du kannst das Ziel auch später eintragen oder ändern.</p>'+
    '<label class="f" for="ch-from">Tag</label><input type="date" id="ch-from" value="'+(c.from||today())+'">'+
    '<p class="hint">Pro Tag gibt es eine Challenge. Du kannst sie schon Wochen vorher anlegen. Die Spieler sehen sie erst an diesem Tag und können sie nur an diesem Tag machen.'+
      (function(){ var up=chList().filter(function(x){return x.from>=today()&&x.id!==c.id;}).map(function(x){return x.from;}).sort().slice(0,8); return up.length?' Schon belegt: '+up.map(function(d){return fmtD(d).slice(0,6);}).join(', ')+'.':''; })()+'</p>'+
    '<div class="sheet-acts" style="margin-top:14px"><button class="btn" data-chcancel="1">Abbrechen</button><button class="btn primary" data-chput="1">Speichern</button></div></div>';
}
function chReadEd(){
  var tx=document.getElementById('ch-text'); if(tx) CHED.text=tx.value; var ti=document.getElementById('ch-title'); if(ti) CHED.title=ti.value; var u=document.getElementById('ch-unit'); if(u) CHED.unit=u.value;
  var g=document.getElementById('ch-goal'), gm=document.getElementById('ch-gm'), gs=document.getElementById('ch-gs');
  if(g) CHED.goal=g.value===''?null:Math.max(0,parseInt(g.value,10)||0);
  if(gm||gs){ var mm=parseInt(gm&&gm.value||'',10), ss=parseInt(gs&&gs.value||'',10); CHED.goal=(isNaN(mm)&&isNaN(ss))?null:(mm||0)*60+Math.min(59,ss||0); }
  var f=document.getElementById('ch-from'); if(f){ CHED.from=f.value; CHED.to=f.value; }
}

/* ----- Tab Spieler ----- */
/* Nur für Trainer: wie lange die Einheit wirklich offen war. Spieler sehen das nicht. */
function durHTML(x){ if(typeof x.dur!=='number') return '';
  var m=Math.round(x.dur/60), pl=x.plan?Math.round(x.plan/60):0, fast=pl&&x.dur<x.plan*0.45;
  return '<p class="durl'+(fast?' fast':'')+'">'+IC.clock+'<span><b>'+(m<1?'unter 1':m)+' min</b> aktiv'+(pl?' · geplant ca. '+pl+' min':'')+(x.skp?' · '+x.skp+'× Pause übersprungen':'')+(x.st0?' · Start '+x.st0+' Uhr':'')+(fast?' <span class="rec stop">sehr schnell</span>':'')+'</span></p>'; }
function lastDay(d){return d.log.length?d.log[d.log.length-1].d:'';}
function tPlayers(){
  var h='';
  if(!TSEL){
    var ws=weekStart(), act=0, units=0, pain=0;
    TL.forEach(function(p){var d=norm(p.data),w=d.log.filter(function(x){return x.d>=ws;}).length; if(w) act++; units+=w; if(painRecent(d)) pain++;});
    h='<h1 class="lt">Übersicht</h1>'+todayHTML();
    if(!TL.length) return h+'<div class="card restday"><b>Noch keine Spieler</b><span class="note">Schick deinem Team den Link zur App. Jeder meldet sich mit seinem Vornamen an.</span></div>';
    h+='<div class="kpi"><div style="background:var(--card);box-shadow:var(--shadow)"><b>'+act+'/'+TL.length+'</b><span>aktiv</span><small>diese Woche</small></div><div style="background:var(--card);box-shadow:var(--shadow)"><b>'+units+'</b><span>Einheiten</span><small>diese Woche</small></div><div style="background:var(--card);box-shadow:var(--shadow)"><b style="color:'+(pain?'var(--bad)':'var(--ok)')+'">'+pain+'</b><span>Schmerzen</span><small>letzte 14 Tage</small></div></div>';
    var L=TL.slice().sort(function(a,b){var pa=painRecent(norm(a.data))?1:0,pb=painRecent(norm(b.data))?1:0; if(pa!==pb) return pb-pa; var la=lastDay(norm(a.data)),lb=lastDay(norm(b.data)); return la<lb?1:la>lb?-1:a.name.localeCompare(b.name,'de');});
    h+='<h2 class="sh">Spieler</h2><div class="tlist-h" style="margin-top:0"><div class="tseg" role="group" aria-label="Ansicht"><button data-tview="liste" aria-pressed="'+(TVIEW==='liste')+'">Liste</button><button data-tview="vergleich" aria-pressed="'+(TVIEW==='vergleich')+'">Vergleich</button></div><button class="lnk" data-trefresh="1">Aktualisieren</button></div>';
    if(TVIEW==='vergleich') return h+cmpHTML()+'<p class="note" style="margin:8px 4px">Tippe auf eine Spalte, um danach zu sortieren. Stand '+TSTAMP.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr</p>';
    h+='<ul class="plist">';
    L.forEach(function(p){var d=norm(p.data),c=p.coach||{},last=lastDay(d),wk=d.log.filter(function(x){return x.d>=ws;}).length;
      h+='<li><button data-tp="'+p.id+'"><span><b>'+esc(p.name)+'</b>'+(painRecent(d)?' <span class="rec stop">Schmerzen</span>':'')+
        (painRecent(d)&&lastPainNote(d)?'<small class="pn2">„'+esc(lastPainNote(d)).slice(0,60)+'“</small>':'')+'<small>'+(wk?wk+' diese Woche':'diese Woche noch nichts')+(last?' · zuletzt '+fmtD(last).slice(0,6):'')+(c.note?' · 💬':'')+'</small></span><span aria-hidden="true">'+IC.chev+'</span></button></li>';});
    return h+'</ul><p class="note" style="margin:8px 4px">Stand '+TSTAMP.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr</p>';
  }
  var p=TL.filter(function(x){return x.id===TSEL;})[0], d=norm(p.data), c=p.coach||{}, wk=d.log.filter(function(x){return x.d>=weekStart();}).length, last=lastDay(d);
  h='<button class="lnk" data-tback="1" style="margin-top:10px">'+IC.back+'Alle Spieler</button><h1 class="lt" style="margin-top:4px">'+esc(p.name)+'</h1>';
  var e=['kh','band'].filter(function(k){return d.eq[k];}).map(function(k){return EQN[k];});
  h+='<div class="kpi"><div style="background:var(--card);box-shadow:var(--shadow)"><b>'+wk+'</b><span>diese Woche</span></div><div style="background:var(--card);box-shadow:var(--shadow)"><b>'+d.log.length+'</b><span>gesamt</span></div><div style="background:var(--card);box-shadow:var(--shadow)"><b>'+(last?fmtD(last).slice(0,6):'–')+'</b><span>zuletzt</span></div></div>';
  h+='<p class="note" style="margin:0 4px 6px">'+esc(FOCN[d.focus]||FOCN.basis)+' · '+(e.length?e.join(', '):'ohne Equipment')+(painRecent(d)?' <span class="rec stop">Schmerzen gemeldet</span>':'')+'</p>';
  h+='<div class="card ed"><label class="f" for="c-note" style="margin-top:0">Nachricht an '+esc(p.name)+'</label><textarea id="c-note" maxlength="500" placeholder="z. B. Starke Woche! Diese Woche Fokus auf saubere Landungen.">'+esc(unesc(c.note||''))+'</textarea>'+
     '<p class="hint">Erscheint bei '+esc(p.name)+' oben im Training. Leer speichern entfernt sie.</p>'+
     '<div class="row2"><button class="btn primary" data-tnote="1">Senden</button>'+(c.note?'<button class="btn" data-tnoteclr="1">Entfernen</button>':'')+'</div></div>';
  h+='<details class="card set"><summary>Logbuch <small class="note" style="font-weight:400">· '+d.log.length+'</small></summary><div style="padding-top:6px">';
  if(!d.log.length) h+='<p class="empty">Noch keine Einheit gespeichert.</p>';
  else { h+=sparkHTML(d.log);
    weekGroups(d.log).slice(0,TLOGALL===p.id?99:4).forEach(function(g,gi){ var lg=g.items.filter(function(q){return isLegs(q[0]);}).length;
      h+='<details class="wk"'+(gi===0?' open':'')+'><summary><span class="wkd">'+wkLabel(g.ws)+'</span><span class="wkn"><b>'+g.items.length+'</b> '+(g.items.length===1?'Einheit':'Einheiten')+(lg?' · '+lg+'× Beine':'')+'</span></summary><div class="wkb">'+
        g.items.map(function(q){var x=q[0],s=ALLSESS[x.s]; return '<div class="entry c"><div class="d">'+fmtD(x.d).slice(0,6)+' · '+(x.n||(s?s.name:(LEGACY[x.s]||'Einheit'))).replace(/^Einheit \d+: /,'')+(x.pain?' <span class="rec stop">Schmerzen</span>':'')+'</div>'+durHTML(x)+(x.painNote?'<p class="painnote">„'+esc(x.painNote)+'“</p>':'')+'<p class="note" style="margin:2px 0 0">'+(x.items||[]).filter(function(it){return EX[it.ex];}).map(function(it){return exName(it.ex)+' '+it.st;}).join(' · ')+'</p></div>';}).join('')+'</div></details>'; });
    var nG=weekGroups(d.log).length; if(nG>4) h+='<button class="lnk" data-tlogall="'+p.id+'">'+(TLOGALL===p.id?'Weniger anzeigen':'Alle '+nG+' Wochen anzeigen')+'</button>';
  }
  h+='</div></details>';
  h+='<details class="card set"><summary>Level festlegen</summary><div style="padding-top:8px"><p class="note" style="margin-top:0">Level ändern und übernehmen. Gilt beim nächsten Öffnen der App.</p>';
  usedEx().forEach(function(id){var L=stuFor(id,d.eq),n=Math.min(Math.max(d.levels[id]||1,1),L.length),o='';
    for(var i=1;i<=L.length;i++) o+='<option value="'+i+'"'+(i===n?' selected':'')+'>Level '+i+' – '+esc(unesc(L[i-1][0])).slice(0,34)+'</option>';
    h+='<label class="f">'+esc(exName(id))+'</label><select class="in" data-clv="'+id+'" data-cur="'+n+'">'+o+'</select>';});
  h+='<p><button class="btn primary" data-tlv="1">Level übernehmen</button></p></div></details>';
  var pch=chList().filter(function(c){return d.ch[c.id];}).sort(function(a,b){return a.from<b.from?1:-1;});
  h+='<details class="card set"><summary>Challenges <small class="note" style="font-weight:400">· '+pch.length+' von '+chList().length+'</small></summary><div style="padding-top:6px">';
  if(!pch.length) h+='<p class="empty">Noch bei keiner Challenge mitgemacht.</p>';
  pch.forEach(function(c){var rk=chRank(c), me=rk.filter(function(x){return x.id===p.id;})[0];
    h+='<div class="chrow"><span class="rk">'+(me?me.rank+'.':'')+'</span><span class="cx"><b>'+chVal(c,d.ch[c.id].v)+'</b><small>'+fmtD(c.from).slice(0,6)+' · '+(c.title||c.text.slice(0,50))+'</small></span><small class="of">von '+rk.length+'</small></div>';});
  h+='</div></details>';
  h+='<details class="card set"><summary>Selbsttest: Kraft- und Stabi‑Check <small class="note" style="font-weight:400">· '+d.tests.length+'</small></summary><div style="padding-top:6px">';
  if(!d.tests.length) h+='<p class="empty">Noch kein Test gespeichert.</p>';
  else{
    h+='<div class="scroll"><table class="week"><tr><th>Datum</th><th>Step-down</th><th>Landung</th><th>Split Sq.</th></tr>';
    d.tests.slice().reverse().forEach(function(x){var v=x.vals||{}; function cc(k){return v[k]?v[k][0]+' / '+v[k][1]:'–';}
      h+='<tr><td>'+fmtD(x.d).slice(0,6)+'</td><td>'+cc('sd')+'</td><td>'+cc('ld')+'</td><td>'+cc('bs')+'</td></tr>';});
    h+='</table></div><p class="note">Werte links / rechts.</p>';
  }
  h+='</div></details>';
  h+='<p style="margin:22px 4px"><button class="btn red" data-tdel="'+p.id+'">Profil löschen</button></p><p class="note" style="margin:-14px 4px 0">Alle Einträge sind danach weg. '+esc(p.name)+' muss sich mit einem neuen Namen anmelden.</p>';
  return h;
}
function saveCoach(p,patch,msg){
  var c=Object.assign({},p.coach||{},patch);
  return rpc('trainer_coach',{p_pw:TPW,p_id:p.id,p_coach:c}).then(function(){p.coach=c;renderTrainer();toast(msg);})
    .catch(function(e){toast(e.server?e.message:'Speichern hat nicht geklappt. Bist du online?',1);});
}

/* ----- Tab Einheiten ----- */
function stepsMin(s){return s.steps.reduce(function(t,st){return t+stMin(s,st);},0);}
function tSessions(){
  var list=sessAll(), vis=[], hid=[], h='<h1 class="lt">Einheiten</h1>';
  var xs=[]; list.forEach(function(s,i){ (s.extra?xs:s.active===false?hid:vis).push([s,i]); });
  h+='<p class="note" style="margin:0 4px 6px">Spieler sehen nur die sichtbaren Einheiten. Mit dem Schalter blendest du eine Einheit ein oder aus, alle anderen bleiben im Hintergrund gespeichert.</p>';
  h+='<div class="addrow"><button class="btn" data-snew="1">'+IC.plus+'Neue Einheit</button><button class="btn" data-xsnew="1">'+IC.plus+'Extra-Workout</button></div>';
  function card(x){ var s=x[0],i=x[1], on=s.active!==false;
    return '<div class="card tsess'+(on?'':' off')+'"><div class="ts-h"><div class="ts-t"><h3>'+s.name+'</h3><p class="tag">'+(s.extra?'Extra':NEEDS[s.need])+(TB(s)?' · Tabata':'')+(s.lab&&s.lab!=='Extra'?' · '+s.lab:'')+' · ca. '+stepsMin(s)+' min · '+s.steps.length+' Schritte</p></div>'+
      '<button class="sw" role="switch" aria-checked="'+on+'" data-svis="'+s.id+'" aria-label="'+(on?'Für Spieler ausblenden':'Für Spieler einblenden')+'"><i></i></button></div>'+
      '<div class="ts-a"><button class="btn primary" data-sedit="'+s.id+'">Bearbeiten</button><button class="ibtn" data-smenu="'+i+'" aria-label="Weitere Aktionen für '+esc(unesc(s.name))+'">'+IC.more+'</button></div>'+
      (SHARE===s.id?shareBox(s):'')+'</div>'; }
  h+='<h2 class="sh">Für Spieler sichtbar <small>'+vis.length+'</small></h2>';
  h+=vis.length?vis.map(card).join(''):'<p class="msg err" style="margin:0 4px 8px">Gerade ist keine Einheit für Spieler sichtbar.</p>';
  h+='<h2 class="sh">Extra-Workouts <small>'+xs.filter(function(x){return x[0].active!==false;}).length+' sichtbar</small></h2><p class="note" style="margin:0 4px 8px">Stehen bei den Spielern unten unter „Extra-Workouts“, zum Beispiel Dehnen oder Regeneration. Sie zählen nicht zur Empfehlung und gehen auch ohne Ampel.</p>';
  h+=xs.length?xs.map(card).join(''):'<p class="note" style="margin:0 4px 8px">Noch kein Extra-Workout.</p>';
  if(hid.length) h+='<h2 class="sh">Ausgeblendet <small>'+hid.length+'</small></h2>'+hid.map(card).join('');
  h+='<p class="note" style="margin:10px 4px">Über die drei Punkte: mit Claude ändern, kopieren oder verschieben. Ganz neue Workouts baut Claude, siehe Mehr.'+(Array.isArray(CONTENT.sessions)?' <button class="lnk" data-sreset="1">Ursprungsplan wiederherstellen</button>':'')+'</p>';
  return h;
}
function shareBox(s){return '<div class="ed" style="margin-top:12px"><p class="note" style="margin:0 0 6px">Text kopieren, in einen Claude-Chat einfügen, Änderungswunsch ergänzen. Den fertigen Code danach unter Mehr → Import einfügen, die App ersetzt dann diese Einheit.</p><textarea readonly style="min-height:110px;font:12px/1.4 ui-monospace,Menlo,monospace" id="share-'+s.id+'">'+esc(claudeText(s.id))+'</textarea><div class="row2"><button class="btn sm primary" data-scopy="'+s.id+'">Text kopieren</button><button class="btn sm" data-sclose="1">Schließen</button></div></div>';}
function baseSess(c){return Array.isArray(c.sessions)?c.sessions:clone(SESS0);}
function newId(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);}
function openSess(id,dup,extra){
  var s=id?clone(sessAll().filter(function(x){return x.id===id;})[0]):{name:'',need:'o',lab:extra?'Extra':'',where:'',tip:'',active:!!extra,extra:!!extra,steps:[{nm:extra?'Locker einsteigen':'Aufwärmen',ds:'',min:'2'}]};
  s=deepUnesc(s); if(s.active===undefined) s.active=true; if(s.lab===undefined) s.lab=DEFLAB[s.id]||'';
  var isNew=!id||dup; if(isNew){s.id=newId('s'); if(dup) s.name+=' (Kopie)';}
  ED={kind:'sess',obj:s,isNew:isNew,dirty:!!dup,uploaded:[],origImg:[]}; NAVFX='fwd'; renderTrainer(); window.scrollTo(0,0);
}
function deepUnesc(o){ if(typeof o==='string') return unesc(o); if(Array.isArray(o)) return o.map(deepUnesc); if(o&&typeof o==='object'){var r={};Object.keys(o).forEach(function(k){r[k]=deepUnesc(o[k]);});return r;} return o; }
function edHead(t){return '<div class="edhead"><button class="ibtn" data-ed="cancel" aria-label="Zurück ohne Speichern">'+IC.back+'</button><h1>'+t+'</h1></div>';}
function edBar(){return '<div class="edbar"><button class="btn" data-ed="cancel">Abbrechen</button><button class="btn primary" data-ed="save">Speichern</button></div>';}
function edSessHTML(){
  var s=ED.obj,h=edHead(ED.isNew?'Neue Einheit':'Einheit bearbeiten');
  h+='<h2 class="sh">Allgemein</h2><div class="card ed">';
  h+='<label class="f">Name</label><textarea class="as" rows="1" data-b="name" placeholder="z. B. Einheit 4: Sprungkraft">'+esc(s.name)+'</textarea>';
  h+='<label class="f">Belastung</label><select data-b="need">'+['g','y','o'].map(function(k){return '<option value="'+k+'"'+(s.need===k?' selected':'')+'>'+NEEDL[k]+'</option>';}).join('')+'</select><p class="hint">Bestimmt, bei welcher Ampelfarbe die Spieler die Einheit machen dürfen.</p>';
  h+='<label class="chk swl"><input type="checkbox" data-b="extra"'+(s.extra?' checked':'')+'><span><b>Extra-Workout</b><small>Steht bei den Spielern unten, z. B. Dehnen oder Regeneration</small></span></label>';
  h+='<div class="g2"><div><label class="f">Etikett</label><input type="text" data-b="lab" value="'+esc(s.lab)+'" placeholder="Pflicht"></div><div><label class="f">Sichtbar</label><label class="chk swl"><input type="checkbox" data-b="active"'+(s.active!==false?' checked':'')+'> für Spieler</label></div></div>';
  h+='<label class="f">Ort und Material</label><textarea class="as" rows="1" data-b="where" placeholder="z. B. Zu Hause, eine Treppenstufe">'+esc(s.where)+'</textarea>';
  h+='<label class="f">Tipp vor dem Start</label><textarea data-b="tip">'+esc(s.tip)+'</textarea></div>';
  var tb=s.tb;
  h+='<h2 class="sh">Art</h2><div class="card ed"><div class="seg" style="margin:0"><button data-ed="tboff" aria-pressed="'+!tb+'">Wiederholungen</button><button data-ed="tbon" aria-pressed="'+!!tb+'">Tabata (Zeit)</button></div>'+
    (tb?'<p class="hint">Jede Übung läuft auf Zeit: so oft wie sauber möglich, dann Pause. Die App zählt runter und piept. Freie Schritte (z. B. Aufwärmen) bleiben normal. „Pause danach“ ist die Pause, bevor die nächste Übung startet.</p><div class="g2 nr"><div><label class="f">Übung (s)</label><input type="number" min="5" max="300" inputmode="numeric" data-b="tb.work" value="'+esc(tb.work)+'"></div><div><label class="f">Pause (s)</label><input type="number" min="0" max="300" inputmode="numeric" data-b="tb.rest" value="'+esc(tb.rest)+'"></div></div><div class="g2 nr"><div><label class="f">Runden</label><input type="number" min="1" max="20" inputmode="numeric" data-b="tb.rounds" value="'+esc(tb.rounds)+'"></div><div><label class="f">Pause danach (s)</label><input type="number" min="0" max="600" inputmode="numeric" data-b="tb.pause" value="'+esc(tb.pause)+'"></div></div>'
      :'<p class="hint">Spieler machen Sätze und Wiederholungen nach dem Level. Die Satzpause läuft von selbst.</p>')+'</div>';
  var stb=TB(cleanTb(s.tb)?{tb:cleanTb(s.tb)}:null);
  h+='<h2 class="sh">Ablauf <small>'+s.steps.length+' Schritte · ca. '+s.steps.reduce(function(t,x){return t+(x.ex&&stb?tbMin(stb):(parseInt(x.min,10)||0));},0)+' min</small></h2>';
  s.steps.forEach(function(st,i){
    h+='<div class="card ed step"><div class="step-h"><span class="num">'+(i+1)+'</span><b>'+(st.ex?'Übung':'Freier Schritt')+'</b><div class="mini"><button data-ed="stup" data-i="'+i+'"'+(i===0?' disabled':'')+' aria-label="Nach oben">'+IC.up+'</button><button data-ed="stdown" data-i="'+i+'"'+(i===s.steps.length-1?' disabled':'')+' aria-label="Nach unten">'+IC.down+'</button><button class="x" data-ed="stdel" data-i="'+i+'" aria-label="Schritt entfernen">'+IC.x+'</button></div></div>';
    if(st.ex){
      h+='<select class="in" data-b="steps.'+i+'.ex" aria-label="Übung">'+exOptions(st.ex)+'</select>';
      h+='<div class="g2 nr"><div>'+(stb?'<label class="f">Dauer</label><p class="tbdur">'+stb.rounds+' × '+stb.work+' s</p>':'<label class="f">Minuten</label><input type="number" min="1" max="60" inputmode="numeric" data-b="steps.'+i+'.min" value="'+esc(st.min)+'">')+'</div><div><label class="f">Wer macht sie?</label><select class="in" data-b="steps.'+i+'.focus"><option value="">Alle</option><option value="basis"'+(st.focus==='basis'?' selected':'')+'>Nur Fokus Kraft</option><option value="explo"'+(st.focus==='explo'?' selected':'')+'>Nur Fokus Explosiv</option>'+(st.focus==='koord'?'<option value="koord" selected>Ausgeblendet (alter Fokus „Weiteres“)</option>':'')+'</select></div></div>';
    } else {
      h+='<input type="text" data-b="steps.'+i+'.nm" value="'+esc(st.nm)+'" placeholder="Titel, z. B. Aufwärmen" aria-label="Titel">';
      h+='<textarea style="margin-top:8px" data-b="steps.'+i+'.ds" placeholder="Was genau gemacht wird" aria-label="Beschreibung">'+esc(st.ds)+'</textarea>';
      h+='<div class="g2 nr"><div><label class="f">Minuten</label><input type="number" min="1" max="60" inputmode="numeric" data-b="steps.'+i+'.min" value="'+esc(st.min)+'"></div><div></div></div>';
    }
    h+='</div>';
  });
  h+='<div class="addrow"><button class="btn" data-ed="addex">+ Übung</button><button class="btn" data-ed="addtxt">+ Freier Schritt</button></div>';
  if(!ED.isNew) h+='<div class="card danger"><b>Einheit löschen</b><p class="note">Einträge im Logbuch der Spieler bleiben erhalten.</p><button class="btn red" data-ed="delete">Einheit löschen</button></div>';
  return h+edBar();
}
function clampI(v,a,b,d){v=parseInt(v,10); if(isNaN(v)) v=d; return Math.min(Math.max(v,a),b);}
function cleanTb(t){ if(!t) return null; return {work:clampI(t.work,5,300,20),rest:clampI(t.rest,0,300,10),rounds:clampI(t.rounds,1,20,4),pause:clampI(t.pause,0,600,30)}; }
function cleanSess(o){
  var r0=cleanSessB(o); if(o.extra) r0.extra=true; var t=cleanTb(o.tb); if(t) r0.tb=t; return r0; }
function cleanSessB(o){
  return {id:o.id,name:escT(o.name),need:['g','y','o'].indexOf(o.need)>=0?o.need:'o',lab:escT(o.lab),where:escT(o.where),tip:escT(o.tip),active:o.active!==false,
    steps:o.steps.map(function(st){
      var m=String(Math.min(Math.max(parseInt(st.min,10)||1,1),60));
      if(st.ex){ if(!EX[st.ex]) return null; var r={ex:st.ex,min:m}; if(st.focus==='basis'||st.focus==='explo'||st.focus==='koord') r.focus=st.focus; return r; }
      return {nm:escT(st.nm)||'Schritt',ds:escT(st.ds),min:m};
    }).filter(Boolean)};
}

/* ----- Tab Übungen ----- */
var XQ='', XF='all';
function tExercises(){
  return '<h1 class="lt">Übungen</h1><input type="search" id="xq" placeholder="Übung suchen" value="'+esc(XQ)+'" autocomplete="off" style="background:var(--card);box-shadow:var(--shadow)">'+
    '<div class="xf">'+[['all','Alle'],['plan','Im Plan'],['free','Nicht im Plan'],['own','Eigene']].map(function(f){return '<button data-xf="'+f[0]+'" aria-pressed="'+(XF===f[0])+'">'+f[1]+'</button>';}).join('')+'</div>'+
    '<div id="xlist">'+xListHTML()+'</div><p style="margin:14px 2px"><button class="btn primary" data-xnew="1">+ Neue Übung</button></p>';
}
function xListHTML(){
  var used=usedEx(), q=XQ.trim().toLowerCase();
  var ids=Object.keys(EX).filter(function(id){
    if(q&&exName(id).toLowerCase().indexOf(q)<0) return false;
    if(XF==='plan') return used.indexOf(id)>=0; if(XF==='free') return used.indexOf(id)<0; if(XF==='own') return !EX0[id]||!!(CONTENT.exercises||{})[id]; return true;
  }).sort(function(a,b){return exName(a).localeCompare(exName(b),'de');});
  if(!ids.length) return '<p class="empty">Keine Übung gefunden.</p>';
  return '<ul class="plist">'+ids.map(function(id){
    var e=EX[id],t=[];
    if(!EX0[id]) t.push('eigene'); else if((CONTENT.exercises||{})[id]) t.push('bearbeitet');
    if(used.indexOf(id)<0) t.push('nicht im Plan');
    if((e.img||[]).length) t.push('📷'); if(e.video) t.push('▶');
    return '<li><button data-xedit="'+id+'"><span><b>'+e.name+'</b><small>'+e.stufen.length+(e.stufen.length===1?' Level':' Level')+(t.length?' · '+t.join(' · '):'')+'</small></span><span aria-hidden="true">'+IC.chev+'</span></button></li>';
  }).join('')+'</ul>';
}
function openEx(id){
  var o=id?deepUnesc(clone(EX[id])):{name:'',typ:'',ziel:'',start:'',ablauf:[],cues:[],fehler:[],sicher:'',stufen:[['','','','']],img:[]};
  ['ablauf','cues','fehler','stufen','img'].forEach(function(k){if(!Array.isArray(o[k])) o[k]=[];});
  ED={kind:'ex',id:id||null,obj:o,isNew:!id,dirty:false,uploaded:[],origImg:(o.img||[]).concat(o.vid?[o.vid]:[])}; NAVFX='fwd'; renderTrainer(); window.scrollTo(0,0);
}
var EQSEL='<option value="">ohne</option><option value="kh">Kurzhanteln</option><option value="band">Gummiband</option>';
function sel(opts,v){return opts.replace('value="'+(v||'')+'"','value="'+(v||'')+'" selected');}
function edExHTML(){
  var o=ED.obj, id=ED.id, h=edHead(ED.isNew?'Neue Übung':'Übung bearbeiten');
  if(id&&SK[id]&&!(o.img||[]).length) h+='<div class="fig">'+SK[id]+'</div><p class="hint" style="margin-top:-4px">Skizze der App. Mit einem Foto ersetzt du sie.</p>';
  h+='<h2 class="sh">Allgemein</h2><div class="card ed"><label class="f">Name</label><textarea class="as" rows="1" data-b="name">'+esc(o.name)+'</textarea>';
  h+='<label class="f">Art der Übung</label><textarea class="as" rows="1" data-b="typ" placeholder="z. B. Kraftaufbau, Rumpf, Explosivität">'+esc(o.typ)+'</textarea>';
  h+='<label class="f">Wofür ist die Übung?</label><textarea data-b="ziel">'+esc(o.ziel)+'</textarea>';
  h+='</div><h2 class="sh">Anleitung</h2><div class="card ed"><label class="f">Ausgangsposition</label><textarea data-b="start">'+esc(o.start)+'</textarea>';
  h+='<label class="f">Ablauf</label><textarea data-bl="ablauf" style="min-height:96px">'+esc(o.ablauf.join('\n'))+'</textarea><p class="hint">Jede Zeile wird ein Schritt.</p>';
  h+='<label class="f">Merksätze</label><textarea data-bl="cues">'+esc(o.cues.join('\n'))+'</textarea><p class="hint">Kurz und knackig, eine pro Zeile, z. B. „Knie über dem Fuß“.</p>';
  h+='<label class="f">Häufige Fehler</label><textarea data-bl="fehler">'+esc(o.fehler.join('\n'))+'</textarea><p class="hint">Einer pro Zeile.</p>';
  h+='<label class="f">Sicherheit</label><textarea data-b="sicher">'+esc(o.sicher)+'</textarea>';
  h+='</div><h2 class="sh">Extras</h2><div class="card ed"><label class="f">Video-Link (optional)</label><input type="text" inputmode="url" data-b="video" value="'+esc(o.video||'')+'" placeholder="https://youtube.com/…">';
  h+='<label class="f">Nur sichtbar, wenn der Spieler hat</label><select data-b="req">'+sel(EQSEL,o.req)+'</select>';
  h+='<label class="chk"><input type="checkbox" data-b="kind"'+(o.kind==='explo'||o.kind===true?' checked':'')+'> Als „explosiv“ markieren</label></div>';
  h+='<h2 class="sh">Fotos</h2><div class="card ed"><p class="note" style="margin-top:0">Bis zu 6 Fotos. Vor dem Hochladen wählst du den Ausschnitt, später lässt er sich per Antippen ändern. Fotos ersetzen die Skizze.</p><div class="thumbs">';
  (o.img||[]).forEach(function(m,i){h+='<div>'+(MEDIA[m]?'<button class="thimg" data-ed="imgcrop" data-i="'+i+'" aria-label="Ausschnitt von Foto '+(i+1)+' ändern"><img src="'+MEDIA[m]+'" alt=""><span>Zuschneiden</span></button>':'<span class="note">lädt …</span>')+'<button data-ed="imgdel" data-i="'+i+'" aria-label="Foto entfernen">'+IC.x+'</button></div>';});
  h+='</div>'+((o.img||[]).length<6?'<label class="btn" style="display:inline-block">📷 Foto hinzufügen<input type="file" id="ed-file" accept="image/*" multiple hidden></label>':'')+'<span id="up-msg" class="note"></span></div>';
  h+='<h2 class="sh">Video <small>5 Sekunden</small></h2><div class="card ed"><p class="note" style="margin-top:0">Ein kurzes Video zeigt die Bewegung besser als jedes Foto. Du wählst 5 Sekunden aus, die App macht das Video klein (meist unter 0,5 MB). Ohne Ton. Steht bei den Spielern über den Fotos.</p>'+
    (o.vid?'<div class="exmedia ed-vid" data-vid="'+o.vid+'"><p class="note">Video lädt …</p></div><div class="row2"><label class="btn" style="display:inline-flex;align-items:center">Anderes Video<input type="file" id="ed-vid" accept="video/*" hidden></label><button class="btn" data-ed="viddel">Video entfernen</button></div>'
      :'<label class="btn" style="display:inline-flex;align-items:center">🎬 Video auswählen<input type="file" id="ed-vid" accept="video/*" hidden></label>')+'</div>';
  h+='<h2 class="sh">Level</h2><p class="note" style="margin:0 2px 8px">Von leicht nach schwer. Dosierung so schreiben: „3 × 8–10 pro Bein, 60 s Pause“. Dann zeigt die App die Sätze einzeln und startet die Pause.</p>';
  o.stufen.forEach(function(z,i){
    h+='<div class="card ed step"><div class="step-h"><span class="num">'+(i+1)+'</span><b>Level '+(i+1)+'</b><div class="mini"><button data-ed="zup" data-i="'+i+'"'+(i===0?' disabled':'')+' aria-label="Level nach oben">'+IC.up+'</button><button data-ed="zdown" data-i="'+i+'"'+(i===o.stufen.length-1?' disabled':'')+' aria-label="Level nach unten">'+IC.down+'</button><button class="x" data-ed="zdel" data-i="'+i+'" aria-label="Level entfernen">'+IC.x+'</button></div></div>';
    h+='<label class="f">Variante</label><textarea class="as" rows="1" data-b="stufen.'+i+'.0" placeholder="z. B. Frei, 3 s runter">'+esc(z[0])+'</textarea>';
    h+='<label class="f">Dosierung</label><textarea class="as" rows="1" data-b="stufen.'+i+'.1" placeholder="3 × 8–10 pro Bein, 60 s Pause">'+esc(z[1])+'</textarea>';
    h+='<label class="f">Darauf achten</label><textarea class="as" rows="1" data-b="stufen.'+i+'.2">'+esc(z[2])+'</textarea>';
    h+='<label class="f">Steigern, wenn …</label><textarea class="as" rows="1" data-b="stufen.'+i+'.3" placeholder="Zweimal hintereinander 3 × 10 geschafft">'+esc(z[3])+'</textarea>';
    h+='<label class="f">Nur mit Equipment</label><select data-b="stufen.'+i+'.4">'+sel(EQSEL,z[4])+'</select></div>';
  });
  h+='<div class="addrow one"><button class="btn" data-ed="zadd">+ Level</button></div>';
  if(id&&EX0[id]&&(CONTENT.exercises||{})[id]) h+='<div class="card danger"><b>Original wiederherstellen</b><p class="note">Setzt die Übung auf die Fassung der App zurück.</p><button class="btn" data-ed="restore">Original wiederherstellen</button></div>';
  if(id&&!EX0[id]) h+='<div class="card danger"><b>Übung löschen</b><p class="note">Geht nur, wenn sie in keiner Einheit mehr steckt.</p><button class="btn red" data-ed="delete">Übung löschen</button></div>';
  return h+edBar();
}
function slug(s){return String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,24)||'uebung';}
function newExId(name){var b='x_'+slug(name).replace(/^x_/,''),id=b,n=2; while(EX[id]) id=b+'_'+(n++); return id;}
function cleanEx(o,id){
  var r={name:escT(o.name),typ:escT(o.typ),ziel:escT(o.ziel),start:escT(o.start),
    ablauf:(o.ablauf||[]).map(escT).filter(Boolean),cues:(o.cues||[]).map(escT).filter(Boolean),fehler:(o.fehler||[]).map(escT).filter(Boolean),
    sicher:escT(o.sicher),img:(o.img||[]).slice(0,6),vid:typeof o.vid==='string'&&o.vid?o.vid:undefined,
    stufen:(o.stufen||[]).filter(function(z){return z&&String(z[0]||'').trim()&&String(z[1]||'').trim();}).map(function(z){var a=[0,1,2,3].map(function(i){return escT(z[i]);}); if(z[4]==='kh'||z[4]==='band') a.push(z[4]); return a;})};
  if(o.req==='kh'||o.req==='band') r.req=o.req;
  if(o.kind===true||o.kind==='explo') r.kind='explo';
  var v=String(o.video||'').trim(); if(/^https?:\/\/\S+$/.test(v)) r.video=v;
  if(id&&EX0[id]&&EX0[id].extra) r.extra=EX0[id].extra;
  return r;
}
function saveContent(mut,msg){
  return rpc('content_get',{}).then(function(r){
    var c=(r&&r.content)||{}; seedX(c); c.xseed=1; mut(c); c.v=2;
    return rpc('trainer_content_save',{p_pw:TPW,p_content:c}).then(function(t){
      CUPD=t; storeContent(c,t); applyContent(c); if(ED) NAVFX='back'; ED=null; renderTrainer(); toast(msg||'Gespeichert'); return true;});
  }).catch(function(e){toast(e.server?e.message:'Speichern hat nicht geklappt. Bist du online?',1); return false;});
}
function dropEdit(){ if(ED&&ED.uploaded.length) ED.uploaded.forEach(function(i){rpc('trainer_media_delete',{p_pw:TPW,p_id:i}).catch(function(){});}); ED=null; }
function resizeImage(file){
  return new Promise(function(res,rej){
    var r=new FileReader(); r.onerror=rej;
    r.onload=function(){var im=new Image(); im.onerror=function(){rej(new Error('Bild konnte nicht gelesen werden.'));};
      im.onload=function(){var mx=900,s=Math.min(1,mx/Math.max(im.width,im.height)),c=document.createElement('canvas');
        c.width=Math.round(im.width*s); c.height=Math.round(im.height*s); var g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height);
        var q=.78,d=c.toDataURL('image/jpeg',q); while(d.length>520000&&q>.35){q-=.1;d=c.toDataURL('image/jpeg',q);} res(d);};
      im.src=r.result;};
    r.readAsDataURL(file);
  });
}
function readFile(file){return new Promise(function(res,rej){var r=new FileReader(); r.onerror=function(){rej(new Error('Bild konnte nicht gelesen werden.'));}; r.onload=function(){res(r.result);}; r.readAsDataURL(file);});}
/* Foto zuschneiden: genau der Ausschnitt im Rahmen (4:3) erscheint bei den Spielern */
function cropImage(src,title){
  return new Promise(function(res){
    var im=new Image();
    im.onerror=function(){toast('Bild konnte nicht gelesen werden.',1);res(null);};
    im.onload=function(){
      var done=false; function fin(v){if(!done){done=true;res(v);}}
      openSheet('<h3 class="sh-t">'+(title||'Foto zuschneiden')+'</h3><div class="crop" id="crop"><img alt="" draggable="false"><span class="cgrid" aria-hidden="true"></span></div>'+
        '<div class="czoom"><span aria-hidden="true">−</span><input type="range" id="crop-z" min="1" max="3" step="0.01" value="1" aria-label="Zoom"><span aria-hidden="true">+</span></div>'+
        '<p class="note" style="margin:4px 0 14px">Mit dem Finger verschieben, mit dem Regler zoomen. Genau diesen Ausschnitt sehen die Spieler.</p>'+
        '<div class="sheet-acts"><button class="btn" data-sclose="1">Abbrechen</button><button class="btn primary" data-sok="1" data-focus1>Übernehmen</button></div>',
        {onClose:function(){fin(null);},onOk:function(){
          var W=fr.clientWidth,H=fr.clientHeight,sc=base*z,c=document.createElement('canvas'); c.width=1200; c.height=900;
          var g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,1200,900); g.imageSmoothingQuality='high';
          g.drawImage(im,-x/sc,-y/sc,W/sc,H/sc,0,0,1200,900);
          var q=.8,d=c.toDataURL('image/jpeg',q); while(d.length>520000&&q>.35){q-=.08;d=c.toDataURL('image/jpeg',q);} fin(d);
        }});
      var fr=document.getElementById('crop'), el=fr.querySelector('img'), zr=document.getElementById('crop-z');
      el.src=src;
      var W=fr.clientWidth,H=fr.clientHeight,base=Math.max(W/im.width,H/im.height),z=1,x=(W-im.width*base)/2,y=(H-im.height*base)/2;
      function clamp(){var sc=base*z; x=Math.min(0,Math.max(W-im.width*sc,x)); y=Math.min(0,Math.max(H-im.height*sc,y));}
      function draw(){clamp(); el.style.width=(im.width*base*z)+'px'; el.style.transform='translate('+x+'px,'+y+'px)';}
      function zoomTo(nz,cx,cy){ if(cx==null){cx=W/2;cy=H/2;} var r=nz/z; x=cx-(cx-x)*r; y=cy-(cy-y)*r; z=nz; zr.value=z; draw(); }
      draw();
      var P={},pd=null;
      fr.addEventListener('pointerdown',function(e){fr.setPointerCapture(e.pointerId); P[e.pointerId]={x:e.clientX,y:e.clientY}; pd=null; fr.classList.add('drag');});
      fr.addEventListener('pointermove',function(e){ var o=P[e.pointerId]; if(!o) return; var ids=Object.keys(P);
        if(ids.length===2){ var a=P[ids[0]],b=P[ids[1]]; o.x=e.clientX;o.y=e.clientY; var dd=Math.hypot(a.x-b.x,a.y-b.y), rc=fr.getBoundingClientRect();
          if(pd){ zoomTo(Math.min(3,Math.max(1,z*dd/pd)),(a.x+b.x)/2-rc.left,(a.y+b.y)/2-rc.top); } pd=dd; return; }
        x+=e.clientX-o.x; y+=e.clientY-o.y; o.x=e.clientX; o.y=e.clientY; draw(); });
      function up(e){delete P[e.pointerId]; pd=null; if(!Object.keys(P).length) fr.classList.remove('drag');}
      fr.addEventListener('pointerup',up); fr.addEventListener('pointercancel',up);
      fr.addEventListener('wheel',function(e){e.preventDefault(); var rc=fr.getBoundingClientRect(); zoomTo(Math.min(3,Math.max(1,z*(e.deltaY<0?1.08:.93))),e.clientX-rc.left,e.clientY-rc.top);},{passive:false});
      zr.addEventListener('input',function(){zoomTo(+zr.value);});
    };
    im.src=src;
  });
}
function putPhoto(d,at){
  var id=newId('m');
  return rpc('trainer_media_put',{p_pw:TPW,p_id:id,p_data:d}).then(function(){MEDIA[id]=d; if(at==null) ED.obj.img.push(id); else ED.obj.img[at]=id; ED.uploaded.push(id); ED.dirty=true;});
}
function uploadFiles(files){
  var m=document.getElementById('up-msg'), list=[].slice.call(files,0,6-(ED.obj.img||[]).length), done=0;
  if(!list.length) return;
  list.reduce(function(p,f,k){return p.then(function(){return readFile(f).then(function(src){
      return cropImage(src,list.length>1?'Foto '+(k+1)+' von '+list.length+' zuschneiden':'Foto zuschneiden');}).then(function(d){
      if(!d) return; if(m) m.textContent=' Lade hoch …'; return putPhoto(d).then(function(){done++;});});});},Promise.resolve())
    .then(function(){storeMedia(); renderTrainer(); if(done) toast(done===1?'Foto hinzugefügt – Speichern nicht vergessen':done+' Fotos hinzugefügt – Speichern nicht vergessen');})
    .catch(function(e){renderTrainer(); toast(e.server?e.message:(e.message||'Hochladen hat nicht geklappt.'),1);});
}
function recropPhoto(i){
  var id=ED.obj.img[i]; if(!MEDIA[id]) return;
  cropImage(MEDIA[id],'Ausschnitt ändern').then(function(d){ if(!d) return; return putPhoto(d,i).then(function(){storeMedia(); renderTrainer(); toast('Ausschnitt geändert – Speichern nicht vergessen');}); })
    .catch(function(e){toast(e.server?e.message:'Hochladen hat nicht geklappt.',1);});
}

/* ----- Tab Team ----- */
function tTeam(){
  var n=CONTENT.news||{}, h='<h1 class="lt">Mehr</h1>', am=ampMode();
  h+='<div class="card ed"><label class="f" style="margin-top:0">Ampel für alle Spieler</label><div class="tseg full ampmode" role="group" aria-label="Ampel"><button data-ampmode="on" aria-pressed="'+(am==='on')+'">An</button><button data-ampmode="hint" aria-pressed="'+(am==='hint')+'">Nur Hinweis</button><button data-ampmode="off" aria-pressed="'+(am==='off')+'">Aus</button></div>'+
     '<p class="hint">'+({on:'<b>An:</b> Die Spieler füllen die Ampel aus, bevor sie eine Einheit starten. Einheiten, die heute zu viel wären, sind gesperrt.',hint:'<b>Nur Hinweis:</b> Die Ampel ist da und empfiehlt die passende Einheit, sperrt aber nichts. Die Spieler können jede Einheit starten.',off:'<b>Aus:</b> Die Ampel ist für alle ausgeblendet, zum Beispiel in der Sommerpause. Die Spieler sehen alle Einheiten ohne Empfehlung.'})[am]+'</p></div>';
  h+='<div class="card ed"><label class="f" for="news" style="margin-top:0">Hinweis für alle</label><textarea id="news" maxlength="600" placeholder="z. B. Diese Woche Doppelspieltag – Beine nur am Mittwoch.">'+esc(unesc(n.text||''))+'</textarea><p class="hint">Steht bei allen Spielern und Eltern im Training.</p>'+
     '<div class="row2"><button class="btn primary" data-news="1">Veröffentlichen</button>'+(n.text?'<button class="btn" data-newsclr="1">Entfernen</button>':'')+'</div></div>';
  h+='<details class="card set ed"'+(IMP?' open':'')+'><summary>Aus Claude importieren</summary><div style="padding-top:8px"><p class="note" style="margin-top:0">Code-Block aus dem Claude-Chat einfügen, prüfen, importieren. Geht für Workouts, Übungen, Challenges, den Hinweis für alle, die Ampel und Level oder Nachrichten für einzelne Spieler.</p>'+
     '<textarea id="imp-text" style="min-height:110px" placeholder="{ &quot;format&quot;: &quot;athletik-u15-workout&quot;, … }">'+(IMP&&IMP.txt?esc(IMP.txt):'')+'</textarea><div class="row2"><button class="btn primary" data-impcheck="1">Prüfen</button></div><div id="imp-res">'+impResHTML()+'</div></div></details>';
  h+='<details class="card set"><summary>Claude-Skill für alle Trainer</summary><div style="padding-top:8px"><p class="note" style="margin-top:0">Mit dem Skill „athletik-workout“ baut Claude Workouts und Übungen, plant Challenges, schreibt den Hinweis für alle und setzt Level oder Nachrichten für einzelne Spieler. Am Ende steht immer ein Code zum Import.</p>'+
     '<div class="row2"><a class="btn primary" href="athletik-workout.zip" download style="text-decoration:none;display:inline-flex;align-items:center">Skill herunterladen</a><a class="btn" href="skill/SKILL.md" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center">Inhalt ansehen</a></div>'+
     '<ol class="note" style="margin-top:12px"><li>ZIP herunterladen, nicht entpacken.</li><li>In Claude unter Einstellungen → Funktionen „Code-Ausführung und Dateierstellung“ einschalten.</li><li>Anpassen → Fähigkeiten → <b>+</b> → „Fähigkeit hochladen“ → ZIP wählen.</li><li>Im Chat: „Nutze den Skill athletik-workout: …“. Vorhandene Einheit ändern: unter Einheiten auf „✦ Claude“ tippen. Für alles andere vorher hier unten „Kopieren“ und den Stand in den Chat einfügen.</li></ol></div></details>';
  h+='<details class="card set"><summary>Sichern und exportieren</summary><div style="padding-top:8px"><p class="note" style="margin-top:0">Der ganze Stand als Datei oder Text: Einheiten, eigene Übungen, Challenges, Hinweis, Ampel und pro Spieler Vorname, Fokus, Material, Level und Nachricht. Logbuch, Schmerz-Meldungen und Ergebnisse sind nicht dabei. In Claude einfügen, wenn du dort etwas ändern willst.</p><div class="row2"><button class="btn" data-expdl="1">Als Datei sichern</button><button class="btn" data-expcp="1">Kopieren</button></div></div></details>';
  h+='<details class="card set"><summary>Konto</summary><div style="padding-top:8px"><div class="row2" style="margin-top:0"><button class="btn" data-preview="1">Als Spieler ansehen</button><button class="btn red" data-tlogout="1">Abmelden</button></div>'+
     '<label class="f" for="t-new">Neues Trainer-Passwort (mindestens 8 Zeichen)</label><div class="row2" style="margin-top:0"><input type="password" id="t-new" autocomplete="new-password"><button class="btn" data-tpw="1">Ändern</button></div><div id="tpw-msg"></div></div></details>';
  return h;
}
var EQIMP={kurzhanteln:'kh',kurzhantel:'kh',hanteln:'kh',kh:'kh',gummiband:'band',band:'band'};
var EQEXP={kh:'kurzhanteln',band:'gummiband'};
var NEEDIMP={'beine-intensiv':'g','beine-leicht':'y','oberkoerper':'o','oberkörper':'o',g:'g',y:'y',o:'o'};
var NEEDEXP={g:'beine-intensiv',y:'beine-leicht',o:'oberkoerper'};
function arr(a){return Array.isArray(a)?a.map(String):(a?String(a).split('\n'):[]);}
function parseImport(txt,asCopy){
  var a=txt.indexOf('{'), b=txt.lastIndexOf('}'); if(a<0||b<a) throw new Error('Kein Workout-Code gefunden. Bitte den ganzen Code-Block aus Claude einfügen.');
  var j; try{j=JSON.parse(txt.slice(a,b+1));}catch(e){throw new Error('Der Code ist unvollständig oder beschädigt. Bitte noch einmal komplett kopieren.');}
  var warn=[], idmap={}, exs={}, ses=[], upd=[], rep=[], canRep=false;
  (j.uebungen||[]).forEach(function(u){
    if(!u||!u.name||!Array.isArray(u.stufen)||!u.stufen.length){warn.push('Eine Übung ohne Namen oder Level wurde übersprungen.');return;}
    var key=u.id||u.name, exists=!!(u.id&&EX[u.id]), id;
    if(exists) canRep=true;
    if(exists&&!asCopy){ id=u.id; upd.push(id); }
    else { id='x_'+slug(String(u.id||u.name).replace(/^x_/,'')); var base=id, n=2; while(EX[id]||exs[id]) id=base+'_'+(n++); }
    idmap[key]=id;
    var ce=cleanEx({name:u.name,typ:u.kategorie,ziel:u.ziel,start:u.ausgangsposition,ablauf:arr(u.ablauf),cues:arr(u.cues||u.merksaetze),fehler:arr(u.fehler),sicher:u.sicherheit,
      video:u.video,req:EQIMP[String(u.equipment||'').toLowerCase()],kind:u.explosiv?'explo':'',img:[],
      stufen:u.stufen.map(function(z){return [z.variante,z.dosierung,z.achten,z.steigern,EQIMP[String(z.equipment||'').toLowerCase()]];})},exists&&!asCopy?id:null);
    if(exists){ ce.img=(EX[u.id].img||[]).slice(); if(u.video===undefined&&EX[u.id].video) ce.video=EX[u.id].video; }
    if(!ce.stufen.length){ warn.push('„'+u.name+'“ hat kein Level mit Variante und Dosierung und wurde übersprungen.'); var k=upd.indexOf(id); if(k>=0) upd.splice(k,1); delete idmap[key]; return; }
    exs[id]=ce;
  });
  (j.einheiten||[]).forEach(function(e){
    if(!e||!e.name){warn.push('Eine Einheit ohne Namen wurde übersprungen.');return;}
    var steps=(e.schritte||[]).map(function(s){
      if(s.uebung){var id=idmap[s.uebung]||(exs[s.uebung]?s.uebung:(EX[s.uebung]?s.uebung:null));
        if(!id){warn.push('Die Übung „'+s.uebung+'“ gibt es nicht. Der Schritt wurde weggelassen.');return null;}
        var r={ex:id,min:String(parseInt(s.min,10)||3)}; if(s.fokus==='basis'||s.fokus==='explo'||s.fokus==='koord') r.focus=s.fokus; return r;}
      return {nm:s.titel||'Schritt',ds:s.text||'',min:String(parseInt(s.min,10)||2)};
    }).filter(Boolean);
    if(!steps.length){warn.push('„'+e.name+'“ hat keine gültigen Schritte.');return;}
    var old=e.id?sessAll().filter(function(x){return x.id===e.id;})[0]:null, sid;
    if(old) canRep=true;
    if(old&&!asCopy){ sid=old.id; rep.push(sid); } else sid=newId('s');
    var name=e.name; if(old&&asCopy&&unesc(old.name)===e.name) name=e.name+' (Kopie)';
    var tbi=e.tabata&&typeof e.tabata==='object'?{work:e.tabata.arbeit,rest:e.tabata.pause,rounds:e.tabata.runden,pause:e.tabata.pauseUebung}:null;
    ses.push({id:sid,name:name,extra:!!(e.extra||e.art==='extra'),tb:tbi,need:NEEDIMP[String(e.belastung||'').toLowerCase()]||'o',lab:e.etikett||'',where:e.ort||'',tip:e.tipp||'',
      active:old&&!asCopy?(e.sichtbar===undefined?old.active!==false:e.sichtbar!==false):e.sichtbar!==false,steps:steps});
  });
  ses=ses.map(function(s){ return cleanSessWith(s,exs); });
  var x=parseExtras(j,warn);
  if(!ses.length&&!Object.keys(exs).length&&!x.any) throw new Error('Im Code steht nichts, was die App übernehmen kann (Einheiten, Übungen, Challenges, Hinweis, Ampel oder Spieler).');
  return Object.assign({ses:ses,exs:exs,warn:warn,upd:upd,rep:rep,canRep:canRep,copy:!!asCopy},x);
}
/* Alles außer Einheiten und Übungen: Challenges, Hinweis für alle, Ampel, Einstellungen pro Spieler */
var AMPIMP={an:'on',on:'on',hinweis:'hint',hint:'hint','nur hinweis':'hint',aus:'off',off:'off'};
var AMPEXP={on:'an',hint:'hinweis',off:'aus'};
function chGoalIn(v,type){
  if(v==null||v==='') return null;
  if(type==='time'){ if(typeof v==='number') return Math.max(0,Math.round(v)); var m=String(v).trim().match(/^(\d+)(?::(\d{1,2}))?$/); if(!m) return undefined; return m[2]!=null?(+m[1])*60+Math.min(59,+m[2]):+m[1]; }
  var n=parseInt(v,10); return isNaN(n)?undefined:Math.max(0,n);
}
function parseExtras(j,warn){
  var t=today(), any=false, chs=[], chDel=[], news, amp, pl=[];
  /* Challenges */
  var CH=Array.isArray(j.challenges)?j.challenges:[];
  var cur=chList().slice(), taken={};
  CH.forEach(function(c){ if(c&&c.loeschen&&c.id&&cur.some(function(x){return x.id===c.id;})) chDel.push(c.id); });
  cur.forEach(function(x){ if(chDel.indexOf(x.id)<0) taken[x.from]=x.id; });
  CH.forEach(function(c){
    if(!c||typeof c!=='object') return;
    var old=c.id?cur.filter(function(x){return x.id===c.id;})[0]:null;
    if(c.loeschen){ if(!old) warn.push('Die Challenge „'+(c.titel||c.id||'?')+'“ zum Löschen gibt es nicht.'); return; }
    var tag=String(c.tag||(old&&old.from)||'');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(tag)){ warn.push('Die Challenge „'+(c.titel||'ohne Namen')+'“ hat keinen gültigen Tag (JJJJ-MM-TT) und wurde übersprungen.'); return; }
    var type=c.art?(String(c.art).toLowerCase()==='zeit'?'time':'count'):(old?old.type:'count');
    var ce=old?clone(old):{id:newId('c')};
    if(c.titel!=null) ce.title=escT(c.titel);
    if(c.aufgabe!=null) ce.text=escT(c.aufgabe);
    ce.type=type; ce.unit=type==='time'?'':(c.einheit!=null?escT(c.einheit):(ce.unit||''));
    if(c.ziel!==undefined){ var g=chGoalIn(c.ziel,type); if(g===undefined) warn.push('Das Ziel bei „'+(c.titel||ce.title||'?')+'“ ist ungültig und wurde nicht übernommen.'); else if(g===null) delete ce.goal; else ce.goal=g; }
    if(!ce.text){ warn.push('Die Challenge „'+(c.titel||'ohne Namen')+'“ hat keine Aufgabe und wurde übersprungen.'); return; }
    var hasRes=old&&TL.some(function(p){var d=norm(p.data); return d.ch&&d.ch[old.id];});
    if(old&&old.from!==tag&&hasRes){ warn.push('„'+(ce.title||'Challenge')+'“ hat schon Ergebnisse. Der Tag bleibt deshalb '+fmtD(old.from)+'.'); tag=old.from; }
    if(!old&&tag<t){ warn.push('„'+(ce.title||'Challenge')+'“ liegt in der Vergangenheit ('+fmtD(tag)+') und wurde übersprungen.'); return; }
    if(taken[tag]&&taken[tag]!==ce.id){ var other=cur.filter(function(x){return x.id===taken[tag];})[0]||chs.filter(function(x){return x.id===taken[tag];})[0];
      warn.push('Am '+fmtD(tag)+' gibt es schon „'+((other&&other.title)||'eine Challenge')+'“. „'+(ce.title||'Challenge')+'“ wurde übersprungen, pro Tag geht nur eine.'); return; }
    if(old&&taken[old.from]===old.id) delete taken[old.from];
    ce.from=tag; ce.to=tag; taken[tag]=ce.id; ce._neu=!old; chs.push(ce);
  });
  if(chs.length||chDel.length) any=true;
  /* Hinweis für alle */
  if(j.hinweis!==undefined){ news=j.hinweis===null?'':String(typeof j.hinweis==='object'?(j.hinweis.text||''):j.hinweis).trim().slice(0,600); any=true; }
  /* Ampel */
  if(j.ampel!==undefined){ amp=AMPIMP[String(j.ampel).toLowerCase()]; if(!amp){ warn.push('„ampel“ muss „an“, „hinweis“ oder „aus“ sein. Die Ampel bleibt, wie sie ist.'); amp=undefined; } else any=true; }
  /* Spieler: Level und Nachricht */
  (Array.isArray(j.spieler)?j.spieler:[]).forEach(function(sp){
    if(!sp||!sp.name) return;
    var nm=String(sp.name).trim().toLowerCase(), m=TL.filter(function(p){return String(p.name).trim().toLowerCase()===nm;});
    if(!m.length){ warn.push('Einen Spieler „'+sp.name+'“ gibt es in der App nicht. Übersprungen.'); return; }
    if(m.length>1){ warn.push('„'+sp.name+'“ gibt es mehrmals. Bitte in der App direkt ändern.'); return; }
    var p=m[0], d=norm(p.data), r={p:p,levels:{},note:undefined,ch:[]};
    Object.keys(sp.level||{}).forEach(function(id){
      if(!EX[id]){ warn.push(p.name+': Die Übung „'+id+'“ gibt es nicht.'); return; }
      var L=stuFor(id,d.eq), n=parseInt(sp.level[id],10); if(isNaN(n)) return;
      var nn=Math.min(Math.max(n,1),L.length); if(nn!==n) warn.push(p.name+': '+exName(id)+' hat nur '+L.length+' Level'+(L.length<EX[id].stufen.length?' ohne passendes Material':'')+'. Gesetzt wird Level '+nn+'.');
      if(nn!==(d.levels[id]||1)) r.levels[id]=nn;
    });
    if(sp.nachricht!==undefined) r.note=sp.nachricht===null?'':String(sp.nachricht).trim().slice(0,500);
    if(Object.keys(r.levels).length||r.note!==undefined){ pl.push(r); any=true; }
  });
  return {chs:chs,chDel:chDel,news:news,amp:amp,pl:pl,any:any};
}
function cleanSessWith(s,exs){ var tmp={}; Object.keys(exs).forEach(function(k){if(!EX[k]){EX[k]=exs[k];tmp[k]=1;}}); var r=cleanSess(s); Object.keys(tmp).forEach(function(k){delete EX[k];}); return r; }
function impResHTML(){
  if(!IMP) return '';
  if(IMP.err) return '<p class="msg err">'+esc(IMP.err)+'</p>';
  var h='<div class="imp-ok"><p class="q">Bereit zum Import</p><ul>';
  IMP.ses.forEach(function(s){var r=IMP.rep.indexOf(s.id)>=0; h+='<li>'+(r?'<b style="color:var(--amber)">Ersetzt</b> Einheit':'Neue Einheit')+': <b>'+s.name+'</b> ('+(s.extra?'Extra-Workout':NEEDS[s.need])+(s.tb?', Tabata '+s.tb.rounds+' × '+s.tb.work+'/'+s.tb.rest+' s':'')+', '+s.steps.length+' Schritte, ca. '+stepsMin(s)+' min)</li>';});
  Object.keys(IMP.exs).forEach(function(k){var u=IMP.upd.indexOf(k)>=0; h+='<li>'+(u?'<b style="color:var(--amber)">Aktualisiert</b> Übung':'Neue Übung')+': <b>'+IMP.exs[k].name+'</b> ('+IMP.exs[k].stufen.length+' Level'+(u&&(IMP.exs[k].img||[]).length?', Fotos bleiben':'')+')</li>';});
  (IMP.chs||[]).forEach(function(c){ h+='<li>'+(c._neu?'Neue Challenge':'<b style="color:var(--amber)">Geändert</b> Challenge')+': <b>'+(c.title||'ohne Namen')+'</b> ('+wdD(c.from)+(typeof c.goal==='number'?', Ziel '+chGoalTxt(c):'')+')</li>'; });
  (IMP.chDel||[]).forEach(function(id){ var c=chList().filter(function(x){return x.id===id;})[0]; h+='<li><b style="color:var(--bad-t)">Gelöscht</b> Challenge: <b>'+((c&&c.title)||'ohne Namen')+'</b>'+(c?' ('+wdD(c.from)+')':'')+'</li>'; });
  if(IMP.news!==undefined) h+='<li>'+(IMP.news?'Hinweis für alle: „'+esc(IMP.news.slice(0,80))+(IMP.news.length>80?' …':'')+'“':'<b style="color:var(--bad-t)">Entfernt</b>: Hinweis für alle')+'</li>';
  if(IMP.amp) h+='<li>Ampel: <b>'+({on:'An',hint:'Nur Hinweis',off:'Aus'})[IMP.amp]+'</b></li>';
  (IMP.pl||[]).forEach(function(r){ var lv=Object.keys(r.levels).map(function(id){return exName(id)+' → Level '+r.levels[id];});
    h+='<li>Spieler <b>'+esc(r.p.name)+'</b>: '+lv.concat(r.note!==undefined?[r.note?'Nachricht „'+esc(r.note.slice(0,50))+(r.note.length>50?' …':'')+'“':'Nachricht entfernt']:[]).join(', ')+'</li>'; });
  h+='</ul>'+IMP.warn.map(function(w){return '<p class="imp-warn">⚠ '+esc(w)+'</p>';}).join('');
  if(IMP.canRep) h+='<label class="chk" style="font-weight:500"><input type="checkbox" data-impcopy="1"'+(IMP.copy?' checked':'')+'> Als Kopie anlegen (das Original in der App bleibt unverändert)</label>';
  h+=(IMP.ses.length?'<p class="note">'+(IMP.rep.length?'Ersetzte Einheiten behalten ihren Platz im Plan. ':'')+(IMP.ses.length>IMP.rep.length?'Neue Einheiten kommen ans Ende und sind sofort sichtbar. ':'')+'Logbuch-Einträge der Spieler bleiben erhalten.</p>':'')+(IMP.pl&&IMP.pl.length?'<p class="note">Neue Level gelten beim Spieler, sobald er die App das nächste Mal öffnet.</p>':'')+'<button class="btn primary" data-impgo="1">Importieren</button></div>';
  return h;
}
function z2(z){var o={variante:unesc(z[0]),dosierung:unesc(z[1]),achten:unesc(z[2]),steigern:unesc(z[3])}; if(z[4]) o.equipment=EQEXP[z[4]]; return o;}
function expSess(s){var r=expSessB(s); if(s.extra) r.extra=true; if(TB(s)) r.tabata={arbeit:s.tb.work,pause:s.tb.rest,runden:s.tb.rounds,pauseUebung:s.tb.pause}; return r;}
function expSessB(s){return {id:s.id,name:unesc(s.name),belastung:NEEDEXP[s.need],etikett:unesc(s.lab||''),ort:unesc(s.where||''),tipp:unesc(s.tip||''),sichtbar:s.active!==false,
  schritte:s.steps.map(function(st){return st.ex?Object.assign({uebung:st.ex,min:+st.min},st.focus?{fokus:st.focus}:{}):{titel:unesc(st.nm),text:unesc(st.ds),min:+st.min};})};}
function expEx(id){var e=EX[id];
  return {id:id,name:unesc(e.name),kategorie:unesc(e.typ),ziel:unesc(e.ziel),ausgangsposition:unesc(e.start),ablauf:e.ablauf.map(unesc),cues:e.cues.map(unesc),fehler:e.fehler.map(unesc),sicherheit:unesc(e.sicher),
    equipment:e.req?EQEXP[e.req]:'kein',explosiv:e.kind==='explo',video:e.video||'',stufen:e.stufen.map(z2)};}
function ownEx(id){return EX[id]&&(!EX0[id]||!!(CONTENT.exercises||{})[id]);}
function katalog(){return Object.keys(EX).map(function(id){return {id:id,name:exName(id),art:unesc(EX[id].typ||''),stufen:EX[id].stufen.map(function(z){return unesc(z[0]);})};});}
function expCh(c){ var o={id:c.id,tag:c.from,titel:unesc(c.title||''),aufgabe:unesc(c.text||''),art:c.type==='time'?'zeit':'anzahl'}; if(c.type!=='time') o.einheit=unesc(c.unit||''); if(typeof c.goal==='number') o.ziel=c.type==='time'?fmtT(c.goal):c.goal; return o; }
function expPlayers(){ var ids=usedEx();
  return TL.map(function(p){ var d=norm(p.data), lv={}, c=p.coach||{}; ids.forEach(function(id){ lv[id]=Math.min(Math.max(d.levels[id]||1,1),stuFor(id,d.eq).length); });
    var o={name:p.name,fokus:d.focus==='explo'?'explosivitaet':'kraft-stabilitaet',material:['kh','band'].filter(function(k){return d.eq[k];}).map(function(k){return EQEXP[k];}),level:lv};
    if(c.note) o.nachricht=unesc(c.note); return o; }); }
function exportObj(){
  return {format:'athletik-u15-workout',version:1,exportiert:today(),
    hinweisZumExport:'Kompletter Stand der App. Zum Ändern mit dem Skill athletik-workout. ids nicht ändern.',
    einheiten:sessAll().map(expSess),
    uebungen:Object.keys(EX).filter(function(id){return !EX0[id];}).map(expEx),
    challenges:chList().slice().sort(function(a,b){return a.from<b.from?-1:1;}).map(expCh),
    hinweis:CONTENT.news&&CONTENT.news.text?unesc(CONTENT.news.text):'',
    ampel:AMPEXP[ampMode()],
    spieler:expPlayers(),
    katalog:katalog()};
}
function exportSess(id){
  var s=sessAll().filter(function(x){return x.id===id;})[0], ids=[];
  s.steps.forEach(function(st){if(st.ex&&ownEx(st.ex)&&ids.indexOf(st.ex)<0) ids.push(st.ex);});
  return {format:'athletik-u15-workout',version:1,zweck:'bearbeiten',exportiert:today(),
    hinweis:'Einheit aus der App zum Bearbeiten mit dem Skill athletik-workout. Die id der Einheit und der Übungen bitte nicht ändern.',
    einheiten:[expSess(s)],uebungen:ids.map(expEx),katalog:katalog().map(function(k){return {id:k.id,name:k.name};})};
}
function claudeText(id){return 'Nutze den Skill athletik-workout. Ich möchte diese Einheit aus der App bearbeiten:\n\n```json\n'+JSON.stringify(exportSess(id),null,2)+'\n```\n\nDas möchte ich ändern: ';}
function copyText(tx,ok){ (navigator.clipboard?navigator.clipboard.writeText(tx):Promise.reject()).then(function(){toast(ok);}).catch(function(){toast('Automatisch kopieren ging nicht. Text im Feld markieren und kopieren.',1);}); }

/* ----- Trainer: Eingaben und Klicks ----- */
function setPath(o,p,v){var k=p.split('.');for(var i=0;i<k.length-1;i++){o=o[k[i]];if(o==null)return;}o[k[k.length-1]]=v;}
function bindInput(e){
  if(!ED) return; var t=e.target, d=t.dataset;
  if(t.classList&&t.classList.contains('as')&&/\n/.test(t.value)) t.value=t.value.replace(/\n+/g,' ');
  if(d.b){ setPath(ED.obj,d.b,t.type==='checkbox'?t.checked:t.value); ED.dirty=true; }
  else if(d.bl){ ED.obj[d.bl]=t.value.split('\n').map(function(x){return x.trim();}).filter(Boolean); ED.dirty=true; }
}
var VT=document.getElementById('v-trainer');
VT.addEventListener('input',function(e){ if(e.target.id==='xq'){XQ=e.target.value; var l=document.getElementById('xlist'); if(l) l.innerHTML=xListHTML(); return;} bindInput(e); });
VT.addEventListener('change',function(e){
  if(e.target.dataset.impcopy&&IMP&&IMP.txt){var tx=IMP.txt; try{IMP=parseImport(tx,e.target.checked);IMP.txt=tx;}catch(err){IMP={err:err.message};} document.getElementById('imp-res').innerHTML=impResHTML(); return;}
  if(e.target.id==='ed-vid'){ var vf=e.target.files&&e.target.files[0]; e.target.value=''; if(vf) pickClip(vf); return; }
  if(e.target.id==='ed-file'){ if(e.target.files&&e.target.files.length) uploadFiles(e.target.files); return; }
  bindInput(e);
  if(ED&&ED.kind==='sess'&&/^steps\.\d+\.ex$/.test(e.target.dataset.b||'')) ED.dirty=true;
});
function move(a,i,d){var j=i+d; if(j<0||j>=a.length) return; var x=a[i]; a[i]=a[j]; a[j]=x;}
VT.addEventListener('click',function(e){
  var b=e.target.closest('button'); if(!b||b.disabled) return; var d=b.dataset;
  if(d.xf){XF=d.xf; renderTrainer(); return;}
  if(d.f3){var fn=document.getElementById('f3-name').value.trim(), fd=document.getElementById('f3-desc').value.trim(); b.disabled=true;
    saveContent(function(c){ if(fn||fd) c.focus3={name:esc(fn),desc:esc(fd)}; else delete c.focus3; },'Dritter Fokus gespeichert'); return;}
  if(d.preview){ FROMTRAINER=true; startParent(); return; }
  if(d.tlogout){ logout(); return; }
  /* Spieler */
  if(d.tp){TSEL=d.tp;NAVFX='fwd';renderTrainer();window.scrollTo(0,0);return;}
  if(d.tback){NAVFX='back';TSEL=null;renderTrainer();window.scrollTo(0,0);return;}
  if(d.trefresh){b.disabled=true;trainerLoad(TPW).catch(function(){b.disabled=false;toast('Aktualisieren hat nicht geklappt. Bist du online?',1);});return;}
  var P=TSEL&&TL.filter(function(x){return x.id===TSEL;})[0];
  if(d.tnote&&P){var tx=document.getElementById('c-note').value.trim(); b.disabled=true; saveCoach(P,{note:esc(tx),nt:Date.now()},tx?'Nachricht gespeichert':'Nachricht entfernt'); return;}
  if(d.tnoteclr&&P){b.disabled=true; saveCoach(P,{note:'',nt:Date.now()},'Nachricht entfernt'); return;}
  if(d.tlv&&P){var lv={},ch=0; [].forEach.call(VT.querySelectorAll('select[data-clv]'),function(s){ if(s.value!==s.dataset.cur){lv[s.dataset.clv]=+s.value; ch++;} });
    if(!ch){toast('Du hast kein Level geändert.');return;}
    b.disabled=true; saveCoach(P,{levels:lv,lt:Date.now()},'Level übernommen'); return;}
  if(d.tdel){
    var p=TL.filter(function(x){return x.id===d.tdel;})[0];
    if(!p||!confirm('Profil „'+p.name+'“ wirklich löschen? Das lässt sich nicht rückgängig machen.')) return;
    b.disabled=true;
    rpc('trainer_delete',{p_pw:TPW,p_id:p.id}).then(function(){TSEL=null;return trainerLoad(TPW);}).then(function(){toast('Profil gelöscht');})
      .catch(function(err){b.disabled=false;toast(err.server?err.message:'Löschen hat nicht geklappt. Bist du online?',1);});
    return;
  }
  /* Spieler: Ansicht und Vergleich */
  if(d.tlogall){ TLOGALL=TLOGALL===d.tlogall?null:d.tlogall; renderTrainer(); return; }
  if(d.gotab){ switchTab(d.gotab); return; }
  if(d.gochnew){ CHED={type:'count',unit:'',text:'',title:'',from:today(),to:today()}; switchTab('challenge'); return; }
  if(d.tview){NAVFX=d.tview==='vergleich'?'fwd':'back'; TVIEW=d.tview; renderTrainer(); return;}
  if(d.vsort){ if(VSORT.k===d.vsort) VSORT.dir=-VSORT.dir; else {VSORT.k=d.vsort; VSORT.dir=+d.vdef;} renderTrainer(); return; }
  /* Challenge */
  if(d.chnew){var fd=nextFreeDay(); CHED={type:'count',unit:'',text:'',from:fd,to:fd}; NAVFX='fwd'; renderTrainer(); var ct=document.getElementById('ch-text'); if(ct) ct.focus(); return;}
  if(d.chtype){chReadEd(); if(CHED.type!==d.chtype) CHED.goal=null; CHED.type=d.chtype; renderTrainer(); return;}
  if(d.chgoal){ var gc=chList().filter(function(x){return x.id===d.chgoal;})[0], gi=document.getElementById('chg-'+d.chgoal); if(!gc||!gi) return; var gv=parseInt(gi.value,10);
    if(gc.type==='time'){ var gp=String(gi.value).split(':'); gv=gp.length>1?(parseInt(gp[0],10)||0)*60+(parseInt(gp[1],10)||0):parseInt(gp[0],10); }
    if(isNaN(gv)||gv<0){toast(gc.type==='time'?'Bitte eine Zeit eintragen, z. B. 2:30.':'Bitte eine Zahl eintragen.',1);return;}
    b.classList.add('busy'); saveContent(function(c){(c.challenges||[]).forEach(function(x){if(x.id===gc.id) x.goal=gv;});},'Ziel gespeichert'); return; }
  if(d.chcancel){CHED=null; NAVFX='back'; renderTrainer(); return;}
  if(d.chopen){CHOPEN=CHOPEN===d.chopen?null:d.chopen; renderTrainer(); return;}
  if(d.chput){chReadEd(); var ce={id:CHED.id||newId('c'),title:escT(CHED.title),text:escT(CHED.text),type:CHED.type==='time'?'time':'count',unit:CHED.type==='time'?'':escT(CHED.unit),from:CHED.from||today()}; ce.to=ce.from; if(typeof CHED.goal==='number') ce.goal=CHED.goal;
    if(!ce.text){toast('Bitte schreib die Aufgabe hinein.',1);return;}
    var clash=chList().filter(function(x){return x.id!==ce.id&&x.from===ce.from;})[0];
    if(clash){toast('Am '+fmtD(ce.from)+' gibt es schon eine Challenge ('+(clash.title||'ohne Namen')+'). Pro Tag geht nur eine.',1);return;}
    b.classList.add('busy'); var isNew=!CHED.id;
    saveContent(function(c){var L=Array.isArray(c.challenges)?c.challenges:[]; var i=-1; L.forEach(function(x,k){if(x.id===ce.id)i=k;}); if(i>=0) L[i]=ce; else L.push(ce); c.challenges=L;},isNew?'Challenge veröffentlicht':'Challenge gespeichert').then(function(ok){if(ok){CHED=null; renderTrainer();}});
    return;}
  if(d.chmenu){var mc=chList().filter(function(x){return x.id===d.chmenu;})[0]; if(!mc) return;
    openSheet('<h3 class="sh-t">'+(mc.title||'Challenge')+'</h3><p class="note" style="margin:-6px 0 12px">'+mc.text.slice(0,90)+'</p><div class="menu"><button data-tp="chedt='+mc.id+'"><span>'+IC.edit+'</span>Bearbeiten</button><button data-tp="chdup='+mc.id+'"><span>'+IC.copy+'</span>Für einen anderen Tag kopieren</button><button data-tp="chdel='+mc.id+'"><span style="color:var(--bad-t)">'+IC.x+'</span>Löschen</button></div><button class="btn" style="width:100%;margin-top:12px" data-sclose="1">Schließen</button>');
    return;}
  if(d.chdup){var uc=chList().filter(function(x){return x.id===d.chdup;})[0]; if(uc){ var nc=clone(uc); delete nc.id; nc.from=nc.to=nextFreeDay(); delete nc.goal; if(typeof uc.goal==='number') nc.goal=uc.goal; CHED=nc; NAVFX='fwd'; renderTrainer(); window.scrollTo(0,0); toast('Kopie für '+fmtD(nc.from)+'. Tag bei Bedarf ändern.'); } return;}
  if(d.chedt){var ec=chList().filter(function(x){return x.id===d.chedt;})[0]; if(ec){CHED=clone(ec); NAVFX='fwd'; renderTrainer(); window.scrollTo(0,0);} return;}
  if(d.chdel){var dc=chList().filter(function(x){return x.id===d.chdel;})[0]; if(!dc) return;
    askSheet('Challenge löschen?','Die Ergebnisse der Spieler werden dann nicht mehr angezeigt.','Löschen','Behalten',function(){saveContent(function(c){c.challenges=(Array.isArray(c.challenges)?c.challenges:[]).filter(function(x){return x.id!==dc.id;});},'Challenge gelöscht');});
    return;}
  /* Einheiten-Liste */
  if(d.sclaude){SHARE=SHARE===d.sclaude?null:d.sclaude; renderTrainer(); if(SHARE){copyText(claudeText(SHARE),'Kopiert – jetzt in einen Claude-Chat einfügen'); var ta=document.getElementById('share-'+SHARE); if(ta) ta.scrollIntoView({block:'center',behavior:'smooth'});} return;}
  if(d.scopy){var ta2=document.getElementById('share-'+d.scopy); if(ta2){ta2.focus();ta2.select();} copyText(claudeText(d.scopy),'Kopiert – jetzt in einen Claude-Chat einfügen'); return;}
  if(d.sclose){SHARE=null; renderTrainer(); return;}
  if(d.smenu){var mi=+d.smenu, ml=sessAll(), ms=ml[mi]; if(!ms) return;
    openSheet('<h3 class="sh-t">'+ms.name+'</h3><div class="menu">'+
      '<button data-tp="sclaude='+ms.id+'"><span>'+IC.spark+'</span>Mit Claude ändern</button>'+
      '<button data-tp="sdup='+ms.id+'"><span>'+IC.copy+'</span>Kopie anlegen</button>'+
      (mi>0?'<button data-tp="sup='+mi+'"><span>'+IC.up+'</span>Nach oben schieben</button>':'')+
      (mi<ml.length-1?'<button data-tp="sdown='+mi+'"><span>'+IC.down+'</span>Nach unten schieben</button>':'')+
      '</div><button class="btn" style="width:100%;margin-top:12px" data-sclose="1">Schließen</button>');
    return;}
  if(d.sedit){openSess(d.sedit);return;}
  if(d.svis){ var on=b.getAttribute('aria-checked')!=='true'; b.setAttribute('aria-checked',String(on)); b.disabled=true;
    saveContent(function(c){c.sessions=baseSess(c); c.sessions.forEach(function(x){ if(x.id===d.svis) x.active=on; });}, on?'Einheit ist jetzt für Spieler sichtbar':'Einheit ist ausgeblendet'); return; }
  if(d.sdup){openSess(d.sdup,true);return;}
  if(d.snew){openSess(null);return;}
  if(d.xsnew){openSess(null,false,true);return;}
  if(d.sup||d.sdown){var i=+(d.sup||d.sdown),dir=d.sup?-1:1; b.disabled=true; saveContent(function(c){c.sessions=baseSess(c);move(c.sessions,i,dir);},'Reihenfolge gespeichert');return;}
  if(d.sreset){if(!confirm('Alle Einheiten auf den Ursprungsplan zurücksetzen? Eigene Einheiten sind danach weg, eigene Übungen bleiben erhalten.')) return; saveContent(function(c){delete c.sessions;},'Ursprungsplan wiederhergestellt');return;}
  /* Übungen-Liste */
  if(d.xedit){openEx(d.xedit);return;}
  if(d.xnew){openEx(null);return;}
  /* Team */
  if(d.ampmode){ var mv=d.ampmode; if(mv===ampMode()) return; b.disabled=true; saveContent(function(c){ if(mv==='on') delete c.ampMode; else c.ampMode=mv; },({on:'Ampel ist an',hint:'Ampel gibt nur noch Hinweise',off:'Ampel ist aus'})[mv]); return; }
  if(d.news||d.newsclr){var nt=d.newsclr?'':document.getElementById('news').value.trim(); b.disabled=true; saveContent(function(c){if(nt) c.news={text:esc(nt),d:today()}; else delete c.news;},nt?'Hinweis gespeichert':'Hinweis entfernt');return;}
  if(d.impcheck){var itx=document.getElementById('imp-text').value; try{IMP=parseImport(itx,false);IMP.txt=itx;}catch(err){IMP={err:err.message};} document.getElementById('imp-res').innerHTML=impResHTML(); return;}
  if(d.impgo&&IMP&&!IMP.err){var I=IMP; b.disabled=true; IMP=null;
    var hasC=I.ses.length||Object.keys(I.exs).length||I.chs.length||I.chDel.length||I.news!==undefined||I.amp;
    var step=hasC?saveContent(function(c){ if(Object.keys(I.exs).length) c.exercises=Object.assign(c.exercises||{},I.exs); if(I.ses.length){var arr3=baseSess(c); I.ses.forEach(function(ns){var k=-1; arr3.forEach(function(x,q){if(x.id===ns.id)k=q;}); if(k>=0) arr3[k]=ns; else arr3.push(ns);}); c.sessions=arr3;}
        if(I.chs.length||I.chDel.length){ var L=(Array.isArray(c.challenges)?c.challenges:[]).filter(function(x){return I.chDel.indexOf(x.id)<0;});
          I.chs.forEach(function(nc){ var o=clone(nc); delete o._neu; var k=-1; L.forEach(function(x,q){if(x.id===o.id)k=q;}); L=L.filter(function(x,q){return q===k||x.from!==o.from;}); k=-1; L.forEach(function(x,q){if(x.id===o.id)k=q;}); if(k>=0) L[k]=o; else L.push(o); }); c.challenges=L; }
        if(I.news!==undefined){ if(I.news) c.news={text:esc(I.news),d:today()}; else delete c.news; }
        if(I.amp){ if(I.amp==='on') delete c.ampMode; else c.ampMode=I.amp; }
      },I.rep.length||I.upd.length||I.chs.some(function(x){return !x._neu;})?'Importiert und ersetzt':'Importiert'):Promise.resolve(true);
    step.then(function(ok){ if(!ok) return false; var bad=[];
      return I.pl.reduce(function(pr,r){ return pr.then(function(){ var patch={}; if(Object.keys(r.levels).length){patch.levels=r.levels; patch.lt=Date.now();} if(r.note!==undefined){patch.note=esc(r.note); patch.nt=Date.now();}
          var cc=Object.assign({},r.p.coach||{},patch); return rpc('trainer_coach',{p_pw:TPW,p_id:r.p.id,p_coach:cc}).then(function(){r.p.coach=cc;}).catch(function(){bad.push(r.p.name);}); }); },Promise.resolve())
        .then(function(){ if(I.pl.length) toast(bad.length?'Nicht gespeichert bei: '+bad.join(', '):(hasC?'Importiert, auch bei '+I.pl.length+' Spieler'+(I.pl.length>1?'n':''):'Bei '+I.pl.length+' Spieler'+(I.pl.length>1?'n':'')+' übernommen'),bad.length?1:0); return true; });
    }).then(function(ok){ if(ok){ IMP=null; TTAB=I.ses.length?'einheiten':Object.keys(I.exs).length?'uebungen':(I.chs.length||I.chDel.length)?'challenge':I.pl.length&&!hasC?'spieler':TTAB; renderTrainer(); window.scrollTo(0,0);} else { b.disabled=false; } });
    return;}
  if(d.expdl){var blob=new Blob([JSON.stringify(exportObj(),null,2)],{type:'application/json'}),a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='athletik-u15-'+today()+'.json'; document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500); return;}
  if(d.expcp){var tx2=JSON.stringify(exportObj(),null,2); (navigator.clipboard?navigator.clipboard.writeText(tx2):Promise.reject()).then(function(){toast('Kopiert – jetzt im Claude-Chat einfügen');}).catch(function(){toast('Kopieren ging nicht. Nimm „Als Datei sichern“.',1);}); return;}
  if(d.tpw){
    var nw=document.getElementById('t-new').value, m=document.getElementById('tpw-msg');
    if(nw.length<8){msgEl(m,'Mindestens 8 Zeichen.',1);return;}
    b.disabled=true;
    rpc('trainer_set_password',{p_pw:TPW,p_new:nw}).then(function(){TPW=nw;try{sessionStorage.setItem('kst-tpw',nw);}catch(x){} b.disabled=false; document.getElementById('t-new').value=''; msgEl(m,'Passwort geändert. Gib es an die anderen Trainer weiter.');})
      .catch(function(err){b.disabled=false;msgEl(m,err.server?err.message:'Keine Internetverbindung.',1);});
    return;
  }
  /* Editor */
  if(!d.ed||!ED) return;
  var o=ED.obj, i2=+d.i;
  switch(d.ed){
    case 'cancel': var leave=function(){ dropEdit(); NAVFX='back'; renderTrainer(); window.scrollTo(0,0); }; if(ED.dirty) askSheet('Änderungen verwerfen?','Was du hier geändert hast, wird nicht gespeichert.','Verwerfen','Weiter bearbeiten',leave); else leave(); return;
    case 'tbon': o.tb=o.tb||{work:'20',rest:'10',rounds:'4',pause:'30'}; break;
    case 'tboff': delete o.tb; break;
    case 'stup': move(o.steps,i2,-1); break;
    case 'stdown': move(o.steps,i2,1); break;
    case 'stdel': o.steps.splice(i2,1); break;
    case 'addex': o.steps.push({ex:usedEx()[0]||Object.keys(EX)[0],min:'3'}); break;
    case 'addtxt': o.steps.push({nm:'',ds:'',min:'2'}); break;
    case 'zup': move(o.stufen,i2,-1); break;
    case 'zdown': move(o.stufen,i2,1); break;
    case 'zdel': if(o.stufen.length<2){toast('Ein Level braucht jede Übung.',1);return;} o.stufen.splice(i2,1); break;
    case 'zadd': var lz=o.stufen[o.stufen.length-1]||[]; o.stufen.push(['',lz[1]||'','','',lz[4]||'']); break;
    case 'imgdel': o.img.splice(i2,1); break;
    case 'imgcrop': recropPhoto(i2); return;
    case 'viddel': delete o.vid; break;
    case 'restore': if(!confirm('Alle Änderungen an dieser Übung verwerfen und das Original wiederherstellen? Hochgeladene Fotos werden entfernt.')) return;
      var rid=ED.id, rimg=ED.origImg; saveContent(function(c){if(c.exercises) delete c.exercises[rid];},'Original wiederhergestellt').then(function(ok){if(ok) rimg.forEach(function(m){rpc('trainer_media_delete',{p_pw:TPW,p_id:m}).catch(function(){});});}); return;
    case 'delete':
      if(ED.kind==='ex'){
        var did=ED.id, uses=sessAll().filter(function(s){return s.steps.some(function(st){return st.ex===did;});});
        if(uses.length){alert('Die Übung steckt noch in: '+uses.map(function(s){return unesc(s.name);}).join(', ')+'. Nimm sie dort zuerst raus.');return;}
        if(!confirm('Übung „'+unesc(EX[did].name)+'“ löschen?')) return;
        var dimg=ED.origImg.concat(ED.uploaded);
        saveContent(function(c){if(c.exercises) delete c.exercises[did];},'Übung gelöscht').then(function(ok){if(ok) dimg.forEach(function(m){rpc('trainer_media_delete',{p_pw:TPW,p_id:m}).catch(function(){});});});
      } else {
        var sid=o.id; if(!confirm('Einheit „'+o.name+'“ löschen? Einträge im Logbuch der Spieler bleiben erhalten.')) return;
        saveContent(function(c){c.sessions=baseSess(c).filter(function(s){return s.id!==sid;});},'Einheit gelöscht');
      }
      return;
    case 'save':
      if(ED.kind==='ex'){
        var ce=cleanEx(o,ED.id); if(!ce.name){toast('Bitte gib der Übung einen Namen.',1);return;}
        if(!ce.stufen.length){toast('Mindestens ein Level braucht Variante und Dosierung.',1);return;}
        var xid=ED.id||newExId(unesc(ce.name)), keepM=ce.img.concat(ce.vid?[ce.vid]:[]), gone=ED.origImg.filter(function(m){return keepM.indexOf(m)<0;}).concat(ED.uploaded.filter(function(m){return keepM.indexOf(m)<0&&ED.origImg.indexOf(m)<0;}));
        var fresh=ED.isNew;
        saveContent(function(c){c.exercises=c.exercises||{}; c.exercises[xid]=ce;},fresh?'Übung angelegt – jetzt in eine Einheit aufnehmen':'Übung gespeichert')
          .then(function(ok){if(ok) gone.forEach(function(m){rpc('trainer_media_delete',{p_pw:TPW,p_id:m}).catch(function(){});});});
      } else {
        var cs=cleanSess(o); if(!cs.name){toast('Bitte gib der Einheit einen Namen.',1);return;}
        if(!cs.steps.length){toast('Die Einheit braucht mindestens einen Schritt.',1);return;}
        saveContent(function(c){var a=baseSess(c),k=-1; a.forEach(function(s,j){if(s.id===cs.id)k=j;}); if(k>=0) a[k]=cs; else a.push(cs); c.sessions=a;},'Einheit gespeichert');
      }
      return;
    default: return;
  }
  ED.dirty=true; renderTrainer();
});

/* =========================================================
   SPIELER-ANSICHT (Heute, Plan, Übungen, Logbuch)
   ========================================================= */
function STU(id){return EX[id].stufen.filter(function(z){return !z[4]||S.eq[z[4]];});}
function STEPS(s){return s.steps.filter(function(st){return (!st.focus||st.focus===S.focus)&&(!st.ex||(EX[st.ex]&&(!EX[st.ex].req||S.eq[EX[st.ex].req])));});}
function lvl(id){var n=S.levels[id]||1; return Math.min(Math.max(n,1),STU(id).length);}
function lastKg(ex){for(var i=S.log.length-1;i>=0;i--){var it=(S.log[i].items||[]).filter(function(x){return x.ex===ex&&x.kg;})[0]; if(it) return it.kg;} return '';}
var EQN={kh:'Kurzhanteln',band:'Gummiband'};
var FOCN={basis:'Kraft & Stabilität',explo:'Explosivität'};
function syncFocusNames(){}
function eqHTML(){return ['kh','band'].map(function(k){return '<div class="eqrow"><span>'+EQN[k]+'</span><div class="seg" style="margin:0"><button data-eq="'+k+'|1" aria-pressed="'+(S.eq[k]===true)+'">ja</button><button data-eq="'+k+'|0" aria-pressed="'+(S.eq[k]!==true)+'">nein</button></div></div>';}).join('')+(S.eq.kh?'<p class="note">Kurzhanteln: leicht starten, Technik vor Gewicht.</p>':'')+(S.eq.band?'<p class="note">Band nur an festem Geländer oder Pfosten, nie an Türklinken.</p>':'');}
function setSummaryUnused(){var e=['kh','band'].filter(function(k){return S.eq[k];}).map(function(k){return EQN[k];}); document.getElementById('set-sum').innerHTML='<span>Equipment <small class="note" style="font-weight:400">· '+(e.length?e.join(', '):'ohne')+'</small></span>';}
function today(){var d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10);}
function fmtD(s){var p=String(s).split('-');return p[2]+'.'+p[1]+'.'+p[0];}
function AR(){return AREAS.basis;}

function renderNotes(){
  var n=CONTENT.news, h='';
  if(n&&n.text) h+='<div class="card note-team"><p class="q">Hinweis vom Trainer'+(n.d?' <small class="note" style="font-weight:400">· '+fmtD(n.d)+'</small>':'')+'</p><p>'+nl2br(n.text)+'</p></div>';
  document.getElementById('notes').innerHTML=h;
}

/* ---------- Tages-Challenge ---------- */
function chList(){return Array.isArray(CONTENT.challenges)?CONTENT.challenges:[];}
/* Jede Challenge gilt genau einen Tag (from). Pro Tag gibt es höchstens eine. */
function chActive(){var t=today(); return chList().filter(function(c){return c.from===t;});}
function chOn(day){return chList().filter(function(c){return c.from===day;})[0]||null;}
function nextFreeDay(){ var d=new Date(); for(var k=0;k<400;k++){ var key=ymd(d); if(!chOn(key)) return key; d.setDate(d.getDate()+1);} return today(); }
function chVal(c,v){ if(v==null||v==='') return '–'; return c.type==='time'?fmtT(v):String(v); }
function chFmt(c,v){ if(v==null||v==='') return '–'; return c.type==='time'?fmtT(v)+' min':(v+(c.unit?' '+c.unit:'')); }
/* Ziel erreicht? Anzahl: mindestens das Ziel. Zeit: höchstens das Ziel (schneller ist besser). null = noch kein Ziel */
function wdD(d){ var x=new Date(d+'T12:00:00'); return ['So','Mo','Di','Mi','Do','Fr','Sa'][x.getDay()]+', '+fmtD(d).slice(0,6); }
function chMet(c,v){ if(typeof c.goal!=='number'||typeof v!=='number') return null; return c.type==='time'?v<=c.goal:v>=c.goal; }
function chGoalTxt(c){ return typeof c.goal==='number'?chFmt(c,c.goal):''; }
/* Ergebnisse von früheren Tagen, die der Spieler noch nicht gesehen hat */
function chNews(){ var t=today(); return chList().filter(function(c){ var r=S.ch&&S.ch[c.id]; return r&&r.d<t&&!r.seen&&chMet(c,r.v)!==null; }); }
function chCmp(c){return function(a,b){return c.type==='time'?a.v-b.v:b.v-a.v;};}
function chOpen(){return chActive().filter(function(c){return !(S.ch&&S.ch[c.id]);}).length;}
var CHEDIT=null;
function chInputHTML(c,v){
  if(c.type==='time'){var m=v?Math.floor(v/60):'',sc=v?('0'+(v%60)).slice(-2):'';
    return '<div class="ch-time"><label><input type="number" min="0" max="300" inputmode="numeric" pattern="[0-9]*" id="chm-'+c.id+'" value="'+m+'" placeholder="0"><span>Min</span></label><b class="ch-sep" aria-hidden="true">:</b><label><input type="number" min="0" max="59" inputmode="numeric" pattern="[0-9]*" id="chs-'+c.id+'" value="'+sc+'" placeholder="00"><span>Sek</span></label></div>'+
      '<button class="btn primary ch-go" data-chsave="'+c.id+'">Eintragen</button>';}
  return '<div class="ch-count"><button class="ch-step" data-chstep="-1" data-chid="'+c.id+'" aria-label="Eins weniger">'+IC.minus+'</button><label class="ch-num"><input type="number" min="0" max="99999" inputmode="numeric" pattern="[0-9]*" id="chv-'+c.id+'" value="'+(v==null?'':v)+'" placeholder="0" aria-label="'+(c.unit||'Anzahl')+'"><span>'+(c.unit||'Anzahl')+'</span></label><button class="ch-step" data-chstep="1" data-chid="'+c.id+'" aria-label="Eins mehr">'+IC.plus+'</button></div>'+
    '<button class="btn primary ch-go" data-chsave="'+c.id+'">Eintragen</button>';
}
function renderChallenge(){
  var el=document.getElementById('chall'); if(!el) return; var L=chActive(), h='';
  chNews().forEach(function(c){ var r=S.ch[c.id], ok=chMet(c,r.v);
    h+='<div class="card chres '+(ok?'ok':'no')+'"><span class="chr-i" aria-hidden="true">'+(ok?IC.check:'–')+'</span><div class="chr-t"><span class="kick">'+(c.title||'Challenge')+' · '+fmtD(r.d).slice(0,6)+'</span><b>'+(ok?'Geschafft! Ziel erreicht.':'Diesmal nicht geschafft.')+'</b>'+
      '<span>Ziel: '+chGoalTxt(c)+' · Du: '+chFmt(c,r.v)+'</span>'+(ok?'':'<span>Beim nächsten Mal klappt es. Dranbleiben!</span>')+'</div><button class="btn sm" data-chseen="'+c.id+'">OK</button></div>'; });
  L.forEach(function(c){var r=S.ch&&S.ch[c.id];
    if(!r) return; /* offene Challenges stehen hinter dem orangen Blitz-Knopf */
    if(r&&CHEDIT!==c.id){ var later=r.d===today()||chMet(c,r.v)===null;
      h+='<div class="card chall done"><span class="ch-ok" aria-hidden="true">'+IC.check+'</span><div class="ch-dt"><b>Eingetragen: '+chFmt(c,r.v)+'</b><span>'+(later?'Ob du das Ziel geschafft hast, siehst du morgen hier.':(chMet(c,r.v)?'Ziel geschafft ✓':'Ziel diesmal nicht geschafft'))+'</span></div><button class="lnk" data-chedit="'+c.id+'">Ändern</button></div>'; return; }
    h+='<div class="card chall"><div class="ch-band" aria-hidden="true"></div><div class="ch-top"><span class="kick">Tages-Challenge</span>'+(r?'':'<b class="ch-bang" aria-hidden="true">!</b>')+'</div>'+
      (c.title?'<h3 class="ch-title">'+c.title+'</h3>':'')+'<p class="ch-text'+(c.title?' sub':'')+'">'+nl2br(c.text)+'</p>'+
      (CHEDIT===c.id?chInputHTML(c,r&&r.v)+'<p class="note" style="margin:8px 0 0">'+(c.type==='time'?'Trag ein, wie lange du gebraucht hast.':'Trag ein, wie viele du geschafft hast.')+' Morgen siehst du hier, ob du das Ziel geschafft hast.'+(MODE==='parent'?' In der Vorschau wird nichts gespeichert.':'')+'</p>'
        :'<button class="btn ch-go" data-chedit="'+c.id+'">Ergebnis eintragen</button>')+'</div>';
  });
  el.innerHTML=h;
  var tab=document.querySelector('#pnav [data-v=training]'); if(tab) tab.classList.toggle('badge',chOpen()>0||chNews().length>0);
  renderChFab();
}
/* Blitz-Knopf unten rechts. Offene Challenge: leuchtet und lebt. Erledigt: steht ruhig da.
   Ein Tipp öffnet die heutige Challenge und den Kalender mit allen bisherigen Challenges. */
function renderChFab(){
  var f=document.getElementById('chfab'); if(!f) return;
  var pl=MODE==='player'||MODE==='parent', n=pl?chOpen():0, any=pl&&chList().some(function(c){return c.from<=today();});
  if(!any||RUN){ f.hidden=true; f.classList.remove('in'); return; }
  var was=f.hidden, wasLive=f.classList.contains('live'); f.hidden=false;
  f.classList.toggle('live',n>0); f.classList.toggle('calm',n===0);
  f.querySelector('.cf-n').textContent=n>1?n:''; f.classList.toggle('many',n>1);
  f.setAttribute('aria-label',n>1?n+' Challenges offen':n===1?'Challenge offen':'Tages-Challenges ansehen');
  if(was||(n>0&&!wasLive)){ f.classList.remove('in'); void f.offsetWidth; f.classList.add('in'); }
}
/* Kalender wie bei chess.com: Haken = geschafft, Kreuz = nicht geschafft oder verpasst, Punkt = eingetragen, wartet auf das Ergebnis */
var CHCAL=null;
function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function dayState(day){
  /* Zukunft verrät nichts. Vergangen ohne Eintrag = nicht geschafft. Eingetragen, aber noch nicht bewertet = Sanduhr. */
  var t=today(); if(day>t) return null; var c=chOn(day); if(!c) return null;
  var r=S.ch&&S.ch[c.id], k;
  if(day===t) k=r?'wait':'open';
  else if(!r) k='no';
  else { var m=chMet(c,r.v); k=m===true?'ok':m===false?'no':'wait'; }
  return {st:k,c:c,r:r,res:[{c:c,k:k,r:r}]};
}
/* Kalender wie bei chess.com: Monate untereinander, jede Woche eine Reihe Kästchen mit der Zahl darunter.
   Grün mit Haken = geschafft, rot mit Kreuz = nicht geschafft oder verpasst, orange umrandet = heute,
   grau = keine Challenge. Ein Tipp auf einen Tag zeigt darunter die Challenge dieses Tages. */
var MN=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
var CHVIEW=null;
/* Kalender: 3 Monate zurück bis 3 Monate voraus. Beim Öffnen steht der heutige Tag in der Mitte. */
function monthHTML(y,m,t){
  var first=new Date(y,m,1), days=new Date(y,m+1,0).getDate(), off=(first.getDay()+6)%7;
  var h='<div class="cm"><h4 class="cm-h">'+MN[m]+' '+y+'</h4><div class="cm-g">'+['Mo','Di','Mi','Do','Fr','Sa','So'].map(function(x){return '<span class="wd">'+x+'</span>';}).join('');
  for(var i=0;i<off;i++) h+='<span></span>';
  for(var dd=1;dd<=days;dd++){ var key=ymd(new Date(y,m,dd)), ds=dayState(key), st=ds?ds.st:'nil', icon='';
    if(st==='ok') icon=IC.check; else if(st==='no') icon=IC.x; else if(st==='wait') icon=IC.hourglass;
    h+='<button class="cd s-'+st+(key===t?' today':'')+(CHCAL&&key===CHCAL.sel?' sel':'')+(key>t?' fut':'')+'" data-chday="'+key+'" aria-label="'+dd+'. '+MN[m]+(ds?', '+({ok:'geschafft',no:'nicht geschafft',wait:'eingetragen, Ergebnis morgen',open:'Challenge offen'})[st]:'')+'"><span class="cbox">'+icon+'</span><span class="cn">'+dd+'</span></button>'; }
  return h+'</div></div>';
}
function chStreak(){ var n=0, d=new Date(), t=today(); for(var k=0;k<400;k++){ var key=ymd(d), ds=dayState(key);
    if(ds){ if(ds.st==='ok') n++; else if(!(key===t)) { if(ds.st==='no') break; } } d.setDate(d.getDate()-1); } return n; }
function chCalHTML(){
  var t=today(), now=new Date(), y=now.getFullYear(), m=now.getMonth()-3, h='<div class="ccal2">';
  for(var k=0;k<7;k++){ var dt=new Date(y,m+k,1); h+=monthHTML(dt.getFullYear(),dt.getMonth(),t); }
  return h+'</div>';
}
/* Kurzinfo zum angetippten Tag. Die ganze Challenge gibt es erst nach „Los“. */
function chDayHTML(day){
  var t=today(), lab=(day===t?'Heute':wdD(day));
  if(day>t) return '<p class="kick">'+lab+'</p><p class="cdi">Die Challenge für diesen Tag siehst du erst am Tag selbst.</p>';
  var ds=dayState(day);
  if(!ds) return '<p class="kick">'+lab+'</p><p class="cdi">'+(day===t?'Heute gibt es keine Challenge.':'An diesem Tag gab es keine Challenge.')+'</p>';
  var c=ds.c, r=ds.r, ti='<b class="cdt">'+(c.title||'Tages-Challenge')+'</b>';
  if(ds.st==='open') return '<p class="kick">'+lab+'</p>'+ti+'<p class="cdi">'+esc(unesc(c.text)).slice(0,90)+(c.text.length>90?' …':'')+'</p><button class="btn primary cdgo" data-chgo="'+c.id+'">'+IC.bolt+'Los geht’s</button>';
  if(ds.st==='wait') return '<p class="kick">'+lab+'</p>'+ti+'<p class="cdi cd-wait">'+IC.hourglass+'<span>Eingetragen: '+chFmt(c,r.v)+'. Ob du die Challenge geschafft hast, erfährst du '+(day===t?'morgen':'bald')+'.</span></p>'+(day===t?'<button class="btn cdgo" data-chgo="'+c.id+'">Ansehen oder ändern</button>':'');
  if(ds.st==='ok') return '<p class="kick">'+lab+'</p>'+ti+'<p class="cdi cd-ok">'+IC.check+'<span>Geschafft · Du: '+chFmt(c,r.v)+(typeof c.goal==='number'?' · Ziel: '+chGoalTxt(c):'')+'</span></p>';
  return '<p class="kick">'+lab+'</p>'+ti+'<p class="cdi cd-no">'+IC.x+'<span>'+(r?'Nicht geschafft · Du: '+chFmt(c,r.v)+(typeof c.goal==='number'?' · Ziel: '+chGoalTxt(c):''):'Nicht mitgemacht, zählt als nicht geschafft')+'</span></p>';
}
/* Die ganze Challenge, nach „Los“: nur noch sie im Fenster */
function chFullHTML(c){
  var r=S.ch&&S.ch[c.id];
  return '<div id="chsheet" class="chfull"><button class="lnk chback" data-chback="1">'+IC.back+'Kalender</button>'+
    '<div class="chf-hero"><span class="chs-bolt big" aria-hidden="true">'+IC.bolt+'</span><p class="kick">Tages-Challenge · heute</p><h2 class="chf-t">'+(c.title||'Tages-Challenge')+'</h2></div>'+
    '<p class="chf-text">'+nl2br(c.text)+'</p>'+
    '<ul class="chf-info"><li><b>So trägst du ein</b><span>'+(c.type==='time'?'Deine Zeit in Minuten und Sekunden. Schneller ist besser.':'Wie viele '+(c.unit||'Wiederholungen')+' du geschafft hast. Mehr ist besser.')+'</span></li>'+
    '<li><b>Nur heute</b><span>Die Challenge gilt nur heute. Wer nicht mitmacht, hat sie nicht geschafft.</span></li>'+
    '<li><b>Ergebnis</b><span>Morgen siehst du im Kalender, ob du das Ziel geschafft hast.</span></li></ul>'+
    (r?'<p class="cdi cd-wait" style="margin:0 0 10px">'+IC.hourglass+'<span>Schon eingetragen: '+chFmt(c,r.v)+'. Du kannst es bis heute Abend ändern.</span></p>':'')+
    chInputHTML(c,r&&r.v)+(MODE==='parent'?'<p class="note" style="margin:8px 0 0">In der Vorschau wird nichts gespeichert.</p>':'')+'</div>';
}
function chSheetHTML(){
  if(CHVIEW){ var cv=chList().filter(function(x){return x.id===CHVIEW;})[0]; if(cv&&cv.from===today()) return chFullHTML(cv); CHVIEW=null; }
  var k=chStreak();
  return '<div id="chsheet"><div class="chs-top"><span class="chs-bolt" aria-hidden="true">'+IC.bolt+'</span><h3 class="sh-t" style="margin:0">Challenges</h3>'+(k?'<span class="chs-streak">'+IC.check+k+' geschafft in Folge</span>':'')+'</div>'+
    chCalHTML()+'<div class="chs-day'+(CHCAL&&CHCAL.sel?'':' hint')+'">'+(CHCAL&&CHCAL.sel?chDayHTML(CHCAL.sel):'<p class="cdi">Tippe auf einen Tag.</p>')+'</div></div>';
}
function chScrollToday(){ var c=document.querySelector('#chsheet .ccal2'), d=c&&c.querySelector('.cd.today'); if(d) c.scrollTop=d.offsetTop-c.offsetTop-c.clientHeight/2+d.offsetHeight/2; }
function openChSheet(keep){
  if(document.getElementById('chsheet')){ var sc=document.querySelector('#chsheet .ccal2'), top=sc?sc.scrollTop:null; setSheet(chSheetHTML()); var n2=document.querySelector('#chsheet .ccal2'); if(n2&&top!=null) n2.scrollTop=top; else if(n2) chScrollToday(); return; }
  CHCAL={sel:null}; CHVIEW=null; openSheet(chSheetHTML(),{onClose:function(){ CHEDIT=null; CHVIEW=null; }}); chScrollToday(); if(navigator.vibrate) navigator.vibrate(10); }
function chClick(e){
  var b=e.target.closest('button'); if(!b) return; var d=b.dataset;
  if(d.chseen){ if(S.ch&&S.ch[d.chseen]){ S.ch[d.chseen].seen=1; if(MODE!=='parent') save(); } renderChallenge(); return; }
  if(d.chedit){CHEDIT=d.chedit; if(!document.getElementById('chsheet')) openChSheet(); CHVIEW=d.chedit; setSheet(chSheetHTML()); return;}
  if(d.chcal){ var nm=CHCAL.m+(+d.chcal), ny=CHCAL.y; if(nm<0){nm=11;ny--;} if(nm>11){nm=0;ny++;} CHCAL.m=nm; CHCAL.y=ny; setSheet(chSheetHTML()); return; }
  if(d.chday){ CHCAL.sel=d.chday; var dy=document.querySelector('#chsheet .chs-day'); if(dy){ dy.className='chs-day pop'; dy.innerHTML=chDayHTML(d.chday); }
    [].forEach.call(document.querySelectorAll('#chsheet .cd.sel'),function(x){x.classList.remove('sel');}); b.classList.add('sel'); if(navigator.vibrate) navigator.vibrate(6); return; }
  if(d.chgo){ CHVIEW=d.chgo; var pn=document.querySelector('#sheet .panel'); setSheet(chSheetHTML()); if(pn) pn.scrollTop=0; return; }
  if(d.chback){ CHVIEW=null; CHEDIT=null; setSheet(chSheetHTML()); chScrollToday(); return; }
  if(d.chstep){ var inp=document.getElementById('chv-'+d.chid); if(!inp) return; var cur=parseInt(inp.value,10)||0; inp.value=Math.max(0,Math.min(99999,cur+(+d.chstep))); if(navigator.vibrate) navigator.vibrate(5); return; }
  if(d.chsave){
    var c=chList().filter(function(x){return x.id===d.chsave;})[0]; if(!c) return; var v;
    if(c.type==='time'){var m=parseInt(document.getElementById('chm-'+c.id).value||'0',10),sc=parseInt(document.getElementById('chs-'+c.id).value||'0',10);
      if(isNaN(m)||isNaN(sc)||sc>59||m<0||sc<0||(m===0&&sc===0)){toast('Bitte eine Zeit eintragen, z. B. 2 : 30.',1);return;} v=m*60+sc;}
    else {v=parseInt(document.getElementById('chv-'+c.id).value,10); if(isNaN(v)||v<0||v>100000){toast('Bitte eine Zahl eintragen.',1);return;}}
    S.ch=S.ch||{}; S.ch[c.id]={v:v,d:today()}; CHEDIT=null; save();
    if(document.getElementById('chsheet')){ CHVIEW=null; CHCAL={sel:today()}; setSheet(chSheetHTML()); chScrollToday(); }
    renderChallenge(); renderMyCh();
    if(navigator.vibrate) navigator.vibrate([10,40,10]); toast('Eingetragen. Morgen siehst du, ob du es geschafft hast.');
  }
}
document.getElementById('chall').addEventListener('click',chClick);
document.addEventListener('click',function(e){ if(e.target.closest('#chsheet')) chClick(e); else if(e.target.closest('#chfab')) openChSheet(); });
var MYCHALL=false;
document.getElementById('mych').addEventListener('click',function(e){ if(e.target.closest('[data-mychall]')){ MYCHALL=!MYCHALL; renderMyCh(); } });
function renderMyCh(){
  var el=document.getElementById('mych'); if(!el) return;
  var L=chList().filter(function(c){return S.ch&&S.ch[c.id];}).sort(function(a,b){return a.from<b.from?1:-1;});
  if(!L.length){el.innerHTML='<p class="empty">Noch keine Challenge eingetragen.</p>';return;}
  var CHL=L; el.innerHTML='<ul class="plist">'+L.slice(0,MYCHALL?99:3).map(function(c){return '<li><div class="mych"><span><b>'+chFmt(c,S.ch[c.id].v)+'</b><small>'+fmtD(c.from).slice(0,6)+' · '+(c.title||c.text.slice(0,60))+'</small></span>'+(function(){var r=S.ch[c.id], m=r.d<today()?chMet(c,r.v):null; return m===null?'':'<span class="mych-r '+(m?'ok':'no')+'">'+(m?'geschafft':'nicht geschafft')+'</span>';})()+'</div></li>';}).join('')+'</ul>'+(L.length>3?'<button class="lnk more-btn" data-mychall="1">'+(MYCHALL?'Weniger anzeigen':'Alle '+L.length+' Challenges anzeigen')+'</button>':'');
}

/* ---------- Schwerpunkt ---------- */
var FOCI=[['basis','Kraft'],['explo','Explosiv']];
var FOCD={basis:'Das Grundprogramm: Kraft für Beine, Rumpf und Oberkörper.',explo:'Grundprogramm plus Sprünge und explosive Liegestütze für mehr Schnellkraft.'};
function setFocusAttr(){document.documentElement.dataset.focus=(MODE==='player'||MODE==='parent')?S.focus:'basis'; renderAmpBtn(); document.body.classList.toggle('running',!!RUN&&(MODE==='player'||MODE==='parent'));}
var FOCIC={basis:'<svg viewBox="0 0 24 24"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg>',explo:'<svg viewBox="0 0 24 24"><path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12l1-8Z"/></svg>',koord:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/></svg>'};
var JUSTF=null;
function renderArea(){
  document.getElementById('area').innerHTML=FOCI.map(function(f){var on=S.focus===f[0];
    return '<button class="ftile f-'+f[0]+(on&&JUSTF===f[0]?' pop':'')+'" data-f="'+f[0]+'" aria-pressed="'+on+'"><span class="fi">'+FOCIC[f[0]]+'</span><span class="fn">'+esc(FOCN[f[0]])+'</span><span class="fc" aria-hidden="true">'+(on?IC.check:'')+'</span></button>';}).join('');
  JUSTF=null;
  document.getElementById('focusinfo').innerHTML='<b>'+esc(FOCN[S.focus])+'</b><span>'+esc(FOCD[S.focus])+'</span>';
  setFocusAttr();
}
document.getElementById('area').addEventListener('click',function(e){
  var b=e.target.closest('button[data-f]'); if(!b||b.dataset.f===S.focus) return;
  if(RUN){toast('Bitte zuerst die laufende Einheit abschließen oder abbrechen.',1);return;}
  var f=b.dataset.f, k=0; FOCI.forEach(function(x,j){if(x[0]===f)k=j;});
  [].forEach.call(document.querySelectorAll('#area button'),function(x){x.setAttribute('aria-pressed',String(x===b));});
  var r=b.getBoundingClientRect(), root=document.documentElement;
  root.style.setProperty('--vt-x',Math.round(r.left+r.width/2)+'px'); root.style.setProperty('--vt-y',Math.round(r.top+r.height/2)+'px');
  function apply(){ S.focus=f; JUSTF=f; save(); root.classList.add('focus-switching'); renderAll(); requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.remove('focus-switching');});}); }
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(document.startViewTransition&&!reduce) setTimeout(function(){document.startViewTransition(apply);},60); else apply();
  if(navigator.vibrate) navigator.vibrate(8);
});

/* ---------- Zurück-Taste des Handys ----------
   Jede geöffnete Ebene (Fenster von unten, laufende Einheit, Spieler-Details, Editor) bekommt einen
   Eintrag im Verlauf. „Zurück“ schließt dann genau diese Ebene, statt die App zu verlassen. */
var LAY=[], IGN=0, GUARD=false, GUARDT=0;
function wantLayers(){ var L=[];
  if(RUN&&(MODE==='player'||MODE==='parent')) L.push('run');
  if(MODE==='trainer'){ if(TTAB!=='spieler') L.push('ttab'); if(TSEL) L.push('tsel'); if(CHED) L.push('ched'); if(ED) L.push('ed'); }
  if(SHEET) L.push('sheet'); return L; }
function syncBack(){
  if(IGN||!window.history||!history.pushState) return;
  var W=wantLayers(), k=0; while(k<LAY.length&&k<W.length&&LAY[k]===W[k]) k++;
  var drop=LAY.length-k;
  if(drop>0){ LAY=LAY.slice(0,k); IGN++; history.go(-drop); return; }     /* Rest nach dem popstate */
  for(var i=k;i<W.length;i++){ LAY.push(W[i]); history.pushState({lay:LAY.length},'',location.href); }
}
function armGuard(){ if(GUARD||!MODE||!history.pushState||Date.now()<GUARDT) return; if(LAY.length) return; GUARD=true; history.pushState({lay:0,g:1},'',location.href); }
/* Android zählt einen Verlaufseintrag nur, wenn er nach einer echten Aktion entsteht (Loslassen, Klick, Taste).
   Beim Fingeraufsetzen angelegte Einträge überspringt die Zurück-Taste, dann schließt sich die App. */
['pointerup','click','keydown'].forEach(function(t){ document.addEventListener(t,function(){ armGuard(); },true); });
var LASTHASH=location.hash;
window.addEventListener('hashchange',function(){ LASTHASH=location.hash; });
window.addEventListener('popstate',function(e){
  if(IGN){ IGN--; LASTHASH=location.hash; syncBack(); return; }
  if(e.state==null&&location.hash!==LASTHASH){ LASTHASH=location.hash; return; }   /* Wechsel zwischen Training, Übungen und Ich */
  LASTHASH=location.hash;
  var st=e.state||{}, n=typeof st.lay==='number'?st.lay:0;
  if(!st.g&&!LAY.length&&GUARD&&n===0){ GUARD=false; GUARDT=Date.now()+2500; toast('Zum Schließen noch einmal zurück'); return; }
  var popped=LAY.slice(n).reverse(); LAY=LAY.slice(0,n);
  var tr=false, ses=false;
  popped.forEach(function(l){
    if(l==='sheet'){ var el=document.getElementById('sheet'); if(!el.hidden){ el.classList.remove('open'); el.inert=true; var cb=SHEET&&SHEET.onClose; SHEET=null; setTimeout(function(){ if(!el.classList.contains('open')){el.hidden=true; el.innerHTML='';} },230); if(cb) cb(); } }
    else if(l==='ed'){ if(ED&&ED.dirty&&!confirm('Änderungen verwerfen?')) return; dropEdit(); NAVFX='back'; tr=true; }
    else if(l==='ched'){ CHED=null; NAVFX='back'; tr=true; }
    else if(l==='tsel'){ TSEL=null; NAVFX='back'; tr=true; }
    else if(l==='ttab'){ if(TTAB!=='spieler'){ TTAB='spieler'; NAVFX='back'; tr=true; } }
    else if(l==='run'){ if(RUN) setTimeout(function(){ var b=document.querySelector('#runtop [data-abort]'); if(b) b.click(); },0); }
  });
  if(tr) renderTrainer(); if(ses) renderSessions();
  syncBack();
});
function navReset(){ if(LAY.length&&!IGN){ var k=LAY.length; LAY=[]; IGN++; history.go(-k); } }

/* ---------- Dialog-Fenster von unten (Sheet) ---------- */
var SHEET=null;
function openSheet(html,opts){
  var el=document.getElementById('sheet');
  el.innerHTML='<div class="scrim" data-sclose="1"></div><div class="panel" role="dialog" aria-modal="true"><span class="grab" aria-hidden="true"></span><div id="sheet-body">'+html+'</div></div>';
  el.hidden=false; el.inert=false; SHEET=opts||{};
  requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('open');});});
  var f=el.querySelector('[data-focus1]'); if(f) setTimeout(function(){f.focus();},80);
  syncBack();
}
function setSheet(html){var b=document.getElementById('sheet-body'); if(b) b.innerHTML=html;}
function closeSheet(){
  var el=document.getElementById('sheet'); if(el.hidden) return;
  el.classList.remove('open'); el.inert=true; var cb=SHEET&&SHEET.onClose; SHEET=null;
  setTimeout(function(){ if(!el.classList.contains('open')){el.hidden=true; el.innerHTML='';} },230);
  if(cb) cb();
  syncBack();
}
function askSheet(title,text,okLabel,cancelLabel,onOk){
  openSheet('<h3 class="sh-t">'+title+'</h3><p class="note" style="margin:6px 0 18px">'+text+'</p><div class="sheet-acts"><button class="btn" data-sclose="1" data-focus1>'+cancelLabel+'</button><button class="btn red" data-sok="1">'+okLabel+'</button></div>',{onOk:onOk});
}
document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeSheet(); });
document.getElementById('sheet').addEventListener('click',function(e){
  var b=e.target.closest('[data-sclose],[data-sok]');
  var tp=e.target.closest('[data-tp]');
  if(tp){ var kv=tp.dataset.tp.split('='); closeSheet(); var pb=document.createElement('button'); pb.hidden=true; pb.dataset[kv[0]]=kv[1]; (tp.dataset.tpRun?document.getElementById('sessions'):VT).appendChild(pb); pb.click(); if(pb.parentNode) pb.remove(); return; }
  if(b){ if(b.dataset.sok){var f=SHEET&&SHEET.onOk; if(SHEET) SHEET.onClose=null; closeSheet(); if(f) f();} else closeSheet(); return; }
  ampelClick(e);
});

/* ---------- Ampel: oben rechts, gilt eine Stunde ---------- */
var CQ=[
 {k:'next',s:'Nächstes Spiel',q:'Wann ist dein nächstes Spiel?',why:'Vor einem Spiel sollen deine Beine frisch sein.',o:[['h','heute'],['m','morgen'],['2','in 2 Tagen'],['3','in 3 Tagen oder später']]},
 {k:'last',s:'Letztes Spiel',q:'Wann hast du zuletzt ein Spiel gemacht?',why:'Nach einem Spiel brauchen die Beine ein bis zwei Tage Erholung.',o:[['h','heute'],['g','gestern'],['v','vorgestern'],['l','länger her']]},
 {k:'min',s:'Spielzeit',q:'Wie lange hast du da gespielt?',why:'Je länger du gespielt hast, desto mehr Erholung brauchst du.',o:[['a','unter 30 min'],['b','30 bis 60 min'],['c','über 60 min']]},
 {k:'z',s:'Gestern Beine trainiert',q:'Hast du gestern mit der App eine Beine-Einheit gemacht?',why:'Zwischen zwei Beine-Einheiten liegt immer ein Tag Pause.',o:[['j','ja'],['n','nein']]},
 {k:'p',s:'Schmerzen oder krank',q:'Tut dir gerade etwas weh oder bist du krank?',why:'Dann trainierst du heute nicht zusätzlich. Sag deinem Trainer Bescheid.',o:[['j','ja'],['n','nein']]}
];
var AMP_TTL=60*60*1000;
/* Trainer-Schalter: on = Ampel bestimmt, welche Einheiten gehen · hint = nur Empfehlung, nichts gesperrt · off = Ampel ausgeblendet */
function ampMode(){var m=CONTENT&&CONTENT.ampMode; return m==='hint'||m==='off'?m:'on';}
function ampOn(){return ampMode()!=='off';}
function ampHard(){return ampMode()==='on';}
var A={}, AT=0, AMP=null, AQ={};
var AMPL={g:['Grün','Alles möglich.'],y:['Gelb','Nur leichte Beine-Einheiten.'],r:['Rot','Heute keine Beine.']};
function akey(){return MODE==='player'?lk()+':ampel':null;}
function loadA(){A={};AT=0; var k=akey(); if(k){try{var o=JSON.parse(localStorage.getItem(k)); if(o&&o.t&&o.A&&Date.now()-o.t<AMP_TTL){A=o.A;AT=o.t;}}catch(e){}} computeAmp();}
function storeA(){var k=akey(); if(k) try{localStorage.setItem(k,JSON.stringify({t:AT,A:A}));}catch(e){}}
function qList(src){return CQ.filter(function(c){return c.k!=='min'||src.last==='g'||src.last==='v';});}
function hhmm(t){var d=new Date(t);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
function computeAmp(){
  AMP=null; if(!ampOn()) return;
  if(!AT||Date.now()-AT>=AMP_TTL||!qList(A).every(function(q){return A[q.k];})) return;
  var c='g',why=[];
  function set(x,w){ if(x==='r'||(x==='y'&&c==='g')) c=x; why.push(w); }
  if(A.p==='j') set('r','Bei Schmerzen oder Krankheit wird nicht zusätzlich trainiert.');
  if(A.next==='h'||A.next==='m') set('r','Am Spieltag und am Tag davor bleiben die Beine frisch.');
  if(A.last==='h') set('r','Du hast heute schon gespielt.');
  if(A.last==='g'&&A.min!=='a') set('r','Nach einem längeren Einsatz gestern brauchen die Beine Erholung.');
  if(A.last==='g'&&A.min==='a') set('y','Gestern kurzer Einsatz: heute nur eine leichtere Beine-Einheit.');
  if(A.last==='v'&&A.min==='c') set('y','Vorgestern lange gespielt: heute nur eine leichtere Beine-Einheit.');
  if(A.z==='j') set('r','Zwischen zwei Beine-Einheiten liegt mindestens ein Tag Pause.');
  if(A.next==='2') set('y','Spiel in 2 Tagen: nur eine leichtere Beine-Einheit.');
  if(c==='g'&&!why.length) why.push('Genug Abstand zum letzten und zum nächsten Spiel.');
  var upper=!(A.p==='j'||A.next==='h'||A.last==='h');
  AMP={c:c,why:why,upper:upper,ok:function(s){ if(s.need==='o') return upper; if(s.need==='g') return c==='g'; return c!=='r'; }};
}
function renderAmpBtn(){
  var el=document.getElementById('amp'); if(!el) return; el.hidden=!ampOn()||MODE==='trainer'; var c=AMP?AMP.c:null;
  el.className='amp '+(c||'none');
  el.setAttribute('aria-label',c?'Ampel '+AMPL[c][0]+', Infos anzeigen':'Ampel ausfüllen');
  el.innerHTML='<span class="lights" aria-hidden="true"><i class="lr"></i><i class="ly"></i><i class="lg"></i></span><span class="al">'+(c?AMPL[c][0]:'Ampel')+'</span>'+(c?'':'<b class="bang" aria-hidden="true">!</b>');
}
function openAmpel(fresh){ if(AMP&&!fresh){openSheet(ampInfoHTML());return;} AQ={}; openSheet(ampQHTML()); }
var AMPCOL={g:'grün',y:'gelb',r:'rot'};
/* Welche Farbe macht eine Antwort? Die strengste Farbe zählt */
function aImp(k,v,src){
  if(k==='next') return {h:'r',m:'r','2':'y','3':'g'}[v];
  if(k==='last') return {h:'r',l:'g'}[v]||(src.min?aImp('min',src.min,src):v==='g'?'y':'g');
  if(k==='min') return src.last==='g'?{a:'y',b:'r',c:'r'}[v]:{a:'g',b:'g',c:'y'}[v];
  if(k==='z'||k==='p') return v==='j'?'r':'g';
  return 'g';
}
/* Eine Frage pro Bildschirm, nur Frage und Antworten. Der Punkt an jeder Antwort zeigt ihre Farbe. */
function ampQHTML(){
  var Q=qList(AQ), idx=0, cur=Q[0];
  for(var i=0;i<Q.length;i++){ if(!AQ[Q[i].k]){cur=Q[i];idx=i;break;} }
  return '<div class="qa aq2" style="animation-duration:200ms"><div class="aq-top">'+(idx>0?'<button class="ibtn" data-aback="1" aria-label="Vorherige Frage">'+IC.back+'</button>':'<span class="lights" aria-hidden="true"><i class="lr"></i><i class="ly"></i><i class="lg"></i></span>')+
    '<span class="dots">'+Q.map(function(q,i){return '<i class="'+(i<idx?'on':i===idx?'cur':'')+'"></i>';}).join('')+'</span><span class="aq-n">'+(idx+1)+'/'+Q.length+'</span></div>'+
    '<h3 class="sh-t">'+cur.q+'</h3>'+
    '<div class="ansgrid">'+cur.o.map(function(o){var tmp={}; for(var k in AQ) tmp[k]=AQ[k]; tmp[cur.k]=o[0]; var c=aImp(cur.k,o[0],tmp);
      return '<button data-ak="'+cur.k+'" data-av="'+o[0]+'" class="a-'+c+'"><span>'+o[1]+'</span><i class="adot '+c+'" aria-label="'+AMPCOL[c]+'"></i></button>';}).join('')+'</div></div>';
}
/* Antippen der Ampel oben, wenn sie schon ausgefüllt ist: nur Farbe und neu ausfüllen */
function ampInfoHTML(){
  var c=AMP.c;
  return '<div class="lamp '+c+'"><span class="lights big" aria-hidden="true"><i class="lr"></i><i class="ly"></i><i class="lg"></i></span><div><h3 class="sh-t" style="margin:0">Ampel '+AMPL[c][0]+'</h3><p style="margin:2px 0 0;font-weight:600">'+AMPL[c][1]+'</p></div></div>'+
    '<p class="note" style="margin:10px 0 16px">Gilt bis '+hhmm(AT+AMP_TTL)+' Uhr.</p>'+
    '<div class="sheet-acts"><button class="btn" data-anew="1">Neu ausfüllen</button><button class="btn primary" data-sclose="1" data-focus1>OK</button></div>';
}
function ampelClick(e){
  var b=e.target.closest('button'); if(!b) return; var d=b.dataset;
  if(d.ak){
    if(b.classList.contains('chosen')) return;
    b.classList.add('chosen'); setTimeout(function(){ampAnswer(d.ak,d.av);},160); return;
  }
  if(d.aback){var last=null; qList(AQ).forEach(function(q){if(AQ[q.k]) last=q.k;}); if(last) delete AQ[last]; setSheet(ampQHTML()); return;}
  if(d.anew){AQ={}; setSheet(ampQHTML()); return;}
}
function ampAnswer(k,v){
  var d={ak:k,av:v};
  {
    AQ[d.ak]=d.av; if(d.ak==='last'&&(AQ.last==='l'||AQ.last==='h')) delete AQ.min;
    if(qList(AQ).every(function(q){return AQ[q.k];})){
      A=AQ; AT=Date.now(); storeA(); computeAmp(); closeSheet(); renderAmpBtn(); renderTrainTop(); renderSessions();
      if(navigator.vibrate) navigator.vibrate(12); toast('Ampel '+AMPL[AMP.c][0]+' · '+AMPL[AMP.c][1]);
      var amb=document.getElementById('amp'); if(amb){ amb.classList.remove('pulse'); void amb.offsetWidth; amb.classList.add('pulse'); }
      var ps=PENDSTART&&ALLSESS[PENDSTART]; PENDSTART=null;
      if(ps&&AMP.ok(ps)&&!legsBlocked(ps)&&!doneToday(ps.id)){ setTimeout(function(){ var sb=document.querySelector('#sessions [data-start="'+ps.id+'"]'); if(sb) sb.click(); },350); }
      else window.scrollTo({top:0,behavior:'smooth'});
    } else setSheet(ampQHTML());
    return;
  }
  if(d.aback){var last=null; qList(AQ).forEach(function(q){if(AQ[q.k]) last=q.k;}); if(last) delete AQ[last]; setSheet(ampQHTML()); return;}
  if(d.anew){AQ={}; setSheet(ampQHTML()); return;}
}
document.addEventListener('click',function(e){ if(e.target.closest('[data-openamp]')){ e.preventDefault(); openAmpel(false); } });
setInterval(function(){
  if(document.hidden) return;
  if((MODE==='player'||MODE==='parent')&&AT&&Date.now()-AT>=AMP_TTL){ A={};AT=0;AMP=null; renderAmpBtn(); renderTrainTop(); if(!RUN) renderSessions(); toast('Die Ampel ist abgelaufen. Bitte neu ausfüllen.'); }
},30000);

/* ---------- Training: Kopf ---------- */
function legsWeek(){var ws=weekStart(); return S.log.filter(function(x){if(x.d<ws) return false; var s=ALLSESS[x.s]; var nd=x.need||(s&&s.need); return nd==='g'||nd==='y';}).length;}
function weekCount(){var ws=weekStart(); return S.log.filter(function(x){return x.d>=ws;}).length;}
function renderTrainTop(){
  var wk=weekCount(), lw=legsWeek();
  document.getElementById('hello').innerHTML='<h1 class="lt">'+(MODE==='player'?'Hallo '+esc(PLAYER.split(' ')[0]):'Training')+'</h1>'+
    '<div class="wk"><a class="chip fchip" href="#ich" data-gofocus="1"><i></i>'+esc(({basis:'Kraft',explo:'Explosiv'})[S.focus])+'</a><span class="chip"><b>'+wk+'</b> diese Woche</span><span class="chip'+(lw>=2?' full':'')+'"><b>'+lw+'/2</b> Beine</span></div>';
  var c=document.getElementById('ampcta');
  if(!ampOn()) c.innerHTML='';
  else if(!AMP) c.innerHTML='<button class="card ampcta" data-openamp="1"><span class="lights" aria-hidden="true"><i class="lr"></i><i class="ly"></i><i class="lg"></i></span><span class="tx"><b>'+(ampHard()?'Erst die Ampel ausfüllen':'Ampel ausfüllen (freiwillig)')+'</b><span>4 kurze Fragen zu deiner Belastung.</span></span><span class="go" aria-hidden="true">'+IC.chev+'</span></button>';
  else c.innerHTML='<button class="ampline '+AMP.c+'" data-openamp="1"><i></i><span class="at"><b>Ampel '+AMPL[AMP.c][0]+'<small>bis '+hhmm(AT+AMP_TTL)+' Uhr</small></b><span>'+AMPL[AMP.c][1]+'</span></span></button>';
}

/* ---------- Pausen, Ton, Bildschirm an ---------- */
var AC=null, WAKE=null, PZT=null;
function pauseSec(d){d=String(d||''); var m=d.match(/(\d+)(?:\s*[–-]\s*\d+)?\s*(s|min)\s*Pause/)||d.match(/Pause[^0-9]*(\d+)\s*(s|min)/); return m?(+m[1])*(m[2]==='min'?60:1):0;}
function setCount(d){var m=String(d||'').match(/^(?:je\s*)?(\d+)\s*[×x]/); return m?+m[1]:0;}
function perSet(d){var p=splitDose(d)[0]; var m=p.match(/^(je\s*)?\d+\s*[×x]\s*(.*)$/); return m?(m[2]+(m[1]?' (je Variante)':'')):p;}
function fmtT(s){s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);}
function ensureAudio(){try{
  if(!AC){ try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}   /* iPhone: auch bei Lautlos-Schalter hörbar (Safari 17+) */
    AC=new (window.AudioContext||window.webkitAudioContext)(); MASTER=AC.createGain(); MASTER.gain.value=.5; MASTER.connect(AC.destination); }
  if(AC.state==='suspended') AC.resume(); }catch(e){}}
var MASTER=null;
function tone(t,f,vol,len){ var o=AC.createOscillator(),g=AC.createGain(); o.type='triangle'; o.frequency.value=f; g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+len); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t+len+.02); }
function tick(hi){ if(!AC) return; tone(AC.currentTime+.01,hi?1320:880,.35,.12); }
function chime(){ if(!AC) return; var t=AC.currentTime+.02; [523,659,784,1047].forEach(function(f,i){tone(t+i*.11,f,.3,.35);}); }
/* Wer die App verlässt (anderes App, Home-Taste, Sperre, App schließen), beendet das Workout. Gespeichert wird nichts. */
var RUNLEFT=false;
function leaveRun(){ if(!RUN) return; clearInterval(CLK); CLK=null; pingLoop(false); wake(false); RUN=null; saveRun(); RUNLEFT=true;
  document.body.classList.remove('running','burn','rest'); }
document.addEventListener('visibilitychange',function(){
  if(document.hidden){ leaveRun(); return; }
  if(RUNLEFT){ RUNLEFT=false; NAVFX=null; renderSessions(); window.scrollTo(0,0); toast('Workout beendet, weil die App verlassen wurde.'); }
});
window.addEventListener('pagehide',leaveRun);
function beep(){
  try{ if(AC){ [0,.25,.5].forEach(function(t){var o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;o.connect(g);g.connect(MASTER||AC.destination);g.gain.setValueAtTime(.25,AC.currentTime+t);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.15);}); } }catch(e){}
  if(navigator.vibrate) navigator.vibrate([200,100,200]);
}
function wake(on){
  try{
    if(on&&!WAKE&&navigator.wakeLock) navigator.wakeLock.request('screen').then(function(w){WAKE=w; w.addEventListener('release',function(){WAKE=null;});}).catch(function(){});
    if(!on&&WAKE){WAKE.release();WAKE=null;}
  }catch(e){}
}

/* ---------- Einheiten ---------- */
var RUN=null;
function saveRun(){S.run=RUN;save();}
function planList(s,cur){
  var h='<ol class="steps">';
  STEPS(s).forEach(function(st,i){
    var nm,ds;
    if(st.ex){var e=EX[st.ex],n=(RUN&&RUN.sid===s.id&&RUN.lv[st.ex])||lvl(st.ex),z=STU(st.ex)[n-1];
      nm='<a href="#uebungen" data-goto="'+st.ex+'" style="color:inherit">'+e.name+'</a>'+(e.kind==='explo'?' <small class="eqtag">explosiv</small>':'');
      ds='Level '+n+': '+z[0]+' · '+(TB(s)?s.tb.rounds+' × '+s.tb.work+' s':z[1]);
    } else {nm=st.nm; ds=st.ds;}
    h+='<li'+(i===cur?' class="now"':i<cur?' class="past"':'')+'><span class="min">'+stMin(s,st)+' min</span><div><div class="nm">'+nm+'</div><div class="ds">'+ds+'</div></div></li>';
  });
  return h+'</ol>';
}
function splitDose(d){var m=String(d).match(/^(.*?)[,;]\s*(.*Pause.*)$/); return m?[m[1],m[2]]:[d,''];}
function sessMin(s){return STEPS(s).reduce(function(t,st){return t+stMin(s,st);},0);}
function doneToday(id){return S.log.some(function(x){return x.d===today()&&x.s===id;});}
function legsToday(){return S.log.some(function(x){if(x.d!==today()) return false; var s=ALLSESS[x.s]; var nd=x.need||(s&&s.need); return nd==='g'||nd==='y';});}
function legsBlocked(s){return (s.need==='g'||s.need==='y')&&(legsWeek()>=2||legsToday());}
function recommend(L){
  if(!AMP){ return L.filter(function(s){return !doneToday(s.id)&&!legsBlocked(s);})[0]||L.filter(function(s){return !doneToday(s.id);})[0]||null; } var order=AMP.c==='g'?['g','y','o']:AMP.c==='y'?['y','o']:['o'];
  for(var i=0;i<order.length;i++){
    var f=L.filter(function(s){return s.need===order[i]&&AMP.ok(s)&&!doneToday(s.id)&&!legsBlocked(s);})[0];
    if(f) return f;
  }
  return null;
}
function sessCard(s,kind){
  var lab=s.lab||{g:'Pflicht',y:'Optional',o:'Flexibel'}[s.need]||'', n=STEPS(s).filter(function(x){return x.ex;}).length, dt=doneToday(s.id);
  var st='', blocked=AMP&&!AMP.ok(s), soft=blocked&&!ampHard();
  if(dt) st='<span class="st ok">✓ Heute erledigt</span>';
  else if(blocked) st='<span class="st no">'+(soft?'Ampel rät heute ab':'Heute nicht')+' – Ampel '+({g:'grün',y:'gelb',r:'rot'})[AMP.c]+'</span>';
  else if(!s.extra&&AMP&&legsBlocked(s)) st='<span class="st lim">'+(legsToday()?'Beine heute schon trainiert':'Beine diese Woche schon 2×')+'</span>';
  var canStart=!blocked||soft;
  var meta=(lab?lab+' · ':'')+'ca. '+sessMin(s)+' min'+(n?' · '+n+' Übungen':'');
  var head='<h3 style="margin:0">'+s.name.replace(/^Einheit (\d+): /,'')+(TB(s)?' <small class="eqtag tbtag">Tabata</small>':'')+'</h3><p class="tag" style="white-space:normal;margin:3px 0 0">'+meta+'</p>';
  if(kind==='rec') return '<div class="card recm"><span class="kick">Heute empfohlen</span>'+head+(s.where?'<p class="wh">'+s.where+'</p>':'')+
    '<button class="btn primary" data-start="'+s.id+'">Einheit starten</button><details class="how plan-all"><summary>Ablauf ansehen</summary>'+planList(s,-1)+'</details></div>';
  return '<div class="card'+(canStart?'':' mute')+(s.extra?' xcard':'')+'"><div class="sesscard"><div style="min-width:0">'+head+st+'</div>'+(canStart?'<button class="btn sm" data-start="'+s.id+'">Start</button>':'')+'</div>'+
    '<details class="how plan-all"><summary>Ablauf ansehen</summary>'+planList(s,-1)+'</details></div>';
}
function renderSessions(){
  if(NAVFX&&MODE!=='trainer'){var dir=NAVFX; NAVFX=null; fly(dir,renderSessions); return;}
  setTimeout(syncBack,0);
  document.body.classList.toggle('running',!!RUN);
  renderRunTop(); renderChFab();
  if(RUN){renderRun();return;}
  clearInterval(CLK); CLK=null; wake(false); document.body.classList.remove('burn','rest'); document.getElementById('runbar').innerHTML='';
  var all=PSESS(), L=all.filter(function(s){return !s.extra;}), X=all.filter(function(s){return s.extra;}), h='';
  if(!L.length) h='<p class="empty">Dein Trainer hat gerade keine Einheit freigegeben.</p>';
  else {
    var r=recommend(L);
    if(r) h+=sessCard(r,'rec');
    else if(AMP) h+='<div class="card restday"><b>'+(AMP.c==='r'&&!AMP.upper?'Heute ist Pause.':'Für heute passt keine weitere Einheit.')+'</b><span class="note">'+(AMP.c==='r'&&!AMP.upper?'Erholung gehört zum Training. Morgen geht es weiter.':'Stark gemacht. Erholung gehört zum Training.')+'</span></div>';
    var rest=L.filter(function(s){return s!==r;});
    if(rest.length) h+='<h2 class="sh">Weitere Einheiten</h2>'+rest.map(function(s){return sessCard(s,'plain');}).join('');
  }
  if(X.length) h+='<h2 class="sh">Extra-Workouts</h2><p class="note" style="margin:-2px 4px 8px">Von deinem Trainer, zum Beispiel Dehnen oder Regeneration. Geht auch ohne Ampel.</p>'+X.map(function(s){return sessCard(s,'plain');}).join('');
  document.getElementById('sessions').innerHTML=h;
}

/* ---------- Laufende Einheit: Schritt für Schritt ----------
   Jede Übung hat zwei Teile: Erklären (Level wählen, so geht's, Aufgabe) und Machen (Satz für Satz).
   Zwei Arten: Wiederholungen (Sätze, Pause läuft von selbst) und Tabata (Zeit: Übung, Pause, Runden).
   Uhr RUN.clk: k = pz (Satzpause) | get (gleich geht's los) | work | rest | gap (Pause zwischen Übungen) | txt (Timer bei freiem Schritt)
   Für den Trainer zählt RUN.act die Zeit, in der die Einheit wirklich offen war (Spieler sehen das nicht). */
/* Während einer Einheit scrollt nur der Bereich zwischen den beiden Leisten (#sessions), nicht die Seite.
   So bleiben oben und unten auch auf dem iPhone fest stehen. */
function runTop(){ var el=document.getElementById('sessions'); if(document.body.classList.contains('running')&&el) el.scrollTop=0; else window.scrollTo(0,0); }
function runLayout(){ var r=document.documentElement.style, t=document.getElementById('runtop'), b=document.getElementById('runbar');
  if(t&&!t.hidden) r.setProperty('--rth',t.offsetHeight+'px'); if(b) r.setProperty('--rbh',b.offsetHeight+'px'); }
window.addEventListener('resize',function(){ if(RUN) runLayout(); });
if(window.ResizeObserver){ try{ var RO=new ResizeObserver(function(){ if(RUN) runLayout(); }); RO.observe(document.getElementById('runtop')); RO.observe(document.getElementById('runbar')); }catch(e){} }
var PENDSTART=null, STAGE={key:'',dir:'fwd',anim:false}, CLK=null, PING=null, LASTTAP=0;
function runInfo(){
  var s=ALLSESS[RUN.sid], L=STEPS(s), N=L.length, st=L[RUN.i]||null, o={s:s,L:L,N:N,st:st,tb:TB(s)};
  if(st&&st.ex){ var Ls=STU(st.ex); o.last=lvl(st.ex); if(!RUN.lv[st.ex]) RUN.lv[st.ex]=o.last; o.sl=Math.min(RUN.lv[st.ex],Ls.length); o.z=Ls[o.sl-1]; o.Ls=Ls;
    o.done=RUN.sets[st.ex]||0; RUN.go=RUN.go||{}; o.go=!!RUN.go[st.ex]||o.done>0;
    if(o.tb){ o.ns=o.tb.rounds; o.ps=0; } else { o.ns=setCount(o.z[1])||1; o.ps=pauseSec(o.z[1]); } }
  return o;
}
function exCount(o){ var k=0,n=0; o.L.forEach(function(x,j){ if(x.ex){ n++; if(j<=RUN.i) k=n; } }); return [k,n]; }
function runFrac(){var o=runInfo(); if(RUN.i>=o.N) return 1; var part=o.st&&o.st.ex?Math.min(1,o.done/o.ns):0; return (RUN.i+part)/o.N;}
function runPing(){ if(!RUN) return; var n=Date.now(); if(RUN.ts){ var g=n-RUN.ts; if(g>0&&g<45000) RUN.act=(RUN.act||0)+g; } RUN.ts=n; }
function pingLoop(on){ clearInterval(PING); PING=null; if(on) PING=setInterval(function(){ if(RUN&&!document.hidden) runPing(); },10000); }
function clkLeft(c){return c.hold!=null?c.hold:(c.end-Date.now())/1000;}
function clkSet(k,len,r){ RUN.clk={k:k,len:len,end:Date.now()+len*1000,hold:null,r:r||0,lt:0}; }
function sig(kind){ try{ if(!AC) return; var t=AC.currentTime+.01;
    if(kind==='go'){ tone(t,1320,.4,.35); } else if(kind==='stop'){ tone(t,660,.35,.22); tone(t+.25,660,.35,.22); } else beep(); }catch(e){}
  if(navigator.vibrate) navigator.vibrate(kind==='go'?[120]:[160,80,160]); }
function renderRunTop(){
  var hd=document.querySelector('.top'); if(hd&&hd.offsetHeight) document.documentElement.style.setProperty('--hdrh',hd.offsetHeight+'px');
  var el=document.getElementById('runtop');
  if(!RUN){el.hidden=true; el.innerHTML=''; el.dataset.sid=''; return;}
  var o=runInfo();
  if(el.dataset.sid!==RUN.sid){el.innerHTML='<div class="rt"><button class="rtc" data-abort="1" aria-label="Einheit beenden">'+IC.x+'</button><div class="rtt"><b></b><span></span></div><span class="rtc-sp" aria-hidden="true"></span></div><div class="pbar"><i></i></div>'; el.dataset.sid=RUN.sid;}
  el.hidden=false;
  el.querySelector('.rtt b').textContent=unesc(o.s.name).replace(/^Einheit \d+: /,'');
  el.querySelector('.rtt span').textContent=RUN.i<o.N?'Schritt '+(RUN.i+1)+' von '+o.N:'Geschafft!';
  var fr=runFrac().toFixed(3), pb=el.querySelector('.pbar');
  if(pb.dataset.f&&pb.dataset.f!==fr&&+fr>+pb.dataset.f){pb.classList.remove('shine'); void pb.offsetWidth; pb.classList.add('shine');}
  pb.dataset.f=fr; el.querySelector('.pbar i').style.transform='scaleX('+fr+')';
}
function ringHTML(c,ph){ var left=clkLeft(c), C=2*Math.PI*80;
  return '<div class="pzring rv-ring '+ph+'" id="clk"><svg viewBox="0 0 180 180" aria-hidden="true"><circle class="tr" cx="90" cy="90" r="80"/><circle class="fg" cx="90" cy="90" r="80" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-left/c.len)).toFixed(1)+'"/></svg><span class="tt">'+fmtT(left)+'</span></div>'; }
function dotsHTML(n,done,cls){ return '<div class="setdots '+(cls||'')+'">'+Array.apply(null,Array(n)).map(function(_,k){return '<i class="'+(k<done?'d'+(k===done-1&&STAGE.anim?' pop':''):k===done?'c':'')+'"></i>';}).join('')+'</div>'; }
/* Dosierung kindgerecht in drei Kacheln: Sätze · pro Satz · Pause */
function taskHTML(o){
  if(o.tb) return '<div class="rv-task"><div><b>'+o.tb.rounds+'</b><span>Runden</span></div><div><b>'+o.tb.work+' s</b><span>so oft wie sauber möglich</span></div><div><b>'+o.tb.rest+' s</b><span>Pause</span></div></div>';
  return '<div class="rv-task"><div><b>'+o.ns+'</b><span>'+(o.ns===1?'Satz':'Sätze')+'</span></div><div><b>'+esc(perSet(o.z[1]))+'</b><span>pro Satz</span></div><div><b>'+(o.ps?fmtT(o.ps):'–')+'</b><span>Pause</span></div></div>';
}
/* Level als Liste mit Namen: welche, wie viel, und was beim letzten Mal war */
function lvListHTML(o,sheet){
  return '<div class="lvlist" role="group" aria-label="Level wählen">'+o.Ls.map(function(x,i){var n=i+1, on=o.sl===n;
    return '<button '+(sheet?'data-tp="rlv='+n+'" data-tp-run="1"':'data-rlv="'+n+'"')+' aria-pressed="'+on+'"><span class="lvn">'+n+'</span><span class="lvt"><b>'+x[0]+(x[4]?' <small class="eqtag">'+(x[4]==='kh'?'Hanteln':'Band')+'</small>':'')+'</b><small>'+(o.tb?'':esc(x[1]))+'</small></span>'+(o.last===n?'<span class="lvm">letztes Mal</span>':'')+'</button>';}).join('')+'</div>'+
    '<p class="note lvhelp">Zu schwer? Ein Level runter. Zu leicht? Eine hoch.'+(o.z[3]?' <b>Ein Level höher, wenn:</b> '+o.z[3]:'')+'</p>';
}
function howHTML(e,o,open){ return '<details class="how"'+(open?' open':'')+'><summary>Genauer erklärt</summary><p><b>So startest du.</b> '+e.start+'</p>'+
  (e.extra?'<ul>'+e.extra.map(function(a){return '<li>'+a+'</li>';}).join('')+'</ul>':'')+'<p><b>Häufige Fehler</b></p><ul>'+e.fehler.map(function(a){return '<li>'+a+'</li>';}).join('')+'</ul><p><b>Sicherheit.</b> '+e.sicher+'</p>'+videoHTML(e)+'</details>'; }
function learnHTML(e,o){
  return '<h3 class="rv-h"><span>1</span>Wähle dein Level</h3>'+lvListHTML(o)+
    '<h3 class="rv-h"><span>2</span>So geht’s</h3><ol class="rv-steps">'+e.ablauf.map(function(a){return '<li>'+a+'</li>';}).join('')+'</ol>'+
    (e.cues&&e.cues.length?'<div class="rv-cues"><b>Merk dir:</b>'+e.cues.map(function(c){return '<span>'+c+'</span>';}).join('')+'</div>':'')+howHTML(e,o)+
    '<h3 class="rv-h"><span>3</span>Deine Aufgabe</h3>'+taskHTML(o)+(o.z[2]?'<p class="rv-tip"><b>Achte auf:</b> '+o.z[2]+'</p>':'');
}
function kgHTML(o,st){ return o.z[4]==='kh'?'<p class="kg rv-kg"><label for="run-kg">Gewicht</label> <input type="number" id="run-kg" min="0" max="40" step="0.5" inputmode="decimal" value="'+(RUN.kg&&RUN.kg[st.ex]!==undefined?RUN.kg[st.ex]:lastKg(st.ex))+'"> kg</p>':''; }
function lvChip(o){ return '<button class="lvchip" data-lvsheet="1">Level '+o.sl+': '+o.z[0]+'<span>ändern</span></button>'; }
/* Level-Regler: − Level 2 + mit Balken, ohne langen Text. Ändern geht jederzeit, geschaffte Sätze bleiben. */
function lvStep(o){ var n=o.Ls.length, x=o.Ls[o.sl-1];
  return '<div class="lvstep" role="group" aria-label="Level"><button class="lvb" data-lvd="-1" aria-label="Level runter"'+(o.sl<=1?' disabled':'')+'>'+IC.minus+'</button>'+
    '<div class="lvs-m"><b>Level '+o.sl+'</b><span>'+x[0]+(x[4]?' · '+(x[4]==='kh'?'Hanteln':'Band'):'')+'</span><i class="lvbar" aria-hidden="true">'+o.Ls.map(function(_,i){return '<em class="'+(i<o.sl?'on':'')+(o.last===i+1?' last':'')+'"></em>';}).join('')+'</i></div>'+
    '<button class="lvb" data-lvd="1" aria-label="Level hoch"'+(o.sl>=n?' disabled':'')+'>'+IC.plus+'</button></div>'; }
function howList(e){ return '<ol class="rv-steps">'+e.ablauf.map(function(a){return '<li>'+a+'</li>';}).join('')+'</ol>'; }
function renderRun(){
  RUN.sets=RUN.sets||{}; wake(true); if(!PING) pingLoop(true);
  var o=runInfo(), s=o.s, N=o.N, st=o.st, h='', main='', alt='', ph='';
  /* Aufwärmen und andere freie Schritte: Timer läuft direkt los */
  if(st&&!st.ex&&!RUN.clk&&RUN.tdone!==RUN.i&&RUN.tauto!==RUN.i){ RUN.tauto=RUN.i; clkSet('txt',(parseInt(st.min,10)||1)*60,0); }
  var c=RUN.clk; if(c&&c.hold==null&&clkLeft(c)<=0&&c.k!=='txt'){ clkDone(true); return; }
  var key=RUN.sid+'|'+RUN.i+'|'+(o.tb?'':(o.done||0)+'|'+(c&&c.k==='pz'?'p':'s'));
  if(STAGE.key!==key){ var pi=STAGE.key?+STAGE.key.split('|')[1]:-1; STAGE.dir=RUN.i<pi?'back':'fwd'; STAGE.anim=true; STAGE.key=key; } else STAGE.anim=false;
  var held=c&&c.hold!=null;
  if(RUN.i>=N){
    h='<div class="card run rv"><div class="done-hero'+(STAGE.anim?' play':'')+'"><div class="badge"><svg viewBox="0 0 76 76" aria-hidden="true"><circle class="disc" cx="38" cy="38" r="36"/><path class="tick" d="M23 39.5l10 10 20-22"/></svg><span class="ringfx"></span></div><h3>Geschafft!</h3></div>'+
      '<p class="q" style="margin-top:6px">Hattest du Schmerzen?</p><div class="seg big2"><button data-rpain="1" aria-pressed="'+(RUN.pain===true)+'">Ja</button><button data-rpain="0" aria-pressed="'+(RUN.pain===false)+'">Nein</button></div>'+
      (RUN.pain===true?'<label class="f" for="run-pn">Was tut weh? (freiwillig)</label><textarea id="run-pn" maxlength="300" placeholder="z. B. rechtes Knie">'+esc(RUN.painNote||'')+'</textarea><p class="note">Sag deinem Trainer Bescheid.</p>':'')+'</div>';
    main='<button class="btn primary" data-finish="1"'+(RUN.pain===undefined?' disabled':'')+'>Speichern</button>';
  } else if(!st.ex){
    var tdone=RUN.tdone===RUN.i, run=c&&c.k==='txt';
    h='<div class="card run rv rv-txt"><h2 class="rv-n">'+st.nm+'</h2>'+(run?ringHTML(c,'go'):'<p class="rv-time">'+(tdone?'Zeit um ✓':fmtT((parseInt(st.min,10)||1)*60))+'</p>')+
      (st.ds?'<p class="rv-ds">'+nl2br(st.ds)+'</p>':'')+(RUN.i===0&&s.where?'<p class="note" style="margin:10px 0 0">'+s.where+'</p>':'')+'</div>';
    main='<button class="btn primary'+(tdone?' go':'')+'" data-next="1">'+(RUN.i===N-1?'Fertig':'Weiter')+'</button>';
    if(run) alt=held?'<button class="rbs" data-clkgo="1">Fortsetzen</button>':'<button class="rbs" data-clkhold="1">'+IC.pause+'Anhalten</button>';
    else if(!tdone) alt='<button class="rbs" data-tstart="1">Timer starten</button>';
    ph=run&&!held?'go':'';
  } else if(c&&c.k==='pz'){
    h='<div class="card run rv pause"><p class="rv-ph rest">Pause</p>'+ringHTML(c,'rest')+dotsHTML(o.ns,o.done)+
      '<p class="rv-next">Gleich: Satz '+(o.done+1)+' von '+o.ns+'</p></div>';
    main='<button class="btn primary" data-clkskip="1">Pause überspringen</button>'; ph='rest';
  } else {
    var e=EX[st.ex], ex=exCount(o), tb=o.tb, k=tb?(c?c.k:'ready'):'';
    h='<div class="card run rv'+(tb?' rv-tb '+k:'')+'"><p class="rv-k">Übung '+ex[0]+' von '+ex[1]+'</p><h2 class="rv-n">'+e.name+'</h2>';
    if(tb&&k!=='ready'){
      var lab={get:'Gleich geht’s los',work:'Los!',rest:'Pause',gap:'Kurze Pause'}[k]||'';
      h+='<p class="rv-ph '+k+'">'+(held?'Angehalten':lab)+'</p>'+ringHTML(c,k)+dotsHTML(tb.rounds,o.done,'rounds')+
        '<p class="rv-rd">'+(k==='work'?'Runde '+(c.r+1)+' von '+tb.rounds:k==='rest'?'Gleich Runde '+(c.r+2):tb.rounds+' × '+tb.work+' s')+'</p>';
      main=held?'<button class="btn primary" data-clkgo="1">Fortsetzen</button>':'<button class="btn primary hold" data-clkhold="1">'+IC.pause+'Anhalten</button>';
      alt='<button class="rbs" data-clkskip="1">Überspringen</button>'; ph=held?'':(k==='work'?'go':'rest');
    } else if(tb){
      h+='<div class="rv-big"><b>'+tb.rounds+' × '+tb.work+' s</b><small>so oft wie sauber möglich · '+tb.rest+' s Pause</small></div>';
      main='<button class="btn primary" data-tbgo="1">Start</button>';
    } else {
      h+='<div class="rv-big">'+(o.ns>1?'<small class="rv-set">Satz '+(o.done+1)+' von '+o.ns+'</small>':'')+'<b>'+esc(perSet(o.z[1]))+'</b>'+(o.ns>1?dotsHTML(o.ns,o.done):'')+'</div>';
      main='<button class="btn primary" data-setdone="1">'+(o.ns>1?'Satz '+(o.done+1)+' geschafft':'Geschafft')+'</button>'; ph='go';
    }
    h+=exMedia(st.ex,o.z&&o.z[4],o.sl)+howList(e)+(o.z[2]?'<p class="rv-tip"><b>Achte auf:</b> '+o.z[2]+'</p>':'')+kgHTML(o,st)+lvStep(o)+'</div>';
  }
  document.getElementById('sessions').innerHTML='<div class="'+(STAGE.anim?'stage'+(STAGE.dir==='back'?' back':''):'')+'">'+h+'</div>';
  var canBack=RUN.i>0||o.done>0||!!(c&&c.k!=='txt');
  document.getElementById('runbar').innerHTML='<div class="rb-main">'+main+'</div><div class="rb-sub"><button class="rbs" data-back="1"'+(canBack?'':' disabled')+'>'+IC.back+'Zurück</button>'+alt+'</div>';
  renderRunTop(); loadVids(); runLayout();
  clearInterval(CLK); CLK=null; if(c&&c.hold==null) CLK=setInterval(clkTick,200);
  document.body.classList.toggle('burn',ph==='go');
  document.body.classList.toggle('rest',ph==='rest');
  if(RUN.i>=N&&STAGE.anim) chime();
}
function clkTick(){
  if(!RUN||!RUN.clk){clearInterval(CLK);CLK=null;return;}
  var c=RUN.clk; if(c.hold!=null) return;
  var left=clkLeft(c);
  if(left<=0){ clearInterval(CLK); CLK=null; clkDone(false); return; }
  var sec=Math.ceil(left); if(sec<=3&&sec>=1&&c.lt!==sec&&c.k!=='txt'){c.lt=sec; tick(false);}
  var el=document.getElementById('clk'); if(el){ el.querySelector('.tt').textContent=fmtT(left); var C=2*Math.PI*80; el.querySelector('.fg').setAttribute('stroke-dashoffset',(C*(1-left/c.len)).toFixed(1)); }
}
/* Uhr abgelaufen (oder übersprungen): nächste Phase. quiet = beim Zurückkehren in die App, ohne Töne */
function clkDone(quiet){
  var o=runInfo(), c=RUN.clk, tb=o.tb, st=o.st; if(!c) return;
  if(c.k==='txt'){ RUN.clk=null; RUN.tdone=RUN.i; if(!quiet) sig('stop'); }
  else if(c.k==='pz'){ RUN.clk=null; if(!quiet){ sig('go'); toast('Pause vorbei – auf geht’s!'); } }
  else if(!tb||!st||!st.ex){ RUN.clk=null; }
  else if(c.k==='get'||c.k==='gap'){ clkSet('work',tb.work,0); if(!quiet) sig('go'); }
  else if(c.k==='rest'){ clkSet('work',tb.work,c.r+1); if(!quiet) sig('go'); }
  else if(c.k==='work'){
    RUN.sets[st.ex]=c.r+1;
    if(c.r<tb.rounds-1){ if(tb.rest>0){ clkSet('rest',tb.rest,c.r); if(!quiet) sig('stop'); } else { clkSet('work',tb.work,c.r+1); if(!quiet) sig('go'); } }
    else { RUN.i++; RUN.clk=null; var nx=STEPS(o.s)[RUN.i]; if(nx&&nx.ex){ RUN.sets[nx.ex]=0; RUN.go[nx.ex]=1; if(tb.pause>0) clkSet('gap',tb.pause,0); else clkSet('work',tb.work,0); } if(!quiet) sig('stop'); }
  }
  saveRun(); renderRun(); if(STAGE.anim) runTop();
}
function exDone(o){ RUN.clk=null; RUN.i++; saveRun(); renderRun(); runTop(); }
function onRunClick(e){
  var a=e.target.closest('a[data-goto]'); if(a){pendingOpen=a.dataset.goto; return;}
  var b=e.target.closest('button'); if(!b||b.disabled) return; var d=b.dataset;
  if(d.start){ var ss=ALLSESS[d.start]; if(!AMP&&ampHard()&&!(ss&&ss.extra)){PENDSTART=d.start; openAmpel(true);return;} ensureAudio(); var n0=Date.now(); RUN={sid:d.start,i:0,lv:{},sets:{},go:{},t0:n0,ts:n0,act:0,skp:0}; prefetchVids(ALLSESS[d.start]); STAGE.key=''; saveRun(); NAVFX='fwd'; renderSessions(); runTop(); return; }
  if(!RUN) return;
  runPing();
  var o=runInfo(), st=o.st, now=Date.now();
  /* Doppeltipp-Schutz: ein zweiter Tipp direkt danach zählt nicht als weiterer Satz */
  /* Schutz gegen Doppeltipp: zwei Tipps auf den Hauptknopf innerhalb von 220 ms zählen als einer.
     So landet ein doppelter Tipp nicht auf dem nächsten Knopf, ein normaler Tipp kommt aber immer durch. */
  var isMain=!!(d.setdone||d.next||d.go||d.tbgo||d.clkskip||d.finish);
  if(isMain&&now-LASTTAP<220) return;
  if(isMain) LASTTAP=now;
  if(d.steps){ openSheet('<h3 class="sh-t">'+o.s.name.replace(/^Einheit (\d+): /,'')+'</h3><p class="note" style="margin:-6px 0 6px">Schritt '+Math.min(RUN.i+1,o.N)+' von '+o.N+'</p><div class="sheet-scroll">'+planList(o.s,RUN.i)+'</div><button class="btn primary" style="width:100%;margin-top:12px" data-sclose="1" data-focus1>Weiter trainieren</button>'); return; }
  if(d.lvsheet&&st&&st.ex){ openSheet('<h3 class="sh-t">Level wählen</h3><p class="note" style="margin:-6px 0 10px">'+EX[st.ex].name+'. Schon geschaffte Sätze bleiben gezählt.</p><div class="sheet-scroll run-lv">'+lvListHTML(o,true)+'</div><button class="btn" style="width:100%;margin-top:12px" data-sclose="1" data-focus1>Abbrechen</button>'); return; }
  if(d.explain&&st&&st.ex){ var ee=EX[st.ex]; openSheet('<h3 class="sh-t">'+ee.name+'</h3><div class="sheet-scroll"><ol class="rv-steps">'+ee.ablauf.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ol>'+(ee.cues&&ee.cues.length?'<div class="rv-cues"><b>Merk dir:</b>'+ee.cues.map(function(x){return '<span>'+x+'</span>';}).join('')+'</div>':'')+howHTML(ee,o,true)+'</div><button class="btn primary" style="width:100%;margin-top:12px" data-sclose="1" data-focus1>Weiter trainieren</button>'); return; }
  if(d.abort){ var hc=RUN.clk&&RUN.clk.hold==null; if(hc) RUN.clk.hold=clkLeft(RUN.clk); renderRun();
    askSheet('Einheit beenden?','Was du in dieser Einheit gemacht hast, wird nicht gespeichert.','Beenden','Weiter trainieren',function(){ clearInterval(CLK); CLK=null; pingLoop(false); RUN=null; saveRun(); NAVFX='back'; renderSessions(); runTop(); }); return; }
  ensureAudio();
  if(d.go&&st&&st.ex){ RUN.go[st.ex]=1; saveRun(); renderRun(); runTop(); return; }
  if(d.setdone&&st&&st.ex){
    if(o.done>=o.ns){ exDone(o); return; }
    RUN.sets[st.ex]=o.done+1; if(navigator.vibrate) navigator.vibrate(10);
    if(RUN.sets[st.ex]<o.ns){ if(o.ps) clkSet('pz',o.ps); else RUN.clk=null; } else { RUN.clk=null; RUN.i++; }
    saveRun(); renderRun(); runTop(); return; }
  if(d.tbgo&&o.tb){ RUN.go[st.ex]=1; RUN.sets[st.ex]=0; clkSet('get',5,0); saveRun(); renderRun(); return; }
  if(d.tstart){ clkSet('txt',(parseInt(st.min,10)||1)*60,0); saveRun(); renderRun(); return; }
  if(d.clkhold&&RUN.clk){ RUN.clk.hold=Math.max(0,clkLeft(RUN.clk)); saveRun(); renderRun(); return; }
  if(d.clkgo&&RUN.clk){ RUN.clk.end=Date.now()+RUN.clk.hold*1000; RUN.clk.hold=null; saveRun(); renderRun(); return; }
  if(d.clkskip&&RUN.clk){ if(RUN.clk.k==='pz'||RUN.clk.k==='rest'||RUN.clk.k==='gap') RUN.skp=(RUN.skp||0)+1; clkDone(true); return; }
  if(d.lvd&&st&&st.ex){ var nl=Math.min(Math.max(o.sl+(+d.lvd),1),o.Ls.length); if(nl===o.sl) return; d={rlv:String(nl)}; if(navigator.vibrate) navigator.vibrate(8); }
  if(d.rlv&&st&&st.ex){
    /* Level wechseln: geschaffte Sätze bleiben, nichts wird zurückgesetzt */
    RUN.lv[st.ex]=+d.rlv; var o2=runInfo();
    if(!o.tb&&o2.done>0&&o2.done>=o2.ns){ RUN.sets[st.ex]=o2.ns; toast('Übung geschafft'); exDone(o2); return; }
    saveRun(); renderRun(); return; }
  if(d.rpain){RUN.pain=d.rpain==='1'; saveRun(); renderRun(); return;}
  if(d.next){RUN.clk=null; if(st&&!st.ex) RUN.tdone=RUN.i; RUN.i++; saveRun(); renderRun(); runTop(); return;}
  if(d.back){
    var c=RUN.clk;
    if(st&&st.ex&&!o.tb&&(c||o.done>0)){ RUN.clk=null; RUN.sets[st.ex]=Math.max(0,o.done-1); }
    else if(st&&st.ex&&o.tb&&(c||o.done>0)){ RUN.clk=null; RUN.sets[st.ex]=0; }
    else { RUN.clk=null; if(RUN.i>0) RUN.i--; var pst=STEPS(o.s)[RUN.i]; if(pst&&pst.ex){ RUN.sets[pst.ex]=0; RUN.go[pst.ex]=0; } RUN.tdone=null; RUN.tauto=null; runTop(); }
    saveRun(); renderRun(); return; }
  if(d.finish){
    var items=[];
    o.L.forEach(function(x){ if(!x.ex) return; var n=RUN.lv[x.ex]||lvl(x.ex);
      var kg=(STU(x.ex)[n-1][4]==='kh'&&RUN.kg&&RUN.kg[x.ex])?RUN.kg[x.ex]:null; items.push({ex:x.ex,st:n,kg:kg}); S.levels[x.ex]=n; });
    var t0=new Date(RUN.t0||Date.now());
    var le={d:today(),s:o.s.id,n:o.s.name,need:o.s.need,pain:RUN.pain,items:items,dur:Math.round((RUN.act||0)/1000),plan:sessMin(o.s)*60,skp:RUN.skp||0,st0:('0'+t0.getHours()).slice(-2)+':'+('0'+t0.getMinutes()).slice(-2)};
    if(RUN.pain&&RUN.painNote&&RUN.painNote.trim()) le.painNote=RUN.painNote.trim().slice(0,300); S.log.push(le);
    clearInterval(CLK); CLK=null; pingLoop(false); RUN=null; saveRun(); renderTrainTop(); NAVFX='back'; renderSessions(); renderEx(); renderLog(); runTop();
    toast(MODE==='parent'?'Fertig! (In der Vorschau wird nichts gespeichert)':'Stark! Einheit gespeichert.');
  }
}
document.getElementById('sessions').addEventListener('click',onRunClick);
document.getElementById('runbar').addEventListener('click',onRunClick);
document.getElementById('runtop').addEventListener('click',onRunClick);

/* ---------- Übungen ---------- */
var pendingOpen=null;
function areaEx(){var ids=[]; PSESS().forEach(function(s){STEPS(s).forEach(function(st){if(st.ex&&ids.indexOf(st.ex)<0) ids.push(st.ex);});}); return ids;}
var EXQ='';
function renderEx(){
  var h='', q=EXQ.trim().toLowerCase();
  areaEx().filter(function(id){return !q||unesc(EX[id].name).toLowerCase().indexOf(q)>=0||unesc(EX[id].typ||'').toLowerCase().indexOf(q)>=0;}).forEach(function(id){var e=EX[id],n=lvl(id);
    h+='<details class="ex" id="x-'+id+'"><summary><h3>'+e.name+'<span class="typ">'+(e.typ||'')+'</span></h3><span class="lvl">Level '+n+'</span></summary>';
    h+=exMedia(id)+'<p>'+e.ziel+'</p>'+videoHTML(e);
    h+='<details class="how"><summary>Ausführung</summary><p><b>Ausgangsposition.</b> '+e.start+'</p><ol>'+e.ablauf.map(function(a){return '<li>'+a+'</li>';}).join('')+'</ol>'+
       (e.extra?'<ul>'+e.extra.map(function(a){return '<li>'+a+'</li>';}).join('')+'</ul>':'')+
       '<div class="cues">'+e.cues.map(function(c){return '<span>'+c+'</span>';}).join('')+'</div><p><b>Häufige Fehler</b></p><ul>'+e.fehler.map(function(a){return '<li>'+a+'</li>';}).join('')+'</ul><p><b>Sicherheit.</b> '+e.sicher+'</p></details>';
    h+='<details class="how"><summary>Level</summary>';
    if(!(e.img||[]).length) STU(id).forEach(function(z,i){ var sk=SK[id+'_s'+(i+1)]||(z[4]&&SK[id+'_'+z[4]]); if(sk) h+='<p class="note" style="margin:0"><b>Level '+(i+1)+':</b> '+z[0]+'</p><div class="fig">'+sk+'</div>'; });
    h+='<div class="scroll"><table class="mx"><tr><th>Level</th><th>Variante</th><th>Dosierung</th><th>Darauf achten</th><th>Steigern, wenn …</th></tr>';
    STU(id).forEach(function(z,i){h+='<tr'+(i+1===n?' class="cur"':'')+'><td>'+(i+1)+'</td><td>'+z[0]+(z[4]?' <small class="eqtag">'+EQN[z[4]]+'</small>':'')+'</td><td>'+z[1]+'</td><td>'+z[2]+'</td><td>'+z[3]+'</td></tr>';});
    h+='</table></div><div class="pick"><b>Mein Level:</b>';
    STU(id).forEach(function(z,i){h+='<button data-lv="'+id+'|'+(i+1)+'" aria-pressed="'+(i+1===n)+'">'+(i+1)+'</button>';});
    h+='</div></details></details>';
  });
  if(!h) h='<p class="empty">'+(q?'Keine Übung gefunden.':'Noch keine Übungen freigegeben.')+'</p>';
  var openIds=[].slice.call(document.querySelectorAll('details.ex[open]')).map(function(d){return d.id;});
  var openHow=[].slice.call(document.querySelectorAll('details.ex details.how[open]')).map(function(d){return d.closest('details.ex').id+'|'+d.querySelector('summary').textContent;});
  document.getElementById('exlist').innerHTML=h;
  openIds.forEach(function(i){var d=document.getElementById(i); if(d) d.open=true;});
  openHow.forEach(function(k){var p=k.split('|'),d=document.getElementById(p[0]); if(!d) return; [].forEach.call(d.querySelectorAll('details.how'),function(x){if(x.querySelector('summary').textContent===p[1]) x.open=true;});});
}
document.getElementById('exq').addEventListener('input',function(e){EXQ=e.target.value;renderEx();});
document.getElementById('exlist').addEventListener('click',function(e){
  var b=e.target.closest('button[data-lv]'); if(!b) return; var p=b.dataset.lv.split('|');
  S.levels[p[0]]=+p[1]; save(); renderEx(); renderSessions(); toast('Level '+p[1]+' gemerkt');
});

/* ---------- Logbuch ---------- */
function weekStart(){var d=new Date(today()); var w=(d.getDay()+6)%7; d.setDate(d.getDate()-w); return d.toISOString().slice(0,10);}
function renderMe(){
  var el=document.getElementById('me'); if(!el) return;
  if(MODE==='player'){
    var t={ok:'Alles gespeichert',wait:'Wird gespeichert …',off:'Offline – wird später gespeichert'}[SYNC];
    el.innerHTML='<div class="card me"><span class="av">'+esc(PLAYER.charAt(0).toUpperCase())+'</span><span class="who"><b>'+esc(PLAYER)+'<span class="sync '+SYNC+'" aria-hidden="true"></span></b><span>'+t+'</span></span><button class="btn sm" data-logout="1">Abmelden</button></div>';
  } else {
    el.innerHTML='<div class="card me"><span class="av" style="background:var(--c-koord)">E</span><span class="who"><b>'+(FROMTRAINER?'Vorschau':'Eltern-Ansicht')+'</b><span>Hier wird nichts gespeichert.</span></span><button class="btn sm" data-logout="1">'+(FROMTRAINER?'Zurück':'Beenden')+'</button></div>';
  }
}
document.getElementById('me').addEventListener('click',function(e){ if(e.target.closest('[data-logout]')) logout(); });
var LOGALL=false;
/* Logbuch nach Wochen: diese Woche ausführlich, frühere Wochen als aufklappbare Zeilen. Bleibt auch nach Monaten kurz. */
function wkOf(d){var x=new Date(d+'T12:00:00'); x.setDate(x.getDate()-((x.getDay()+6)%7)); return x.toISOString().slice(0,10);}
function wkEnd(ws){var x=new Date(ws+'T12:00:00'); x.setDate(x.getDate()+6); return x.toISOString().slice(0,10);}
function isLegs(x){var s=ALLSESS[x.s]; var nd=x.need||(s&&s.need); return nd==='g'||nd==='y';}
function weekGroups(log){ var G={}; log.forEach(function(x,i){ var k=wkOf(x.d); (G[k]=G[k]||[]).push([x,i]); });
  return Object.keys(G).sort().reverse().map(function(k){ return {ws:k, items:G[k].reverse()}; }); }
function wkLabel(ws){ return fmtD(ws).slice(0,6)+' – '+fmtD(wkEnd(ws)).slice(0,6); }
function sparkHTML(log){ var ws=weekStart(), out=[], max=1;
  for(var w=7;w>=0;w--){ var d=new Date(ws+'T12:00:00'); d.setDate(d.getDate()-7*w); var k=d.toISOString().slice(0,10); var n=log.filter(function(x){return wkOf(x.d)===k;}).length; out.push([k,n]); if(n>max) max=n; }
  return '<div class="spark" aria-label="Einheiten der letzten 8 Wochen">'+out.map(function(o,i){return '<span title="'+wkLabel(o[0])+': '+o[1]+'"><i style="height:'+Math.max(6,Math.round(o[1]/max*100))+'%"'+(i===7?' class="now"':'')+'></i></span>';}).join('')+'</div><div class="spark-l"><span>vor 8 Wochen</span><span>jetzt</span></div>';
}
function entryHTML(x,i,compact){ var s=ALLSESS[x.s], h='<div class="entry'+(compact?' c':'')+'"><div class="d">'+fmtD(x.d).slice(0,6)+' · '+(x.n||(s?s.name:(LEGACY[x.s]||'Einheit'))).replace(/^Einheit \d+: /,'')+(x.pain?' <span class="rec stop">Schmerzen</span>':'')+'</div>';
  if(compact){ return h+'<p class="note" style="margin:2px 0 0">'+(x.items||[]).filter(function(it){return EX[it.ex];}).map(function(it){return exName(it.ex)+' '+it.st;}).join(' · ')+'</p></div>'; }
  h+='<ul>';
  (x.items||[]).forEach(function(it,j){ if(!EX[it.ex]) return;
    h+='<li>'+EX[it.ex].name+' (Level '+it.st+(it.kg?', '+String(it.kg).replace('.',',')+' kg':'')+')'+(it.t?' <span class="rec '+it.r+'">'+it.t+'</span>':'');
    if(it.to&&!it.done) h+=' <button class="btn" style="padding:3px 10px;font-size:.85rem" data-apply="'+i+'|'+j+'">Level '+it.to+' übernehmen</button>';
    if(it.done) h+=' <span class="applied">übernommen</span>';
    h+='</li>'; });
  return h+'</ul></div>';
}
function renderLog(){
  var el=document.getElementById('log');
  document.getElementById('store-note').textContent=MODE==='player'?'Deine Einträge werden unter dem Namen „'+PLAYER+'“ gespeichert. Dein Trainer kann sie sehen.':'Eltern-Ansicht: Hier wird nichts gespeichert.';
  var ws=weekStart(), wk=S.log.filter(function(x){return x.d>=ws;}), legs=wk.filter(isLegs).length;
  var h='<div class="weekbar"><b>'+wk.length+'</b><span class="wt"><b>'+(wk.length===1?'Einheit':'Einheiten')+' diese Woche</b><span>'+(legs>=2?'Davon 2 × Beine, die sind für diese Woche erledigt.':legs?'Davon '+legs+' × Beine':'Noch keine Beine-Einheit')+'</span></span></div>';
  if(!S.log.length){el.innerHTML=h+'<p class="empty">Noch keine Einheit gespeichert.</p>';return;}
  h+='<div class="card wkcard">'+sparkHTML(S.log)+'</div>';
  var G=weekGroups(S.log), cur=G[0]&&G[0].ws===ws?G.shift():null;
  if(cur) cur.items.forEach(function(p){ h+=entryHTML(p[0],p[1],false); });
  if(G.length){
    var show=LOGALL?G:G.slice(0,4);
    h+='<div class="card wklist">'+show.map(function(g){ var lg=g.items.filter(function(p){return isLegs(p[0]);}).length, pn=g.items.some(function(p){return p[0].pain;});
      return '<details class="wk"><summary><span class="wkd">'+wkLabel(g.ws)+'</span><span class="wkn"><b>'+g.items.length+'</b> '+(g.items.length===1?'Einheit':'Einheiten')+(lg?' · '+lg+'× Beine':'')+(pn?' <span class="rec stop">!</span>':'')+'</span></summary><div class="wkb">'+
        g.items.map(function(p){return entryHTML(p[0],p[1],true);}).join('')+'</div></details>'; }).join('')+'</div>';
    if(G.length>4) h+='<button class="lnk more-btn" data-logall="1">'+(LOGALL?'Weniger Wochen anzeigen':'Alle '+G.length+' früheren Wochen anzeigen')+'</button>';
  }
  el.innerHTML=h;
}
document.getElementById('log').addEventListener('click',function(e){
  if(e.target.closest('[data-logall]')){LOGALL=!LOGALL;renderLog();return;}
  var b=e.target.closest('button[data-apply]'); if(!b) return; var p=b.dataset.apply.split('|').map(Number);
  var it=S.log[p[0]].items[p[1]]; S.levels[it.ex]=it.to; it.done=true; save(); renderLog(); renderSessions(); renderEx();
});
function renderTest(){
  var t=AR().test; document.getElementById('test-h').textContent=t.h;
  var h='<p style="margin-top:4px">'+t.intro+'</p><p class="q" style="margin-top:12px">So geht’s</p><ol class="tsteps">'+t.steps.map(function(r){return '<li>'+r+'</li>';}).join('')+'</ol>';
  h+='<p class="q" style="margin-top:12px">Was heißt sauber?</p><ul>'+t.rules.map(function(r){return '<li>'+r+'</li>';}).join('')+'</ul>';
  h+='<label class="f" for="t-date">Datum</label><input type="date" id="t-date" value="'+today()+'">';
  t.fields.forEach(function(f){h+='<div class="tfield"><b>'+f[1]+'</b><p class="note">'+f[2]+'</p><div class="cnt"><label>Links<input type="number" min="0" max="'+f[3]+'" inputmode="numeric" id="c-'+f[0]+'-l" placeholder="0–'+f[3]+'"></label><label>Rechts<input type="number" min="0" max="'+f[3]+'" inputmode="numeric" id="c-'+f[0]+'-r" placeholder="0–'+f[3]+'"></label></div></div>';});
  h+='<p class="note">'+t.extra+'</p><p style="margin-top:12px"><button class="btn primary" id="t-save">Test speichern</button> <span id="t-msg" class="applied"></span></p><div id="tests"></div>';
  document.getElementById('testcard').innerHTML=h; renderTests();
}
function renderTests(){
  var el=document.getElementById('tests');
  var arr2=S.tests.filter(function(x){return x.area===S.area;});
  if(!arr2.length){el.innerHTML='<p class="empty">Noch kein Test gespeichert.</p>';return;}
  var h='<p class="q" style="margin-top:16px">Deine Ergebnisse (links / rechts)</p><div class="scroll"><table class="week" style="margin-top:6px"><tr><th>Datum</th><th>Step-down</th><th>Landung</th><th>Split Squat</th></tr>';
  arr2.slice().reverse().forEach(function(x){var v=x.vals||{}; function c(k){return v[k]?v[k][0]+' / '+v[k][1]:'–';}
    h+='<tr><td>'+fmtD(x.d)+'</td><td>'+c('sd')+'</td><td>'+c('ld')+'</td><td>'+c('bs')+'</td></tr>';});
  el.innerHTML=h+'</table></div>';
}
document.getElementById('testcard').addEventListener('click',function(e){
  if(!e.target.closest('#t-save')) return;
  var t=AR().test, m=document.getElementById('t-msg'), d=document.getElementById('t-date').value||today();
  var vals={},miss=false;
  t.fields.forEach(function(f){var l=parseInt(document.getElementById('c-'+f[0]+'-l').value,10),r=parseInt(document.getElementById('c-'+f[0]+'-r').value,10);
    if(isNaN(l)||isNaN(r)) miss=true; else vals[f[0]]=[Math.min(Math.max(l,0),f[3]),Math.min(Math.max(r,0),f[3])];});
  if(miss){m.style.color='var(--red)';m.textContent='Bitte alle Werte für links und rechts eintragen.';return;}
  S.tests.push({area:'basis',kind:'count',d:d,vals:vals}); S.tests.sort(function(a,b){return a.d<b.d?-1:1;}); save();
  renderTest(); var m2=document.getElementById('t-msg'); m2.style.color=''; m2.textContent='Gespeichert';
});


/* ---------- Navigation ---------- */
var VIEWS=['training','uebungen','ich'], VALIAS={heute:'training',plan:'training',logbuch:'ich'};
var CURV=null;
/* 3D-Flug zwischen den Seiten: die alte Seite fliegt an der Kamera vorbei, die neue kommt aus der Tiefe */
var FLYING=false;
/* Seitenwechsel: nur das Neue blendet kurz ein (Deckkraft und Verschiebung, läuft auf der Grafikkarte).
   Früher lief das über View Transitions mit Bildschirmfotos der ganzen Seite, das war auf Handys zu langsam. */
function fly(dir,update){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  update();
  if(!dir||reduce) return;
  var tg=document.body.classList.contains('m-trainer')?document.getElementById('v-trainer'):(document.body.classList.contains('running')?document.getElementById('sessions'):document.querySelector('#appviews > .view.on'));
  if(!tg) return; tg.classList.remove('pg-in','pg-in-b'); void tg.offsetWidth; tg.classList.add(dir==='back'?'pg-in-b':'pg-in');
  clearTimeout(tg._pgt); tg._pgt=setTimeout(function(){tg.classList.remove('pg-in','pg-in-b');},260);
}
function bgFly(dir){
  var sc=document.querySelector('#bgfx .scene'); if(!sc||!sc.animate) return;
  try{ sc.animate([{transform:'scale('+(dir==='fwd'?1.025:0.985)+')'},{transform:'none'}],{duration:300,easing:'cubic-bezier(0.32,0.72,0,1)'}); }catch(e){}
}
function show(){
  var v=location.hash.replace('#',''); v=VALIAS[v]||v; if(VIEWS.indexOf(v)<0) v='training';
  var dir=(CURV&&CURV!==v&&(MODE==='player'||MODE==='parent'))?(VIEWS.indexOf(v)>VIEWS.indexOf(CURV)?'fwd':'back'):null; CURV=v;
  fly(dir,function(){
    document.documentElement.dataset.view=v;
    VIEWS.forEach(function(x){document.getElementById('v-'+x).classList.toggle('on',x===v);});
    [].forEach.call(document.querySelectorAll('nav a'),function(a){a.classList.toggle('on',a.dataset.v===v); a.setAttribute('aria-current',a.dataset.v===v?'true':'false');});
    if(v==='uebungen'&&pendingOpen){var d=document.getElementById('x-'+pendingOpen); pendingOpen=null; if(d){d.open=true; setTimeout(function(){d.scrollIntoView();},0); return;}}
    window.scrollTo(0,0);
  });
}
document.addEventListener('click',function(e){var b=e.target.closest('button[data-eq]'); if(!b) return; var p=b.dataset.eq.split('|'); S.eq[p[0]]=p[1]==='1'; save(); renderEq(); renderSessions(); renderEx();});
function renderEq(){document.getElementById('eq-plan').innerHTML=eqHTML();}
document.getElementById('sessions').addEventListener('input',function(e){if(e.target.id==='run-pn'&&RUN){RUN.painNote=e.target.value; saveRun(); return;} if(e.target.id!=='run-kg'||!RUN) return; var st=STEPS(ALLSESS[RUN.sid])[RUN.i]; RUN.kg=RUN.kg||{}; var v=parseFloat(String(e.target.value).replace(',','.')); if(isNaN(v)) delete RUN.kg[st.ex]; else RUN.kg[st.ex]=v; saveRun();});
function renderAll(){syncFocusNames();setFocusAttr();renderNotes();renderChallenge();renderMyCh();renderArea();renderTrainTop();renderSessions();renderEx();renderMe();renderEq();renderLog();renderTest();}
window.addEventListener('hashchange',function(){ if(MODE==='player'||MODE==='parent') show(); });

/* Aufklappen weich animieren, auch wo der Browser es nicht selbst kann (Safari) */
(function(){
  var native=window.CSS&&CSS.supports&&CSS.supports('interpolate-size','allow-keywords');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(native||reduce||!Element.prototype.animate) return;
  document.addEventListener('click',function(e){
    var sm=e.target.closest('details>summary'); if(!sm||e.defaultPrevented) return; var d=sm.parentElement;
    if(d.dataset.anim) {e.preventDefault(); return;}
    e.preventDefault(); d.dataset.anim='1'; d.style.overflow='hidden';
    var from=d.offsetHeight, to;
    if(d.open){ to=sm.offsetHeight+(d.offsetHeight-d.clientHeight)+parseFloat(getComputedStyle(d).paddingTop)+parseFloat(getComputedStyle(d).paddingBottom);
      var a=d.animate([{height:from+'px'},{height:to+'px'}],{duration:190,easing:'cubic-bezier(0.77,0,0.175,1)'});
      a.onfinish=function(){d.open=false; d.style.overflow=''; delete d.dataset.anim;};
    } else { d.open=true; to=d.offsetHeight;
      var b=d.animate([{height:from+'px'},{height:to+'px'}],{duration:250,easing:'cubic-bezier(0.32,0.72,0,1)'});
      b.onfinish=function(){d.style.overflow=''; delete d.dataset.anim;};
    }
  });
})();

/* Schatten unter dem Kopf erst beim Scrollen */
/* Header: verschwindet beim Runterscrollen, kommt beim Hochscrollen oder ganz oben zurück */
(function(){ var ly=window.scrollY, acc=0, B=document.body;
  function hide(h){ if(h!==B.classList.contains('hdr-off')) B.classList.toggle('hdr-off',h); }
  function chk(){ var y=window.scrollY, dy=y-ly; ly=y;
    var sc=y>4; if(sc!==B.classList.contains('scrolled')) B.classList.toggle('scrolled',sc);
    if(y<70||SHEET){ acc=0; hide(false); return; }
    if((dy>0)!==(acc>0)) acc=0; acc+=dy;
    if(acc>28) hide(true); else if(acc<-20) hide(false);
  }
  window.addEventListener('scroll',chk,{passive:true}); chk(); })();

/* Ladebalken im Knopf, solange gespeichert wird */
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-ed="save"],[data-news],[data-csave],[data-cnote],[data-lvsave],[data-f3save],[data-finish]'); if(b&&!b.disabled&&b.classList.contains('btn')){ b.classList.add('busy'); setTimeout(function(){b.classList.remove('busy');},12000); }
},true);
document.getElementById('hlogout').addEventListener('click',function(){logout();});

/* ---------- Start ---------- */
(function init(){
  var d=dev(), tpw=null; try{tpw=sessionStorage.getItem('kst-tpw');}catch(e){}
  if(d.mode==='player'&&d.name){
    PLAYER=d.name; MODE='player';
    var local=null; try{local=JSON.parse(localStorage.getItem(lk()));}catch(e){}
    try{COACH=JSON.parse(localStorage.getItem(lk()+':coach'))||{};}catch(e){COACH={};}
    S=norm(local); bootApp(); setSync(pending()?'wait':'ok'); refreshFromServer(); fetchContent();
  } else if(tpw&&CONFIGURED){
    goStart('trainer');
    trainerLoad(tpw).catch(function(){ try{sessionStorage.removeItem('kst-tpw');}catch(e){} });
  } else {
    goStart(d.deleted?'player':null, d.deleted?'Dein Profil „'+d.deleted+'“ wurde vom Trainer gelöscht. Bitte gib einen neuen Namen ein.':null);
    fetchContent();
  }
})();

if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(function(){});}
})();

/* ===== Liquid-Glass-Kit (früher liquid-glass.js, jetzt hier eingebaut): Fußleiste, iOS-Fix, flüssiges Scrollen ===== */
/* =====================================================================
   Liquid-Glass-Kit: Verhalten der Fußleiste + iOS-Fixes
   Nur Fußleiste und Flüssigkeit, kein App-Inhalt. Gehört zu liquid-glass.css.

   Einbinden: am Ende von <body>, NACH dem Skript der App.

   Was das Skript macht:
   1. Linse in der Fußleiste: Tippen und Wischen wie in iOS 26, Tropfen-Animation bei jedem Wechsel.
   2. Klicks gehen nie verloren: entscheidend ist die Fingerposition beim Loslassen, nicht der Klick des Browsers.
      (iOS verwirft Klicks, wenn die Seite gerade neu aufgebaut wird, z. B. weil im Hintergrund Daten kommen.)
   3. iOS-Fix: Nach Bildschirmzeit-Sperre, Anruf, Tastatur oder App-Wechsel sitzt die Leiste wieder unten.
   4. LG.touchMove(fn): Hilfe für flüssiges Scrollen (siehe ganz unten).

   Was die App tun muss:
   - Reiter umschalten, wenn ein Knopf der Leiste geklickt wird (button.click() reicht, das Skript ruft es auf).
   - aria-current="true" am aktiven Knopf setzen.
   - Beim Reiterwechsel möglichst NICHT die ganze Leiste neu zeichnen, nur aria-current umsetzen.
     (Wird sie doch neu gezeichnet, legt das Skript die Linse neu an; dann fehlt nur die Animation.)
   - Keine eigene Logik, die schon beim Berühren (pointerdown/touchstart) umschaltet – die verträgt sich nicht hiermit.
   ===================================================================== */
(function(){
  "use strict";
  var CFG = {
    bar: ".lg-tabbar",          // die Fußleiste
    inner: ".lg-in",            // Container der Knöpfe
    tapSlop: 8,                 // ab so vielen Pixeln seitlich gilt es als Wischen
    magnify: 0.16,              // Reiter unter der Linse werden bis zu 16 % größer
    fade: true                  // weichen Bildschirmrand unten anlegen
  };

  function buzz(p){ try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function still(){ try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  // Athletik U15: zwei Leisten (Spieler, Trainer), es zählt die sichtbare. Reiter sind Links (A) oder Knöpfe.
  function bar(){ var L = document.querySelectorAll(CFG.bar); for (var k = 0; k < L.length; k++){ if (L[k].getClientRects().length) return L[k]; } return null; }
  function btns(nav){ var i = nav.querySelector(CFG.inner); return i ? [].slice.call(i.children).filter(function(c){ return c.tagName === "BUTTON" || c.tagName === "A"; }) : []; }
  function curIdx(nav){ return btns(nav).findIndex(function(b){ return b.getAttribute("aria-current") === "true"; }); }
  function geo(nav){ var r = nav.querySelector(CFG.inner).getBoundingClientRect(), n = btns(nav).length || 1, w = (r.width - 8) / n; return {n:n, w:w, left:r.left + 4}; }
  function idxAt(g, x){ return Math.max(0, Math.min(g.n - 1, Math.floor((x - g.left) / g.w))); }
  function lens(nav){ return nav.querySelector(".lg-lens"); }
  function now(el){ // aktuelle Lage der Linse, auch mitten in einer Animation
    var m = getComputedStyle(el).transform, v = m && m.match(/matrix\(([^)]+)\)/);
    if (!v) return {x:0, sx:1, sy:1}; var a = v[1].split(",").map(parseFloat); return {x:a[4], sx:a[0], sy:a[3]};
  }

  /* ---------- Linse anlegen und mit dem aktiven Reiter in Einklang halten ---------- */
  var shown = new WeakMap(), anim = null, animEnd = 0, st = null, raf = 0, eat = 0;
  function ensure(){
    var nav = bar(); if (!nav) return;
    var inn = nav.querySelector(CFG.inner); if (!inn) return;
    var n = btns(nav).length; if (nav.style.getPropertyValue("--lg-n") !== String(n)) nav.style.setProperty("--lg-n", n);
    var ln = lens(nav);
    if (!ln){ ln = document.createElement("span"); ln.className = "lg-lens"; ln.setAttribute("aria-hidden", "true"); inn.insertBefore(ln, inn.firstChild); }
    var i = curIdx(nav); ln.classList.toggle("off", i < 0);
    if (i < 0 || st) return;
    var was = shown.get(nav);
    if (was === undefined){ ln.style.transform = "translateX(" + (i * 100) + "%) scale(1)"; shown.set(nav, i); }
    else if (was !== i){ shown.set(nav, i); travel(nav, i); } // Reiter von der App aus gewechselt: auch dann mit Tropfen
  }
  var ensRaf = 0;
  function ensureSoon(){ if (!ensRaf) ensRaf = requestAnimationFrame(function(){ ensRaf = 0; ensure(); }); }
  new MutationObserver(ensureSoon).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:["aria-current"]});
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensure); else ensure();

  /* ---------- Tropfen-Animation: Linse hebt sich, zieht sich in die Länge, landet ---------- */
  function travel(nav, i){
    var ind = lens(nav); if (!ind) return;
    var g = geo(nav), c = now(ind), tx = i * g.w, d = tx - c.x, dist = Math.abs(d) / g.w;
    if (anim){ anim.cancel(); anim = null; }
    clearTimeout(animEnd);
    shown.set(nav, i);
    nav.classList.add("lg-travel"); nav.classList.remove("lg-drag");
    ind.style.transform = "translateX(" + (i * 100) + "%) scale(1)";
    function done(){ nav.classList.remove("lg-travel", "lg-lift"); }
    if (still() || !ind.animate || (dist < .04 && c.sx < 1.02)){ nav.classList.remove("lg-lift"); requestAnimationFrame(done); return; }
    nav.classList.add("lg-lift");
    var k = Math.min(1, dist), dur = Math.round(Math.min(560, 380 + dist * 90)), mid = c.x + d * .5;
    function T(x, sx, sy){ return "translateX(" + x.toFixed(1) + "px) scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")"; }
    var a = ind.animate([
      {transform:T(c.x, c.sx, c.sy), offset:0},
      {transform:T(c.x + d * .06, Math.max(c.sx, 1.18), Math.max(c.sy, 1.34)), offset:.12, easing:"ease-in"},
      {transform:T(mid, 1.18 + .55 * k, 1.34 - .3 * k), offset:.5, easing:"ease-out"},
      {transform:T(tx + d * .035, 1.1, 1.28), offset:.8, easing:"ease-in-out"},
      {transform:T(tx, 1, 1), offset:1}
    ], {duration:dur, easing:"linear"});
    anim = a;
    animEnd = setTimeout(function(){ if (anim === a) nav.classList.remove("lg-lift"); }, dur * .78);
    a.onfinish = function(){ if (anim === a){ anim = null; done(); } };
  }

  /* ---------- Wischen: Linse folgt dem Finger weich, wird bei Tempo zum Tropfen ---------- */
  function draw(){
    raf = 0; if (!st || !st.moved) return;
    var nav = bar(), ind = nav && lens(nav); if (!nav || !ind) return;
    var g = geo(nav), max = (g.n - 1) * g.w, t = st.x - g.left - g.w / 2;
    if (t < 0) t = t * .22; else if (t > max) t = max + (t - max) * .22; // Gummiband an den Enden, nur für die Linse
    var prev = st.lx; st.lx += (t - st.lx) * .38;
    var tn = performance.now(), dt = Math.max(1, tn - st.tp); st.tp = tn;
    st.v = st.v * .75 + ((st.lx - prev) / dt) * .25;
    var sp = still() ? 0 : Math.min(1, Math.abs(st.v) / 1.1);
    ind.style.transform = "translateX(" + st.lx.toFixed(1) + "px) scale(" + (1.18 + .55 * sp).toFixed(3) + "," + (1.34 - .3 * sp).toFixed(3) + ")";
    if (!still()){
      var cx = g.left + st.lx + g.w / 2;
      btns(nav).forEach(function(b, j){ var dd = Math.abs(cx - (g.left + g.w * (j + .5))) / g.w, kk = 1 + CFG.magnify * Math.max(0, 1 - dd); b.style.transform = kk > 1.001 ? "scale(" + kk.toFixed(3) + ")" : ""; });
    }
    var i = idxAt(g, g.left + st.lx + g.w / 2);
    if (i !== st.last){ if (st.last > -1) buzz(6); st.last = i; }
    if (Math.abs(t - st.lx) > .3 || Math.abs(st.v) > .01) sched();
  }
  function sched(){ if (!raf) raf = requestAnimationFrame(draw); }
  function unmag(nav){ btns(nav).forEach(function(b){ b.style.transform = ""; }); }

  document.addEventListener("pointerdown", function(e){
    var nav = e.target.closest && e.target.closest(CFG.bar); if (!nav || e.button > 0) return;
    st = {x0:e.clientX, x:e.clientX, id:e.pointerId, t0:Date.now(), moved:false, last:-1, lx:0, v:0, tp:performance.now()};
    if (idxAt(geo(nav), e.clientX) !== curIdx(nav)) buzz(8);
  }, true);
  document.addEventListener("pointermove", function(e){
    if (!st || e.pointerId !== st.id) return; st.x = e.clientX;
    if (!st.moved){
      if (Math.abs(e.clientX - st.x0) < CFG.tapSlop) return;
      var nav = bar(), ind = nav && lens(nav); if (!ind || ind.classList.contains("off")) return;
      st.moved = true; var c = now(ind); if (anim){ anim.cancel(); anim = null; } st.lx = c.x;
      clearTimeout(animEnd); nav.classList.remove("lg-travel"); nav.classList.add("lg-drag", "lg-lift");
    }
    sched();
  }, true);
  function end(e, cancel){
    if (!st || (e && e.pointerId !== st.id)) return; var s0 = st; st = null; if (raf){ cancelAnimationFrame(raf); raf = 0; }
    var nav = bar(); if (!nav) return;
    var cur = curIdx(nav), g = geo(nav);
    unmag(nav);
    if (cancel && (s0.moved || Date.now() - s0.t0 > 600)){ if (cur > -1) travel(nav, cur); else nav.classList.remove("lg-drag", "lg-lift"); return; }
    var x = s0.moved ? g.left + s0.lx + g.w / 2 : (e && e.clientX ? e.clientX : s0.x);
    var i = idxAt(g, x), b = btns(nav)[i];
    eat = Date.now(); // den Klick, den der Browser gleich noch schickt, ignorieren: wir schalten selbst um
    if ((i !== cur || s0.moved) && cur > -1) travel(nav, i); else nav.classList.remove("lg-drag", "lg-lift");
    // erst die Animation starten lassen, dann (zwei Bilder später) den Inhalt wechseln: kein Ruckeln
    if (b && i !== cur) requestAnimationFrame(function(){ requestAnimationFrame(function(){ b.click(); }); });
  }
  document.addEventListener("pointerup", function(e){ end(e, false); }, true);
  document.addEventListener("pointercancel", function(e){ end(e, true); }, true);
  document.addEventListener("click", function(e){
    if (eat && Date.now() - eat < 700 && e.isTrusted && e.target.closest && e.target.closest(CFG.bar)){ e.stopPropagation(); e.preventDefault(); }
  }, true);
  // Tastatur und Bildschirmleser lösen keinen Zeiger aus: deren Klicks laufen normal weiter.

  /* ---------- weicher Bildschirmrand unten ---------- */
  if (CFG.fade){ var f = document.createElement("div"); f.className = "lg-fade"; f.setAttribute("aria-hidden", "true"); document.body.appendChild(f); }

  /* ---------- iOS-Fix: Fußleiste nach Unterbrechungen wieder richtig setzen ----------
     iOS behält nach Bildschirmzeit-Sperre, Anruf, Tastatur oder App-Wechsel manchmal eine falsche Fensterhöhe.
     Dann steht die Leiste mitten im Bild. Hier wird das Layout danach neu erzwungen, ohne das Scrollen zu stören. */
  (function(){
    var timers = [], armed = false, touching = false, lastScroll = 0, autoHeals = [];
    window.addEventListener("scroll", function(){ lastScroll = Date.now(); }, {passive:true});
    document.addEventListener("touchstart", function(){ touching = true; if (armed){ armed = false; setTimeout(heal, 0); setTimeout(heal, 350); } }, {passive:true, capture:true});
    document.addEventListener("touchend", function(){ touching = false; setTimeout(check, 400); }, {passive:true, capture:true});
    document.addEventListener("touchcancel", function(){ touching = false; }, {passive:true, capture:true});
    function viewH(){ var vv = window.visualViewport; return vv ? vv.height + vv.offsetTop : window.innerHeight; }
    function heal(){
      var nav = bar(), de = document.documentElement;
      de.style.minHeight = (window.innerHeight + 1) + "px"; void de.offsetHeight; de.style.minHeight = "";
      if (nav){ nav.style.transform = "translateZ(0)"; void nav.offsetHeight; nav.style.transform = ""; }
      // kleiner Scroll-Schubs zwingt iOS, feste Elemente neu zu setzen; nie während der Finger scrollt
      if (!touching && Date.now() - lastScroll > 200){ var y = window.scrollY; window.scrollTo(0, y + 1); window.scrollTo(0, y); }
    }
    function typing(){ var a = document.activeElement; return !!(a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)); }
    function standalone(){ try { return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } }
    function check(){
      var nav = bar(); if (!nav || touching || typing()) return;
      var vv = window.visualViewport; if (vv && vv.scale && Math.abs(vv.scale - 1) > .01) return;
      var r = nav.getBoundingClientRect(); if (!r.height) return;
      var gap = parseFloat(getComputedStyle(nav).bottom) || 0; // die Leiste schwebt etwas über dem Rand
      var off = Math.abs(r.bottom + gap - viewH()) > 2;
      // als App vom Home-Bildschirm muss die Leiste unten am Bildschirm sitzen, auch wenn iOS sich bei der Höhe vertut
      if (!off && standalone() && /iphone/i.test(navigator.userAgent) && window.screen){
        var sh = window.innerWidth > window.innerHeight ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
        off = r.bottom + gap < sh - 40;
      }
      if (!off) return;
      var t = Date.now(); autoHeals = autoHeals.filter(function(x){ return t - x < 60000; }); if (autoHeals.length >= 4) return; // nie in eine Schleife geraten
      autoHeals.push(t); soon();
    }
    function soon(){ timers.forEach(clearTimeout); timers = [0, 150, 450, 1100].map(function(ms){ return setTimeout(heal, ms); }); armed = true; }
    ["pageshow", "focus", "orientationchange"].forEach(function(t){ window.addEventListener(t, soon); });
    window.addEventListener("resize", function(){ setTimeout(check, 60); setTimeout(check, 500); });
    document.addEventListener("visibilitychange", function(){ if (!document.hidden) soon(); });
    if (window.visualViewport) window.visualViewport.addEventListener("resize", function(){ setTimeout(check, 60); });
    // Sicherheitsnetz, sparsam: alle 3 Sekunden, nie während oder kurz nach dem Scrollen
    setInterval(function(){ if (!document.hidden && Date.now() - lastScroll > 800) check(); }, 3000);
  })();

  /* ---------- Flüssiges Scrollen: LG.touchMove(fn) ----------
     Ein touchmove-Listener mit {passive:false} auf document zwingt iOS, vor JEDEM Scroll-Schritt das Skript zu fragen.
     Läuft im Skript gerade etwas, ruckelt das Scrollen. Braucht die App so einen Listener (Ziehen zum Aktualisieren,
     Fenster runterziehen, Scroll-Sperre bei offenem Fenster), dann statt
        document.addEventListener("touchmove", fn, {passive:false})
     besser
        LG.touchMove(fn)
     verwenden. Der Listener ist dann nur aktiv, wenn die Seite ganz oben steht oder <html> die Klasse "locked" hat
     (die Klasse beim Öffnen eines Fensters setzen). Bedingung bei Bedarf in need() anpassen. */
  var TM = {fns:[], on:false};
  function need(){ return document.documentElement.classList.contains("locked") || window.scrollY <= 4; }
  function tmSync(){ var n = need(); if (n === TM.on) return; TM.on = n; TM.fns.forEach(function(f){ if (n) document.addEventListener("touchmove", f, {passive:false}); else document.removeEventListener("touchmove", f, {passive:false}); }); }
  var tr = 0; window.addEventListener("scroll", function(){ if (!tr) tr = requestAnimationFrame(function(){ tr = 0; tmSync(); }); }, {passive:true});
  new MutationObserver(tmSync).observe(document.documentElement, {attributes:true, attributeFilter:["class"]});
  tmSync();
  window.LG = window.LG || {};
  window.LG.touchMove = function(fn){ TM.fns.push(fn); if (TM.on) document.addEventListener("touchmove", fn, {passive:false}); };
  window.LG.select = function(i){ var nav = bar(), b = nav && btns(nav)[i]; if (b) b.click(); };
})();

/* Langes Drücken auf Leiste und Knöpfe: kein Kontextmenü, kein Ziehen */
(function(){
  function inUi(t){ return t&&t.closest&&t.closest('nav.lg-tabbar,button,a,#chfab,.cd'); }
  document.addEventListener('dragstart',function(e){ if(inUi(e.target)) e.preventDefault(); },true);
  document.addEventListener('contextmenu',function(e){ if(inUi(e.target)&&!e.target.closest('input,textarea')) e.preventDefault(); },true);
  document.addEventListener('selectstart',function(e){ if(e.target.closest&&e.target.closest('nav.lg-tabbar')) e.preventDefault(); },true);
})();
