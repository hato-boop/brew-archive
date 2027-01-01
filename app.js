/* BREW ARCHIVE app */
(function(){
"use strict";
const D = window.BREW_DATA;
const $ = (s,el)=> (el||document).querySelector(s);
const $$ = (s,el)=> Array.from((el||document).querySelectorAll(s));
const esc = s => String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = ()=> "id"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const LS_KEY = "brewArchive.v1";

function daysAgoStr(n){
  const d=new Date(); d.setDate(d.getDate()-n);
  const p=x=>String(x).padStart(2,"0");
  return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());
}
function seedBeans(){
  return [
    {id:"seed-ethiopia",name:"エチオピア イルガチェフェ",roaster:"サンプルロースター",origin:"エチオピア",variety:"エチオピア原種",process:"ウォッシュド",roast:1,scores:[5,4,1,2,5],date:daysAgoStr(5),roastDate:daysAgoStr(5),cleanTags:["シングルオリジン","高標高（1,600m+）"],qualityMemo:"",memo:"ジャスミンと桃。浅煎りの華やかさ。",beanType:"シングル",price:1680,weight:200},
    {id:"seed-brazil",name:"ブラジル セラード",roaster:"サンプルロースター",origin:"ブラジル",variety:"カトゥアイ",process:"ナチュラル",roast:5,scores:[2,4,3,4,3],date:daysAgoStr(18),roastDate:daysAgoStr(18),cleanTags:["シングルオリジン"],qualityMemo:"",memo:"ナッツとチョコ。中深煎りの甘み。",beanType:"シングル",price:1280,weight:200}
  ];
}
function seedNotes(){
  const today=new Date().toLocaleDateString("sv-SE");
  return [
    {id:"seed-note-caffeine",title:"起床直後90分を避けるカフェインタイミング",tag:"バイオハック",
     body:"起床直後は体内の覚醒リズムが働いているため、カフェインは起床から少し時間を置いて摂ると体感が安定しやすい、という一般的な目安メモ。自分の集中度・睡眠ログで確かめる。",date:today},
    {id:"seed-note-2050",title:"2050年問題と雲南省・高標高シフト",tag:"産地・2050",
     body:"気候変動で低標高の適地が減る一方、中国・雲南省など高標高の新興産地や耐病・耐暑品種が注目されている。MAPタブの2050年シフトで確認できる。",date:today}
  ];
}
const DEFAULT_CUTOFF={bedtime:"23:30",hoursBefore:8};
function sanitizeCutoff(c){
  if(!c||typeof c!=="object") return {...DEFAULT_CUTOFF};
  const bedtime=/^\d{2}:\d{2}$/.test(c.bedtime||"")?c.bedtime:DEFAULT_CUTOFF.bedtime;
  const hoursBefore=[6,8,10].includes(Number(c.hoursBefore))?Number(c.hoursBefore):8;
  return {bedtime,hoursBefore};
}
let store;
try{ store = JSON.parse(localStorage.getItem(LS_KEY)||"null"); }catch(e){ store = null; }
if(!store || !Array.isArray(store.beans) || !Array.isArray(store.logs)){
  store = {beans:seedBeans(), logs:[], theme:"light",
    cutoffSettings:{...DEFAULT_CUTOFF}, futureNotes:seedNotes()};
  save();
}
if(!store.cutoffSettings) store.cutoffSettings={...DEFAULT_CUTOFF};
store.cutoffSettings=sanitizeCutoff(store.cutoffSettings);
if(!Array.isArray(store.futureNotes)){ store.futureNotes=seedNotes(); save(); }
if(typeof store.sound!=="boolean"){ store.sound=true; save(); }
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(store)); }catch(e){} }

const state = {
  tab:"map",
  mapFilter:"すべて", mapSelected:"ethiopia", mapLayer:"normal",
  beansSub:"tree", varietySelected:"geisha", varietyFocus:"all", varietyTheme:"all", speciesOpen:false, beanQuery:"", editingBean:null, beanSort:"new", cherryLayer:"mucilage", processSelected:"washed",
  chartA:"origin:ethiopia", chartB:"origin:brazil", roastIdx:4, chartSub:"radar", matrixFilter:"all", matrixSelected:null,
  brewRecipe:"basic", dose:15, ratio:15, taste46:"sweet", brewBean:"", brewMemo:"", adjustSelected:null,
  waterOpen:false, brewCondition:null,
  brewFeedback:{drankAt:"",focus:"",gut:"",sleep:"未記録"},
  timer:{elapsed:0, running:false, startedAt:0, base:0, raf:0, beeped:{}},
  diag:{step:0, answers:[], result:null, pending:false},
  labSub:"diag", noteQuery:"", noteTag:"すべて", editingNote:null,
  editingLog:null, logDraft:null,
  importMode:"merge"
};

function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._h); toast._h = setTimeout(()=>t.classList.remove("show"), 2400);
}
function scrollIntoViewIfNeeded(el){
  if(!el||!el.getBoundingClientRect) return;
  const r=el.getBoundingClientRect();
  if(r.top>window.innerHeight*0.72||r.bottom<70) el.scrollIntoView({behavior:"smooth",block:"start"});
}
function applyTheme(){
  document.documentElement.dataset.theme = store.theme === "dark" ? "dark" : "light";
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute("content", store.theme==="dark" ? "#141517" : "#F6F5F0");
}
$("#themeToggle").addEventListener("click", ()=>{
  store.theme = store.theme==="dark" ? "light" : "dark"; save(); applyTheme(); render();
});
$$(".bottom-nav button").forEach(b=> b.addEventListener("click", ()=>{
  state.tab = b.dataset.tab; window.scrollTo(0,0); render();
}));
const miniTimerBtn=$("#miniTimer");
if(miniTimerBtn) miniTimerBtn.addEventListener("click", ()=>{
  state.tab="brew"; window.scrollTo(0,0); render();
});
/* 2. 他タブ表示中のミニタイマーバッジ */
function updateMiniTimer(){
  const btn=$("#miniTimer"); if(!btn) return;
  const show=state.tab!=="brew"&&(state.timer.running||state.timer.elapsed>0);
  btn.hidden=!show;
  if(show){
    btn.classList.toggle("paused",!state.timer.running);
    const t=$("#miniTimerTime"); if(t) t.textContent=fmtTime(state.timer.elapsed);
    const d=$("#miniTimerDot"); if(d) d.textContent=state.timer.running?"●":"○";
  }
}
/* 1a. Screen Wake Lock（非対応・拒否時は黙ってフォールバック） */
let wakeLock=null;
function updateWakeIndicator(){
  const el=$("#wakeIndicator"); if(el) el.hidden=!wakeLock;
}
async function requestWakeLock(){
  if(!state.timer.running||wakeLock) return;
  try{
    if(navigator.wakeLock&&navigator.wakeLock.request){
      wakeLock=await navigator.wakeLock.request("screen");
      if(wakeLock&&wakeLock.addEventListener)
        wakeLock.addEventListener("release",()=>{ wakeLock=null; updateWakeIndicator(); });
      if(!state.timer.running) releaseWakeLock();
    }
  }catch(e){ wakeLock=null; }
  updateWakeIndicator();
}
function releaseWakeLock(){
  const wl=wakeLock; wakeLock=null; updateWakeIndicator();
  if(wl){ try{ const p=wl.release&&wl.release(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
}
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="visible"&&state.timer.running) requestWakeLock();
});
/* 1b. Web Audioステップ通知 */
let audioCtx=null;
function ensureAudio(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return null;
    if(!audioCtx) audioCtx=new AC();
    if(audioCtx.state==="suspended"&&audioCtx.resume) audioCtx.resume().catch(()=>{});
    return audioCtx;
  }catch(e){ return null; }
}
function beep(freq,delay,dur){
  const ctx=audioCtx; if(!ctx) return;
  try{
    const t0=ctx.currentTime+delay;
    const osc=ctx.createOscillator(), gain=ctx.createGain();
    osc.type="sine"; osc.frequency.value=freq;
    gain.gain.setValueAtTime(0.0001,t0);
    gain.gain.exponentialRampToValueAtTime(0.18,t0+0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0+dur+0.05);
  }catch(e){}
}
function playStepBeep(isFinal){
  if(!store.sound||!ensureAudio()) return;
  if(isFinal){ beep(1046,0,0.16); beep(1318,0.2,0.24); }
  else beep(880,0,0.16);
}
function checkStepBeeps(steps,elapsed){
  steps.forEach((s,i)=>{
    if(elapsed>=s.time&&!state.timer.beeped[i]){
      state.timer.beeped[i]=true;
      /* 直前に到達したステップだけ鳴らす（復帰時の過去分は鳴らさない） */
      if(elapsed-s.time<1.5) playStepBeep(i===steps.length-1);
    }
  });
}

/* ---------- shared components ---------- */
function bars(scores, labels){
  return scores.map((v,i)=>
    `<div class="bar-row"><span>${esc(labels[i])}</span><span class="bar"><i style="width:${v/5*100}%"></i></span><span class="num">${v}</span></div>`
  ).join("");
}
function radarSVG(aScores, bScores, aName, bName){
  const cx=170, cy=150, R=104;
  const pt=(i,v)=>{ const ang=-Math.PI/2 + i*2*Math.PI/5; const r=R*v/5;
    return [cx+r*Math.cos(ang), cy+r*Math.sin(ang)]; };
  let grid="";
  for(let level=1;level<=5;level++){
    const pts=[0,1,2,3,4].map(i=>pt(i,level).map(n=>n.toFixed(1)).join(",")).join(" ");
    grid+=`<polygon points="${pts}" fill="none" stroke="var(--line)" stroke-width="1"/>`;
  }
  let spokes="", labels="";
  for(let i=0;i<5;i++){
    const [x,y]=pt(i,5); spokes+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/>`;
    const [lx,ly]=pt(i,6.05);
    labels+=`<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-size="14" font-weight="700" fill="var(--text)">${D.axes[i]}</text>`;
  }
  const poly=(scores,stroke,dash,fill)=>{
    const pts=scores.map((v,i)=>pt(i,v).map(n=>n.toFixed(1)).join(",")).join(" ");
    const dots=scores.map((v,i)=>{const [x,y]=pt(i,v);return `<circle cx="${x}" cy="${y}" r="4" fill="var(--card)" stroke="${stroke}" stroke-width="2.5"/>`;}).join("");
    return `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" ${dash?'stroke-dasharray="7 5"':""} stroke-linejoin="round"/>${dots}`;
  };
  return `<div class="svg-wrap"><svg viewBox="0 0 340 300" role="img" aria-label="${esc(aName)}と${esc(bName)}の5軸レーダーチャート">
    ${grid}${spokes}
    ${bScores?poly(bScores,"var(--blue)",true,"rgba(53,92,125,.14)"):""}
    ${poly(aScores,"var(--amber2)",false,"rgba(217,119,6,.18)")}
    ${labels}<text x="${cx+12}" y="${cy-R+5}" font-size="11" fill="var(--sub)" font-family="var(--mono)">5</text></svg></div>`;
}
function fmtTime(sec){
  sec=Math.max(0,Math.round(sec));
  return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");
}

/* ---------- MAP ---------- */
const MAP_FILTERS=["すべて","アフリカ","中南米","アジア・中東","フルーティー系","ナッツ・チョコ系","標高1,800m以上"];
function originMatches(o){
  const f=state.mapFilter;
  if(f==="すべて") return true;
  if(f==="標高1,800m以上") return o.alt[1]>=1800;
  if(f==="フルーティー系"||f==="ナッツ・チョコ系") return o.type===f;
  return o.region===f;
}
/* ラベル配置：全角1文字=フォントサイズ分の幅＋縁取り4.5として
   全ラベル・回帰線/赤道表示・ピン（選択時r=12）の矩形が
   4単位以上離れるよう手作業で配置（密集する中米は上下に逃がす） */
const MAP_LABEL={
  guatemala:{dx:-18,dy:-8,anchor:"end"},
  elsalvador:{dx:-6,dy:30,anchor:"end"},
  costarica:{dx:-16,dy:44,anchor:"end"},
  panama:{dx:18,dy:-4,anchor:"start"},
  jamaica:{dx:0,dy:-26,anchor:"middle"},
  colombia:{dx:18,dy:14,anchor:"start"},
  peru:{dx:-18,dy:6,anchor:"end"},
  brazil:{dx:20,dy:8,anchor:"start"},
  ethiopia:{dx:20,dy:10,anchor:"start"},
  kenya:{dx:20,dy:-4,anchor:"start"},
  rwanda:{dx:-20,dy:28,anchor:"end"},
  yemen:{dx:20,dy:-10,anchor:"start"},
  yunnan:{dx:0,dy:-24,anchor:"middle"},
  vietnam:{dx:18,dy:6,anchor:"start"},
  indonesia:{dx:0,dy:38,anchor:"middle"}
};
function mapSVG(){
  const W=760,H=440;
  const X=lon=>(lon+140)/295*W, Y=lat=>(42-lat)/84*H;
  const beltTop=Y(25), beltBot=Y(-25), eq=Y(0);
  const polys=[
    [[-168,66],[-140,70],[-125,72],[-110,68],[-95,69],[-85,66],[-80,62],[-78,58],[-65,50],[-60,46],[-70,42],[-74,39],[-76,35],[-81,31],[-81,26],[-84,30],[-89,30],[-94,29],[-97,26],[-97,22],[-94,18],[-90,21],[-87,21],[-86,16],[-83,9],[-79,9],[-83,15],[-90,14],[-95,16],[-102,18],[-105,20],[-110,24],[-114,29],[-117,33],[-122,37],[-124,46],[-130,56],[-150,60],[-165,60]],
    [[-79,9],[-72,12],[-64,10],[-52,5],[-44,-3],[-35,-8],[-39,-15],[-40,-22],[-48,-28],[-53,-34],[-58,-39],[-65,-41],[-65,-47],[-69,-52],[-71,-54],[-74,-50],[-73,-44],[-73,-37],[-71,-30],[-70,-20],[-70,-18],[-75,-15],[-77,-12],[-80,-5],[-80,1],[-77,4]],
    [[-17,15],[-10,31],[0,36],[10,37],[20,32],[30,31],[35,28],[38,22],[43,12],[48,11],[51,12],[48,5],[42,-2],[40,-10],[36,-20],[33,-27],[26,-34],[19,-35],[16,-29],[12,-18],[13,-10],[9,-1],[9,4],[2,6],[-7,4],[-13,8]],
    [[-9,43],[-2,49],[0,51],[8,54],[18,56],[21,60],[25,66],[32,70],[45,68],[60,69],[80,73],[105,77],[130,72],[155,70],[178,66],[170,60],[158,52],[142,50],[140,40],[129,33],[122,30],[110,20],[108,12],[104,6],[100,8],[98,16],[92,21],[88,22],[80,15],[77,8],[72,20],[66,25],[57,27],[52,26],[48,30],[43,12],[40,15],[35,28],[36,36],[28,41],[22,38],[12,44],[3,43],[-2,37],[-9,37]],
    [[113,-22],[114,-32],[118,-35],[126,-32],[132,-32],[136,-35],[140,-38],[145,-38],[150,-37],[153,-28],[153,-22],[146,-19],[142,-11],[136,-12],[132,-11],[126,-14],[122,-17],[117,-20]]
  ];
  const land=polys.map(p=>`<polygon points="${p.map(([lo,la])=>X(lo).toFixed(1)+","+Y(la).toFixed(1)).join(" ")}" fill="var(--soft)" stroke="var(--line)" stroke-width="1.5" stroke-linejoin="round"/>`).join("");
  let grid="";
  for(let lon=-120;lon<=150;lon+=30) grid+=`<line x1="${X(lon)}" y1="0" x2="${X(lon)}" y2="${H}" stroke="var(--line)" stroke-width=".6" opacity=".55"/>`;
  const future=state.mapLayer==="future";
  const ordered=D.origins.slice().sort((a,b)=>(a.id===state.mapSelected?1:0)-(b.id===state.mapSelected?1:0));
  const pins=ordered.map(o=>{
    const match=originMatches(o), sel=state.mapSelected===o.id;
    const L=MAP_LABEL[o.id]||{dx:0,dy:-18,anchor:"middle"};
    const cx=X(o.lon), cy=Y(o.lat), r=sel?12:10;
    const lx=cx+L.dx, ly=cy+L.dy;
    let shape=`<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
    if(future && o.future2050){
      const st=o.future2050.status;
      if(st==="risk") shape=`<polygon class="shape-risk" points="${cx},${cy-r} ${cx-r},${cy+r*0.8} ${cx+r},${cy+r*0.8}"/>`;
      else if(st==="shift") shape=`<circle class="shape-shift" cx="${cx}" cy="${cy}" r="${r}"/><circle class="shape-shift" cx="${cx}" cy="${cy}" r="${r*0.45}"/>`;
      else shape=`<circle class="shape-stable" cx="${cx}" cy="${cy}" r="${r}"/>`;
    }
    const leader=Math.hypot(L.dx,L.dy)>20
      ?`<line x1="${cx}" y1="${cy}" x2="${lx}" y2="${L.dy>0?ly-19:ly+7}" stroke="var(--sub)" stroke-width="1.2" stroke-dasharray="3 3" opacity=".65"/>`:"";
    return `<g class="pin ${sel?"selected":""} ${match?"":"dim"}" data-origin="${o.id}" role="button" aria-label="${esc(o.name)}">
      <circle class="hit" cx="${cx}" cy="${cy}" r="34"/>
      ${leader}${shape}
      <text x="${lx}" y="${ly}" text-anchor="${L.anchor}" font-size="16.5">${esc(o.name)}</text></g>`;
  }).join("");
  return `<div class="svg-wrap"><svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="コーヒーベルト世界地図">
    <rect x="0" y="${beltTop}" width="${W}" height="${beltBot-beltTop}" fill="rgba(217,119,6,.13)"/>
    ${grid}${land}
    <line x1="0" y1="${beltTop}" x2="${W}" y2="${beltTop}" stroke="var(--amber2)" stroke-dasharray="6 5"/>
    <line x1="0" y1="${beltBot}" x2="${W}" y2="${beltBot}" stroke="var(--amber2)" stroke-dasharray="6 5"/>
    <line x1="0" y1="${eq}" x2="${W}" y2="${eq}" stroke="var(--amber)" stroke-width="1.4"/>
    <text x="${W-8}" y="${beltTop+20}" text-anchor="end" font-size="13" fill="var(--amber)" font-family="var(--mono)" font-weight="700">+25° 北回帰線</text>
    <text x="${W-8}" y="${eq-8}" text-anchor="end" font-size="13" fill="var(--amber)" font-family="var(--mono)" font-weight="700">0° 赤道</text>
    <text x="8" y="${beltBot+20}" font-size="13" fill="var(--amber)" font-family="var(--mono)" font-weight="700">−25° 南回帰線　COFFEE BELT</text>
    ${pins}</svg></div>`;
}
const FUTURE_LABEL={risk:"▲ リスク高（適地減少）",shift:"◎ 高標高・新興注目",stable:"○ 比較的安定・品種適応"};
function renderMap(){
  const o=D.origins.find(x=>x.id===state.mapSelected)||D.origins[0];
  const list=D.origins.filter(originMatches);
  const future=state.mapLayer==="future";
  return `
  <h1>MAP｜産地マップ</h1>
  <p class="lead">Coffee Belt Map。赤道±25度のコーヒーベルトと主要15産地（中国・雲南省を含む）。ピンをタップすると詳細が出ます。</p>
  <div class="chip-row">${MAP_FILTERS.map(f=>`<button type="button" class="chip" data-map-filter="${esc(f)}" aria-pressed="${state.mapFilter===f}">${esc(f)}</button>`).join("")}</div>
  <section class="card">
    <div class="subtabs" style="grid-template-columns:1fr 1fr" role="group" aria-label="マップレイヤー切替">
      <button type="button" data-map-layer="normal" aria-pressed="${!future}">通常マップ</button>
      <button type="button" data-map-layer="future" aria-pressed="${future}">2050年シフト</button>
    </div>
    ${mapSVG()}
    ${future?`<div class="legend">
      <span><span class="badge risk">▲ risk</span>適地減少リスク高</span>
      <span><span class="badge shift">◎ shift</span>高標高・新興注目</span>
      <span><span class="badge stable">○ stable</span>比較的安定</span>
    </div>`:""}
    <p class="muted" style="margin:8px 0 0">表示中 ${list.length} 産地／全${D.origins.length}産地</p>
  </section>
  <div class="two-col">
    <section class="card" id="mapDetail" aria-label="産地詳細">
      <h2>${esc(o.name)} <span class="muted" style="font-size:12px">${esc(o.en)}・${esc(o.region)}</span></h2>
      <p style="margin:0 0 6px">${esc(o.desc)}</p>
      <dl class="kv">
        <dt>標高</dt><dd>${o.alt[0].toLocaleString()}〜${o.alt[1].toLocaleString()}m</dd>
        <dt>収穫期</dt><dd>${esc(o.harvest)}</dd>
        <dt>精製</dt><dd>${esc(o.process)}</dd>
        <dt>主要品種</dt><dd>${esc(o.varieties)}</dd>
        <dt>焙煎度</dt><dd>${esc(o.roast)}</dd>
      </dl>
      <div>${o.notes.map(n=>`<span class="tag">${esc(n)}</span>`).join("")}</div>
      ${future&&o.future2050?`<div class="future-block">
        <h3>2050 OUTLOOK</h3>
        <span class="badge ${esc(o.future2050.status)}">${esc(FUTURE_LABEL[o.future2050.status]||o.future2050.status)}</span>
        <p style="margin:4px 0 0">${esc(o.future2050.note)}</p>
      </div>`:""}
      <h3 style="margin-top:12px">5軸スコア</h3>
      ${bars(o.scores,D.axes)}
    </section>
    <section aria-label="産地一覧">
      ${list.map(x=>`<button type="button" class="list-item" data-origin="${x.id}" aria-pressed="${state.mapSelected===x.id}">
        <b>${esc(x.name)}${future&&x.future2050?` <span class="badge ${esc(x.future2050.status)}">${esc(FUTURE_LABEL[x.future2050.status]||"")}</span>`:""}</b><small>${esc(x.region)}・標高${x.alt[0].toLocaleString()}〜${x.alt[1].toLocaleString()}m・${esc(x.notes.slice(0,3).join("／"))}</small>
      </button>`).join("") || `<p class="muted">該当する産地がありません。</p>`}
    </section>
  </div>`;
}
function bindMap(){
  $$("[data-map-layer]").forEach(b=>b.addEventListener("click",()=>{state.mapLayer=b.dataset.mapLayer;render();}));
  $$("[data-map-filter]").forEach(b=>b.addEventListener("click",()=>{state.mapFilter=b.dataset.mapFilter;render();}));
  $$("[data-origin]").forEach(el=>el.addEventListener("click",()=>{
    state.mapSelected=el.dataset.origin; render();
    scrollIntoViewIfNeeded($("#mapDetail"));
  }));
}

/* ---------- BEANS ---------- */
const SPECIES_META={
  arabica:{label:"ARABICA",cls:"sp-arabica"},
  robusta:{label:"ROBUSTA",cls:"sp-robusta"},
  hybrid:{label:"HYBRID",cls:"sp-hybrid"},
  rare:{label:"RARE",cls:"sp-rare"}
};
const VARIETY_FOCUS={
  all:{label:"全体",viewBox:"0 0 1520 1120"},
  birth:{label:"種の誕生",viewBox:"0 0 1520 300"},
  typica:{label:"ティピカ・エチオピア",viewBox:"0 250 840 560"},
  bourbon:{label:"ブルボン系",viewBox:"620 250 900 560"},
  hybrid:{label:"ハイブリッド・2050",viewBox:"0 640 1520 480"}
};
const VARIETY_THEMES=[
  ["all","すべて"],["classic","王道クラシック"],["rare","希少・フレーバー重視"],
  ["future","2050年・耐病"],["lowcaf","低カフェイン・他種"]
];
function varietyById(id){ return D.varieties.find(v=>v.id===id); }
function speciesBadge(v){
  const m=SPECIES_META[v.species]||SPECIES_META.arabica;
  return `<span class="species-badge ${m.cls}">${m.label}</span>`;
}
function varietyTreeSVG(){
  const focus=VARIETY_FOCUS[state.varietyFocus]||VARIETY_FOCUS.all;
  const pos={}; D.varieties.forEach(v=>{ pos[v.id]=[v.x,v.y]; });
  const wOf=v=>Math.max(112,Math.min(198,v.name.length*15.5+24));
  let lines="";
  D.varieties.forEach(v=>{
    (v.parents||[]).forEach(pid=>{
      if(!pos[pid]) return;
      const [x1,y1]=pos[pid],[x2,y2]=pos[v.id];
      const cross=(v.parents||[]).length>1;
      lines+=`<path class="tree-line${cross?" cross":""}" d="M${x1} ${y1+24} C ${x1} ${(y1+y2)/2}, ${x2} ${(y1+y2)/2}, ${x2} ${y2-24}" fill="none"/>`;
    });
  });
  const labels=`
    <text class="tree-group-label" x="340" y="262" text-anchor="middle">アラビカ3大分岐</text>
    <text class="tree-group-label" x="760" y="688" text-anchor="middle">カティモール系／サルチモール系／F1ハイブリッド</text>`;
  const nodes=D.varieties.map(v=>{
    const [x,y]=pos[v.id], sel=state.varietySelected===v.id;
    const dim=state.varietyTheme!=="all"&&!(v.themes||[]).includes(state.varietyTheme);
    const w=wOf(v), m=SPECIES_META[v.species]||SPECIES_META.arabica;
    const inner=v.species==="rare"
      ? `<rect class="node-inner" x="${x-w/2+5}" y="${y-19}" width="${w-10}" height="38" rx="19"/>`:"";
    return `<g class="pin tree-node ${m.cls} ${sel?"selected":""} ${dim?"dim":""}" data-variety="${v.id}" role="button" tabindex="0" aria-label="${esc(v.name)}（${m.label}）">
      <rect class="hit" x="${x-w/2}" y="${y-36}" width="${w}" height="72"/>
      <rect class="node-box" x="${x-w/2}" y="${y-24}" width="${w}" height="48" rx="24"/>${inner}
      <text x="${x}" y="${y+6}" text-anchor="middle">${esc(v.name)}</text></g>`;
  }).join("");
  return `<div class="svg-wrap"><svg class="tree-svg" viewBox="${focus.viewBox}" role="img" aria-label="品種系統図（${esc(focus.label)}）">${lines}${labels}${nodes}</svg></div>
  <div class="legend species-legend" aria-label="種の凡例">
    <span><i class="legend-box sp-arabica"></i>ARABICA 実線</span>
    <span><i class="legend-box sp-robusta"></i>ROBUSTA 実線・濃茶</span>
    <span><i class="legend-box sp-hybrid"></i>HYBRID 破線</span>
    <span><i class="legend-box sp-rare"></i>RARE 二重線</span>
  </div>`;
}
function speciesBoardHTML(){
  const cards=D.speciesBoard.map(sp=>{
    const v=varietyById(sp.id);
    const sel=state.varietySelected===sp.id;
    return `<button type="button" class="species-card ${v?(SPECIES_META[v.species]||{}).cls||"":""}" data-species-node="${sp.id}" aria-pressed="${sel}">
      <span class="species-card-head"><b>${esc(sp.name)}</b>${v?speciesBadge(v):""}</span>
      <span class="species-latin">${esc(sp.latin)}</span>
      <span class="species-stats">シェア ${esc(sp.share)}｜カフェイン ${esc(sp.caffeine)}｜${esc(sp.altitude)}</span>
      <span class="species-note">${esc(sp.note)}</span>
    </button>`;
  }).join("");
  return `<section class="card species-board">
    <div class="species-board-head">
      <h2>① 種（Species）比較ボード</h2>
      <button type="button" class="chip" data-species-toggle aria-expanded="${state.speciesOpen}">${state.speciesOpen?"閉じる":"開く"}</button>
    </div>
    ${state.speciesOpen?`<div class="species-grid">${cards}</div>
    <p class="muted">各種をタップすると、下の系統図の該当ノードを選択します。カフェイン量は一般的な目安です。</p>`
    :`<p class="muted" style="margin:0">主要5種（アラビカ／ロブスタ／リベリカ／エウゲニオイデス／ステノフィラ）を比較できます。</p>`}
  </section>`;
}
function varietyDetailHTML(v){
  const parents=(v.parents||[]).map(varietyById).filter(Boolean);
  const children=D.varieties.filter(x=>(x.parents||[]).includes(v.id));
  const jump=(list,label)=>list.length?`<div class="parentage"><span class="parentage-label">${label}</span>${
    list.map((x,i)=>`${i?'<span class="parentage-x">×</span>':""}<button type="button" class="chip" data-variety="${x.id}">${esc(x.name)}</button>`).join("")}</div>`:"";
  const stars="★".repeat(v.rarity)+"☆".repeat(3-v.rarity);
  return `<section class="card" id="varietyDetail">
    <h2>③ ${esc(v.name)} ${speciesBadge(v)}</h2>
    <p style="margin:0">${esc(v.note)}</p>
    ${jump(parents,"親：")}${jump(children,"子：")}
    <div class="status-grid" aria-label="計器ステータス">
      <div class="status-box"><span>カフェイン目安</span><b>${esc(v.caffeine)}</b></div>
      <div class="status-box"><span>耐病・2050適性</span><b>${esc(v.resilience2050)}</b></div>
      <div class="status-box"><span>希少度</span><b>${stars}</b></div>
    </div>
    <dl class="kv"><dt>系統</dt><dd>${esc(v.group)}</dd><dt>風味</dt><dd>${esc(v.flavor)}</dd>
    <dt>栽培標高</dt><dd>${esc(v.altitude)}</dd><dt>代表産地</dt><dd>${esc(v.regions)}</dd></dl>
  </section>`;
}
const CLEAN_TAGS=["シングルオリジン","オーガニック","高標高（1,600m+）","トレーサブル","カビ毒対策・クリーン"];
function freshness(roastDate, now){
  if(!roastDate) return null;
  const d=new Date(roastDate+"T00:00:00");
  if(isNaN(d)) return null;
  const today=now?new Date(now):new Date();
  today.setHours(0,0,0,0);
  const days=Math.round((today-d)/86400000);
  if(days<0) return {days,label:"焙煎日が未来です（日付を確認）",cls:"aging"};
  if(days<=3) return {days,label:"AGING（ガス抜き中）",cls:"aging"};
  if(days<=14) return {days,label:"PEAK（飲み頃・ベスト）",cls:"peak"};
  if(days<=30) return {days,label:"GOOD（安定）",cls:"good"};
  return {days,label:"OXIDIZED（酸化注意）",cls:"oxidized"};
}

/* ---------- phase 5: cherry layers / bean spec ---------- */
const CHERRY_LAYERS=[
 {id:"skin",name:"外皮（スキン）",short:"外皮",color:"#B3261E",role:"果実を守る一番外側の皮。完熟の目安（赤・黄など色づき）にもなります。",effect:"ナチュラルでは果実全体の糖分・香りを豆へ移す過程に関わります。除去するとクリーンな方向へ寄ります。"},
 {id:"pulp",name:"果肉（パルプ）",short:"果肉",color:"#E8A13A",role:"糖分と水分を含む果肉部分。発酵の栄養源になります。",effect:"残して発酵・乾燥させると甘みや果実味、ワイニーさが出やすくなります。"},
 {id:"mucilage",name:"ミュシレージ（ペクチン層）",short:"ミュシレージ",color:"#F0CE7E",role:"パーチメントを覆う粘液質の層。糖分が多く、ハニー精製で残す部分です。",effect:"甘みとフルーティーさの源。残す量が多いほど（ブラックハニー等）甘み・果実味が強まる傾向があります。"},
 {id:"parchment",name:"パーチメント（内果皮）",short:"パーチメント",color:"#D9C7A5",role:"生豆を包む硬い殻。乾燥中は豆を守る鎧の役割をします。",effect:"乾燥後に脱穀して除去します。スマトラ式では半乾燥の途中で外すため、豆が膨らみ独特のコクが出ます。"},
 {id:"silver",name:"シルバースキン（銀皮）",short:"シルバースキン",color:"#B9C0C7",role:"生豆の表面に密着する薄い膜。",effect:"焙煎時に剥がれてチャフ（銀皮屑）になります。残り具合は見た目や雑味の感じ方に影響することがあります。"},
 {id:"seed",name:"コーヒー生豆（種子）",short:"生豆",color:"#7E9B6A",role:"焙煎して飲む本体。糖・アミノ酸・脂質・カフェインなどを含みます。",effect:"焙煎でメイラード反応などが進み、香り・酸味・苦味・コクの骨格が決まります。"}
];
const PROCESS_LAYERS={
 washed:{skin:"remove",pulp:"remove",mucilage:"remove",parchment:"keep",silver:"keep",seed:"keep",note:"外皮・果肉・ミュシレージを除き、パーチメントに包まれた状態で乾燥します。"},
 natural:{skin:"keep",pulp:"keep",mucilage:"keep",parchment:"keep",silver:"keep",seed:"keep",note:"6層すべてを残し、果実のまま乾燥します。"},
 honey:{skin:"remove",pulp:"remove",mucilage:"keep",parchment:"keep",silver:"keep",seed:"keep",note:"外皮・果肉を除き、ミュシレージを残して乾燥します。残す量でイエロー／レッド／ブラックに分かれます。"},
 anaerobic:{skin:"keep",pulp:"ferment",mucilage:"ferment",parchment:"keep",silver:"keep",seed:"keep",note:"密閉・無酸素環境で、果肉／ミュシレージの糖分を発酵させて風味を強く引き出します（果実のまま／果肉除去後の両方式があります）。"},
 sumatra:{skin:"remove",pulp:"remove",mucilage:"half",parchment:"half",silver:"keep",seed:"keep",note:"パーチメントを半乾燥の途中で脱穀し、生豆の状態で本乾燥します。"}
};
const LAYER_STATE_LABEL={keep:"残す",remove:"除去",half:"途中まで／一部",ferment:"発酵に使う"};
function cherrySVG(){
  const proc=PROCESS_LAYERS[state.processSelected]||PROCESS_LAYERS.washed;
  /* 外側から内側へ同心楕円。中心は生豆（割れ目付き） */
  const rings=[
    {id:"skin",rx:104,ry:118},{id:"pulp",rx:92,ry:106},{id:"mucilage",rx:76,ry:90},
    {id:"parchment",rx:60,ry:74},{id:"silver",rx:46,ry:60}
  ];
  const cx=122,cy=150;
  const styleFor=id=>{
    const st=proc[id];
    if(st==="remove") return `opacity:.16" stroke-dasharray="5 5`;
    if(st==="half") return `opacity:.55" stroke-dasharray="7 4`;
    if(st==="ferment") return `opacity:1" stroke-dasharray="3 3`;
    return `opacity:1`;
  };
  let svg=rings.map(r=>{
    const layer=CHERRY_LAYERS.find(l=>l.id===r.id);
    const sel=state.cherryLayer===r.id;
    return `<g class="cherry-layer" data-cherry-layer="${r.id}" tabindex="0" role="button" aria-label="${esc(layer.name)}の解説" aria-pressed="${sel}">
      <ellipse cx="${cx}" cy="${cy}" rx="${r.rx}" ry="${r.ry}" fill="${layer.color}" stroke="${sel?"var(--amber)":"rgba(30,20,10,.55)"}" stroke-width="${sel?4:1.6}" style="${styleFor(r.id)}"/></g>`;
  }).join("");
  const seedSel=state.cherryLayer==="seed";
  svg+=`<g class="cherry-layer" data-cherry-layer="seed" tabindex="0" role="button" aria-label="コーヒー生豆（種子）の解説" aria-pressed="${seedSel}">
    <ellipse cx="${cx}" cy="${cy}" rx="34" ry="48" fill="#7E9B6A" stroke="${seedSel?"var(--amber)":"rgba(30,20,10,.55)"}" stroke-width="${seedSel?4:1.6}"/>
    <path d="M${cx} ${cy-46} C ${cx-13} ${cy-18}, ${cx+13} ${cy+18}, ${cx} ${cy+46}" fill="none" stroke="rgba(30,45,20,.65)" stroke-width="4" stroke-linecap="round"/></g>`;
  /* 茎 */
  svg=`<path d="M${cx} ${cy-116} q6 -20 24 -26" fill="none" stroke="#5B6B3A" stroke-width="6" stroke-linecap="round"/>`+svg;
  /* 引き出し線＋ラベル（右側） */
  const labelY={skin:44,pulp:88,mucilage:132,parchment:176,silver:220,seed:264};
  const anchor={skin:[cx+72,cy-88],pulp:[cx+80,cy-62],mucilage:[cx+70,cy-34],parchment:[cx+56,cy-8],silver:[cx+43,cy+22],seed:[cx+30,cy+40]};
  svg+=CHERRY_LAYERS.map((l,i)=>{
    const y=labelY[l.id], [ax,ay]=anchor[l.id], st=proc[l.id];
    const sel=state.cherryLayer===l.id;
    return `<g class="cherry-layer" data-cherry-layer="${l.id}" tabindex="0" role="button" aria-label="${esc(l.name)}の解説">
      <polyline points="${ax},${ay} 238,${y-4} 246,${y-4}" fill="none" stroke="${sel?"var(--amber)":"var(--sub)"}" stroke-width="${sel?2.6:1.4}" ${st==="remove"?'stroke-dasharray="4 4" opacity=".45"':""}/>
      <circle cx="${ax}" cy="${ay}" r="3.4" fill="${sel?"var(--amber)":"var(--sub)"}"/>
      <rect x="246" y="${y-22}" width="150" height="38" rx="8" fill="${sel?"var(--soft)":"transparent"}" stroke="${sel?"var(--amber)":"transparent"}" stroke-width="1.6"/>
      <text x="254" y="${y-4}" font-size="14.5" font-weight="700" fill="var(--text)" ${st==="remove"?'opacity=".45"':""}>${i+1}. ${esc(l.short)}</text>
      <text x="254" y="${y+12}" font-size="11.5" font-family="var(--mono)" fill="var(--sub)">${LAYER_STATE_LABEL[st]}</text></g>`;
  }).join("");
  return `<div class="svg-wrap"><svg class="cherry-svg" viewBox="0 0 404 300" role="img" aria-label="コーヒーチェリー6層断面図">${svg}</svg></div>`;
}
function cherrySectionHTML(){
  const layer=CHERRY_LAYERS.find(l=>l.id===state.cherryLayer)||CHERRY_LAYERS[2];
  const proc=D.processes.find(p=>p.id===state.processSelected)||D.processes[0];
  const procLayers=PROCESS_LAYERS[proc.id]||PROCESS_LAYERS.washed;
  return `<section class="card" id="cherryCard">
    <h2>コーヒーチェリー6層断面図 × 精製連動</h2>
    <p class="muted" style="margin:0 0 8px">層をタップすると解説を表示。下の精製方法カードを選ぶと、発酵・乾燥時に残す層／除去する層（薄く点線）が切り替わります。</p>
    <div class="cherry-proc-note"><span class="badge">${esc(proc.name)}</span><span>${esc(procLayers.note)}</span></div>
    ${cherrySVG()}
    <div class="chip-row" aria-label="層を選ぶ">${CHERRY_LAYERS.map((l,i)=>
      `<button type="button" class="chip" data-cherry-layer="${l.id}" aria-pressed="${state.cherryLayer===l.id}">${i+1}. ${esc(l.short)}</button>`).join("")}</div>
    <div class="cherry-layer-detail" id="cherryDetail">
      <h3>${esc(layer.name)} <span class="badge">${LAYER_STATE_LABEL[procLayers[layer.id]]}（${esc(proc.name)}）</span></h3>
      <p style="margin:0 0 6px"><b>役割：</b>${esc(layer.role)}</p>
      <p style="margin:0"><b>味・抽出・焙煎への影響：</b>${esc(layer.effect)}</p>
    </div>
  </section>`;
}
const BEAN_TYPES=["シングル","ブレンド","デカフェ"];
const BEAN_TYPE_BADGE={"シングル":"SINGLE","ブレンド":"BLEND","デカフェ":"DECAF"};
function beanTypeOf(b){ return BEAN_TYPES.includes(b&&b.beanType)?b.beanType:"シングル"; }
function numOrNull(v){ const n=Number(v); return (v!==null&&v!==undefined&&v!==""&&isFinite(n)&&n>0)?n:null; }
function yen(n){ return "¥"+Math.round(n).toLocaleString("ja-JP"); }
function miniRadarSVG(scores,name){
  const order=[1,3,0,4,2]; /* 甘み・コク・酸味・香り・苦味 */
  const labels=order.map(i=>D.axes[i]);
  const vals=order.map(i=>{const v=Number(scores&&scores[i]);return isFinite(v)?Math.min(5,Math.max(0,v)):3;});
  const cx=70,cy=66,R=42;
  const pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/5;const r=R*v/5;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];};
  let grid="";
  for(let lv=1;lv<=5;lv++) grid+=`<polygon points="${[0,1,2,3,4].map(i=>pt(i,lv).map(n=>n.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="var(--line)"/>`;
  const spokes=[0,1,2,3,4].map(i=>{const [x,y]=pt(i,5);return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/>`;}).join("");
  const pts=vals.map((v,i)=>pt(i,v).map(n=>n.toFixed(1)).join(",")).join(" ");
  const dots=vals.map((v,i)=>{const [x,y]=pt(i,v);return `<circle cx="${x}" cy="${y}" r="2.6" fill="var(--card)" stroke="var(--amber)" stroke-width="1.8"/>`;}).join("");
  const labs=labels.map((l,i)=>{const [x,y]=pt(i,6.15);return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="11.5" font-weight="700" fill="var(--text)">${l}</text>`;}).join("");
  return `<svg class="mini-radar" viewBox="0 0 140 132" role="img" aria-label="${esc(name)}の5軸レーダー（甘み・コク・酸味・香り・苦味）">${grid}${spokes}<polygon points="${pts}" fill="rgba(217,119,6,.20)" stroke="var(--amber2)" stroke-width="2" stroke-linejoin="round"/>${dots}${labs}</svg>`;
}
function roastMeterHTML(roastIdx){
  const idx=Math.min(7,Math.max(0,Number(roastIdx)||0));
  const cells=D.roasts.map((r,i)=>
    `<span class="roast-cell ${i===idx?"on":""}" style="background:${r.color}" title="${i+1}. ${esc(r.name)}" aria-hidden="true"></span>`).join("");
  const pointer=D.roasts.map((r,i)=>`<span class="roast-pointer">${i===idx?"▼":""}</span>`).join("");
  return `<div class="roast-meter" role="img" aria-label="焙煎度 ${idx+1}. ${esc(D.roasts[idx].name)}（8段階中）">
    <div class="roast-pointer-row" aria-hidden="true">${pointer}</div>
    <div class="roast-cells" aria-hidden="true">${cells}</div>
    <div class="roast-meter-label"><span>浅煎り</span><b>${idx+1}. ${esc(D.roasts[idx].name)}</b><span>深煎り</span></div>
  </div>`;
}
function beanCostHTML(b){
  const price=numOrNull(b.price), weight=numOrNull(b.weight);
  if(price===null||weight===null)
    return `<div class="bean-cost muted">価格・内容量は未登録<br><span class="cost-sub">編集で入れると1杯コストを自動計算</span></div>`;
  return `<div class="bean-cost">
    <div>${yen(price)} / ${weight.toLocaleString("ja-JP")}g</div>
    <div>${yen(price/weight*100)} / 100g</div>
    <div class="cost-cup">1杯(15g) 約${yen(price/weight*15)}</div>
  </div>`;
}
function beanSpecCardHTML(b){
  const fr=freshness(b.roastDate);
  const tags=Array.isArray(b.cleanTags)?b.cleanTags:[];
  const type=beanTypeOf(b);
  return `<article class="card spec-card">
    <div class="spec-grid">
      <div class="spec-left">${miniRadarSVG(b.scores,b.name)}
        <div class="spec-scores">${D.axes.map((a,i)=>`${a}${Number(b.scores&&b.scores[i])||"-"}`).join(" ")}</div>
      </div>
      <div class="spec-center">
        <h3>${esc(b.name)}</h3>
        <div><span class="badge bean-type-badge type-${type==="デカフェ"?"decaf":type==="ブレンド"?"blend":"single"}">${BEAN_TYPE_BADGE[type]}</span>
        ${fr?`<span class="badge ${fr.cls}">${esc(fr.label)}</span>`:`<span class="badge">鮮度：焙煎日未登録</span>`}</div>
        <p class="muted" style="margin:0 0 6px">${esc([b.roaster,b.origin,b.variety,b.process].filter(Boolean).join("・"))}${b.date?"・購入 "+esc(b.date):""}</p>
        ${fr?`<p class="muted" style="margin:0 0 6px">焙煎日 ${esc(b.roastDate)}・経過 ${fr.days}日</p>`:""}
        ${tags.length?`<div>${tags.map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>`:""}
        ${b.memo?`<p style="margin:0 0 6px">${esc(b.memo)}</p>`:""}
        ${b.qualityMemo?`<p class="muted" style="margin:0 0 6px">鮮度・品質メモ：${esc(b.qualityMemo)}</p>`:""}
      </div>
      <div class="spec-right">${roastMeterHTML(b.roast)}${beanCostHTML(b)}</div>
    </div>
    <div class="btn-row">
      <button type="button" class="btn primary" data-brew-bean="${b.id}">この豆で淹れる</button>
      <button type="button" class="btn" data-edit-bean="${b.id}">編集</button>
      <button type="button" class="btn danger" data-delete-bean="${b.id}">削除</button>
    </div></article>`;
}
function beanFormHTML(bean){
  const b=bean||{name:"",roaster:"",origin:"",variety:"",process:"ウォッシュド",roast:4,scores:[3,3,3,3,3],date:"",memo:"",roastDate:"",cleanTags:[],qualityMemo:"",beanType:"シングル",price:"",weight:""};
  const cleanTags=Array.isArray(b.cleanTags)?b.cleanTags:[];
  return `<form id="beanForm" class="card">
    <h2>${bean?"マイ豆を編集":"マイ豆を登録"}</h2>
    <label class="field"><span>豆名 *</span><input type="text" name="name" required value="${esc(b.name)}" placeholder="例：エチオピア イルガチェフェ"></label>
    <div class="grid2">
      <label class="field"><span>ロースター／店名</span><input type="text" name="roaster" value="${esc(b.roaster)}"></label>
      <label class="field"><span>産地</span><input type="text" name="origin" value="${esc(b.origin)}" list="originList">
        <datalist id="originList">${D.origins.map(o=>`<option value="${esc(o.name)}">`).join("")}</datalist></label>
      <label class="field"><span>品種</span><input type="text" name="variety" value="${esc(b.variety)}" list="varietyList">
        <datalist id="varietyList">${D.varieties.map(v=>`<option value="${esc(v.name)}">`).join("")}</datalist></label>
      <label class="field"><span>精製方法</span><select name="process">
        ${["ウォッシュド","ナチュラル","ハニー","アナエロビック","スマトラ式","その他"].map(p=>`<option ${b.process===p?"selected":""}>${p}</option>`).join("")}
      </select></label>
      <label class="field"><span>焙煎度（8段階）</span><select name="roast">
        ${D.roasts.map((r,i)=>`<option value="${i}" ${b.roast===i?"selected":""}>${i+1}. ${r.name}</option>`).join("")}
      </select></label>
      <label class="field"><span>購入日</span><input type="date" name="date" value="${esc(b.date||"")}"></label>
      <label class="field"><span>焙煎日（鮮度トラッカー）</span><input type="date" name="roastDate" value="${esc(b.roastDate||"")}"></label>
      <label class="field"><span>タイプ</span><select name="beanType">
        ${BEAN_TYPES.map(t=>`<option value="${t}" ${beanTypeOf(b)===t?"selected":""}>${t}</option>`).join("")}
      </select></label>
      <label class="field"><span>購入価格（円・任意）</span><input type="number" name="price" min="0" step="1" inputmode="numeric" value="${numOrNull(b.price)===null?"":numOrNull(b.price)}" placeholder="例：1680"></label>
      <label class="field"><span>内容量（g・任意）</span><input type="number" name="weight" min="1" step="1" inputmode="numeric" value="${numOrNull(b.weight)===null?"":numOrNull(b.weight)}" placeholder="例：200"></label>
    </div>
    <div class="field"><span style="display:block;margin-bottom:5px;font-family:var(--mono);font-size:13px;color:var(--sub)">クリーン配慮タグ（複数選択可）</span>
      <div class="check-grid">${CLEAN_TAGS.map(t=>`<label><input type="checkbox" name="cleanTags" value="${esc(t)}" ${cleanTags.includes(t)?"checked":""}>${esc(t)}</label>`).join("")}</div>
    </div>
    <div class="field"><span style="display:block;margin-bottom:5px;font-family:var(--mono);font-size:13px;color:var(--sub)">5軸評価（各1〜5）</span>
      <div class="score-inputs">${D.axes.map((a,i)=>`<label>${a}<select name="score${i}">
        ${[1,2,3,4,5].map(n=>`<option value="${n}" ${b.scores[i]===n?"selected":""}>${n}</option>`).join("")}
      </select></label>`).join("")}</div>
    </div>
    <label class="field"><span>テイスティングメモ</span><textarea name="memo" placeholder="香り、味わい、淹れ方のメモ">${esc(b.memo)}</textarea></label>
    <label class="field"><span>鮮度・品質メモ</span><textarea name="qualityMemo" placeholder="保管状態、香り立ちの変化など">${esc(b.qualityMemo||"")}</textarea></label>
    <div class="btn-row">
      <button type="submit" class="btn primary">${bean?"保存する":"登録する"}</button>
      ${bean?`<button type="button" class="btn" id="cancelEdit">キャンセル</button>`:""}
    </div>
  </form>`;
}
function renderBeans(){
  const sub=state.beansSub;
  let body="";
  if(sub==="tree"){
    const v=D.varieties.find(x=>x.id===state.varietySelected)||D.varieties[0];
    body=`${speciesBoardHTML()}
      <section class="card" id="varietyTreeCard"><h2>② 3階層・交配系統図（全${D.varieties.length}ノード）</h2>
      <p class="muted">種の誕生（合流線）→アラビカ3大分岐→2050年・耐病ハイブリッド。破線は交配の合流を表します。</p>
      <div class="chip-row" aria-label="系統フォーカス切替">${Object.entries(VARIETY_FOCUS).map(([id,f])=>
        `<button type="button" class="chip" data-variety-focus="${id}" aria-pressed="${state.varietyFocus===id}">${esc(f.label)}</button>`).join("")}</div>
      <div class="chip-row" aria-label="テーマフィルター">${VARIETY_THEMES.map(([id,label])=>
        `<button type="button" class="chip" data-variety-theme="${id}" aria-pressed="${state.varietyTheme===id}">${esc(label)}</button>`).join("")}</div>
      ${varietyTreeSVG()}
      <div class="chip-row" style="margin-top:10px" aria-label="品種を選ぶ">${D.varieties.map(x=>
        `<button type="button" class="chip" data-variety="${x.id}" aria-pressed="${state.varietySelected===x.id}">${esc(x.name)}</button>`).join("")}</div>
      </section>
      ${varietyDetailHTML(v)}`;
  }else if(sub==="process"){
    body=cherrySectionHTML()+`<div class="two-col">`+D.processes.map(p=>`<section class="card process-card ${state.processSelected===p.id?"selected":""}"
      data-process-select="${p.id}" tabindex="0" role="button" aria-pressed="${state.processSelected===p.id}" aria-label="${esc(p.name)}を選択して断面図に反映">
      <h2>${esc(p.name)} <span class="muted" style="font-size:12px">${esc(p.en)}</span> ${state.processSelected===p.id?'<span class="badge">断面図に表示中</span>':""}</h2>
      <p style="margin:0 0 6px">${esc(p.desc)}</p>
      <p class="muted" style="font-family:var(--mono);font-size:12px">${esc(p.steps)}</p>
      <p class="muted" style="margin:0 0 6px">残す層：${esc(CHERRY_LAYERS.filter(l=>["keep","ferment"].includes((PROCESS_LAYERS[p.id]||{})[l.id])).map(l=>l.short).join("・")||"—")}</p>
      ${bars(p.metrics,D.processMetrics)}</section>`).join("")+`</div>`;
  }else{
    const q=state.beanQuery.trim().toLowerCase();
    const beanDate=b=>{const t=Date.parse(b.roastDate||b.date||"");return isNaN(t)?null:t;};
    const beans=store.beans
      .filter(b=>!q||[b.name,b.roaster,b.origin,b.variety,b.process,b.memo,b.qualityMemo||"",beanTypeOf(b),BEAN_TYPE_BADGE[beanTypeOf(b)],
        ...(Array.isArray(b.cleanTags)?b.cleanTags:[])].join(" ").toLowerCase().includes(q))
      .slice()
      .sort((a,b)=>{
        const ta=beanDate(a), tb=beanDate(b);
        if(ta===null&&tb===null) return 0;
        if(ta===null) return 1;
        if(tb===null) return -1;
        return state.beanSort==="old" ? ta-tb : tb-ta;
      });
    const editing=state.editingBean?store.beans.find(b=>b.id===state.editingBean):null;
    body=`
      <label class="field"><span>キーワード検索</span>
        <input type="search" id="beanSearch" value="${esc(state.beanQuery)}" placeholder="豆名・産地・品種・タグ・メモで検索"></label>
      <div class="btn-row" style="margin:0 0 12px" role="group" aria-label="鮮度順の並び替え">
        <span class="muted" style="align-self:center">鮮度順：</span>
        <button type="button" class="chip" data-bean-sort="new" aria-pressed="${state.beanSort==="new"}">新しい順</button>
        <button type="button" class="chip" data-bean-sort="old" aria-pressed="${state.beanSort==="old"}">古い順</button>
        <button type="button" class="btn primary" id="addBeanBtn" style="margin-left:auto">＋ マイ豆を登録</button>
      </div>
      <section aria-label="マイ豆一覧">
      ${beans.map(b=>beanSpecCardHTML(b)).join("") || `<p class="muted">該当する豆がありません。下のフォームから登録できます。</p>`}
      </section>
      ${beanFormHTML(editing)}`;
  }
  return `<h1>BEANS｜品種・精製図鑑</h1>
    <p class="lead">種・品種${D.varieties.length}ノードの系統図、精製5種、そして自分の豆の記録。</p>
    <div class="subtabs" role="tablist">
      ${[["tree","品種ツリー"],["process","精製ガイド"],["my","マイ豆"]].map(([id,label])=>
        `<button type="button" data-beans-sub="${id}" aria-pressed="${sub===id}">${label}</button>`).join("")}
    </div>${body}`;
}
function bindBeans(){
  $$("[data-beans-sub]").forEach(b=>b.addEventListener("click",()=>{
    state.beansSub=b.dataset.beansSub; window.scrollTo(0,0); render();
  }));
  $$("[data-cherry-layer]").forEach(el=>{
    const pick=()=>{ state.cherryLayer=el.dataset.cherryLayer; render(); };
    el.addEventListener("click",pick);
    el.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(); } });
  });
  $$("[data-process-select]").forEach(el=>{
    const pick=()=>{ state.processSelected=el.dataset.processSelect; render();
      scrollIntoViewIfNeeded($("#cherryCard")); };
    el.addEventListener("click",pick);
    el.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(); } });
  });
  $$("[data-variety]").forEach(el=>el.addEventListener("click",()=>{
    state.varietySelected=el.dataset.variety; render();
    scrollIntoViewIfNeeded($("#varietyDetail"));
  }));
  $$("[data-variety]").forEach(el=>el.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" "){ e.preventDefault(); el.dispatchEvent(new Event("click")); }
  }));
  const spToggle=$("[data-species-toggle]");
  if(spToggle) spToggle.addEventListener("click",()=>{state.speciesOpen=!state.speciesOpen;render();});
  $$("[data-species-node]").forEach(b=>b.addEventListener("click",()=>{
    state.varietySelected=b.dataset.speciesNode; state.varietyFocus="birth"; render();
    scrollIntoViewIfNeeded($("#varietyTreeCard"));
  }));
  $$("[data-variety-focus]").forEach(b=>b.addEventListener("click",()=>{
    state.varietyFocus=b.dataset.varietyFocus; render();
  }));
  $$("[data-variety-theme]").forEach(b=>b.addEventListener("click",()=>{
    state.varietyTheme=b.dataset.varietyTheme; render();
  }));
  const addBtn=$("#addBeanBtn");
  if(addBtn) addBtn.addEventListener("click",()=>{
    state.editingBean=null; render();
    const f=$("#beanForm");
    if(f){ f.scrollIntoView({behavior:"smooth"}); const n=f.querySelector('input[name="name"]'); if(n) setTimeout(()=>n.focus(),350); }
  });
  $$("[data-bean-sort]").forEach(b=>b.addEventListener("click",()=>{state.beanSort=b.dataset.beanSort;render();}));
  const search=$("#beanSearch");
  if(search) search.addEventListener("input",()=>{
    state.beanQuery=search.value;
    const pos=search.selectionStart; render();
    const s2=$("#beanSearch"); if(s2){s2.focus(); try{s2.setSelectionRange(pos,pos);}catch(e){}}
  });
  $$("[data-brew-bean]").forEach(b=>b.addEventListener("click",()=>{
    const bean=store.beans.find(x=>x.id===b.dataset.brewBean);
    if(!bean) return;
    state.brewBean=bean.id;
    /* 浅煎り〜中浅煎り（焙煎度0〜2）は浅煎りレシピ、それ以外は基本バランス */
    state.brewRecipe=(Number(bean.roast)||0)<=2?"light":"basic";
    const r=D.recipes.find(x=>x.id===state.brewRecipe);
    if(r) state.ratio=r.ratio;
    state.tab="brew"; window.scrollTo(0,0); render();
    toast(`「${bean.name}」を抽出ラボにセットしました`);
  }));
  $$("[data-edit-bean]").forEach(b=>b.addEventListener("click",()=>{
    state.editingBean=b.dataset.editBean; render();
    const f=$("#beanForm"); if(f) f.scrollIntoView({behavior:"smooth"});
  }));
  $$("[data-delete-bean]").forEach(b=>b.addEventListener("click",()=>{
    const bean=store.beans.find(x=>x.id===b.dataset.deleteBean);
    if(bean && confirm(`「${bean.name}」を削除しますか？`)){
      store.beans=store.beans.filter(x=>x.id!==bean.id);
      if(state.editingBean===bean.id) state.editingBean=null;
      save(); toast("削除しました"); render();
    }
  }));
  const cancel=$("#cancelEdit");
  if(cancel) cancel.addEventListener("click",()=>{state.editingBean=null;render();});
  const form=$("#beanForm");
  if(form) form.addEventListener("submit",e=>{
    e.preventDefault();
    const fd=new FormData(form);
    const data={
      name:String(fd.get("name")||"").trim(),
      roaster:String(fd.get("roaster")||"").trim(),
      origin:String(fd.get("origin")||"").trim(),
      variety:String(fd.get("variety")||"").trim(),
      process:String(fd.get("process")||""),
      roast:Number(fd.get("roast")||0),
      scores:[0,1,2,3,4].map(i=>Number(fd.get("score"+i)||3)),
      date:String(fd.get("date")||""),
      roastDate:String(fd.get("roastDate")||""),
      cleanTags:fd.getAll("cleanTags").map(String),
      qualityMemo:String(fd.get("qualityMemo")||"").trim(),
      memo:String(fd.get("memo")||"").trim(),
      beanType:BEAN_TYPES.includes(String(fd.get("beanType")||""))?String(fd.get("beanType")):"シングル",
      price:numOrNull(fd.get("price")),
      weight:numOrNull(fd.get("weight"))
    };
    if(!data.name){ toast("豆名を入力してください"); return; }
    if(state.editingBean){
      const i=store.beans.findIndex(x=>x.id===state.editingBean);
      if(i>=0) store.beans[i]={...store.beans[i],...data};
      state.editingBean=null; toast("保存しました");
    }else{
      store.beans.unshift({id:uid(),...data}); toast("マイ豆に登録しました");
    }
    save(); render();
  });
}

/* ---------- CHART ---------- */
function chartOptions(){
  const origins=D.origins.map(o=>({value:"origin:"+o.id,label:"産地｜"+o.name,scores:o.scores,name:o.name}));
  const beans=store.beans.map(b=>({value:"bean:"+b.id,label:"マイ豆｜"+b.name,scores:b.scores,name:b.name}));
  return origins.concat(beans);
}
function chartPick(value){
  const opts=chartOptions();
  return opts.find(o=>o.value===value)||opts[0];
}
function beanSVG(color){
  return `<svg viewBox="0 0 120 120" width="104" height="104" role="img" aria-label="豆の色プレビュー">
    <ellipse cx="60" cy="60" rx="42" ry="52" fill="${color}" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
    <path d="M60 10 C 44 38, 76 82, 60 110" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="44" cy="38" rx="12" ry="20" fill="rgba(255,255,255,.16)"/>
  </svg>`;
}

/* ---------- phase 5: 4象限テイストマトリクス ---------- */
const QUADRANTS={
 A:{label:"A. コクのある苦味",desc:"厚いボディと苦味。ミルクとも合わせやすい方向。"},
 B:{label:"B. のどごしの良い苦味",desc:"軽やかでキレのある苦味。すっきり飲める方向。"},
 C:{label:"C. コクのある酸味",desc:"果実味と厚みが両立する、ジューシーな方向。"},
 D:{label:"D. のどごしの良い酸味",desc:"明るく軽やかな酸。華やかでクリーンな方向。"}
};
function safeScores(scores){
  return [0,1,2,3,4].map(i=>{const v=Number(scores&&scores[i]);return isFinite(v)?Math.min(5,Math.max(1,v)):3;});
}
function matrixPoints(){
  const pts=[];
  D.origins.forEach(o=>pts.push({value:"origin:"+o.id,kind:"origin",name:o.name,scores:safeScores(o.scores),
    feature:(o.notes||[]).join("・")+(o.desc?"｜"+o.desc:"")}));
  store.beans.forEach(b=>pts.push({value:"bean:"+b.id,kind:beanTypeOf(b)==="シングル"?"bean-single":"bean-other",
    name:b.name,scores:safeScores(b.scores),
    feature:[b.roaster,b.origin,b.variety,b.process,beanTypeOf(b)].filter(Boolean).join("・")+(b.memo?"｜"+b.memo:"")}));
  pts.forEach(p=>{
    p.x=3-p.scores[3];            /* 左＝コク(5) … 右＝ライト(1) */
    p.y=p.scores[2]-p.scores[0];  /* 上＝苦味 … 下＝酸味 */
    p.quad=(p.y>=0?(p.x<0?"A":"B"):(p.x<0?"C":"D"));
  });
  /* 同座標の重なりを決定的にずらす */
  const seen={};
  pts.forEach(p=>{
    const key=p.x+","+p.y, n=seen[key]||0; seen[key]=n+1;
    if(n>0){
      const ang=n*2.399963, r=0.16*Math.sqrt(n);
      p.dx=Math.cos(ang)*r; p.dy=Math.sin(ang)*r*0.8;
    }else{ p.dx=0; p.dy=0; }
  });
  return pts;
}
function matrixMatches(p){
  const f=state.matrixFilter;
  if(f==="all") return true;
  if(f==="origin") return p.kind==="origin";
  if(f==="bean") return p.kind!=="origin";
  return p.quad===f;
}
function matrixSVG(pts){
  /* 左右対称の余白を確保し、回転する軸ラベル（コク／ライト）が
     viewBox の外へはみ出して欠けないようにする */
  const W=400,H=372,padL=48,padR=48,padT=34,padB=42;
  const iw=W-padL-padR, ih=H-padT-padB;
  const X=v=>padL+(v+2.35)/4.7*iw;
  const Y=v=>padT+(4.45-v)/8.9*ih;
  const cx=X(0), cy=Y(0);
  let s=`<rect x="${padL}" y="${padT}" width="${cx-padL}" height="${cy-padT}" fill="rgba(59,35,20,.07)"/>`;
  s+=`<rect x="${cx}" y="${padT}" width="${padL+iw-cx}" height="${cy-padT}" fill="rgba(180,83,9,.06)"/>`;
  s+=`<rect x="${padL}" y="${cy}" width="${cx-padL}" height="${padT+ih-cy}" fill="rgba(53,92,125,.08)"/>`;
  s+=`<rect x="${cx}" y="${cy}" width="${padL+iw-cx}" height="${padT+ih-cy}" fill="rgba(46,125,50,.07)"/>`;
  /* 目盛りグリッド */
  for(let gx=-2;gx<=2;gx++) s+=`<line x1="${X(gx)}" y1="${padT}" x2="${X(gx)}" y2="${padT+ih}" stroke="var(--line)" stroke-width="1" ${gx===0?'stroke-dasharray="none"':""}/>`;
  for(let gy=-4;gy<=4;gy+=2) s+=`<line x1="${padL}" y1="${Y(gy)}" x2="${padL+iw}" y2="${Y(gy)}" stroke="var(--line)" stroke-width="1"/>`;
  s+=`<line x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT+ih}" stroke="var(--sub)" stroke-width="1.8"/>`;
  s+=`<line x1="${padL}" y1="${cy}" x2="${padL+iw}" y2="${cy}" stroke="var(--sub)" stroke-width="1.8"/>`;
  s+=`<rect x="${padL}" y="${padT}" width="${iw}" height="${ih}" fill="none" stroke="var(--line)" stroke-width="1.6"/>`;
  /* 象限ラベル */
  const ql=(q,x,y,anchor)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="13.5" font-weight="800" fill="var(--text)" opacity=".82">${QUADRANTS[q].label}</text>`;
  s+=ql("A",padL+10,padT+20,"start")+ql("B",padL+iw-10,padT+20,"end")
    +ql("C",padL+10,padT+ih-10,"start")+ql("D",padL+iw-10,padT+ih-10,"end");
  /* 軸ラベル（回転ラベルは文字の高さ分だけ左右に広がるため、端から16確保） */
  s+=`<text x="${cx}" y="20" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text)">▲ 苦味</text>`;
  s+=`<text x="${cx}" y="${H-10}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text)">▼ 酸味</text>`;
  s+=`<text x="16" y="${cy}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text)" transform="rotate(-90 16 ${cy})">コク</text>`;
  s+=`<text x="${W-16}" y="${cy}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text)" transform="rotate(90 ${W-16} ${cy})">ライト</text>`;
  /* 点 */
  s+=pts.map(p=>{
    const x=X(p.x+p.dx), y=Y(p.y+p.dy);
    const sel=state.matrixSelected===p.value;
    const dim=!matrixMatches(p);
    let marker="";
    if(p.kind==="origin") marker=`<circle cx="${x}" cy="${y}" r="7" fill="var(--amber2)" stroke="var(--card)" stroke-width="2"/>`;
    else if(p.kind==="bean-single") marker=`<polygon points="${x},${y-9} ${x+8},${y} ${x},${y+9} ${x-8},${y}" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/>`;
    else marker=`<polygon points="${x},${y-9} ${x+8.5},${y+7} ${x-8.5},${y+7}" fill="var(--espresso)" stroke="var(--card)" stroke-width="2"/>`;
    /* 名前ラベルが左右端で欠けないよう、推定文字幅で向きを決める。
       長いマイ豆名は省略表示（詳細カードでは全文表示） */
    const labelText=p.name.length>13?p.name.slice(0,12)+"…":p.name;
    const labelW=[...labelText].reduce((a,ch)=>a+(ch.charCodeAt(0)>255?11.5:6.5),0)+4;
    let labelAnchor=x>cx+70?"end":"start";
    if(labelAnchor==="start"&&x+11+labelW>W-6) labelAnchor="end";
    if(labelAnchor==="end"&&x-11-labelW<6) labelAnchor="start";
    const lx=labelAnchor==="end"?x-11:x+11;
    return `<g class="matrix-point ${dim?"dim":""} ${sel?"selected":""}" data-matrix-point="${esc(p.value)}" tabindex="0" role="button"
      aria-label="${esc(p.name)}（${QUADRANTS[p.quad].label}）" aria-pressed="${sel}">
      <circle class="hit" cx="${x}" cy="${y}" r="17" fill="transparent"/>
      ${sel?`<circle cx="${x}" cy="${y}" r="13.5" fill="none" stroke="var(--amber)" stroke-width="2.6"/>`:""}
      ${marker}
      <text x="${lx}" y="${y+4}" text-anchor="${labelAnchor}" font-size="11.5" font-weight="${sel?"800":"600"}" fill="var(--text)" class="matrix-label">${esc(labelText)}</text>
    </g>`;
  }).join("");
  return `<div class="svg-wrap"><svg class="matrix-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="4象限テイストマトリクス（縦軸：苦味と酸味、横軸：コクとライト）">${s}</svg></div>`;
}
function matrixSectionHTML(){
  const pts=matrixPoints();
  const sel=pts.find(p=>p.value===state.matrixSelected)||null;
  const filters=[["all","すべて"],["origin","内蔵産地"],["bean","マイ豆のみ"],["A","A"],["B","B"],["C","C"],["D","D"]];
  const counts={A:0,B:0,C:0,D:0}; pts.forEach(p=>counts[p.quad]++);
  return `<section class="card">
    <h2>4象限テイストマトリクス</h2>
    <p class="muted" style="margin:0 0 8px">5軸スコアから自動配置（縦＝苦味−酸味、横＝コクの逆）。点をタップすると詳細とレーダー比較へのセットができます。</p>
    <div class="chip-row" aria-label="マトリクスフィルター">${filters.map(([id,label])=>
      `<button type="button" class="chip" data-matrix-filter="${id}" aria-pressed="${state.matrixFilter===id}">${label}${"ABCD".includes(id)?"（"+counts[id]+"）":""}</button>`).join("")}</div>
    ${matrixSVG(pts)}
    <div class="legend" aria-label="マーカー凡例">
      <span><span class="marker-glyph origin">●</span> 内蔵産地</span>
      <span><span class="marker-glyph single">◆</span> マイ豆（シングル）</span>
      <span><span class="marker-glyph other">▲</span> マイ豆（ブレンド・デカフェ）</span>
    </div>
    <div class="quad-legend">${Object.entries(QUADRANTS).map(([q,v])=>
      `<div><b>${v.label}</b><span class="muted"> ${v.desc}</span></div>`).join("")}</div>
    ${sel?`<div class="matrix-detail" id="matrixDetail">
      <h3>${esc(sel.name)} <span class="badge">${QUADRANTS[sel.quad].label}</span>
        <span class="badge">${sel.kind==="origin"?"内蔵産地":sel.kind==="bean-single"?"マイ豆・シングル":"マイ豆・ブレンド／デカフェ"}</span></h3>
      ${sel.feature?`<p style="margin:0 0 8px">${esc(sel.feature)}</p>`:""}
      ${bars(sel.scores,D.axes)}
      <div class="btn-row">
        <button type="button" class="btn primary" data-matrix-set="A">レーダー比較Aにセット</button>
        <button type="button" class="btn" data-matrix-set="B">レーダー比較Bにセット</button>
      </div>
    </div>`:`<p class="muted">点（産地・マイ豆）をタップすると、ここにミニ詳細が表示されます。</p>`}
  </section>`;
}
function renderChart(){
  const opts=chartOptions();
  const A=chartPick(state.chartA), B=chartPick(state.chartB);
  const selectHTML=(id,val)=>`<select id="${id}">${opts.map(o=>
    `<option value="${esc(o.value)}" ${o.value===val?"selected":""}>${esc(o.label)}</option>`).join("")}</select>`;
  const subtabs=`<div class="subtabs" role="tablist" aria-label="CHART表示切替">
      ${[["radar","レーダー比較"],["matrix","4象限マトリクス"],["roast","焙煎度ラボ"]].map(([id,label])=>
        `<button type="button" data-chart-sub="${id}" aria-pressed="${state.chartSub===id}">${label}</button>`).join("")}
    </div>`;
  let body="";
  if(state.chartSub==="matrix"){
    body=matrixSectionHTML();
  }else if(state.chartSub==="roast"){
    body=`<section class="card">
    <h2>焙煎度スライダー</h2>
    <div id="roastDynamic">${roastDynamicHTML(state.roastIdx)}</div>
    <input type="range" id="roastRange" min="0" max="7" step="1" value="${state.roastIdx}" aria-label="焙煎度">
    <div class="roast-ticks" aria-hidden="true">
      ${D.roasts.map((r,i)=>`<span class="${i===state.roastIdx?"on":""}">${esc(r.name)}</span>`).join("")}</div>
  </section>`;
  }else{
    body=`<section class="card">
    <div class="grid2">
      <label class="field"><span>対象A（実線・アンバー）</span>${selectHTML("chartA",A.value)}</label>
      <label class="field"><span>対象B（破線・ブルー）</span>${selectHTML("chartB",B.value)}</label>
    </div>
    <div class="legend"><span><i class="swatch"></i>A ${esc(A.name)}</span><span><i class="swatch dash"></i>B ${esc(B.name)}</span></div>
    ${radarSVG(A.scores,B.scores,A.name,B.name)}
    <table aria-label="差分数値テーブル">
      <tr><th>項目</th><th>A</th><th>B</th><th>差 A−B</th></tr>
      ${D.axes.map((a,i)=>`<tr><td>${a} <small class="muted">${D.axesEn[i]}</small></td>
        <td>${A.scores[i]}</td><td>${B.scores[i]}</td>
        <td>${A.scores[i]-B.scores[i]>0?"+":""}${A.scores[i]-B.scores[i]}</td></tr>`).join("")}
    </table>
  </section>`;
  }
  return `<h1>CHART｜フレーバー＆焙煎</h1>
  <p class="lead">レーダー比較・4象限マトリクス・焙煎度ラボ。産地データとマイ豆の両方を使えます。</p>
  ${subtabs}${body}`;
}
function roastDynamicHTML(idx){
  const roast=D.roasts[idx];
  return `<div class="roast-preview">${beanSVG(roast.color)}
      <div><div class="big-num">${idx+1}. ${esc(roast.name)}</div>
      <div class="muted" style="font-family:var(--mono)">${esc(roast.en)} ROAST</div></div>
    </div>
    <p style="margin:12px 0 4px">${esc(roast.desc)}</p>
    ${bars(roast.gauge,["酸味","甘み","苦味","ボディ"])}
    <dl class="kv">
      <dt>推奨湯温</dt><dd>${esc(roast.temp)}</dd>
      <dt>推奨挽き目</dt><dd>${esc(roast.grind)}</dd>
      <dt>抽出アプローチ</dt><dd>${esc(roast.approach)}</dd>
    </dl>
    ${bioMetricHTML(idx)}`;
}
const BIO={
  chlorogenic:[100,88,74,60,46,32,20,12],
  stomach:[3,3,2,2,3,3,4,4],
  caffeine:[60,60,58,56,54,52,50,48]
};
function bioMetricHTML(idx){
  const stomachNote=idx<=1?"浅煎りは酸の刺激を感じやすい傾向があります。"
    :idx<=4?"酸と苦味のバランスが比較的穏やかな範囲です。"
    :"深煎りは苦味・油分の重さを感じやすい傾向があります。";
  const row=(label,pct,val)=>`<div class="bar-row"><span>${label}</span>
    <span class="bar"><i style="width:${pct}%"></i></span><span class="num">${val}</span></div>`;
  return `<div class="bio-block">
    <h3>BIO-METRIC ESTIMATE（成分・負荷目安）</h3>
    ${row("クロロゲン酸",BIO.chlorogenic[idx],BIO.chlorogenic[idx]+"%")}
    <p class="bio-note">抗酸化ポリフェノールの残存目安（浅煎り＝100とした相対値）。焙煎が深いほど低下します。</p>
    ${row("胃への刺激",BIO.stomach[idx]/5*100,BIO.stomach[idx]+"/5")}
    <p class="bio-note">${stomachNote}</p>
    ${row("カフェイン体感",BIO.caffeine[idx],BIO.caffeine[idx])}
    <p class="bio-note">豆の重量あたりのカフェイン量は焙煎度で大きくは変わらないのが一般的な傾向です。深煎りは豆が軽くなるため、同じ体積（スプーン1杯）ではやや少なめになることがあります。体感は抽出量や体質で変わります。</p>
    <p class="bio-note">※いずれも一般的な目安です。体調に合わせて量・濃さ・飲む時刻を調整してください。</p>
  </div>`;
}
function bindChart(){
  $$("[data-chart-sub]").forEach(btn=>btn.addEventListener("click",()=>{
    state.chartSub=btn.dataset.chartSub; window.scrollTo(0,0); render();
  }));
  $$("[data-matrix-filter]").forEach(btn=>btn.addEventListener("click",()=>{
    state.matrixFilter=btn.dataset.matrixFilter; render();
  }));
  $$("[data-matrix-point]").forEach(el=>{
    const pick=()=>{ state.matrixSelected=el.dataset.matrixPoint; render();
      scrollIntoViewIfNeeded($("#matrixDetail")); };
    el.addEventListener("click",pick);
    el.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(); } });
  });
  $$("[data-matrix-set]").forEach(btn=>btn.addEventListener("click",()=>{
    if(!state.matrixSelected) return;
    const p=matrixPoints().find(x=>x.value===state.matrixSelected);
    if(btn.dataset.matrixSet==="A") state.chartA=state.matrixSelected;
    else state.chartB=state.matrixSelected;
    state.chartSub="radar"; window.scrollTo(0,0); render();
    toast(`「${p?p.name:""}」をレーダー比較${btn.dataset.matrixSet}にセットしました`);
  }));
  const a=$("#chartA"),b=$("#chartB"),r=$("#roastRange");
  if(a) a.addEventListener("change",()=>{state.chartA=a.value;render();});
  if(b) b.addEventListener("change",()=>{state.chartB=b.value;render();});
  if(r) r.addEventListener("input",()=>{
    state.roastIdx=Number(r.value);
    const dyn=$("#roastDynamic");
    if(dyn) dyn.innerHTML=roastDynamicHTML(state.roastIdx);
    $$(".roast-ticks span").forEach((s,i)=>s.classList.toggle("on",i===state.roastIdx));
  });
}

/* ---------- BREW ---------- */
function recipeSteps(){
  const dose=state.dose, total=Math.round(dose*state.ratio);
  const kind=(D.recipes.find(r=>r.id===state.brewRecipe)||D.recipes[0]).kind;
  const steps=[];
  const add=(time,cum,memo)=>steps.push({time,cum:Math.round(cum),memo});
  if(kind==="46"){
    const first=total*0.4;
    const p1=state.taste46==="sweet"?first*0.3:first*0.6;
    add(0,p1,state.taste46==="sweet"?"1投目（少なく＝甘み寄り）":"1投目（多く＝酸味寄り）");
    add(45,first,"2投目で前半40%完了（味が決まる）");
    add(90,total*0.6,"3投目（濃度調整）");
    add(135,total*0.8,"4投目（濃度調整）");
    add(180,total,"5投目（最終）落ち切りを待つ");
    add(210,total,"完成目安。ドリッパーを外す");
  }else if(kind==="hoffmann"){
    add(0,dose*2,"蒸らし：粉全体を湿らせ、スワール");
    add(45,total*0.6,"中心から円を描いて注ぐ");
    add(75,total,"残りを注ぎ、スワールで平らに");
    add(105,total,"軽くスワールして落ち切りを待つ");
    add(180,total,"完成目安（3:00前後）");
  }else if(kind==="light"){
    add(0,dose*2.5,"蒸らし：93℃で香りを引き出す");
    add(40,total*0.5,"細くゆっくり注ぐ");
    add(70,total,"残りを注ぐ。攪拌は最小限");
    add(120,total,"完成目安（2:00前後、短時間寄り）");
  }else{
    add(0,dose*2,"蒸らし：粉全体を湿らせる");
    add(45,total*0.4,"1投目：中心から円を描く");
    add(75,total*0.7,"2投目：水位を保って注ぐ");
    add(105,total,"3投目：最終注湯");
    add(165,total,"完成目安（2:30〜3:00）");
  }
  let prev=0;
  steps.forEach(s=>{ s.pour=Math.max(0,s.cum-prev); prev=s.cum; });
  return {total,steps};
}
function currentStepIndex(steps,elapsed){
  let idx=0;
  steps.forEach((s,i)=>{ if(elapsed>=s.time) idx=i; });
  return idx;
}
function stepsHTML(steps,cur,elapsed){
  return steps.map((s,i)=>`<div class="step ${i===cur&&elapsed>0?"active":""} ${i<cur?"done":""}" data-step="${i}">
      <span class="t">${fmtTime(s.time)}</span>
      <span><b>${esc(s.memo)}</b><small>注ぐ湯量 ${s.pour>0?"+":""}${s.pour}g</small></span>
      <span class="amt">累計 ${s.cum}g</span>
    </div>`).join("");
}
function updateBrewCalc(){
  const {total,steps}=recipeSteps();
  const cur=currentStepIndex(steps,state.timer.elapsed);
  const dl=$("#doseLabel"), rl=$("#ratioLabel"), tw=$("#totalWater"), tn=$("#totalNote"), sl=$("#stepList");
  if(dl) dl.textContent=state.dose+"g";
  if(rl) rl.textContent="1:"+state.ratio;
  if(tw) tw.textContent=total+"g";
  if(tn) tn.textContent=`（豆 ${state.dose}g × 1:${state.ratio}）`;
  if(sl) sl.innerHTML=stepsHTML(steps,cur,state.timer.elapsed);
}
function renderBrew(){
  const recipe=D.recipes.find(r=>r.id===state.brewRecipe)||D.recipes[0];
  const {total,steps}=recipeSteps();
  const elapsed=state.timer.elapsed;
  const cur=currentStepIndex(steps,elapsed);
  const next=steps[cur+1];
  const adjust=D.adjust.find(a=>a.id===state.adjustSelected);
  return `<h1>BREW｜淹れ方＆抽出ラボ</h1>
  <p class="lead">HARIO V60基準の4レシピ。豆量と比率を変えると各ステップが自動再計算されます。</p>
  <div class="chip-row">${D.recipes.map(r=>
    `<button type="button" class="chip" data-recipe="${r.id}" aria-pressed="${state.brewRecipe===r.id}">${esc(r.name)}</button>`).join("")}</div>
  <section class="card">
    <h2>${esc(recipe.name)} <span class="muted" style="font-size:12px">${esc(recipe.en)}</span></h2>
    <p style="margin:0 0 8px">${esc(recipe.desc)}</p>
    <dl class="kv"><dt>湯温</dt><dd>${esc(recipe.temp)}</dd><dt>挽き目</dt><dd>${esc(recipe.grind)}</dd></dl>
    ${recipe.kind==="46"?`<div class="btn-row" role="group" aria-label="4:6メソッド味の寄せ方">
      <button type="button" class="chip" data-taste46="sweet" aria-pressed="${state.taste46==="sweet"}">甘み寄り</button>
      <button type="button" class="chip" data-taste46="acid" aria-pressed="${state.taste46==="acid"}">酸味寄り</button></div>`:""}
    <div class="grid2" style="margin-top:12px">
      <label class="field"><span>豆の量：<b class="num" id="doseLabel">${state.dose}g</b>（10〜40g）</span>
        <input type="range" id="doseRange" min="10" max="40" step="1" value="${state.dose}"></label>
      <label class="field"><span>抽出比率：<b class="num" id="ratioLabel">1:${state.ratio}</b>（1:14〜1:17）</span>
        <input type="range" id="ratioRange" min="14" max="17" step="0.1" value="${state.ratio}"></label>
    </div>
    <p style="margin:4px 0 0">総湯量 <span class="big-num" id="totalWater">${total}g</span>
      <span class="muted" id="totalNote">（豆 ${state.dose}g × 1:${state.ratio}）</span></p>
    ${waterGuideHTML(recipe)}
  </section>
  <section class="card timer-card" aria-label="タイマー">
    <div class="timer-status"><span class="wake-ind" id="wakeIndicator" ${wakeLock?"":"hidden"}>WAKE ON</span></div>
    <div class="timer-time" id="timerTime">${fmtTime(elapsed)}</div>
    <div class="timer-next" id="timerNext">${next?`次のステップ ${fmtTime(next.time)} まで あと ${fmtTime(next.time-elapsed)}`:"最終ステップです"}</div>
    <div class="btn-row" style="justify-content:center">
      <button type="button" class="btn primary" id="timerToggle">${state.timer.running?"一時停止":"スタート"}</button>
      <button type="button" class="btn" id="timerReset">リセット</button>
      <button type="button" class="btn" id="soundToggle" aria-pressed="${store.sound}">音通知 ${store.sound?"ON":"OFF"}</button>
    </div>
  </section>
  <section aria-label="抽出ステップ" id="stepList">${stepsHTML(steps,cur,elapsed)}</section>
  <section class="card">
    <h2>味調整ガイド（Adjust）</h2>
    <div class="chip-row">${D.adjust.map(a=>
      `<button type="button" class="chip" data-adjust="${a.id}" aria-pressed="${state.adjustSelected===a.id}">${esc(a.label)}</button>`).join("")}</div>
    ${adjust?`<h3>${esc(adjust.title)}</h3><ul style="margin:6px 0;padding-left:20px">
      ${adjust.actions.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`
      :`<p class="muted">抽出した味の感想を選ぶと、次に変えるべき変数を表示します。</p>`}
  </section>
  <section class="card">
    <h2>抽出ログに保存</h2>
    <label class="field"><span>使用したマイ豆</span>
      <select id="brewBean"><option value="">（指定なし）</option>
      ${store.beans.map(b=>`<option value="${b.id}" ${state.brewBean===b.id?"selected":""}>${esc(b.name)}</option>`).join("")}
      </select></label>
    <label class="field"><span>メモ</span>
      <input type="text" id="brewMemo" value="${esc(state.brewMemo)}" placeholder="例：甘みが出た。次は少し粗く"></label>
    <label class="field"><span>飲んだ時刻（空欄なら保存時刻）</span>
      <input type="time" id="brewDrankAt" value="${esc(state.brewFeedback.drankAt)}"></label>
    ${feedbackChipsHTML(state.brewFeedback,"data-brew-feedback")}
    <button type="button" class="btn dark" id="saveLog">この設定で抽出ログを保存</button>
  </section>`;
}
function waterGuideHTML(recipe){
  const bean=store.beans.find(b=>b.id===state.brewBean);
  const roastIdx=bean?bean.roast:null;
  let hardness, waterNote;
  if(recipe.kind==="light"||recipe.kind==="hoffmann"||(roastIdx!==null&&roastIdx<=2)){
    hardness="軟水 30〜60mg/L";
    waterNote="香りと明るい酸を活かすなら軟水寄り。フィルター水で塩素臭を取り除くとクリーンさが出ます。";
  }else if(roastIdx!==null&&roastIdx>=5){
    hardness="中軟水 60〜90mg/L";
    waterNote="深煎りの苦味を丸くし、甘みを支える硬度帯。硬すぎると重く、軟らかすぎると物足りなくなりがちです。";
  }else{
    hardness="軟水〜中軟水 40〜80mg/L";
    waterNote="バランス重視の硬度帯。ミネラルが多すぎると酸が鈍るため、まずはフィルター水から試すのがおすすめです。";
  }
  const conditions={
    focus:{label:"集中モード",items:[
      "湯温と比率はレシピ通りでOK。量は1杯分を目安に、飲み過ぎを避けると体感が安定しやすいです。",
      "起床直後ではなく、少し時間を置いてから飲むと集中の山を作りやすいという一般的な目安があります。",
      "MCTオイル等を合わせる場合の相性メモ：コクが増しますが、空腹時は重く感じることがあります。",
      "LABタブのカフェイン・カットオフ計器で、就寝から逆算した最終時刻も確認できます。"]},
    stomach:{label:"胃腸いたわり",items:[
      "湯温を2℃下げ、比率を1:16〜1:17とやや薄めにすると刺激が穏やかになります。",
      "空腹時を避け、少量から。浅煎りの酸・深煎りの油分のどちらが重いか、体調ログで確かめるのがおすすめです。",
      "挽き目を少し粗くして過抽出を避けると、渋み由来の重さが減ります。"]},
    evening:{label:"午後・夜（ノンカフェイン切替）",items:[
      "デカフェ豆へ切り替えるか、抽出量を半分に。カットオフ時刻を過ぎていたらノンカフェインが安心です。",
      "ほうじ茶（カフェインは少なめですがゼロではありません）、杜仲茶、ハーブティーなどカフェインレス飲料への切替も選択肢です。",
      "どうしてもコーヒーが飲みたい場合は、少量を早めの時刻に。睡眠への影響は体調ログに記録できます。"]}
  };
  const sel=state.brewCondition?conditions[state.brewCondition]:null;
  return `<details class="water-guide" id="waterGuide" ${state.waterOpen?"open":""}>
    <summary>WATER &amp; CONDITION GUIDE（水質・体調アレンジ）</summary>
    <dl class="kv"><dt>推奨水質</dt><dd>${esc(hardness)}</dd></dl>
    <p class="muted" style="margin:0 0 8px">${esc(waterNote)}</p>
    <div class="chip-row" style="padding-bottom:4px">
      ${Object.entries(conditions).map(([id,c])=>
        `<button type="button" class="chip" data-condition="${id}" aria-pressed="${state.brewCondition===id}">${esc(c.label)}</button>`).join("")}
    </div>
    ${sel?`<h3>${esc(sel.label)}のアレンジ</h3>
      <ul style="margin:6px 0 10px;padding-left:20px">${sel.items.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`
      :`<p class="muted">体調・時間帯に合わせたアレンジを選べます。</p>`}
  </details>`;
}
const FEEDBACK_FIELDS=[
  {key:"focus",label:"集中度",options:["高","普通","ぼんやり"]},
  {key:"gut",label:"胃腸の調子",options:["快調","少し重い","刺激あり"]},
  {key:"sleep",label:"睡眠への影響",options:["良好","やや浅い","影響あり","未記録"]}
];
function feedbackChipsHTML(draft,attr){
  return FEEDBACK_FIELDS.map(f=>`
    <div class="field"><span style="display:block;margin-bottom:5px;font-family:var(--mono);font-size:13px;color:var(--sub)">${f.label}</span>
      <div class="chip-row" style="padding-bottom:2px">
      ${f.options.map(o=>`<button type="button" class="chip" ${attr}="${f.key}" data-feedback-value="${esc(o)}" aria-pressed="${draft[f.key]===o}">${esc(o)}</button>`).join("")}
      </div></div>`).join("");
}
function stopTimerLoop(){
  if(state.timer.raf) cancelAnimationFrame(state.timer.raf);
  state.timer.raf=0;
}
function timerLoop(){
  if(!state.timer.running) return;
  state.timer.elapsed=state.timer.base+(Date.now()-state.timer.startedAt)/1000;
  const {steps}=recipeSteps();
  const cur=currentStepIndex(steps,state.timer.elapsed);
  const timeEl=$("#timerTime"), nextEl=$("#timerNext");
  if(timeEl) timeEl.textContent=fmtTime(state.timer.elapsed);
  if(nextEl){
    const next=steps[cur+1];
    nextEl.textContent=next?`次のステップ ${fmtTime(next.time)} まで あと ${fmtTime(next.time-state.timer.elapsed)}`:"最終ステップです";
  }
  $$("#stepList .step").forEach((el,i)=>{
    el.classList.toggle("active", i===cur);
    el.classList.toggle("done", i<cur);
  });
  checkStepBeeps(steps,state.timer.elapsed);
  updateMiniTimer();
  state.timer.raf=requestAnimationFrame(timerLoop);
}
function bindBrew(){
  $$("[data-recipe]").forEach(b=>b.addEventListener("click",()=>{
    state.brewRecipe=b.dataset.recipe; state.timer.beeped={};
    const r=D.recipes.find(x=>x.id===state.brewRecipe);
    if(r) state.ratio=r.ratio;
    render();
  }));
  $$("[data-taste46]").forEach(b=>b.addEventListener("click",()=>{state.taste46=b.dataset.taste46;state.timer.beeped={};render();}));
  const dose=$("#doseRange"), ratio=$("#ratioRange");
  if(dose) dose.addEventListener("input",()=>{state.dose=Number(dose.value);updateBrewCalc();});
  if(ratio) ratio.addEventListener("input",()=>{
    state.ratio=Math.round(Number(ratio.value)*10)/10; updateBrewCalc();
  });
  const toggle=$("#timerToggle"), reset=$("#timerReset"), soundBtn=$("#soundToggle");
  if(toggle) toggle.addEventListener("click",()=>{
    if(state.timer.running){
      state.timer.elapsed=state.timer.base+(Date.now()-state.timer.startedAt)/1000;
      state.timer.base=state.timer.elapsed; state.timer.running=false; stopTimerLoop();
      releaseWakeLock();
    }else{
      ensureAudio(); /* ユーザー操作の中で初期化しiOSでも鳴らす */
      state.timer.base=state.timer.elapsed; state.timer.startedAt=Date.now();
      state.timer.running=true;
      requestWakeLock();
    }
    render();
    if(state.timer.running){ stopTimerLoop(); timerLoop(); }
  });
  if(reset) reset.addEventListener("click",()=>{
    state.timer.running=false; stopTimerLoop(); releaseWakeLock();
    state.timer.elapsed=0; state.timer.base=0; state.timer.beeped={}; render();
  });
  if(soundBtn) soundBtn.addEventListener("click",()=>{
    store.sound=!store.sound; save();
    if(store.sound) ensureAudio();
    render();
  });
  $$("[data-adjust]").forEach(b=>b.addEventListener("click",()=>{
    state.adjustSelected=state.adjustSelected===b.dataset.adjust?null:b.dataset.adjust; render();
  }));
  const water=$("#waterGuide");
  if(water) water.addEventListener("toggle",()=>{state.waterOpen=water.open;});
  $$("[data-condition]").forEach(b=>b.addEventListener("click",()=>{
    state.brewCondition=state.brewCondition===b.dataset.condition?null:b.dataset.condition;
    state.waterOpen=true; render();
  }));
  $$("[data-brew-feedback]").forEach(b=>b.addEventListener("click",()=>{
    const k=b.dataset.brewFeedback;
    state.brewFeedback[k]=state.brewFeedback[k]===b.dataset.feedbackValue?"":b.dataset.feedbackValue;
    render();
  }));
  const drankAt=$("#brewDrankAt");
  if(drankAt) drankAt.addEventListener("change",()=>{state.brewFeedback.drankAt=drankAt.value;});
  const beanSel=$("#brewBean"), memo=$("#brewMemo");
  if(beanSel) beanSel.addEventListener("change",()=>{state.brewBean=beanSel.value;});
  if(memo) memo.addEventListener("input",()=>{state.brewMemo=memo.value;});
  const saveBtn=$("#saveLog");
  if(saveBtn) saveBtn.addEventListener("click",()=>{
    const recipe=D.recipes.find(r=>r.id===state.brewRecipe)||D.recipes[0];
    const bean=store.beans.find(b=>b.id===state.brewBean);
    const {total}=recipeSteps();
    store.logs.unshift({
      id:uid(), at:new Date().toISOString(),
      beanName:bean?bean.name:"（指定なし）",
      recipeName:recipe.name, dose:state.dose, ratio:state.ratio, total,
      taste46:recipe.kind==="46"?state.taste46:null,
      memo:state.brewMemo.trim(),
      drankAt:state.brewFeedback.drankAt||new Date().toTimeString().slice(0,5),
      focus:state.brewFeedback.focus||"",
      gut:state.brewFeedback.gut||"",
      sleep:state.brewFeedback.sleep||"未記録"
    });
    state.brewFeedback={drankAt:"",focus:"",gut:"",sleep:"未記録"};
    state.brewMemo="";
    save(); render(); toast("抽出ログに保存しました");
  });
}

/* ---------- LAB ---------- */
function diagnose(answers){
  const tags={};
  answers.forEach((optIdx,qi)=>{
    const opt=D.diagnosis[qi].options[optIdx];
    if(!opt) return;
    Object.entries(opt.tags).forEach(([k,v])=>{ tags[k]=(tags[k]||0)+v; });
  });
  const score={
    floral:(tags.floral||0)*2+(tags.fruit||0)+(tags.clean||0),
    bright:(tags.bright||0)*2+(tags.acid||0),
    sweet:(tags.sweet||0)*2+(tags.clean||0)+(tags.fruit||0),
    choco:(tags.choco||0)*2+(tags.nutty||0),
    body:(tags.body||0)*2+(tags.bitter||0),
    spice:(tags.spice||0)*2+(tags.body||0)
  };
  let best=D.diagnosisProfiles[0], bestScore=-Infinity;
  D.diagnosisProfiles.forEach(p=>{
    if(score[p.id]>bestScore){ bestScore=score[p.id]; best=p; }
  });
  return best;
}
const NOTE_TAGS=["バイオハック","産地・2050","ロースター","道具・水","その他"];
function cutoffInfo(now){
  const settings=sanitizeCutoff(store.cutoffSettings);
  const [bh,bm]=settings.bedtime.split(":").map(Number);
  let cutoffMin=bh*60+bm-settings.hoursBefore*60;
  cutoffMin=((cutoffMin%1440)+1440)%1440;
  const cutoffTime=String(Math.floor(cutoffMin/60)).padStart(2,"0")+":"+String(cutoffMin%60).padStart(2,"0");
  const d=now?new Date(now):new Date();
  const nowMin=d.getHours()*60+d.getMinutes();
  const remain=cutoffMin-nowMin;
  return {settings,cutoffTime,passed:remain<=0,remainMin:remain,
    remainText:remain>0?String(Math.floor(remain/60)).padStart(2,"0")+":"+String(remain%60).padStart(2,"0"):"00:00"};
}
function logFeedbackBadges(l){
  const parts=[];
  if(l.drankAt) parts.push("飲んだ時刻 "+l.drankAt);
  if(l.focus) parts.push("集中度："+l.focus);
  if(l.gut) parts.push("胃腸："+l.gut);
  if(l.sleep&&l.sleep!=="未記録") parts.push("睡眠："+l.sleep);
  return parts.length?`<div>${parts.map(x=>`<span class="badge">${esc(x)}</span>`).join("")}</div>`:"";
}
function renderLab(){
  const sub=state.labSub;
  let body="";
  if(sub==="diag"){
    const diag=state.diag;
    if(diag.result){
      const pr=diag.result;
      const origin=D.origins.find(o=>o.id===pr.origin);
      const recipe=D.recipes.find(r=>r.id===pr.recipe);
      body=`<section class="card">
        <h2>診断結果：${esc(pr.name)}</h2>
        <p style="margin:0 0 6px">${esc(pr.reason)}</p>
        <dl class="kv">
          <dt>おすすめ産地</dt><dd>${esc(origin?origin.name:pr.origin)}</dd>
          <dt>おすすめ品種</dt><dd>${esc(pr.variety)}</dd>
          <dt>おすすめ焙煎度</dt><dd>${esc(pr.roast)}</dd>
          <dt>おすすめ抽出</dt><dd>${esc(recipe?recipe.name:pr.recipe)}</dd>
        </dl>
        <div class="btn-row">
          <button type="button" class="btn primary" data-jump-recipe="${esc(pr.recipe)}">BREWタブでこのレシピを開く</button>
          <button type="button" class="btn" id="diagRestart">もう一度診断</button>
        </div></section>`;
    }else{
      const q=D.diagnosis[diag.step];
      body=`<section class="card">
        <h2>今日の1杯診断</h2>
        <p class="muted" style="font-family:var(--mono)">Q${diag.step+1} / ${D.diagnosis.length}</p>
        <div class="progress"><i style="width:${diag.step/D.diagnosis.length*100}%"></i></div>
        <h3>${esc(q.q)}</h3>
        <div class="option-grid">
          ${q.options.map((o,i)=>`<button type="button" class="option" data-diag-option="${i}">${esc(o.label)}</button>`).join("")}
        </div>
        ${diag.step>0?`<div class="btn-row"><button type="button" class="btn" id="diagBack">ひとつ戻る</button></div>`:""}
      </section>`;
    }
  }else if(sub==="cutoff"){
    const info=cutoffInfo();
    const logsHTML=store.logs.length?store.logs.map(l=>{
      const d=new Date(l.at);
      const when=isNaN(d)?l.at:d.toLocaleString("ja-JP",{year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
      const editing=state.editingLog===l.id&&state.logDraft;
      return `<article class="card">
        <h3>${esc(l.recipeName)} <span class="muted" style="font-size:12px">${esc(when)}</span></h3>
        <p class="muted" style="margin:0">豆：${esc(l.beanName)}／${l.dose}g・1:${l.ratio}・総湯量${l.total}g${l.taste46?`／4:6 ${l.taste46==="sweet"?"甘み寄り":"酸味寄り"}`:""}</p>
        ${l.memo?`<p style="margin:6px 0 0">${esc(l.memo)}</p>`:""}
        ${logFeedbackBadges(l)}
        ${editing?`<div style="margin-top:10px">
          <label class="field"><span>飲んだ時刻</span>
            <input type="time" id="logDrankAt" value="${esc(state.logDraft.drankAt||"")}"></label>
          ${feedbackChipsHTML(state.logDraft,"data-log-feedback")}
          <div class="btn-row">
            <button type="button" class="btn primary" data-save-log-edit="${l.id}">保存する</button>
            <button type="button" class="btn" id="cancelLogEdit">キャンセル</button>
          </div></div>`
        :`<div class="btn-row">
            <button type="button" class="btn" data-edit-log="${l.id}">体調タグを編集</button>
            <button type="button" class="btn danger" data-delete-log="${l.id}">削除</button>
          </div>`}
      </article>`;
    }).join(""):`<p class="muted">抽出ログはまだありません。BREWタブから保存できます。</p>`;
    body=`<section class="card cutoff-panel" aria-label="カフェイン・カットオフ計器">
      <h2>カフェイン・カットオフ計器</h2>
      <p class="muted" style="margin:0">本日の最終カフェイン時刻</p>
      <div class="cutoff-time" id="cutoffTime">${info.cutoffTime}</div>
      <div class="cutoff-status ${info.passed?"passed":"ok"}" id="cutoffStatus">${info.passed
        ?"CUTOFF PASSED（デカフェ・ノンカフェイン推奨）"
        :"残り "+info.remainText+"（摂取OK）"}</div>
      <p class="muted">就寝予定 ${esc(info.settings.bedtime)} の ${info.settings.hoursBefore}時間前が目安です。一般的な目安として、体調や睡眠ログに合わせて調整してください。</p>
      <div class="grid2" style="text-align:left">
        <label class="field"><span>就寝予定時刻</span>
          <input type="time" id="bedtimeInput" value="${esc(info.settings.bedtime)}"></label>
        <div class="field"><span style="display:block;margin-bottom:5px;font-family:var(--mono);font-size:13px;color:var(--sub)">カットオフ時間</span>
          <div class="chip-row" style="padding-bottom:2px">
          ${[6,8,10].map(h=>`<button type="button" class="chip" data-cutoff-hours="${h}" aria-pressed="${info.settings.hoursBefore===h}">就寝の${h}時間前</button>`).join("")}
          </div></div>
      </div>
    </section>
    <h2 style="margin:20px 0 10px">抽出ログ一覧（${store.logs.length}件）</h2>
    <div class="two-col">${logsHTML}</div>`;
  }else{
    const q=state.noteQuery.trim().toLowerCase();
    const notes=store.futureNotes
      .filter(n=>(state.noteTag==="すべて"||n.tag===state.noteTag)
        &&(!q||[n.title,n.tag,n.body].join(" ").toLowerCase().includes(q)))
      .slice().sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
    const editing=state.editingNote?store.futureNotes.find(n=>n.id===state.editingNote):null;
    const nf=editing||{title:"",tag:"その他",body:"",date:new Date().toLocaleDateString("sv-SE")};
    body=`<section aria-label="Future Notes">
      <h2 style="margin:0 0 10px">Future Notes（知見アーカイブ）</h2>
      <label class="field"><span>キーワード検索</span>
        <input type="search" id="noteSearch" value="${esc(state.noteQuery)}" placeholder="タイトル・本文で検索"></label>
      <div class="chip-row">${["すべて",...NOTE_TAGS].map(t=>
        `<button type="button" class="chip" data-note-tag="${esc(t)}" aria-pressed="${state.noteTag===t}">${esc(t)}</button>`).join("")}</div>
      <div class="two-col">${notes.map(n=>`<article class="card">
        <h3>${esc(n.title)}</h3>
        <div><span class="badge">${esc(n.tag)}</span><span class="muted">${esc(n.date||"")}</span></div>
        <p style="margin:6px 0 0;white-space:pre-wrap">${esc(n.body)}</p>
        <div class="btn-row">
          <button type="button" class="btn" data-edit-note="${n.id}">編集</button>
          <button type="button" class="btn danger" data-delete-note="${n.id}">削除</button>
        </div></article>`).join("")}</div>${notes.length?"":`<p class="muted">該当するノートがありません。</p>`}
      <form id="noteForm" class="card">
        <h2>${editing?"ノートを編集":"ノートを追加"}</h2>
        <label class="field"><span>タイトル *</span>
          <input type="text" name="title" required value="${esc(nf.title)}" placeholder="例：雲南省の新興ロースター"></label>
        <div class="grid2">
          <label class="field"><span>タグ</span><select name="tag">
            ${NOTE_TAGS.map(t=>`<option ${nf.tag===t?"selected":""}>${esc(t)}</option>`).join("")}
          </select></label>
          <label class="field"><span>作成日</span>
            <input type="date" name="date" value="${esc(nf.date||"")}"></label>
        </div>
        <label class="field"><span>本文メモ</span>
          <textarea name="body" placeholder="知見・出典・気づきなど">${esc(nf.body)}</textarea></label>
        <div class="btn-row">
          <button type="submit" class="btn primary">${editing?"保存する":"追加する"}</button>
          ${editing?`<button type="button" class="btn" id="cancelNoteEdit">キャンセル</button>`:""}
        </div>
      </form>
    </section>
    <section class="card">
      <h2>データ管理（JSONバックアップ）</h2>
      <p class="muted">マイ豆 ${store.beans.length}件・抽出ログ ${store.logs.length}件・Future Notes ${store.futureNotes.length}件・カットオフ設定をこの端末に自動保存しています。</p>
      <div class="btn-row">
        <button type="button" class="btn primary" id="exportDownload">JSONをダウンロード</button>
        <button type="button" class="btn" id="exportCopy">クリップボードにコピー</button>
      </div>
      <h3 style="margin-top:18px">インポート</h3>
      <div class="btn-row" role="group" aria-label="インポート方法">
        <button type="button" class="chip" data-import-mode="merge" aria-pressed="${state.importMode==="merge"}">既存データにマージ</button>
        <button type="button" class="chip" data-import-mode="overwrite" aria-pressed="${state.importMode==="overwrite"}">上書き復元</button>
      </div>
      <label class="field"><span>ファイルから読み込む</span>
        <input type="file" id="importFile" accept="application/json,.json"></label>
      <label class="field"><span>テキストを直接貼り付け</span>
        <textarea id="importText" placeholder='{"beans":[...],"logs":[...]}'></textarea></label>
      <button type="button" class="btn dark" id="importPaste">貼り付けたJSONを読み込む</button>
    </section>`;
  }
  return `<h1>LAB｜好み診断＆ログ</h1>
  <p class="lead">今日の1杯診断、カフェイン・カットオフと体調ログ、知見アーカイブとバックアップ。</p>
  <div class="subtabs" role="tablist" aria-label="LABサブタブ">
    ${[["diag","今日の1杯診断"],["cutoff","カットオフ＆ログ"],["notes","ノート＆保存"]].map(([id,label])=>
      `<button type="button" data-lab-sub="${id}" aria-pressed="${sub===id}">${label}</button>`).join("")}
  </div>${body}`;
}
function exportJSON(){
  return JSON.stringify({app:"BREW ARCHIVE",version:3,exportedAt:new Date().toISOString(),
    beans:store.beans,logs:store.logs,
    cutoffSettings:store.cutoffSettings,futureNotes:store.futureNotes,sound:store.sound},null,2);
}
function importJSON(text){
  let data;
  try{ data=JSON.parse(text); }catch(e){ toast("JSONの形式が正しくありません"); return; }
  const beans=Array.isArray(data.beans)?data.beans:[];
  const logs=Array.isArray(data.logs)?data.logs:[];
  const validBean=b=>b&&typeof b.name==="string"&&Array.isArray(b.scores);
  const validLog=l=>l&&typeof l.recipeName==="string";
  const inBeans=beans.filter(validBean).map(b=>({...b,id:b.id||uid(),
    roast:Math.min(7,Math.max(0,Number(b.roast)||0)),
    scores:[0,1,2,3,4].map(i=>Math.min(5,Math.max(1,Number(b.scores[i])||3)))}));
  const inLogs=logs.filter(validLog).map(l=>({...l,id:l.id||uid()}));
  const hasNotes=Array.isArray(data.futureNotes);
  const inNotes=hasNotes?data.futureNotes
    .filter(n=>n&&typeof n.title==="string")
    .map(n=>({id:n.id||uid(),title:n.title,
      tag:NOTE_TAGS.includes(n.tag)?n.tag:"その他",
      body:String(n.body||""),date:String(n.date||"")})):[] ;
  const hasCutoff=data.cutoffSettings&&typeof data.cutoffSettings==="object";
  if(state.importMode==="overwrite"){
    if(!confirm("現在のマイ豆と抽出ログを上書きしますか？")) return;
    store.beans=inBeans; store.logs=inLogs;
    if(hasNotes) store.futureNotes=inNotes;
  }else{
    const beanIds=new Set(store.beans.map(b=>b.id));
    inBeans.forEach(b=>{ if(beanIds.has(b.id)) b.id=uid(); store.beans.push(b); });
    const logIds=new Set(store.logs.map(l=>l.id));
    inLogs.forEach(l=>{ if(logIds.has(l.id)) l.id=uid(); store.logs.push(l); });
    store.logs.sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    const noteIds=new Set(store.futureNotes.map(n=>n.id));
    inNotes.forEach(n=>{ if(noteIds.has(n.id)) n.id=uid(); store.futureNotes.push(n); });
  }
  if(hasCutoff) store.cutoffSettings=sanitizeCutoff(data.cutoffSettings);
  if(typeof data.sound==="boolean") store.sound=data.sound;
  save(); toast(`読み込みました（豆${inBeans.length}件・ログ${inLogs.length}件・ノート${inNotes.length}件）`); render();
}
function bindLab(){
  $$("[data-lab-sub]").forEach(b=>b.addEventListener("click",()=>{
    state.labSub=b.dataset.labSub; window.scrollTo(0,0); render();
  }));
  const bedtime=$("#bedtimeInput");
  if(bedtime) bedtime.addEventListener("change",()=>{
    if(bedtime.value){ store.cutoffSettings={...sanitizeCutoff(store.cutoffSettings),bedtime:bedtime.value};
      save(); render(); }
  });
  $$("[data-cutoff-hours]").forEach(b=>b.addEventListener("click",()=>{
    store.cutoffSettings={...sanitizeCutoff(store.cutoffSettings),hoursBefore:Number(b.dataset.cutoffHours)};
    save(); render();
  }));
  $$("[data-edit-log]").forEach(b=>b.addEventListener("click",()=>{
    const l=store.logs.find(x=>x.id===b.dataset.editLog);
    if(!l) return;
    state.editingLog=l.id;
    state.logDraft={drankAt:l.drankAt||"",focus:l.focus||"",gut:l.gut||"",sleep:l.sleep||"未記録"};
    render();
    scrollIntoViewIfNeeded($("#logDrankAt"));
  }));
  $$("[data-log-feedback]").forEach(b=>b.addEventListener("click",()=>{
    if(!state.logDraft) return;
    const k=b.dataset.logFeedback;
    state.logDraft[k]=state.logDraft[k]===b.dataset.feedbackValue?"":b.dataset.feedbackValue;
    render();
  }));
  const cancelLog=$("#cancelLogEdit");
  if(cancelLog) cancelLog.addEventListener("click",()=>{state.editingLog=null;state.logDraft=null;render();});
  $$("[data-save-log-edit]").forEach(b=>b.addEventListener("click",()=>{
    const l=store.logs.find(x=>x.id===b.dataset.saveLogEdit);
    if(l&&state.logDraft){
      const t=$("#logDrankAt");
      l.drankAt=t?t.value:state.logDraft.drankAt;
      l.focus=state.logDraft.focus||""; l.gut=state.logDraft.gut||"";
      l.sleep=state.logDraft.sleep||"未記録";
      save(); toast("体調タグを保存しました");
    }
    state.editingLog=null; state.logDraft=null; render();
  }));
  const noteSearch=$("#noteSearch");
  if(noteSearch) noteSearch.addEventListener("input",()=>{
    state.noteQuery=noteSearch.value;
    const pos=noteSearch.selectionStart; render();
    const s2=$("#noteSearch"); if(s2){s2.focus(); try{s2.setSelectionRange(pos,pos);}catch(e){}}
  });
  $$("[data-note-tag]").forEach(b=>b.addEventListener("click",()=>{state.noteTag=b.dataset.noteTag;render();}));
  $$("[data-edit-note]").forEach(b=>b.addEventListener("click",()=>{
    state.editingNote=b.dataset.editNote; render();
    const f=$("#noteForm"); if(f) f.scrollIntoView({behavior:"smooth"});
  }));
  $$("[data-delete-note]").forEach(b=>b.addEventListener("click",()=>{
    const n=store.futureNotes.find(x=>x.id===b.dataset.deleteNote);
    if(n&&confirm(`「${n.title}」を削除しますか？`)){
      store.futureNotes=store.futureNotes.filter(x=>x.id!==n.id);
      if(state.editingNote===n.id) state.editingNote=null;
      save(); toast("削除しました"); render();
    }
  }));
  const cancelNote=$("#cancelNoteEdit");
  if(cancelNote) cancelNote.addEventListener("click",()=>{state.editingNote=null;render();});
  const noteForm=$("#noteForm");
  if(noteForm) noteForm.addEventListener("submit",e=>{
    e.preventDefault();
    const fd=new FormData(noteForm);
    const data={title:String(fd.get("title")||"").trim(),
      tag:String(fd.get("tag")||"その他"),
      body:String(fd.get("body")||"").trim(),
      date:String(fd.get("date")||"")};
    if(!data.title){ toast("タイトルを入力してください"); return; }
    if(state.editingNote){
      const i=store.futureNotes.findIndex(x=>x.id===state.editingNote);
      if(i>=0) store.futureNotes[i]={...store.futureNotes[i],...data};
      state.editingNote=null; toast("保存しました");
    }else{
      store.futureNotes.unshift({id:uid(),...data}); toast("ノートを追加しました");
    }
    save(); render();
  });
  $$("[data-diag-option]").forEach(b=>b.addEventListener("click",()=>{
    if(state.diag.pending) return;
    state.diag.pending=true;
    b.classList.add("selected");
    $$("[data-diag-option]").forEach(x=>{ x.disabled=true; });
    state.diag.answers[state.diag.step]=Number(b.dataset.diagOption);
    setTimeout(()=>{
      state.diag.pending=false;
      if(state.diag.step>=D.diagnosis.length-1){
        state.diag.result=diagnose(state.diag.answers);
      }else{
        state.diag.step+=1;
      }
      render();
    },240);
  }));
  const back=$("#diagBack");
  if(back) back.addEventListener("click",()=>{state.diag.step=Math.max(0,state.diag.step-1);render();});
  const restart=$("#diagRestart");
  if(restart) restart.addEventListener("click",()=>{state.diag={step:0,answers:[],result:null,pending:false};render();});
  $$("[data-jump-recipe]").forEach(b=>b.addEventListener("click",()=>{
    state.brewRecipe=b.dataset.jumpRecipe;
    const r=D.recipes.find(x=>x.id===state.brewRecipe);
    if(r) state.ratio=r.ratio;
    state.tab="brew"; window.scrollTo(0,0); render();
    toast("レシピを開きました");
  }));
  $$("[data-delete-log]").forEach(b=>b.addEventListener("click",()=>{
    if(confirm("この抽出ログを削除しますか？")){
      store.logs=store.logs.filter(l=>l.id!==b.dataset.deleteLog);
      save(); toast("削除しました"); render();
    }
  }));
  const dl=$("#exportDownload");
  if(dl) dl.addEventListener("click",()=>{
    const blob=new Blob([exportJSON()],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url; a.download="brew-archive-backup.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast("ダウンロードしました");
  });
  const cp=$("#exportCopy");
  if(cp) cp.addEventListener("click",async ()=>{
    try{ await navigator.clipboard.writeText(exportJSON()); toast("コピーしました"); }
    catch(e){ toast("コピーできませんでした。ダウンロードをお使いください"); }
  });
  $$("[data-import-mode]").forEach(b=>b.addEventListener("click",()=>{
    state.importMode=b.dataset.importMode; render();
  }));
  const file=$("#importFile");
  if(file) file.addEventListener("change",()=>{
    const f=file.files&&file.files[0]; if(!f) return;
    f.text().then(importJSON).catch(()=>toast("ファイルを読み込めませんでした"));
  });
  const paste=$("#importPaste");
  if(paste) paste.addEventListener("click",()=>{
    const t=$("#importText").value.trim();
    if(!t){ toast("JSONを貼り付けてください"); return; }
    importJSON(t);
  });
}

/* ---------- render ---------- */
function render(){
  $$(".bottom-nav button").forEach(b=>{
    if(b.dataset.tab===state.tab) b.setAttribute("aria-current","page");
    else b.removeAttribute("aria-current");
  });
  const app=$("#app");
  if(state.tab==="map"){ app.innerHTML=renderMap(); bindMap(); }
  else if(state.tab==="beans"){ app.innerHTML=renderBeans(); bindBeans(); }
  else if(state.tab==="chart"){ app.innerHTML=renderChart(); bindChart(); }
  else if(state.tab==="brew"){ app.innerHTML=renderBrew(); bindBrew(); }
  else { app.innerHTML=renderLab(); bindLab(); }
  updateMiniTimer();
}
setInterval(()=>{
  if(state.tab!=="lab"||state.labSub!=="cutoff") return;
  const info=cutoffInfo();
  const t=$("#cutoffTime"), st=$("#cutoffStatus");
  if(t) t.textContent=info.cutoffTime;
  if(st){ st.textContent=info.passed?"CUTOFF PASSED（デカフェ・ノンカフェイン推奨）":"残り "+info.remainText+"（摂取OK）";
    st.className="cutoff-status "+(info.passed?"passed":"ok"); }
},30000);
applyTheme();
render();
if("serviceWorker" in navigator){
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  });
}
})();
