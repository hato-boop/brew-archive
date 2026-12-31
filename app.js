/* BREW ARCHIVE app */
(function(){
"use strict";
const D = window.BREW_DATA;
const $ = (s,el)=> (el||document).querySelector(s);
const $$ = (s,el)=> Array.from((el||document).querySelectorAll(s));
const esc = s => String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = ()=> "id"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const LS_KEY = "brewArchive.v1";

function seedBeans(){
  return [
    {id:"seed-ethiopia",name:"エチオピア イルガチェフェ",roaster:"サンプルロースター",origin:"エチオピア",variety:"エチオピア原種",process:"ウォッシュド",roast:1,scores:[5,4,1,2,5],date:"",memo:"ジャスミンと桃。浅煎りの華やかさ。"},
    {id:"seed-brazil",name:"ブラジル セラード",roaster:"サンプルロースター",origin:"ブラジル",variety:"カトゥアイ",process:"ナチュラル",roast:5,scores:[2,4,3,4,3],date:"",memo:"ナッツとチョコ。中深煎りの甘み。"}
  ];
}
let store;
try{ store = JSON.parse(localStorage.getItem(LS_KEY)||"null"); }catch(e){ store = null; }
if(!store || !Array.isArray(store.beans) || !Array.isArray(store.logs)){
  store = {beans:seedBeans(), logs:[], theme:"light"};
  save();
}
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(store)); }catch(e){} }

const state = {
  tab:"map",
  mapFilter:"すべて", mapSelected:"ethiopia",
  beansSub:"tree", varietySelected:"geisha", beanQuery:"", editingBean:null,
  chartA:"origin:ethiopia", chartB:"origin:brazil", roastIdx:4,
  brewRecipe:"basic", dose:15, ratio:15, taste46:"sweet", brewBean:"", brewMemo:"", adjustSelected:null,
  timer:{elapsed:0, running:false, startedAt:0, base:0, raf:0},
  diag:{step:0, answers:[], result:null},
  importMode:"merge"
};

function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._h); toast._h = setTimeout(()=>t.classList.remove("show"), 2400);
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
    ${labels}</svg></div>`;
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
function mapSVG(){
  const W=720,H=360;
  const X=lon=>(lon+180)/360*W, Y=lat=>(62-lat)/124*H;
  const beltTop=Y(25), beltBot=Y(-25), eq=Y(0);
  // Simplified continent silhouettes (lon/lat polygons)
  const polys=[
    [[-168,66],[-140,70],[-125,72],[-110,68],[-95,69],[-85,66],[-80,62],[-78,58],[-65,50],[-60,46],[-70,42],[-74,39],[-76,35],[-81,31],[-81,26],[-84,30],[-89,30],[-94,29],[-97,26],[-97,22],[-94,18],[-90,21],[-87,21],[-86,16],[-83,9],[-79,9],[-83,15],[-90,14],[-95,16],[-102,18],[-105,20],[-110,24],[-114,29],[-117,33],[-122,37],[-124,46],[-130,56],[-150,60],[-165,60]],
    [[-79,9],[-72,12],[-64,10],[-52,5],[-44,-3],[-35,-8],[-39,-15],[-40,-22],[-48,-28],[-53,-34],[-58,-39],[-65,-41],[-65,-47],[-69,-52],[-71,-54],[-74,-50],[-73,-44],[-73,-37],[-71,-30],[-70,-20],[-70,-18],[-75,-15],[-77,-12],[-80,-5],[-80,1],[-77,4]],
    [[-17,15],[-10,31],[0,36],[10,37],[20,32],[30,31],[35,28],[38,22],[43,12],[48,11],[51,12],[48,5],[42,-2],[40,-10],[36,-20],[33,-27],[26,-34],[19,-35],[16,-29],[12,-18],[13,-10],[9,-1],[9,4],[2,6],[-7,4],[-13,8]],
    [[-9,43],[-2,49],[0,51],[8,54],[18,56],[21,60],[25,66],[32,70],[45,68],[60,69],[80,73],[105,77],[130,72],[155,70],[178,66],[170,60],[158,52],[142,50],[140,40],[129,33],[122,30],[110,20],[108,12],[104,6],[100,8],[98,16],[92,21],[88,22],[80,15],[77,8],[72,20],[66,25],[57,27],[52,26],[48,30],[43,12],[40,15],[35,28],[36,36],[28,41],[22,38],[12,44],[3,43],[-2,37],[-9,37]],
    [[113,-22],[114,-32],[118,-35],[126,-32],[132,-32],[136,-35],[140,-38],[145,-38],[150,-37],[153,-28],[153,-22],[146,-19],[142,-11],[136,-12],[132,-11],[126,-14],[122,-17],[117,-20]]
  ];
  const land=polys.map(p=>`<polygon points="${p.map(([lo,la])=>X(lo).toFixed(1)+","+Y(la).toFixed(1)).join(" ")}" fill="var(--soft)" stroke="var(--line)" stroke-width="1.5" stroke-linejoin="round"/>`).join("");
  let grid="";
  for(let lon=-150;lon<=150;lon+=30) grid+=`<line x1="${X(lon)}" y1="0" x2="${X(lon)}" y2="${H}" stroke="var(--line)" stroke-width=".6" opacity=".55"/>`;
  const pins=D.origins.map(o=>{
    const match=originMatches(o), sel=state.mapSelected===o.id;
    const anchor = o.lon>95 ? "end" : (o.lon<-70 ? "start" : "middle");
    const dx = anchor==="end" ? -12 : anchor==="start" ? 12 : 0;
    const dy = (o.id==="rwanda"||o.id==="elsalvador"||o.id==="costarica") ? 20 : -13;
    return `<g class="pin ${sel?"selected":""} ${match?"":"dim"}" data-origin="${o.id}" role="button" aria-label="${esc(o.name)}">
      <circle cx="${X(o.lon)}" cy="${Y(o.lat)}" r="${sel?10:8}"/>
      <text x="${X(o.lon)+dx}" y="${Y(o.lat)+dy}" text-anchor="${anchor}">${esc(o.name)}</text></g>`;
  }).join("");
  return `<div class="svg-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="コーヒーベルト世界地図">
    <rect x="0" y="${beltTop}" width="${W}" height="${beltBot-beltTop}" fill="rgba(217,119,6,.13)"/>
    ${grid}${land}
    <line x1="0" y1="${beltTop}" x2="${W}" y2="${beltTop}" stroke="var(--amber2)" stroke-dasharray="6 5"/>
    <line x1="0" y1="${beltBot}" x2="${W}" y2="${beltBot}" stroke="var(--amber2)" stroke-dasharray="6 5"/>
    <line x1="0" y1="${eq}" x2="${W}" y2="${eq}" stroke="var(--amber)" stroke-width="1.4"/>
    <text x="8" y="${beltTop-6}" font-size="12" fill="var(--amber)" font-family="var(--mono)">+25° 北回帰線</text>
    <text x="8" y="${eq-6}" font-size="12" fill="var(--amber)" font-family="var(--mono)">0° 赤道</text>
    <text x="8" y="${beltBot+18}" font-size="12" fill="var(--amber)" font-family="var(--mono)">−25° 南回帰線　COFFEE BELT</text>
    ${pins}</svg></div>`;
}
function renderMap(){
  const o=D.origins.find(x=>x.id===state.mapSelected)||D.origins[0];
  const list=D.origins.filter(originMatches);
  return `
  <h1>MAP｜産地マップ</h1>
  <p class="lead">Coffee Belt Map。赤道±25度のコーヒーベルトと主要14産地。ピンをタップすると詳細が出ます。</p>
  <div class="chip-row">${MAP_FILTERS.map(f=>`<button type="button" class="chip" data-map-filter="${esc(f)}" aria-pressed="${state.mapFilter===f}">${esc(f)}</button>`).join("")}</div>
  <section class="card">${mapSVG()}
    <p class="muted" style="margin:8px 0 0">表示中 ${list.length} 産地／全14産地</p>
  </section>
  <div class="two-col">
    <section class="card" aria-label="産地詳細">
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
      <h3 style="margin-top:12px">5軸スコア</h3>
      ${bars(o.scores,D.axes)}
    </section>
    <section aria-label="産地一覧">
      ${list.map(x=>`<button type="button" class="list-item" data-origin="${x.id}" aria-pressed="${state.mapSelected===x.id}">
        <b>${esc(x.name)}</b><small>${esc(x.region)}・標高${x.alt[0].toLocaleString()}〜${x.alt[1].toLocaleString()}m・${esc(x.notes.slice(0,3).join("／"))}</small>
      </button>`).join("") || `<p class="muted">該当する産地がありません。</p>`}
    </section>
  </div>`;
}
function bindMap(){
  $$("[data-map-filter]").forEach(b=>b.addEventListener("click",()=>{state.mapFilter=b.dataset.mapFilter;render();}));
  $$("[data-origin]").forEach(el=>el.addEventListener("click",()=>{state.mapSelected=el.dataset.origin;render();}));
}

/* ---------- BEANS ---------- */
function varietyTreeSVG(){
  const W=720,H=430;
  const pos={}; D.varieties.forEach(v=>pos[v.id]=[v.x/100*W, 36+v.y/100*(H-70)]);
  let lines="";
  D.varieties.forEach(v=>{
    if(v.parent && pos[v.parent]){
      const [x1,y1]=pos[v.parent],[x2,y2]=pos[v.id];
      lines+=`<path d="M${x1} ${y1+16} C ${x1} ${(y1+y2)/2}, ${x2} ${(y1+y2)/2}, ${x2} ${y2-16}" fill="none" stroke="var(--amber2)" stroke-width="1.6" opacity=".75"/>`;
    }
  });
  const nodes=D.varieties.map(v=>{
    const [x,y]=pos[v.id], sel=state.varietySelected===v.id;
    const w=Math.max(74, v.name.length*13+18);
    return `<g class="pin ${sel?"selected":""}" data-variety="${v.id}" role="button" aria-label="${esc(v.name)}">
      <rect x="${x-w/2}" y="${y-17}" width="${w}" height="34" rx="17" fill="${sel?"var(--amber)":"var(--card)"}" stroke="var(--amber)" stroke-width="1.8"/>
      <text x="${x}" y="${y+4}" text-anchor="middle" font-size="12.5" fill="${sel?"#FFF":"var(--text)"}">${esc(v.name)}</text></g>`;
  }).join("");
  return `<div class="svg-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="品種系統ツリー">${lines}${nodes}</svg></div>`;
}
function beanFormHTML(bean){
  const b=bean||{name:"",roaster:"",origin:"",variety:"",process:"ウォッシュド",roast:4,scores:[3,3,3,3,3],date:"",memo:""};
  return `<form id="beanForm" class="card">
    <h2>${bean?"マイ豆を編集":"マイ豆を登録"}</h2>
    <label class="field"><span>豆名 *</span><input type="text" name="name" required value="${esc(b.name)}" placeholder="例：エチオピア イルガチェフェ"></label>
    <div class="grid2">
      <label class="field"><span>ロースター／店名</span><input type="text" name="roaster" value="${esc(b.roaster)}"></label>
      <label class="field"><span>産地</span><input type="text" name="origin" value="${esc(b.origin)}" list="originList">
        <datalist id="originList">${D.origins.map(o=>`<option value="${esc(o.name)}">`).join("")}</datalist></label>
      <label class="field"><span>品種</span><input type="text" name="variety" value="${esc(b.variety)}"></label>
      <label class="field"><span>精製方法</span><select name="process">
        ${["ウォッシュド","ナチュラル","ハニー","アナエロビック","スマトラ式","その他"].map(p=>`<option ${b.process===p?"selected":""}>${p}</option>`).join("")}
      </select></label>
      <label class="field"><span>焙煎度（8段階）</span><select name="roast">
        ${D.roasts.map((r,i)=>`<option value="${i}" ${b.roast===i?"selected":""}>${i+1}. ${r.name}</option>`).join("")}
      </select></label>
      <label class="field"><span>購入日</span><input type="date" name="date" value="${esc(b.date||"")}"></label>
    </div>
    <div class="field"><span style="display:block;margin-bottom:5px;font-family:var(--mono);font-size:13px;color:var(--sub)">5軸評価（各1〜5）</span>
      <div class="score-inputs">${D.axes.map((a,i)=>`<label>${a}<select name="score${i}">
        ${[1,2,3,4,5].map(n=>`<option value="${n}" ${b.scores[i]===n?"selected":""}>${n}</option>`).join("")}
      </select></label>`).join("")}</div>
    </div>
    <label class="field"><span>テイスティングメモ</span><textarea name="memo" placeholder="香り、味わい、淹れ方のメモ">${esc(b.memo)}</textarea></label>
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
    body=`<section class="card"><h2>品種系統ツリー</h2>
      <p class="muted">ティピカ系・ブルボン系・エチオピア原種を起点にした系統図。品種をタップすると詳細が出ます。</p>
      ${varietyTreeSVG()}</section>
      <section class="card"><h2>${esc(v.name)}</h2><p style="margin:0">${esc(v.desc)}</p>
      <dl class="kv"><dt>系統</dt><dd>${esc(v.line)}</dd><dt>風味</dt><dd>${esc(v.flavor)}</dd>
      <dt>栽培標高</dt><dd>${esc(v.alt)}</dd><dt>希少度</dt><dd>${esc(v.rarity)}</dd>
      <dt>代表産地</dt><dd>${esc(v.regions)}</dd></dl></section>`;
  }else if(sub==="process"){
    body=D.processes.map(p=>`<section class="card">
      <h2>${esc(p.name)} <span class="muted" style="font-size:12px">${esc(p.en)}</span></h2>
      <p style="margin:0 0 6px">${esc(p.desc)}</p>
      <p class="muted" style="font-family:var(--mono);font-size:12px">${esc(p.steps)}</p>
      ${bars(p.metrics,D.processMetrics)}</section>`).join("");
  }else{
    const q=state.beanQuery.trim().toLowerCase();
    const beans=store.beans.filter(b=>!q||[b.name,b.roaster,b.origin,b.variety,b.process,b.memo].join(" ").toLowerCase().includes(q));
    const editing=state.editingBean?store.beans.find(b=>b.id===state.editingBean):null;
    body=`
      <label class="field"><span>キーワード検索</span>
        <input type="search" id="beanSearch" value="${esc(state.beanQuery)}" placeholder="豆名・産地・品種・メモで検索"></label>
      <section aria-label="マイ豆一覧">
      ${beans.map(b=>`<article class="card">
        <h3>${esc(b.name)}</h3>
        <p class="muted" style="margin:0 0 6px">${esc([b.roaster,b.origin,b.variety,b.process].filter(Boolean).join("・"))}
          ・${esc(D.roasts[b.roast]?D.roasts[b.roast].name:"")}${b.date?"・購入 "+esc(b.date):""}</p>
        ${b.memo?`<p style="margin:0 0 6px">${esc(b.memo)}</p>`:""}
        ${bars(b.scores,D.axes)}
        <div class="btn-row">
          <button type="button" class="btn" data-edit-bean="${b.id}">編集</button>
          <button type="button" class="btn danger" data-delete-bean="${b.id}">削除</button>
        </div></article>`).join("") || `<p class="muted">該当する豆がありません。下のフォームから登録できます。</p>`}
      </section>
      ${beanFormHTML(editing)}`;
  }
  return `<h1>BEANS｜品種・精製図鑑</h1>
    <p class="lead">品種15種＋エチオピア原種、精製5種、そして自分の豆の記録。</p>
    <div class="subtabs" role="tablist">
      ${[["tree","品種ツリー"],["process","精製ガイド"],["my","マイ豆"]].map(([id,label])=>
        `<button type="button" data-beans-sub="${id}" aria-pressed="${sub===id}">${label}</button>`).join("")}
    </div>${body}`;
}
function bindBeans(){
  $$("[data-beans-sub]").forEach(b=>b.addEventListener("click",()=>{state.beansSub=b.dataset.beansSub;render();}));
  $$("[data-variety]").forEach(el=>el.addEventListener("click",()=>{state.varietySelected=el.dataset.variety;render();}));
  const search=$("#beanSearch");
  if(search) search.addEventListener("input",()=>{
    state.beanQuery=search.value;
    const pos=search.selectionStart; render();
    const s2=$("#beanSearch"); if(s2){s2.focus(); try{s2.setSelectionRange(pos,pos);}catch(e){}}
  });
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
      memo:String(fd.get("memo")||"").trim()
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
function renderChart(){
  const opts=chartOptions();
  const A=chartPick(state.chartA), B=chartPick(state.chartB);
  const roast=D.roasts[state.roastIdx];
  const selectHTML=(id,val)=>`<select id="${id}">${opts.map(o=>
    `<option value="${esc(o.value)}" ${o.value===val?"selected":""}>${esc(o.label)}</option>`).join("")}</select>`;
  return `<h1>CHART｜フレーバー＆焙煎</h1>
  <p class="lead">5軸レーダーチャートで2銘柄を比較。産地データとマイ豆の両方から選べます。</p>
  <section class="card">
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
  </section>
  <section class="card">
    <h2>焙煎度スライダー</h2>
    <div class="roast-preview">${beanSVG(roast.color)}
      <div><div class="big-num">${state.roastIdx+1}. ${esc(roast.name)}</div>
      <div class="muted" style="font-family:var(--mono)">${esc(roast.en)} ROAST</div></div>
    </div>
    <input type="range" id="roastRange" min="0" max="7" step="1" value="${state.roastIdx}" aria-label="焙煎度">
    <div style="display:flex;justify-content:space-between;font-family:var(--mono);font-size:11px;color:var(--sub)">
      <span>ライト</span><span>ミディアム</span><span>シティ</span><span>イタリアン</span></div>
    <p style="margin:12px 0 4px">${esc(roast.desc)}</p>
    ${bars(roast.gauge,["酸味","甘み","苦味","ボディ"])}
    <dl class="kv">
      <dt>推奨湯温</dt><dd>${esc(roast.temp)}</dd>
      <dt>推奨挽き目</dt><dd>${esc(roast.grind)}</dd>
      <dt>抽出アプローチ</dt><dd>${esc(roast.approach)}</dd>
    </dl>
  </section>`;
}
function bindChart(){
  const a=$("#chartA"),b=$("#chartB"),r=$("#roastRange");
  if(a) a.addEventListener("change",()=>{state.chartA=a.value;render();});
  if(b) b.addEventListener("change",()=>{state.chartB=b.value;render();});
  if(r) r.addEventListener("input",()=>{state.roastIdx=Number(r.value);render();
    const r2=$("#roastRange"); if(r2) r2.focus();});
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
      <label class="field"><span>豆の量：<b class="num">${state.dose}g</b>（10〜40g）</span>
        <input type="range" id="doseRange" min="10" max="40" step="1" value="${state.dose}"></label>
      <label class="field"><span>抽出比率：<b class="num">1:${state.ratio}</b>（1:14〜1:17）</span>
        <input type="range" id="ratioRange" min="14" max="17" step="0.1" value="${state.ratio}"></label>
    </div>
    <p style="margin:4px 0 0">総湯量 <span class="big-num">${total}g</span>
      <span class="muted">（豆 ${state.dose}g × 1:${state.ratio}）</span></p>
  </section>
  <section class="card" aria-label="タイマー">
    <div class="timer-time" id="timerTime">${fmtTime(elapsed)}</div>
    <div class="timer-next" id="timerNext">${next?`次のステップ ${fmtTime(next.time)} まで あと ${fmtTime(next.time-elapsed)}`:"最終ステップです"}</div>
    <div class="btn-row" style="justify-content:center">
      <button type="button" class="btn primary" id="timerToggle">${state.timer.running?"一時停止":"スタート"}</button>
      <button type="button" class="btn" id="timerReset">リセット</button>
    </div>
  </section>
  <section aria-label="抽出ステップ" id="stepList">
    ${steps.map((s,i)=>`<div class="step ${i===cur&&elapsed>0?"active":""} ${elapsed>s.time&&i<cur?"done":""}" data-step="${i}">
      <span class="t">${fmtTime(s.time)}</span>
      <span><b>${esc(s.memo)}</b><small>注ぐ湯量 ${s.pour>0?"+":""}${s.pour}g</small></span>
      <span class="amt">累計<br>${s.cum}g</span>
    </div>`).join("")}
  </section>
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
    <button type="button" class="btn dark" id="saveLog">この設定で抽出ログを保存</button>
  </section>`;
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
  state.timer.raf=requestAnimationFrame(timerLoop);
}
function bindBrew(){
  $$("[data-recipe]").forEach(b=>b.addEventListener("click",()=>{
    state.brewRecipe=b.dataset.recipe;
    const r=D.recipes.find(x=>x.id===state.brewRecipe);
    if(r) state.ratio=r.ratio;
    render();
  }));
  $$("[data-taste46]").forEach(b=>b.addEventListener("click",()=>{state.taste46=b.dataset.taste46;render();}));
  const dose=$("#doseRange"), ratio=$("#ratioRange");
  if(dose) dose.addEventListener("input",()=>{state.dose=Number(dose.value);render();
    const d2=$("#doseRange"); if(d2)d2.focus();});
  if(ratio) ratio.addEventListener("input",()=>{state.ratio=Math.round(Number(ratio.value)*10)/10;render();
    const r2=$("#ratioRange"); if(r2)r2.focus();});
  const toggle=$("#timerToggle"), reset=$("#timerReset");
  if(toggle) toggle.addEventListener("click",()=>{
    if(state.timer.running){
      state.timer.elapsed=state.timer.base+(Date.now()-state.timer.startedAt)/1000;
      state.timer.base=state.timer.elapsed; state.timer.running=false; stopTimerLoop();
    }else{
      state.timer.base=state.timer.elapsed; state.timer.startedAt=Date.now();
      state.timer.running=true; timerLoop();
    }
    render();
    if(state.timer.running) timerLoop();
  });
  if(reset) reset.addEventListener("click",()=>{
    state.timer.running=false; stopTimerLoop();
    state.timer.elapsed=0; state.timer.base=0; render();
  });
  $$("[data-adjust]").forEach(b=>b.addEventListener("click",()=>{
    state.adjustSelected=state.adjustSelected===b.dataset.adjust?null:b.dataset.adjust; render();
  }));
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
      memo:state.brewMemo.trim()
    });
    save(); toast("抽出ログに保存しました");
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
function renderLab(){
  const diag=state.diag;
  let diagHTML="";
  if(diag.result){
    const p=diag.result;
    const origin=D.origins.find(o=>o.id===p.origin);
    const recipe=D.recipes.find(r=>r.id===p.recipe);
    diagHTML=`<section class="card">
      <h2>診断結果：${esc(p.name)}</h2>
      <p style="margin:0 0 6px">${esc(p.reason)}</p>
      <dl class="kv">
        <dt>おすすめ産地</dt><dd>${esc(origin?origin.name:p.origin)}</dd>
        <dt>おすすめ品種</dt><dd>${esc(p.variety)}</dd>
        <dt>おすすめ焙煎度</dt><dd>${esc(p.roast)}</dd>
        <dt>おすすめ抽出</dt><dd>${esc(recipe?recipe.name:p.recipe)}</dd>
      </dl>
      <div class="btn-row">
        <button type="button" class="btn primary" data-jump-recipe="${esc(p.recipe)}">BREWタブでこのレシピを開く</button>
        <button type="button" class="btn" id="diagRestart">もう一度診断</button>
      </div></section>`;
  }else{
    const q=D.diagnosis[diag.step];
    diagHTML=`<section class="card">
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
  const logsHTML=store.logs.length?store.logs.map(l=>{
    const d=new Date(l.at);
    const when=isNaN(d)?l.at:d.toLocaleString("ja-JP",{year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
    return `<article class="card">
      <h3>${esc(l.recipeName)} <span class="muted" style="font-size:12px">${esc(when)}</span></h3>
      <p class="muted" style="margin:0">豆：${esc(l.beanName)}／${l.dose}g・1:${l.ratio}・総湯量${l.total}g${l.taste46?`／4:6 ${l.taste46==="sweet"?"甘み寄り":"酸味寄り"}`:""}</p>
      ${l.memo?`<p style="margin:6px 0 0">${esc(l.memo)}</p>`:""}
      <div class="btn-row"><button type="button" class="btn danger" data-delete-log="${l.id}">削除</button></div>
    </article>`;
  }).join(""):`<p class="muted">抽出ログはまだありません。BREWタブから保存できます。</p>`;
  return `<h1>LAB｜好み診断＆ログ</h1>
  <p class="lead">6問で今日の1杯を提案。抽出ログとデータのバックアップもここで。</p>
  ${diagHTML}
  <h2 style="margin:20px 0 10px">抽出ログ一覧（${store.logs.length}件）</h2>
  ${logsHTML}
  <section class="card">
    <h2>データ管理（JSONバックアップ）</h2>
    <p class="muted">マイ豆 ${store.beans.length}件・抽出ログ ${store.logs.length}件をこの端末に自動保存しています。</p>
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
function exportJSON(){
  return JSON.stringify({app:"BREW ARCHIVE",version:1,exportedAt:new Date().toISOString(),
    beans:store.beans,logs:store.logs},null,2);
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
  if(state.importMode==="overwrite"){
    if(!confirm("現在のマイ豆と抽出ログを上書きしますか？")) return;
    store.beans=inBeans; store.logs=inLogs;
  }else{
    const beanIds=new Set(store.beans.map(b=>b.id));
    inBeans.forEach(b=>{ if(beanIds.has(b.id)) b.id=uid(); store.beans.push(b); });
    const logIds=new Set(store.logs.map(l=>l.id));
    inLogs.forEach(l=>{ if(logIds.has(l.id)) l.id=uid(); store.logs.push(l); });
    store.logs.sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  }
  save(); toast(`読み込みました（豆${inBeans.length}件・ログ${inLogs.length}件）`); render();
}
function bindLab(){
  $$("[data-diag-option]").forEach(b=>b.addEventListener("click",()=>{
    state.diag.answers[state.diag.step]=Number(b.dataset.diagOption);
    if(state.diag.step>=D.diagnosis.length-1){
      state.diag.result=diagnose(state.diag.answers);
    }else{
      state.diag.step+=1;
    }
    render();
  }));
  const back=$("#diagBack");
  if(back) back.addEventListener("click",()=>{state.diag.step=Math.max(0,state.diag.step-1);render();});
  const restart=$("#diagRestart");
  if(restart) restart.addEventListener("click",()=>{state.diag={step:0,answers:[],result:null};render();});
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
}
applyTheme();
render();
if("serviceWorker" in navigator){
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  });
}
})();
