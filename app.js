{
"use strict";
const THEME=DATA.theme,MNAME=NAMES[THEME];
['sea','deep','mist','red','blush','line'].forEach((k,i)=>document.documentElement.style.setProperty('--'+k,TH[THEME][i]));document.documentElement.style.setProperty('--on',TH[THEME][10]);
if(DATA.theme)document.querySelector('meta[name=theme-color]').content=TH[THEME][0];
/* ---------- data ---------- */
const {U,L,N,D,C,R,G,WB}=DATA, $=(s,e=document)=>e.querySelector(s), app=$('#app');
const P={};                                   // every phrase by id
U.forEach((u,i)=>u.f.forEach((x,k)=>P[`u${i}_${k}`]={id:`u${i}_${k}`,u:i,fa:x[0],tr:x[1],it:x[2],gl:x[3].split(';'),n:x[4]}));
const PH=Object.values(P);
const digit=i=>({id:'n'+i,num:1,fa:N[i][0],nm:N[i][1],it:N[i][2]});
const letter=i=>({id:'l'+i,i,fa:L[i][0],nm:L[i][1],s:L[i][2],n:L[i][3],join:L[i][4],w:L[i][5]});
// reading course: letters, then words and sentences made only of letters already met
const RD={},SEQ=[];
R.forEach((r,i)=>{r.ids=[...r.l.map(n=>'l'+n),...r.w.map((x,k)=>`r${i}_${k}`),...r.s.map((x,k)=>`s${i}_${k}`)];r.ids.forEach(id=>SEQ.push({id,r:i}));
  r.w.forEach((x,k)=>RD[`r${i}_${k}`]={id:`r${i}_${k}`,r:i,w:1,fa:x[0],tr:x[1],it:x[2]});
  r.s.forEach((x,k)=>RD[`s${i}_${k}`]={id:`s${i}_${k}`,r:i,fa:x[0],tr:x[1],it:x[2],gl:x[3].split(';')})});
// level 2: grammar lessons. v = words, g = sentences, t = short texts, e = dialogues
const GSEQ=[],TX=G.map((g,i)=>({id:'t'+i,i,t:g.x[0],ln:g.x[1].map((x,k)=>({id:`t${i}_${k}`,fa:x[0],tr:x[1],it:x[2]})),q:g.x[2]})),
  DG=G.map((g,i)=>g.d&&{id:'e'+i,i,t:g.d[0],ln:g.d[1].map((x,k)=>({id:`e${i}_${k}`,fa:x[0],tr:x[1],it:x[2]}))});
G.forEach((g,i)=>{g.ids=[...g.w.map((_,k)=>`v${i}_${k}`),...g.q.map((_,k)=>`g${i}_${k}`)];g.ids.forEach(id=>GSEQ.push({id,r:i}));
  g.w.forEach((x,k)=>RD[`v${i}_${k}`]={id:`v${i}_${k}`,r:100+i,g:1,w:1,fa:x[0],tr:x[1],it:x[2]});
  g.q.forEach((x,k)=>RD[`g${i}_${k}`]={id:`g${i}_${k}`,r:100+i,g:1,fa:x[0],tr:x[1],it:x[2],gl:x[3].split(';'),gap:x[4].split('|')})});
const TR=R.flatMap(r=>r.l).map(letter).concat(N.map((_,i)=>digit(i)));
const T=Object.fromEntries(TR.map(x=>[x.id,x]));

const K=Object.fromEntries(C.map((c,i)=>['c'+i,{id:'c'+i,i,k:c[0],t:c[1],ln:c[2],n:c[3]}])),KU=Object.values(K);

/* ---------- memory ---------- */
const KEY='farsi-ogni-giorno', GAP=[0,1,3,7,16,35,75,150];
const day=(d=new Date())=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
let S={v:1,c:{},days:{},dlg:{},mw:{},min:15};
/* my words: saved from the dictionary. S.mw[key] = [farsi, latin, english, recording]; the review card is S.c['m:'+key] */
const mwTxt=t=>String(t??'').replace(/[<>&"\\]/g,'').slice(0,200),mwKey=(f,e)=>mwTxt(`${f}|${e}`).slice(0,90),
  mwRef=v=>/^([rvw]\d+_\d+|[0-9a-f]{2}:[^\/\\?#"<>]+\.(wav|ogg|oga|mp3|flac))$/.test(v)?v:'',
  mine=id=>{const w=id.startsWith('m:')&&S.mw[id.slice(2)];return w?{id,my:1,w:1,fa:w[0],tr:w[1],it:w[2],au:w[3]}:undefined};
const clean=o=>{ // only accept known keys and numbers, from storage or a pasted code
  const r={v:1,c:{},days:{},dlg:{},mw:{},min:[5,10,15].includes(o.min)?o.min:15},n=x=>Number.isFinite(x)&&x>=0;
  for(const k in o.mw||{}){const w=o.mw[k];if(k!=='__proto__'&&k===mwTxt(k)&&Array.isArray(w)&&w[0])r.mw[k]=[mwTxt(w[0]),mwTxt(w[1]),mwTxt(w[2]),mwRef(w[3])]}
  for(const k in o.c||{})if((P[k]||T[k]||K[k]||RD[k]||(k.startsWith('m:')&&Object.hasOwn(r.mw,k.slice(2))))&&Array.isArray(o.c[k])&&o.c[k].length===4&&o.c[k].every(n)&&o.c[k][0]>=1)r.c[k]=[Math.min(o.c[k][0]|0,GAP.length-1),...o.c[k].slice(1)];
  for(const k in o.days||{})if(/^\d{5}$/.test(k)&&n(o.days[k]))r.days[k]=o.days[k];
  for(const k in o.dlg||{})if(D[k]||(/^[te]\d+$/.test(k)&&(k[0]==='t'?TX:DG)[k.slice(1)]))r.dlg[k]=1;
  if(o.skip)r.skip=1;if(o.hl===1)r.hl=1;if(o.nat===0)r.nat=0;if(o.en===1)r.en=1;
  if(o.f&&typeof o.f==='object'){r.f={};for(const k in o.f)if(/^\d{5}$/.test(k))r.f[k]=1}
  return r};
let canSave=true;
try{const s=localStorage.getItem(KEY);if(s)S=clean(JSON.parse(s))}catch(e){canSave=false}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));canSave=true}catch(e){canSave=false}};
const known=id=>!!S.c[id];
// card = [level, next review day, times seen, mistakes]
const grade=(id,ok)=>{const o=S.c[id],b=!o?1:ok?Math.min(o[0]+1,GAP.length-1):1;
  S.c[id]=[b,day()+GAP[b],(o?o[2]:0)+1,(o?o[3]:0)+(ok?0:1)];save()};

/* ---------- audio ---------- */
const au=new Audio(),cm=new Audio(),RC='commons-audio';
const cmurl=v=>{const h=v.slice(0,2),f=encodeURIComponent(v.slice(3));return`https://upload.wikimedia.org/wikipedia/commons/${/\.mp3$/.test(v)?`${h[0]}/${h}/${f}`:`transcoded/${h[0]}/${h}/${f}/${f}.mp3`}`};
const src=id=>window.AUDIO?window.AUDIO[id]:`audio/${id}.mp3`;
const synth=(id,slow,url)=>new Promise(r=>{au.onended=au.onerror=()=>r();au.src=url||src(id);au.preservesPitch=true;au.playbackRate=au.defaultPlaybackRate=slow?.65:1;const p=au.play();p&&p.catch(()=>r())});
/* native voices: played from the University of Texas site, from second a for b seconds; without internet the synthetic voice is used */
const NT=DATA.NT,UT='https://laits.utexas.edu/persian_teaching_resources/',na=new Audio(),nurl=f=>UT+NT.F[f].split('/').map(encodeURIComponent).join('/'),hasNat=id=>!!NT.N[id]&&S.nat!==0;
let nstop=()=>{};
/* the learner's own copy of the recordings: one file loaded by hand and kept on the device, never part of the site */
let PK=null,PKU={};
const pkdb=(mode,op)=>new Promise((ok,no)=>{const r=indexedDB.open('farsi-voices',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('f',mode),q=op(t.objectStore('f'));t.oncomplete=()=>{r.result.close();ok(q.result)};t.onabort=t.onerror=()=>{r.result.close();no(t.error)}}});
const pkread=async blob=>{const h=new DataView(await blob.slice(0,8).arrayBuffer());if(h.getUint32(0)!==0x46565031)throw new Error('type');const n=h.getUint32(4,true),{T={},...ix}=JSON.parse(await blob.slice(8,8+n).text());if(Object.values(ix).some(e=>8+n+e[0]+e[1]>blob.size))throw new Error('short');return{blob,base:8+n,ix,T}};
const pkuse=p=>{Object.values(PKU).forEach(URL.revokeObjectURL);PKU={};PK=p};
const pkurl=k=>{const e=PK&&PK.ix[k];return e?(PKU[k]??=URL.createObjectURL(PK.blob.slice(PK.base+e[0],PK.base+e[0]+e[1],'audio/mpeg'))):null};
if(window.indexedDB)pkdb('readonly',o=>o.get('pack')).then(async b=>{if(b){pkuse(await pkread(b));if(location.hash==='#more')route()}}).catch(()=>{});
const native=(id,slow)=>new Promise(r=>{const[f,a,b]=NT.N[id];let on=false,done=false;
  const end=ok=>{if(done)return;done=true;clearInterval(iv);clearTimeout(to);na.onerror=null;na.pause();nstop=()=>{};r(ok)};
  const to=setTimeout(()=>{if(!on)end(false)},5000),iv=setInterval(()=>{const t=na.currentTime;if(na.paused&&on)return end(true);if(!on&&!na.seeking&&na.readyState>2&&!na.paused&&t>=a-.3)on=true;if(on&&(t>=a+b||na.ended))end(true)},25);
  nstop=()=>end(true);na.onerror=()=>end(false);na.preservesPitch=true;const u=nurl(f);
  if(na.dataset.u!==u||na.error){na.dataset.u=u;na.src=u+'#t='+a}else na.currentTime=a;
  na.playbackRate=na.defaultPlaybackRate=slow?.65:1;const p=na.play();p&&p.catch(()=>{if(!done)end(false)})});
/* sentences read by people (Mozilla Common Voice): an index, and one file with all the recordings, fetched when first needed and kept on the device */
let SV=null,SB=null,svWait=null,sbWait=null;
const loadSent=()=>SV?Promise.resolve(SV):svWait??=fetch('sentences.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>SV=d).catch(e=>{svWait=null;throw e});
const loadBin=()=>SB?Promise.resolve(SB):sbWait??=(async()=>{await loadSent();const size=Math.max(...[...SV.s.map(x=>x[3]+x[4]),...Object.values(SV.m).map(x=>x[0]+x[1])]),key='sentences.bin?'+size;
  let c=null,r=null;try{c=await caches.open('sentence-voices');r=await c.match(key)}catch(e){}
  if(!r){r=await fetch('sentences.bin');if(!r.ok)throw 0;if(c)try{for(const k of await c.keys())await c.delete(k);await c.put(key,r.clone())}catch(e){}}
  const b=await r.blob();if(b.size<size)throw 0;return SB=b})().catch(e=>{sbWait=null;throw e});
let svUrl='';
const sentUrl=async(off,len)=>{const b=await loadBin();if(svUrl)URL.revokeObjectURL(svUrl);return svUrl=URL.createObjectURL(b.slice(off,off+len,'audio/mpeg'))};
setTimeout(()=>loadSent().catch(()=>{}),500);
const play=async(id,slow)=>{nstop();au.pause();cm.pause();
  if(id.startsWith('m:')){const v=mine(id)?.au;if(!v)return;return v.includes(':')?playRec(v,slow):play(v,slow)}
  if(!hasNat(id)&&S.nat!==0&&SV?.m[id]){try{return synth(id,slow,await sentUrl(...SV.m[id]))}catch(e){}}if(hasNat(id)){const u=pkurl('w:'+id);if(u)return synth(id,slow,u);if(navigator.onLine!==false&&await native(id,slow))return}return synth(id,slow)};
const ICO='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9.5v5a1 1 0 0 0 1 1h3.2l4.6 3.8A1 1 0 0 0 13.4 18.500V5.500a1 1 0 0 0-1.600-.8L7.200 8.500H4a1 1 0 0 0-1 1z"/><path d="M16.300 8.300a5 5 0 0 1 0 7.400M18.800 5.600a9 9 0 0 1 0 12.800" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const playRec=async(v,slow)=>{const u=cmurl(v);let s=u;try{const m=await(await caches.open(RC)).match(u);if(m)s=URL.createObjectURL(await m.blob())}catch(e){}
  if(cm.src.startsWith('blob:'))URL.revokeObjectURL(cm.src);cm.onerror=null;cm.src=s;cm.playbackRate=cm.defaultPlaybackRate=slow?.65:1;cm.play().catch(()=>{})};
const spk=(id,l='Listen')=>id.startsWith('m:')?(mine(id)?.au?`<button class="ply${mine(id).au.includes(':')?' nat':''}" data-play="${esc(id)}" aria-label="${esc(l)}">${ICO}</button>`:'<span class="nop"></span>'):`<button class="ply${hasNat(id)?' nat':''}" data-play="${id}" aria-label="${l}${hasNat(id)?' (native speaker)':''}">${ICO}</button>`;
const both=id=>id.startsWith('m:')&&!mine(id)?.au?'':`<div class="row" style="justify-content:center">${spk(id)}<button data-slow="${id}">Slow</button></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-play],[data-slow]');if(b)play(b.dataset.play||b.dataset.slow,!!b.dataset.slow)});

/* ---------- helpers ---------- */
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const words=x=>x.tr.replace(/[?!.,]/g,'').split(' ');
const fold=t=>t.toLowerCase().replace(/kh|x/g,'K').replace(/gh|q/g,'G').replace(/oo|ou/g,'u').replace(/ee/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/aa/g,'a').replace(/[^a-zKG]/g,'');
const dist=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
const LET=new Set(L.map(x=>x[0]));
const reading=()=>!S.skip&&SEQ.some(x=>!known(x.id));
const canRead=x=>S.skip||[...x.fa.replace(/آ/g,'ا').replace(/[أئ]/g,'ی')].every(c=>!LET.has(c)||known('l'+L.findIndex(l=>l[0]===c)));
const plain=t=>t.replace(/[\u200c\u064b-\u0652؟!،.?]/g,'').replace(/\s+/g,' ').trim();   // what has to be typed
const ALEF='آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی';
const ZWJ='\u200d',forms=l=>l.join?`${l.fa}${ZWJ}\u2003${ZWJ}${l.fa}${ZWJ}\u2003${ZWJ}${l.fa}`:`${l.fa}\u2003${ZWJ}${l.fa}`;

/* ---------- choosing today's work ---------- */
const LIM={5:[8,2,1],10:[16,3,1],15:[24,4,2]};
const plan=(extra)=>{
  const [cap,np,nl]=LIM[S.min],t=day();
  const due=Object.keys(S.c).filter(k=>S.c[k][1]<=t).sort((a,b)=>S.c[a][1]-S.c[b][1]||S.c[a][0]-S.c[b][0]);
  const done=!!S.days[t],room=due.length>cap?.5:1,rd=reading();
  const nx=rd?SEQ.find(x=>!known(x.id)).r:-1,newR=rd&&(!done||extra)?SEQ.filter(x=>x.r===nx&&!known(x.id)).slice(0,Math.ceil({5:3,10:7,15:20}[S.min]*room)).map(x=>x.id):[];
  const some=(!done||extra)&&!rd;
  const lv2=!rd&&GSEQ.some(x=>known(x.id)),noP=PH.every(x=>known(x.id)),gx=some&&(lv2||noP)&&GSEQ.find(x=>!known(x.id));   // level 2 starts after the phrases, or as soon as you open a lesson
  const newG=gx?GSEQ.filter(x=>x.r===gx.r&&!known(x.id)).slice(0,Math.ceil({5:3,10:6,15:9}[S.min]*room*(noP?1:.6))).map(x=>x.id):[];
  const ready=i=>lv2&&G[i].ids.every(known),tx=done&&!extra?-1:TX.findIndex((_,i)=>!S.dlg['t'+i]&&ready(i)),dg=done&&!extra?-1:DG.findIndex((x,i)=>x&&!S.dlg['e'+i]&&S.dlg['t'+i]&&ready(i));
  const newP=some?PH.filter(x=>!known(x.id)).slice(0,Math.ceil(np*room*(newG.length?.5:1))):[];
  const newL=some?TR.filter(x=>x.num&&!known(x.id)).slice(0,Math.ceil(nl*room)):[];
  const dl=rd?-1:D.findIndex((_,i)=>!S.dlg[i]&&U[i].f.every((_,k)=>known(`u${i}_${k}`)));
  const newC=some?KU.filter(x=>!known(x.id)).slice(0,1):[];
  const newM=Object.keys(S.mw).filter(k=>!known('m:'+k)).slice(0,{5:2,10:4,15:6}[S.min]).map(k=>'m:'+k);
  return{newM,newG,glesson:newG.length?gx.r:-1,tx,dg,newR,lesson:nx,newC,due:due.slice(0,cap),left:Math.max(0,due.length-cap),newP,newL,dl,done}};
const mins=p=>Math.max(1,Math.min(S.min,Math.round((p.due.length*13+p.newR.reduce((a,k)=>a+(k[0]==='l'?50:k[0]==='r'?38:80),0)+(p.newG||[]).reduce((a,k)=>a+(k[0]==='v'?34:62),0)+(p.tx>=0?80:0)+(p.dg>=0?75:0)+p.newP.length*62+p.newL.length*45+p.newC.length*55+(p.dl>=0?60:0)+(p.newM||[]).length*40)/60)));

/* ---------- exercises ---------- */
const kindFor=(x,b)=>{ // the older the phrase, the more the exercise asks you to produce it
  if(x.my){const n=S.c[x.id][2];return b<=1?'wread':b===2?'pick':plain(x.fa).length<=13?['ink','wread','pick'][n%3]:['wread','pick'][n%2]}
  if(x.g&&!x.w)return b<=1?'build':b===2?'ggap':b===3?'hear':['say','ggap','build','wread'][S.c[x.id][2]%4];
  if(RD[x.id]){const n=S.c[x.id][2],sh=plain(x.fa).length<=13;
    return x.w?b<=1?'spell':b===2?'wread':b===3?'ink':['spell','ink','wread'][n%3]:b<=1?'build':b===2?'wread':b===3?'spell':[sh?'ink':'spell','build','wread'][n%3]}
  if(b<=1)return words(x).length>1?'build':'pick';
  if(b===2)return canRead(x)?'read':'type';
  const ty=canRead(x)&&plain(x.fa).length<=22?'spell':'type';
  if(b===3)return'say';
  return[ty,'hear','say'][(S.c[x.id][2])%3]};
const sess=(p)=>{
  const q=[],add=(t,k,id,first)=>q.push({t,k,id,first});
  p.due.forEach((id,j)=>add(j*1.15,P[id]||RD[id]||mine(id)?kindFor(P[id]||RD[id]||mine(id),S.c[id][0]):K[id]?'cgap':T[id].num?'num':['lsound','lfind','lmem'][S.c[id][2]%3],id));
  const w=Math.min(4,p.due.length);
  p.newP.forEach((x,i)=>{const t=w+i*4;add(t,'intro',x.id);add(t+.1,'hear',x.id,1);add(t+5.3,words(x).length>1?'build':'pick',x.id);add(t+11.3,'say',x.id)});
  (p.newM||[]).forEach((id,i)=>{const t=w+1+i*3;add(t,'myintro',id);add(t+2.5,'wread',id,1)});
  p.newL.forEach((x,i)=>{const t=w+2+i*6;add(t,'nintro',x.id);add(t+2.2,'num',x.id,1)});
  { // reading lesson: see it, trace it, use it in words, then in a sentence
    const ls=p.newR.filter(k=>k[0]==='l'),ws=p.newR.filter(k=>k[0]==='r'),ss=p.newR.filter(k=>k[0]==='s'),f=k=>known(k)?0:1;let t=w;
    ls.forEach(k=>{add(t,'lintro',k);add(t+.1,'trace',k);add(t+3.2,'lsound',k,f(k));t+=3});if(ls.length)t+=3;
    ws.forEach((k,i)=>{add(t,'wintro',k);add(t+2.3,'spell',k,f(k));if(i===ws.length-1)add(t+2.6,'trace',k);t+=2});if(ws.length)t+=3;
    ss.forEach(k=>{add(t,'sintro',k);add(t+1.2,'build',k,f(k));add(t+3.4,'wread',k);t+=2});
    if(ws.length)add(t+4,'ink',ws[0])}
  { // level 2: words, then the rule, then sentences, a text and a dialogue
    const g=p.newG||[],ws=g.filter(k=>k[0]==='v'),ss=g.filter(k=>k[0]==='g'),f=k=>known(k)?0:1;let t=w+1;
    ws.forEach(k=>{add(t,'wintro',k);add(t+2.3,k.slice(-1)%2?'spell':'wread',k,f(k));t+=2});if(ws.length)t+=2;
    ss.forEach((k,i)=>{const n=k.slice(1).split('_')[0];if(!i)add(t-.1,'rule','rule'+n);add(t,'sintro',k);add(t+1.2,'ggap',k,f(k));add(t+3.4,'build',k);t+=2})}
  p.newC.forEach(x=>{const t=w+p.newP.length*4-1.5;add(t,'cread',x.id);add(t+3,'cgap',x.id,1)});
  q.sort((a,b)=>a.t-b.t);
  if(p.tx>=0)q.push({k:'text',id:'t'+p.tx});if(p.dg>=0)q.push({k:'dlg',id:'e'+p.dg});
  if(p.dl>=0)q.push({k:'dlg',id:p.dl});
  return q};

const run=p=>{
  const q=sess(p);if(!q.length)return home();
  document.body.classList.add('busy');
  let i=0,sec=0,last=Date.now(),cut=false;const total0=q.length,miss=new Set(),seen=new Set(),redo=new Set();
  let key=null;
  const tick=()=>{const n=Date.now();sec+=Math.min(45,(n-last)/1000);last=n};
  const quit=()=>{tick();log();document.removeEventListener('keydown',onkey);document.body.classList.remove('busy');au.pause()};
  const log=()=>{if(sec>=1&&seen.size){S.days[day()]=Math.round((S.days[day()]||0)+sec);sec=0;save()}};
  let spent=0;
  const onkey=e=>{if(e.target.tagName==='INPUT'&&e.key!=='Enter')return;if(key)key(e)};
  document.addEventListener('keydown',onkey);
  app.innerHTML=`<div class="ses"><div class="top"><button class="ply" id="x" aria-label="Close the session">✕</button><div class="bar" role="progressbar" aria-label="Progress"><i style="width:0"></i></div></div><div class="stage" id="st"></div><div class="foot" id="ft"></div></div>`;
  $('#x').onclick=()=>{quit();home()};
  const st=$('#st'),ft=$('#ft');
  const foot=(html,cls='')=>{ft.className='foot '+cls;ft.innerHTML=`<div>${html}</div>`};
  const next=()=>{const b=sec;tick();spent+=sec-b;i++;
    if(!cut&&spent>S.min*60){cut=true; // time's up: only exercises on things already started remain
      for(let j=q.length-1;j>=i;j--)if(q[j].k==='dlg'||q[j].k==='text'||!seen.has(q[j].id))q.splice(j,1)}
    i<q.length?step():end()};
  const go=(l='Continue')=>{const b=$('#go');b.textContent=l;b.disabled=false;b.onclick=next;key=e=>{if(e.key==='Enter'){e.preventDefault();b.click()}};b.focus({preventScroll:true})};
  // result: update the review, and after a mistake repeat the exercise a bit later
  const result=(s,ok,x,extra='')=>{
    const before=S.c[s.id]?[...S.c[s.id]]:null,counts=!redo.has(s.id)&&(s.first||(before&&before[1]<=day()));
    if(counts){grade(s.id,ok);redo.add(s.id)}
    seen.add(s.id);if(!ok)miss.add(s.id);
    let again=null;if(!ok&&(s.n||0)<2){again={...s,first:0,n:(s.n||0)+1};q.splice(Math.min(q.length,i+4),0,again)}
    foot(`<div class="msg"><h3>${ok?(extra||'Correct'):'Not yet'}</h3>${x}</div><button class="go" id="go"></button>${ok?'':'<button class="txt" id="fix">I was right</button>'}`,ok?'ok':'no');
    if(!ok)$('#fix').onclick=()=>{if(counts){before?S.c[s.id]=before:delete S.c[s.id];grade(s.id,true)}if(again)q.splice(q.indexOf(again),1);miss.delete(s.id);next()};
    go()};
  const full=x=>`<b>${esc(x.tr)}</b> · ${esc(x.it)}<div class="fa" style="font-size:20px;text-align:left">${x.fa}</div>`;
  const choose=(s,opts,right,x,say)=>{ // opts: [html]
    const el=$('.opts',st);el.innerHTML=opts.map(o=>`<button>${o}</button>`).join('');
    const bs=[...el.children],pick=n=>{if(bs[0].disabled)return;bs.forEach(b=>b.disabled=true);bs[right].classList.add('ok');if(n!==right)bs[n].classList.add('no');if(say)play(say);result(s,n===right,x)};
    bs.forEach((b,n)=>b.onclick=()=>pick(n));foot('<span class="soft">Choose an answer</span>');
    key=e=>{const n=+e.key-1;if(bs[n])pick(n)}};
  const others=(x,f)=>{if(RD[x.id]||x.my)return rest(x);const same=PH.filter(y=>y.u===x.u&&f(y)!==f(x)),kn=PH.filter(y=>known(y.id)&&y.u!==x.u&&f(y)!==f(x));return shuf(shuf(same).slice(0,3).concat(shuf(kn).slice(0,2))).slice(0,2)};
  const rest=x=>{if(x.my){const all=[...Object.keys(S.mw).map(k=>mine('m:'+k)),...Object.values(RD).filter(y=>y.w)].filter(y=>y.it!==x.it&&y.fa!==x.fa);return shuf(all).filter((y,j,a)=>a.findIndex(z=>z.it===y.it)===j).slice(0,2)}
    if(x.g){const a=Object.values(RD).filter(y=>y.g&&!y.w===!x.w&&y.it!==x.it),n=a.filter(y=>known(y.id)&&Math.abs(y.r-x.r)<4),m=shuf(a.filter(y=>y.r===x.r));return shuf([...new Set([...shuf(n).slice(0,2),...m])].slice(0,2))}const a=Object.values(RD).filter(y=>!y.g&&!y.w===!x.w&&y.it!==x.it),n=a.filter(y=>known(y.id)||y.r<=x.r);return shuf(shuf(n).slice(0,2).concat(shuf(a.filter(y=>y.r>x.r)).slice(0,2-Math.min(2,n.length))))};
  const E={
    myintro(s,x){seen.add(x.id);
      st.innerHTML=`<p class="ask">One of your words</p><div class="card"><div class="big fa">${esc(x.fa)}</div><div class="lat" style="font-size:24px;font-weight:900">${esc(x.tr)}</div><div style="font-size:20px">${esc(x.it)}</div>${both(x.id)}</div>`;
      foot('<span class="msg soft">Read it from right to left, out loud.</span><button class="go" id="go"></button>');go('Next');play(x.id)},
    wintro(s,x){seen.add(x.id);
      st.innerHTML=`<p class="ask">New word</p><div class="card"><div class="fa soft" style="font-size:28px">${[...plain(x.fa).replace(/ /g,'')].join(' + ')}</div><div class="big fa">${x.fa}</div><div class="lat" style="font-size:24px;font-weight:900">${esc(x.tr)}</div><div style="font-size:20px">${esc(x.it)}</div>${both(x.id)}</div>`;
      foot('<span class="msg soft">Read it from right to left, out loud.</span><button class="go" id="go"></button>');go('Next');play(x.id)},
    sintro(s,x){seen.add(x.id);const f=x.fa.split(' '),t=words(x);
      st.innerHTML=`<p class="ask">New sentence</p><div class="card"><div class="big fa">${x.fa}</div><div class="lat" style="font-size:22px;font-weight:900">${esc(x.tr)}</div><div style="font-size:20px">${esc(x.it)}</div>${both(x.id)}</div><div class="gl" style="direction:rtl">${f.map((w,j)=>`<span><b class="fa" style="font-size:22px">${w}</b><i dir="ltr"><span class="lat">${esc(t[j])}</span><br>${esc(x.gl[j])}</i></span>`).join('')}</div>`;
      foot('<span class="msg soft">Read it out loud twice.</span><button class="go" id="go"></button>');go('Next');play(x.id)},
    wread(s,x){const o=shuf([x,...rest(x)]);
      st.innerHTML=`<p class="ask">Read it out loud. What does it mean?</p><div class="card"><div class="big fa">${x.fa}</div></div><div class="opts"></div>`;
      choose(s,o.map(y=>esc(y.it)),o.indexOf(x),full(x),x.id)},
    spell(s,x){const goal=plain(x.fa),need=new Set(goal.replace(/ /g,'')),more=shuf([...ALEF].filter(c=>!need.has(c)&&(S.skip||x.g||(c==='آ'?known('l0'):known('l'+L.findIndex(l=>l[0]===c))||(RD[x.id]&&R[x.r].l.some(n=>L[n][0]===c)))))).slice(0,3),ks=[...need,...more].sort((a,b)=>ALEF.indexOf(a)-ALEF.indexOf(b)),sp=goal.includes(' ');let a='';
      st.innerHTML=`<p class="ask">Listen and write it in Farsi</p><div class="card"><div style="font-size:20px;font-weight:800">${esc(x.it)}</div>${both(x.id)}</div><div class="line fa" aria-live="polite"></div><div class="kb">${ks.map(k=>`<button class="fa" data-k="${k}">${k}</button>`).join('')}${sp?'<button data-k=" " class="sp">space</button>':''}<button data-k="del" class="sp">delete</button></div>`;
      foot('<button class="txt" id="dk">I don\'t remember</button><button class="go" id="go" disabled>Check</button>');
      const out=$('.line',st),draw=()=>{ // when the letters are right so far, show the half-space too
          let v=a;if(goal.startsWith(a)){v='';let n=0;for(const c of x.fa.replace(/[\u064b-\u0652؟!،.?]/g,'')){if(n>=a.length)break;v+=c;if(c!=='\u200c')n++}}
          out.innerHTML=(v?esc(v):'')+'<i></i>';$('#go').disabled=!a.trim()},
        hit=k=>{if(k==='del')a=a.slice(0,-1);else if(a.length<goal.length+6)a+=k;draw()},
        chk=no=>{if(!no&&!a.trim())return;$('.kb',st).onclick=null;st.querySelectorAll('.kb button').forEach(b=>b.disabled=true);play(x.id);const ok=!no&&a.replace(/\s+/g,' ').trim()===goal;out.classList.add(ok?'ok':'no');result(s,ok,full(x))};
      $('.kb',st).onclick=e=>{const b=e.target.closest('[data-k]');if(b)hit(b.dataset.k)};$('#dk').onclick=()=>chk(1);$('#go').onclick=()=>chk();
      key=e=>{const k=e.key==='ي'?'ی':e.key==='ك'?'ک':e.key;if(k==='Enter'){e.preventDefault();chk()}else if(k==='Backspace')hit('del');else if(k===' '&&sp){e.preventDefault();hit(' ')}else if(ALEF.includes(k)&&k.length===1)hit(k)};draw();play(x.id)},
    trace(s,x){const letter=!!x.nm,p=pad(x.fa,!letter,true);
      st.innerHTML=`<p class="ask">${letter?`Trace the letter ${esc(x.nm)}`:'Trace the word'}</p>${letter?'':`<p class="big">${esc(x.tr)}<span class="soft" style="font-size:20px;font-weight:700">, ${esc(x.it)}</span></p>`}<div id="pd"></div><div class="row" style="justify-content:center"><button id="cl">Clear</button></div>`;$('#pd').append(p.c);
      foot('<span class="msg soft">Use your finger or the mouse. Main shape first, dots last.</span><button class="go" id="go" disabled>Check</button>');
      p.c.addEventListener('ink',()=>{const b=$('#go');if(b)b.disabled=false});$('#cl').onclick=()=>{if(p.c.lock)return;p.clear();$('#go').disabled=true};
      const chk=()=>{if(p.empty||p.c.lock)return;p.c.lock=1;const r=p.test();result(s,r.ok,r.ok?'Nicely written.':r.miss?'A piece is missing. Check the dots too.':r.out?'Stay closer to the shape.':'Follow the whole shape, right to the end.')};
      $('#go').onclick=chk;key=e=>{if(e.key==='Enter'){e.preventDefault();chk()}}},
    ink(s,x){const letter=!!x.nm,p=pad(x.fa,!letter,false);
      st.innerHTML=`<p class="ask">Write it by hand, from memory</p><p class="big">${letter?`${esc(x.nm)}<span class="soft" style="font-size:20px;font-weight:700">, ${esc(x.s)}</span>`:`${esc(x.tr)}<span class="soft" style="font-size:20px;font-weight:700">, ${esc(x.it)}</span>`}</p><div id="pd"></div><div class="row" style="justify-content:center"><button id="cl">Clear</button></div><div id="sol"></div>`;$('#pd').append(p.c);
      foot('<span class="msg soft">Here or on paper, from right to left.</span><button class="go" id="go">Compare</button>');if(!letter)play(x.id);
      $('#cl').onclick=()=>p.clear();
      const show=()=>{p.c.lock=1;$('#cl').disabled=true;$('#sol').innerHTML=`<div class="card"><div class="big fa">${x.fa}</div></div>`;
        foot('<span class="msg soft">Same letters, same dots?</span><button id="bad">Try again</button><button class="go" id="ok">Yes</button>');const t=letter?`<b>${esc(x.nm)}</b> · ${esc(x.s)}`:full(x);
        $('#ok').onclick=()=>result(s,true,t);$('#bad').onclick=()=>result(s,false,t);$('#sol').scrollIntoView({block:'nearest'});
        key=e=>{if(e.key==='Enter'||e.key==='1'){e.preventDefault();$('#ok').click()}else if(e.key==='2')$('#bad').click()}};
      $('#go').onclick=show;key=e=>{if(e.key==='Enter'){e.preventDefault();show()}}},
    lmem(s,l){E.ink(s,l)},
    lfind(s,l){const o=shuf([l,...shuf(TR.filter(y=>!y.num&&y.s!==l.s&&(known(y.id)||R[0].l.includes(y.i)))).slice(0,2)]);
      st.innerHTML=`<p class="ask">Which letter is it?</p><p class="big">${esc(l.nm)}<span class="soft" style="font-size:20px;font-weight:700">, ${esc(l.s)}</span></p><div class="opts"></div>`;
      choose(s,o.map(y=>`<span class="fa" style="font-size:40px;line-height:1.4">${y.fa}</span>`),o.indexOf(l),`<b>${esc(l.nm)}</b> · ${esc(l.s)}`)},
    intro(s,x){seen.add(x.id);
      st.innerHTML=`<p class="ask">New phrase</p><div class="card"><div class="big fa">${x.fa}</div><div class="lat" style="font-size:24px;font-weight:900">${esc(x.tr)}</div><div style="font-size:20px">${esc(x.it)}</div>${both(x.id)}</div>${x.gl.length>1?`<div class="gl">${words(x).map((w,j)=>`<span><b class="lat">${esc(w)}</b>${esc(x.gl[j])}</span>`).join('')}</div>`:''}<p class="note">${esc(x.n)}</p>`;
      foot('<span class="msg soft">Listen, then say it out loud twice.</span><button class="go" id="go"></button>');go('Done');play(x.id)},
    hear(s,x){const o=shuf([x,...others(x,y=>y.it)]);
      st.innerHTML=`<p class="ask">Listen: what does it mean?</p><div class="card">${both(x.id)}</div><div class="opts"></div>`;
      choose(s,o.map(y=>esc(y.it)),o.indexOf(x),full(x));play(x.id)},
    read(s,x){const o=shuf([x,...others(x,y=>y.it)]);
      st.innerHTML=`<p class="ask">Read it out loud. What does it mean?</p><div class="card"><div class="big fa">${x.fa}</div></div><div class="opts"></div>`;
      choose(s,o.map(y=>esc(y.it)),o.indexOf(x),full(x),x.id)},
    pick(s,x){const o=shuf([x,...others(x,y=>y.tr)]);
      st.innerHTML=`<p class="ask">How do you say it in Farsi?</p><p class="big">${esc(x.it)}</p><div class="opts"></div>`;
      choose(s,o.map(y=>`<span>${esc(y.tr)}</span><span class="fa">${y.fa}</span>`),o.indexOf(x),full(x),x.id)},
    build(s,x){const scr=!!RD[x.id]||(canRead(x)&&!reading()),w=scr?x.fa.replace(/[؟!،.?]/g,'').split(' '):words(x),
        pool=RD[x.id]?Object.values(RD).filter(y=>y!==x&&(x.g?y.r===x.r&&!y.w:!y.g&&(known(y.id)||y.r<=x.r))):PH.filter(y=>y.u===x.u&&y!==x),ex=shuf([...new Set(pool.flatMap(y=>scr?y.fa.replace(/[؟!،.?]/g,'').split(' '):words(y)))].filter(z=>!w.includes(z))).slice(0,2),ts=shuf([...w,...ex]);let a=[];
      st.innerHTML=`<p class="ask">Build the ${RD[x.id]?'sentence':'phrase'} in Farsi</p><p class="big">${esc(x.it)}</p><div class="slot${scr?' scr':''}" aria-live="polite"></div><div class="tiles${scr?' scr':''}"></div>`;
      foot('<button class="go" id="go" disabled>Check</button>');
      const draw=()=>{$('.slot',st).innerHTML=a.map((n,j)=>`<button class="tile" data-r="${j}">${esc(ts[n])}</button>`).join('');$('.tiles',st).innerHTML=ts.map((t,n)=>`<button class="tile" data-a="${n}" ${a.includes(n)?'disabled':''}>${esc(t)}</button>`).join('');$('#go').disabled=!a.length};
      st.onclick=e=>{const b=e.target.closest('.tile');if(!b||b.disabled)return;b.dataset.r?a.splice(+b.dataset.r,1):a.push(+b.dataset.a);draw()};
      const chk=()=>{if(!a.length)return;st.onclick=null;st.querySelectorAll('.tile').forEach(b=>b.disabled=true);$('.slot',st).querySelectorAll('.tile').forEach(b=>b.style.opacity=1);play(x.id);result(s,a.map(n=>ts[n]).join(' ')===w.join(' '),full(x))};
      draw();$('#go').onclick=chk;key=e=>{if(e.key==='Enter'){e.preventDefault();chk()}else if(e.key==='Backspace'){a.pop();draw()}else{const n=+e.key-1;if(ts[n]&&!a.includes(n)){a.push(n);draw()}}}},
    type(s,x){
      st.innerHTML=`<p class="ask">Type it in Latin letters</p><p class="big">${esc(x.it)}</p><input type="text" id="ty" aria-label="The phrase in Farsi" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="accents don't matter">`;
      foot('<button class="txt" id="dk">I don\'t remember</button><button class="go" id="go">Check</button>');
      const f=$('#ty'),chk=no=>{f.disabled=true;const a=fold(f.value),b=fold(x.tr),d=dist(a,b),ok=!no&&d<=(b.length>6?1:0);play(x.id);result(s,ok,full(x),ok&&d?'Almost perfect':'')};
      f.focus();$('#dk').onclick=()=>chk(1);$('#go').onclick=()=>f.value.trim()?chk():f.focus();key=e=>{if(e.key==='Enter'){e.preventDefault();$('#go').click()}}},
    say(s,x){
      st.innerHTML=`<p class="ask">Say it out loud in Farsi</p><p class="big">${esc(x.it)}</p><div id="rec" class="row"></div><div id="sol"></div>`;
      foot('<span class="msg soft">Speak first, then check.</span><button class="go" id="go">Let me hear it</button>');
      let mine=null,mr=null;const rec=$('#rec');
      const stop=()=>{if(mr&&mr.state==='recording')mr.stop()};
      if(navigator.mediaDevices&&window.MediaRecorder){rec.innerHTML='<button id="rb">Record me</button><span class="soft" id="rs"></span>';
        $('#rb').onclick=async()=>{if(mr&&mr.state==='recording')return stop();
          try{const m=await navigator.mediaDevices.getUserMedia({audio:true}),c=[];if(!rec.isConnected)return m.getTracks().forEach(t=>t.stop());
            mr=new MediaRecorder(m);mr.ondataavailable=e=>c.push(e.data);
            mr.onstop=()=>{m.getTracks().forEach(t=>t.stop());if(mine)URL.revokeObjectURL(mine);mine=URL.createObjectURL(new Blob(c,{type:mr.mimeType}));if(!rec.isConnected)return;$('#rb').textContent='Record again';$('#rs').innerHTML='<button id="rp">Hear yourself</button>';$('#rp').onclick=()=>{au.onended=au.onerror=null;au.src=mine;au.playbackRate=1;au.play().catch(()=>{})}};
            mr.start();$('#rb').textContent='Stop';$('#rs').textContent='Speak…';setTimeout(stop,8000)}
          catch(e){$('#rs').textContent='No microphone available. That is fine, you can do without it.'}}}
      const show=()=>{stop();play(x.id);$('#sol').innerHTML=`<div class="card"><div class="fa" style="font-size:32px">${x.fa}</div><div style="font-size:22px;font-weight:900">${esc(x.tr)}</div>${both(x.id)}</div>`;
        foot('<span class="msg soft">How did it go?</span><button id="bad">Try again</button><button class="go" id="ok">I knew it</button>');
        $('#ok').onclick=()=>result(s,true,full(x));$('#bad').onclick=()=>result(s,false,full(x));
        key=e=>{if(e.key==='Enter'||e.key==='1'){e.preventDefault();$('#ok').click()}else if(e.key==='2')$('#bad').click()}};
      $('#go').onclick=show;key=e=>{if(e.key==='Enter'&&!e.target.closest('#rec')){e.preventDefault();show()}}},
    lintro(s,l){seen.add(l.id);
      st.innerHTML=`<p class="ask">New letter: ${esc(l.nm)}</p><div class="card"><div class="big fa" style="font-size:96px;line-height:1.5">${l.fa}</div><div style="font-size:24px;font-weight:900">${esc(l.s)}</div><div class="fa" style="font-size:36px">${forms(l)}</div><span class="soft">${l.join?'at the start, middle and end of a word':'on its own, and after a letter that joins'}</span></div><p class="note">${esc(l.n)}</p><div class="gl">${l.w.map((w,j)=>[...plain(w[0])].some(c=>c!=='آ'&&!known('l'+L.findIndex(z=>z[0]===c))&&!seen.has('l'+L.findIndex(z=>z[0]===c)))?'':`<span class="row">${spk(`w${l.i}_${j}`)}<span style="padding:0"><b class="fa" style="font-size:24px">${w[0]}</b>${esc(w[1])}, ${esc(w[2])}</span></span>`).join('')}</div>`;
      foot('<span class="msg soft">Say the sound out loud.</span><button class="go" id="go"></button>');go('Now trace it')},
    lsound(s,l){const pool=TR.filter(y=>!y.num&&y.s!==l.s&&(known(y.id)||seen.has(y.id)||R[0].l.includes(y.i))),o=shuf([l,...shuf(pool).filter((y,j,a)=>a.findIndex(z=>z.s===y.s)===j).slice(0,2)]);
      st.innerHTML=`<p class="ask">What sound does it make?</p><div class="card"><div class="big fa" style="font-size:88px">${l.fa}</div></div><div class="opts"></div>`;choose(s,o.map(y=>esc(y.s)),o.indexOf(l),`<b>${esc(l.nm)}</b> · ${esc(l.s)}`)},
    nintro(s,n){seen.add(n.id);
      st.innerHTML=`<p class="ask">New number</p><div class="card"><div class="big fa" style="font-size:96px;line-height:1.4">${n.fa}</div><div class="lat" style="font-size:26px;font-weight:900">${esc(n.nm)}</div><div>${esc(n.it)}</div>${both(n.id)}</div><p class="note">Numbers are written left to right, just like in English: ۲۵ is 25.</p>`;
      foot('<span class="msg soft">Say it as you count up from yek.</span><button class="go" id="go"></button>');go('Done');play(n.id)},
    num(s,n){const o=shuf([n,...shuf(TR.filter(y=>y.num&&y.id!==n.id&&(known(y.id)||+y.id.slice(1)<5))).slice(0,2)]);
      st.innerHTML=`<p class="ask">Which number do you hear?</p><div class="card">${both(n.id)}</div><div class="opts"></div>`;
      choose(s,o.map(y=>`<span class="fa" style="font-size:30px">${y.fa}</span>`),o.indexOf(n),`<b>${esc(n.nm)}</b> · ${esc(n.it)}`);play(n.id)},
    cread(s,c){seen.add(c.id);
      st.innerHTML=`<p class="ask">${esc(c.k)}</p><h2>${esc(c.t)}</h2>${cul(c)}`;
      foot('<span class="msg soft">Read each line out loud.</span><button class="go" id="go"></button>');go('Read');play(c.id+'_0')},
    cgap(s,c){const w=y=>y[1].replace(/[?!.,]/g,'').split(' ').filter(z=>z.length>3),n=Math.random()*c.ln.length|0,l=c.ln[n],a=shuf(w(l))[0],o=shuf([a,...shuf([...new Set(KU.flatMap(k=>k.ln).flatMap(w))].filter(z=>!w(l).includes(z)&&Math.abs(z.length-a.length)<3)).slice(0,2)]);
      const g=l[1].split(' ').map(z=>z.replace(/[?!.,]/g,'')===a?z.replace(a,'_____'):z).join(' ');
      st.innerHTML=`<p class="ask">Which word is missing?</p><div class="card">${both(`${c.id}_${n}`)}<div style="font-size:23px;font-weight:900">${esc(g)}</div><div>${esc(l[2])}</div></div><div class="opts"></div>`;
      choose(s,o.map(esc),o.indexOf(a),`<b>${esc(l[1])}</b> · ${esc(l[2])}<div class="fa" style="font-size:20px;text-align:left">${l[0]}</div>`);play(`${c.id}_${n}`)},
    rule(s){const g=G[+s.id.slice(4)];
      st.innerHTML=`<p class="ask">How it works</p><h2>${esc(g.s)}</h2><p class="note">${esc(g.p)}</p>${tab(g)}`;
      foot('<span class="msg soft">Say the forms out loud. You can come back to this page any time.</span><button class="go" id="go"></button>');go('Got it')},
    ggap(s,x){const o=shuf(x.gap),t=x.fa.split(' ').map(w=>w.replace(/[؟!،.]/g,'')===x.gap[0]?w.replace(x.gap[0],'<u class="gapw">&nbsp;</u>'):w).join(' ');
      st.innerHTML=`<p class="ask">Which word is missing?</p><div class="card"><div class="big fa">${t}</div><div style="font-size:20px;font-weight:800">${esc(x.it)}</div></div><div class="opts"></div>`;
      choose(s,o.map(y=>`<span class="fa" style="font-size:26px">${y}</span>`),o.indexOf(x.gap[0]),full(x),x.id)},
    text(s){const x=TX[+s.id.slice(1)];let k=0,err=0;
      st.innerHTML=`<p class="ask">Read it out loud, line by line</p><h2>${esc(x.t)}</h2>${txt(x)}`;
      foot('<button class="txt" id="sh">Show the translation</button><button class="go" id="go">Answer 3 questions</button>');
      $('#sh').onclick=e=>{$('.txt5',st).classList.add('on');e.target.remove()};
      const ask=()=>{const q=x.q[k],o=shuf(q.slice(1));$('.txt5',st).classList.remove('on');
          $('#qz')?.remove();st.insertAdjacentHTML('beforeend',`<div id="qz" style="display:grid;gap:12px"><h3>${k+1}. ${esc(q[0])}</h3><div class="opts"></div></div>`);
          const el=$('.opts',st);el.innerHTML=o.map(y=>`<button>${esc(y)}</button>`).join('');foot('<span class="soft">The answer is in the text</span>');
          const pick=n=>{const b=el.children[n];if(!b||b.disabled)return;if(o[n]!==q[1]){err++;b.classList.add('no');b.disabled=true;foot('<div class="msg"><h3>Not that one</h3>Look at the text again.</div>','no');return}
            [...el.children].forEach(z=>z.disabled=true);b.classList.add('ok');key=null;k++;
            foot(`<div class="msg"><h3>Correct</h3></div><button class="go" id="go">${k<3?'Next question':'Continue'}</button>`,'ok');
            const nx=()=>{if(k<3)ask();else{S.dlg[s.id]=1;seen.add(s.id);save();next()}};$('#go').onclick=nx;$('#go').focus({preventScroll:true});key=e=>{if(e.key==='Enter'){e.preventDefault();nx()}}};
          [...el.children].forEach((b,n)=>b.onclick=()=>pick(n));key=e=>{const n=+e.key-1;if(n>=0)pick(n)};$('#qz').scrollIntoView({block:'end'})};
      $('#go').onclick=ask;key=e=>{if(e.key==='Enter'){e.preventDefault();ask()}}},
    dlg(s){const g2=typeof s.id==='string',ln=g2&&DG[+s.id.slice(1)].ln,oth=g2&&DG.filter(z=>z&&z.id!==s.id).flatMap(z=>z.ln.filter((_,j)=>j%2)),
      d=g2?[0,2,4,6].map(j=>[ln[j],ln[j+1],...shuf(oth).slice(0,2)]):D[s.id].map(r=>r.map(k=>P[k]));let k=0,err=0;
      st.innerHTML=`<p class="ask">Dialogue: your turn to reply</p><div id="ch" style="display:grid;gap:10px"></div><div class="opts"></div>`;
      const ch=$('#ch'),bub=(x,me)=>ch.insertAdjacentHTML('beforeend',`<div class="bub ${me?'me':''}" ${me?'style="justify-self:end"':'style="justify-self:start"'}>${spk(x.id)}<div>${g2?`<span class="fa" style="display:block;font-size:22px">${x.fa}</span>`:''}<b class="lat">${esc(x.tr)}</b><small>${esc(x.it)}</small></div></div>`);
      const line=()=>{const [a,b,...w]=d[k];ch.insertAdjacentHTML('beforeend',`<p class="soft" style="margin-top:8px">Line ${k+1} of ${d.length}</p>`);bub(a);play(a.id);const o=shuf([b,...w]),el=$('.opts',st);
        el.innerHTML=o.map(y=>`<button><span>${esc(y.tr)}</span><span class="fa">${y.fa}</span></button>`).join('');
        const pick=n=>{const bt=el.children[n];if(!bt||bt.disabled)return;if(o[n]!==b){err++;bt.classList.add('no');bt.disabled=true;foot(`<div class="msg"><h3>That doesn't fit here</h3>${esc(o[n].tr)} means "${esc(o[n].it)}"</div>`,'no');return}
          el.innerHTML='';bub(b,1);k++;key=null;
          foot('<span class="msg soft">Say your line out loud.</span><button class="go" id="go">Continue</button>','ok');play(b.id);
          const nx=()=>{if(k<d.length)line();else{S.dlg[s.id]=1;seen.add(g2?s.id:'d'+s.id);save();next()}};$('#go').onclick=nx;$('#go').focus({preventScroll:true});key=e=>{if(e.key==='Enter'){e.preventDefault();nx()}}};
        [...el.children].forEach((b,n)=>b.onclick=()=>pick(n));key=e=>{const n=+e.key-1;if(n>=0)pick(n)};
        foot('<span class="soft">Choose your reply</span>');ch.lastElementChild.scrollIntoView({block:'center'})};
      line()}
  };
  const step=()=>{const s=q[i];key=null;st.onclick=null;$('.top .bar i').style.width=100*i/q.length+'%';scrollTo(0,0);E[s.k](s,P[s.id]||T[s.id]||K[s.id]||RD[s.id]||mine(s.id))};
  const end=()=>{const t=Math.max(1,Math.round(spent/60));quit();fin()[day()]=1;save();document.body.classList.add('busy');
    const bad=[...miss].map(k=>P[k]||RD[k]||mine(k)).filter(Boolean),cn=(f,a,b)=>{const n=[...seen].filter(f).length;return n?`${n} ${n===1?a:b}`:''},got=[cn(k=>k[0]==='l','letter','letters'),cn(k=>/^([rv]\d|m:)/.test(k),'word','words'),cn(k=>/^[sg]\d/.test(k),'sentence','sentences'),cn(k=>/^t\d/.test(k),'text','texts'),cn(k=>P[k],'phrase','phrases')].filter(Boolean).join(', ')||'Review',pl=plan();
    app.innerHTML=`<div class="ses" style="grid-template-rows:1fr"><div class="stage end">${POM}<h1>Done for today</h1><p>${got} in ${t} ${t===1?'minute':'minutes'}. ${cut?"Time's up: the rest will be waiting tomorrow.":"Tomorrow you'll see today's work again, before you forget it."}</p>${bad.length?`<div style="width:100%;text-align:left"><h3>Worth hearing again</h3><ul class="list">${bad.map(li).join('')}</ul></div>`:''}<button class="go" id="hm">Back to start</button>${pl.newP.length||pl.newR.length||pl.newG.length||cut||!more()?'':`<button class="txt" id="mr">${reading()||PH.every(x=>known(x.id))?'Start the next lesson':'Give me more new phrases'}</button>`}</div></div>`;
    scrollTo(0,0);$('#hm').onclick=()=>{document.body.classList.remove('busy');home()};const m=$('#mr');if(m)m.onclick=()=>run(plan(1))};
  step()};

/* ---------- pages ---------- */
const fin=()=>S.f??=Object.fromEntries(Object.keys(S.days).map(k=>[k,1]));
const streak=()=>{const f=fin(),t=day();let d=f[t]?t:t-1,n=0;while(f[d]){n++;d--}return{n,today:!!f[t],all:Object.keys(f).length}};
const flame=()=>{const k=streak();return`<p class="streak"><b>${k.n}</b> ${k.n===1?'day':'days'} in a row<small>${k.today?'Done for today.':k.n?'Finish a session today to keep it going.':'Finish a session to start your streak.'} ${k.all} ${k.all===1?'day':'days'} in total.</small></p>`};
const im=n=>window.IMG?IMG[n]:`${n}.jpg`;
const POM=`<img class="tondo" src="${im('end')}" alt="" width="190" height="190">`,WALL=`<img class="wall" src="${im('hero')}" alt="The Simurgh, red and gold, flies to its nest with baby Zâl in its claws">`;
// [text in the miniature, transliteration, translation]: two half-lines per verse
const VERSI=[
[['خداوند مهری به سیمرغ داد','khodâvand mehri be simorgh dâd','God put tenderness in the Simurgh,'],['نکرد او به خوردن از آن چیز یاد','nakard u be khordan az ân chiz yâd','and it no longer thought of eating him.']],
[['فرود آمد از ابر سیمرغ و چنگ','forud âmad az abr simorgh o chang','Down from the clouds came the Simurgh; with its claws'],['بزد برگرفتش از آن گرم سنگ','bezad bar gereftash az ân garm sang','it seized him and lifted him from the burning rock.']],
[['ببردش دمان تا به البرز کوه','bebordash damân tâ be alborz kuh','It swept him away to Mount Alborz,'],['که بودش بدانجا کنام از گروه','ke budash bedânjâ konâm az goruh','where it had its nest among its own.']],
[['سوی بچگان برد تا بشکرند','su-ye bachchegân bord tâ beshkarand','It took him to its young, for them to devour,'],['بدان ناله زار او ننگرند','bedân nâle-ye zâr-e u nangarand','paying no heed to his desperate cries.']]];
const cul=c=>`<ul class="list" style="margin:0">${c.ln.map((l,j)=>`<li>${spk(`${c.id}_${j}`,'Listen: '+l[1])}<div><span class="fa" style="display:block;text-align:left;font-size:25px">${l[0]}</span><b class="lat">${esc(l[1])}</b><span class="soft">${esc(l[2])}</span></div></li>`).join('')}</ul><p class="note">${esc(c.n)}</p>`;
const tab=g=>`<table class="tab">${g.b.map(x=>`<tr><td class="fa">${x[0]}</td><td><b class="lat">${esc(x[1])}</b></td><td>${esc(x[2])}</td></tr>`).join('')}</table>`;
const txt=x=>`<ul class="list txt5">${x.ln.map(l=>`<li>${spk(l.id,'Listen: '+l.tr)}<div><span class="fa" style="display:block;font-size:25px;text-align:right">${l.fa}</span><div class="tl"><b class="lat">${esc(l.tr)}</b><span class="soft">${esc(l.it)}</span></div></div></li>`).join('')}</ul>`;
const N2=DATA.N2,N3=DATA.N3,gl=(a,b)=>`<div class="units">${G.slice(a,b).map((g,k)=>{const i=a+k;return`<a href="#g${i+1}"><h3>${i+1}. ${esc(g.t)}</h3><span class="soft">${Math.round(gp(i))}%</span><span class="soft">${esc(g.s)}</span><div class="bar"><i style="width:${gp(i)}%"></i></div></a>`}).join('')}</div>`;
const gp=i=>{const a=G[i].ids;return a.reduce((n,k)=>n+Math.min(4,(S.c[k]||[0])[0])/4,0)/a.length*100};
const more=()=>reading()||PH.some(x=>!known(x.id))||KU.some(x=>!known(x.id))||GSEQ.some(x=>!known(x.id));
const li=x=>`<li>${spk(x.id,'Listen: '+x.tr)}<div><b class="lat">${esc(x.tr)}</b><span class="soft">${esc(x.it)}</span></div><span class="fa">${x.fa}</span></li>`;
const pct=i=>U[i].f.reduce((a,_,k)=>a+Math.min(4,(S.c[`u${i}_${k}`]||[0])[0])/4,0)*10;
const rp=i=>{const a=R[i].ids;return a.reduce((n,k)=>n+Math.min(4,(S.c[k]||[0])[0])/4,0)/a.length*100};
const home=()=>{location.hash!=='#today'?location.hash='#today':route()};
/* conjugator: v = entry of DATA.VT (see verbs.py) -> [tense, note, [[fa, latin] or null x6]] */
const conj=(v,neg)=>{const Z='\u200c',{a,A,s,S}=v,f=v.f||'',x=v.x?v.x+' ':'',X=v.X?v.X+' ':'',light=v.x&&(a==='کرد'||a==='شد'),noBe=(v.p&&!(v.p==='در'&&/^آ/.test(s)))||light||f==='mi',still=!v.x&&/^(دانست|توانست|شناخت|خواست)$/.test(a)&&!v.p,plain=a==='بود'||(a==='داشت'&&!v.p&&f!=='mi');
  const p=v.p?v.p+(/[وا]$/.test(v.p)?' ':''):'',P=v.P?v.P+(/ $/.test(p)?' ':''):'';
  // prefixes that merge with a first vowel: be-, na-
  const pre=(w,W,c)=>{const n=c==='ن';if(/^ایست/.test(w))return[c+w,(n?"na'":"be'")+W];if(/^آ/.test(w))return[(n?'نی':'بی')+'ا'+w.slice(1),(n?'nay':'biy')+W];if(/^ا/.test(w))return[(n?'نی':'بی')+w.slice(1),(n?'nay':'biy')+W];return[c+w,(n?'na':/^kho[rn]$|^kon$|^khor/.test(W)?'bo':'be')+W]};
  const mi=(w,W)=>[(neg?'ن':'')+'می'+Z+w,(neg?'ne':'')+(/^i/.test(W)?"mi'":/^[aoâ]/.test(W)?'miy':'mi')+W];
  const E=[['م','am'],['ی','i'],['د','ad'],['یم','im'],['ید','id'],['ند','and']],EP=E.map((e,i)=>i===2?['','']:e),PF=[['ام','am'],['ای','i'],['است','ast'],['ایم','im'],['اید','id'],['اند','and']];
  const six=g=>[0,1,2,3,4,5].map(i=>f==='3'&&i!==2&&i!==5?null:(([w,W])=>[x+p+w,X+P+W])(g(i)));
  const N=(w,W)=>neg?pre(w,W,'ن'):[w,W],add=([w,W],[e,F])=>[w+e,W+F];
  const pp=N(a+'ه',A+'e'),bud=i=>add(['بود','bud'],EP[i]),bash=i=>add(['باش','bâsh'],E[i]),khah=i=>add([neg?'نخواه':'خواه',neg?'nakhâh':'khâh'],E[i]);
  if(f==='bayad')return[['Present, future','One form for every person. The next verb takes the be- form: bâyad beravam, "I must go".',Array(6).fill([neg?'نباید':'باید',neg?'nabâyad':'bâyad'])],['Past','With mi- and a past verb: bâyad miraftam, "I had to go, I should have gone".',Array(6).fill([neg?'نمی'+Z+'بایست':'می'+Z+'بایست',neg?'nemibâyest':'mibâyest'])]];
  const T=[],be=a==='بود',has=a==='داشت'&&plain,past=f==='past';
  if(!past){
    const pr=be?i=>i===2?(neg?['نیست','nist']:['است','ast']):add(neg?['نیست','nist']:['هست','hast'],E[i]):has?i=>add(N('دار','dâr'),E[i]):i=>add(mi(s,S),E[i]);
    T.push(['Present',be?'Also hast instead of ast: "there is".':plain?'No mi- with this verb.':'I do, I am doing; often also the near future.',six(pr)]);
    if(!plain&&!neg&&!still)T.push(['Right now','I am doing it at this moment.',six(i=>{const[d,D]=add(['دار','dâr'],E[i]);const[w,W]=add(mi(s,S),E[i]);return[d+' \u0001'+w,D+' \u0001'+W]}).map(z=>z&&z.map((t,j)=>{const h=j?X+P:x+p,[d,w]=t.slice(h.length).split('\u0001');return d+h+w}))]);
    T.push(['Be- form','Subjunctive. After "I want", "I must", "if", "so that".',six(has?i=>add(add(pp,[' ',' ']),bash(i)):be?i=>add(N('باش','bâsh'),E[i]):i=>add(neg?pre(s,S,'ن'):noBe?[s,S]:pre(s,S,'ب'),E[i]))]);
  }
  T.push(['Past','I did.',six(i=>add(N(a,A),EP[i]))]);
  T.push(['Past, repeated or in progress',plain?'The same as the past: no mi- with this verb.':'I was doing, I used to do, I would do.',six(plain?i=>add(N(a,A),EP[i]):i=>add(mi(a,A),EP[i]))]);
  if(!plain&&!neg&&!still)T.push(['Was in the middle of','I was doing it when something happened.',six(i=>{const[d,D]=add(['داشت','dâsht'],EP[i]);const[w,W]=add(mi(a,A),EP[i]);return[d+' \u0001'+w,D+' \u0001'+W]}).map(z=>z&&z.map((t,j)=>{const h=j?X+P:x+p,[d,w]=t.slice(h.length).split('\u0001');return d+h+w}))]);
  T.push(['Have done','Present perfect: I have done.',six(i=>i===2?add(pp,[' است',' ast']):add(pp,[Z+PF[i][0],'-'+PF[i][1]]))]);
  T.push(['Had done','Past perfect: I had done.',six(i=>add(add(pp,[' ',' ']),bud(i)))]);
  T.push(['May have done',has?'The same as the be- form.':'Past subjunctive. After "maybe" and "must": shâyad rafte bâsham, "I may have gone".',six(i=>add(add(pp,[' ',' ']),bash(i)))]);
  T.push(['Future','Written and formal. In speech, use the present.',six(i=>add(add(khah(i),[' ',' ']),[a,A]))]);
  if(!past&&f!=='3'&&!/^(توانست|بارید)$/.test(a)){
    let w=s,W=S;if(has){w='';W=''}
    const cut=/(ây|[^h]uy)$/.test(S)&&!/^(شوی|روی)$/.test(s),av=/av$/.test(S);
    const o=cut?[s.slice(0,-1),S.slice(0,-1)]:av?[s,S.slice(0,-2)+'o']:[s,S];
    let one=has?add(pp,[' باش',' bâsh']):neg?pre(...o,'ن'):be||noBe?o:pre(...o,'ب');
    if(s==='رو'&&!neg&&!v.p)one=['برو','boro'];if(s==='ده')one=neg?['نده','nade']:['بده','bede'];
    const two=has?add(pp,[' باشید',' bâshid']):add(neg?pre(s,S,'ن'):be||noBe?[s,S]:pre(s,S,'ب'),E[4]);
    T.push([neg?"Don't!":'Do it!','Imperative. To one friend, then to several people or politely to one.',[null,[x+p+one[0],X+P+one[1]],null,null,[x+p+two[0],X+P+two[1]],null]]);
  }
  return T};
const vinf=v=>[(v.x?v.x+' ':'')+(v.p?v.p+(/[وا]$/.test(v.p)?' ':''):'')+v.a+'ن',(v.X?v.X+' ':'')+(v.P?v.P+(/[وا]$/.test(v.p)?' ':''):'')+v.A+'an'];
// irregular = the present stem cannot be worked out from the infinitive (drop -idan, or -dan / -tan)
const virr=v=>!v.x&&![v.a.replace(/ید$/,''),v.a.replace(/[دت]$/,'')].includes(v.s);
const VT=DATA.VT,VTOP=150,WHO=['man','to','u','mâ','shomâ','ânhâ'],WEN=['I','you','he, she, it','we','you (plural, polite)','they'];
const nfa=t=>t.replace(/[\u200c\u064b-\u0655\s]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[آأإ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ی');
const PAST_EN={went:'go',gone:'go',am:'be',is:'be',are:'be',was:'be',were:'be',been:'be',has:'have',had:'have',did:'do',done:'do',does:'do',ate:'eat',saw:'see',seen:'see',said:'say',gave:'give',took:'take',came:'come',knew:'know',bought:'buy',sold:'sell',wrote:'write',written:'write',slept:'sleep',made:'make',got:'get',brought:'bring',thought:'think',found:'find',told:'tell',left:'leave',felt:'feel',kept:'keep',began:'begin',drank:'drink',ran:'run',sat:'sit',stood:'stand',fell:'fall',broke:'break',forgot:'forget',spoke:'speak',understood:'understand',paid:'pay',met:'meet',sent:'send',built:'build',spent:'spend',won:'win',lost:'lose',taught:'teach',learnt:'learn',threw:'throw',hid:'hide',wore:'wear',heard:'hear'};
let VIX;const vix=()=>VIX||(VIX=VT.map((v,i)=>{const[a,b]=vinf(v),sen=v.e.replace(/\([^)]*\)/g,'').split(/[,;]/).map(z=>z.trim().replace(/^to /,'').toLowerCase()).filter(Boolean),fm=[];
  for(const neg of[0,1])for(const[t,,r]of conj(v,neg))r.forEach((z,p)=>z&&fm.push([nfa(z[0]),fold(z[1]),z,`${v.f==='bayad'?t:t+', '+WEN[p]}${neg?', negative':''}`,/^(Right|Was|Fut)/.test(t)]));
  return{i,v,fa:nfa(a),la:fold(b),xf:nfa(v.x||''),xl:fold(v.X||''),lf:nfa(v.a+'ن'),ll:fold(v.A+'an'),sen,wd:v.e.toLowerCase().split(/[^a-z']+/).filter(z=>z&&z!=='to'),fm}}));
const vfind=q=>{const t=q.trim().toLowerCase().replace(/^(i|you|we|they|he|she|it)\s+(?=[a-z])/,'').replace(/^to\s+/,'').replace(/[؟?!.،]/g,''),ar=/[\u0600-\u06ff]/.test(t),k=ar?nfa(t):fold(t),out=[];if(!t||!k)return out;
  const en=w=>{for(const e of vix()){const s=e.sen.includes(w)?0:/^(be|a|an|the|of|for|with|one|one's)$/.test(w)?-1:e.wd.includes(w)?2:w.length>1&&(e.sen.some(z=>z.startsWith(w))||e.wd.some(z=>z.startsWith(w)))?5:-1;if(s>=0)out.push([s,e.i])}};
  if(!ar){en(PAST_EN[t]||t)}
  for(const e of vix()){const inf=ar?e.fa:e.la,x=ar?e.xf:e.xl,j=ar?0:1;let s=-1,h;
    if(inf===k)s=1;else if((h=e.fm.find(z=>z[j]===k)))s=3;else if(x&&x===k)s=4;else if(k.length>1&&inf.startsWith(k))s=6;else if(k.length>2&&(h=e.fm.find(z=>!z[4]&&z[j].startsWith(k))))s=7;else if(k.length>2&&(e.v.x||e.v.p)&&(ar?e.lf:e.ll).startsWith(k))s=8;
    if(s>=0)out.push([s,e.i,h])}
  if(!ar&&!out.length){const w=t.replace(/(ied|ies)$/,'y').replace(/(ing|ed|es|s)$/,'');for(const z of[w,w+'e',w.replace(/(.)\1$/,'$1')])if(w.length>1&&!out.length)en(z)}
  const best={};for(const o of out)if(!best[o[1]]||o[0]<best[o[1]][0])best[o[1]]=o;
  return Object.values(best).sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
const vcards=(v,neg)=>conj(v,neg).map(([t,n,r])=>`<section><h3>${t}</h3><p class="soft">${esc(n)}</p>${v.f==='bayad'?`<p class="one"><b>${esc(r[0][1])}</b><span class="fa">${r[0][0]}</span></p>`:`<table>${r.map((z,i)=>z?`<tr><th scope="row" title="${WEN[i]}">${WHO[i]}</th><td><span class="lat">${esc(z[1])}</span></td><td class="fa">${z[0]}</td></tr>`:'').join('')}</table>`}</section>`).join('');
const vbind=r=>r.addEventListener('toggle',e=>{const x=e.target;if(!x.open||!x.dataset||!x.dataset.v)return;const v=VT[x.dataset.v],c=x.querySelector('.cj');if(c.innerHTML)return;
      const stems=v.f==='bayad'?'':`<p class="soft">Past stem <b>${esc((v.P||'')+v.A)}</b>${v.f==='past'?'. The present is hardly ever used.':`, present stem <b>${esc(v.S)}</b>`}</p>`,draw=n=>{c.innerHTML=stems+`<div class="vf" role="group" aria-label="Affirmative or negative"><button aria-pressed="${!n}">Affirmative</button><button aria-pressed="${!!n}">Negative</button></div><div class="cg">${vcards(v,n)}</div>`;c.querySelectorAll('.vf button').forEach((b,i)=>b.onclick=()=>{draw(i);c.querySelectorAll('.vf button')[i].focus()})};draw(0)},true);
const vrow=(i,h)=>{const v=VT[i],[a,b]=vinf(v),T=conj(v,0),p=v.f==='3'?2:0,g=n=>{const r=T.find(z=>z[0]===n||(v.f==='bayad'&&z[0].startsWith(n)));return r?r[2][p]:['','–']},cell=z=>`<span><span class="fa">${z[0]}</span><b class="lat">${esc(z[1])}</b></span>`;
  return`<details data-v="${i}"><summary><span class="en">${esc(v.e)}${virr(v)?' <i>irregular</i>':''}${h?`<small><span class="fa">${h[2][0]}</span> <b>${esc(h[2][1])}</b>: ${esc(h[3])}</small>`:''}</span>${cell([a,b])}${cell(g('Present'))}${cell(g('Past'))}</summary><div class="cj"></div></details>`};
  // drawing pad: strokes with finger, mouse or pen
  const pad=(txt,wide,guide)=>{
    const W=wide?600:300,H=wide?220:300,fs=wide?Math.min(135,900/Math.max(6,txt.length)*1.0):170;
    const c=document.createElement('canvas');c.className='pad'+(wide?' wide':'');c.setAttribute('role','img');c.setAttribute('aria-label','Drawing area');const q=Math.min(2,devicePixelRatio||1);c.width=W*q;c.height=H*q;
    const g=c.getContext('2d'),S1=[];let cur=null,show=guide;
    const word=(g,col,grow)=>{g.save();g.font=`500 ${fs}px Vazirmatn,Tahoma,sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.direction='rtl';g.fillStyle=g.strokeStyle=col;g.lineJoin='round';const m=g.measureText(txt),y=H/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,x=W/2+((m.actualBoundingBoxLeft||0)-(m.actualBoundingBoxRight||0))/2;if(grow){g.lineWidth=grow;g.strokeText(txt,x,y)}g.fillText(txt,x,y);g.restore()};
    const ink=(g,col,w)=>{g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';S1.forEach(s=>{g.beginPath();g.moveTo(...s[0]);s.forEach(p=>g.lineTo(...p));if(s.length<2)g.lineTo(s[0][0]+.1,s[0][1]);g.stroke()})};
    const draw=()=>{g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);if(show)word(g,'#e4d3ad');ink(g,'#2a55b5',wide?9:12)};
    const at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
    c.onpointerdown=e=>{if(c.lock)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}cur=[at(e)];S1.push(cur);draw();c.dispatchEvent(new Event('ink',{bubbles:true}))};
    c.onpointermove=e=>{if(cur){cur.push(at(e));draw()}};c.onpointerup=c.onpointercancel=()=>{cur=null};
    draw();document.fonts&&document.fonts.load(`500 ${fs}px Vazirmatn`,txt).then(draw).catch(()=>{});
    // compares the strokes with the letter: how much is covered, how much falls outside, any missing dots
    const test=()=>{const k=.5,w=W*k|0,h=H*k|0,lay=f=>{const o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d',{willReadFrequently:true});x.scale(k,k);f(x);const d=x.getImageData(0,0,w,h).data,a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]>110?1:0;return a};
      const G=lay(x=>word(x,'#000')),Gw=lay(x=>word(x,'#000',wide?34:44)),I=lay(x=>ink(x,'#000',wide?26:36)),In=lay(x=>ink(x,'#000',6));
      let g0=0,hit=0,n=0,inn=0,miss=0;for(let i=0;i<G.length;i++){if(G[i]){g0++;hit+=I[i]}if(In[i]){n++;inn+=Gw[i]}}
      const m=new Uint8Array(G.length);for(let i=0;i<G.length;i++)if(G[i]&&!m[i]){let st=[i],a=0,b=0;m[i]=1;while(st.length){const z=st.pop();a++;b+=I[z];for(const y of[z-1,z+1,z-w,z+w])if(G[y]&&!m[y]){m[y]=1;st.push(y)}}if(a>12&&b<a*.45)miss++}
      return{ok:hit/g0>.72&&inn/Math.max(1,n)>.7&&!miss,miss,out:inn/Math.max(1,n)<=.7}};
    return{c,test,clear(){S1.length=0;draw()},guide(v){show=v;draw()},get empty(){return!S1.length}}};
/* ---------- writing rules: [title, text, [[fa, latin, english]]] ---------- */
const WR=[
['Right to left','Letters and words run from right to left. Numbers run from left to right.',[['سال ۱۴۰۵','sâl-e 1405','the year 1405']]],
['Letters join up','Most letters join to the letters on both sides and change shape with their position. Write the whole connected piece first, then go back for the dots and strokes.',[['ب ← بـ ـبـ ـب','be','start, middle, end']]],
['Seven letters never join to the left','After ا د ذ ر ز ژ و the pen lifts, and the next letter takes its start shape, inside the same word.',[['دارو','dâru','medicine'],['روز','ruz','day']]],
['Short vowels are not written','a, e and o are normally left out, so در is read dar. You learn each word as a whole. The small marks exist for children\u2019s books and doubtful cases: zabar (a) above, zir (e) below, pish (o) above.',[['دَر','dar','door'],['دِل','del','heart'],['گُل','gol','flower']]],
['Alef at the start of a word','Alone at the start, alef only carries a short vowel: a, e or o. Followed by ی it reads i, followed by و it reads u or o.',[['اَبر','abr','cloud'],['اِمروز','emruz','today'],['اُتاق','otâgh','room'],['ایران','Irân','Iran'],['او','u','he, she']]],
['Alef with the madde: آ','The wavy mark gives the long, dark â. You need it only at the start of a word or syllable. In the middle or at the end a plain ا already sounds â.',[['آب','âb','water'],['باران','bârân','rain'],['قرآن','ghor\u2019ân','the Quran']]],
['Long vowels are written','â is ا, i is ی and u is و. The same ی and و can also be the consonants y and v.',[['سیب','sib','apple'],['یک','yek','one'],['دور','dur','far'],['ورزش','varzesh','sport']]],
['Silent he at the end','At the end of many words ه is not an h: it stands for the sound -e.',[['خانه','khâne','house'],['بچه','bachche','child'],['ده','dah','ten (here the h is real)']]],
['Silent vâv after khe','In خوا and خوی the و is written but not said.',[['خواهر','khâhar','sister'],['خواب','khâb','sleep'],['خویش','khish','oneself']]],
['One sound, several letters','Words borrowed from Arabic keep their Arabic spelling, but Farsi says the letters alike. You learn the spelling with the word. ز is the usual z and س the usual s.',[['ز ذ ض ظ','z','زن، غذا، مریض، ظهر'],['س ص ث','s','سر، صد، مثل'],['ت ط','t','تو، طلا'],['ه ح','h','هوا، حال'],['ق غ','gh','قند، غذا']]],
['Eyn and hamze','ع and ء are a short catch in the throat. At the start of a word you can hardly hear them.',[['ساعت','sâ\u2019at','hour, clock'],['مسئله','mas\u2019ale','problem'],['عمو','amu','uncle']]],
['Double consonant','The mark tashdid doubles a consonant. It is often left out.',[['بچّه','bachche','child']]],
['The half-space','Some parts of a word sit close but do not join: the prefix mi- and the plural -hâ are the commonest. On a phone keyboard, look for the half-space key.',[['می‌روم','miravam','I go'],['کتاب‌ها','ketâbhâ','books']]],
['The -an ending of adverbs','A final اً reads -an.',[['حتماً','hatman','certainly'],['مثلاً','masalan','for example']]],
['Punctuation','The question mark and the comma are mirrored.',[['؟ ، ؛','',  'question mark, comma, semicolon']]]];
const rows=r=>`<div class="ex">${r.map(([f,l,e])=>`<div><span class="fa">${esc(f)}</span><b class="lat">${esc(l)}</b><span class="soft">${esc(e)}</span></div>`).join('')}</div>`;
/* ---------- formal and spoken: [title, text, column heads, [[english, [fa, latin], [fa, latin]]]] ---------- */
const RG=[
['You: to and shomâ','Use shomâ with strangers, older people, at work and in shops. Use to with friends, children and close family. When you are not sure, say shomâ and wait to be invited to use to.',['Meaning','Familiar (to)','Polite (shomâ)'],[
['How are you?',['چطوری؟','chetori?'],['حال شما چطور است؟','hâl-e shomâ chetor ast?']],
['What is your name?',['اسمت چیه؟','esmet chiye?'],['اسم شما چیست؟','esm-e shomâ chist?']],
['Where are you from?',['کجایی هستی؟','kojâyi hasti?'],['اهل کجا هستید؟','ahl-e kojâ hastid?']],
['Come in',['بیا تو','biâ tu'],['بفرمایید تو','befarmâyid tu']],
['Sit down',['بشین','beshin'],['بفرمایید بنشینید','befarmâyid beneshinid']],
['Thank you',['مرسی','mersi'],['خیلی متشکرم','kheyli motashakkeram']],
['Excuse me, sorry',['ببخش','bebakhsh'],['ببخشید','bebakhshid']],
['Goodbye',['فعلا','fe\'lan'],['خدا نگهدار شما','khodâ negahdâr-e shomâ']]]],
['How sounds change in speech','People in Tehran shorten many sounds. It happens in relaxed talk, also with people you call shomâ.',['Change','Written','Spoken'],[
['ân often becomes un',['نان','nân'],['نون','nun']],
['the same, in “that”',['آن','ân'],['اون','un']],
['a house',['خانه','khâne'],['خونه','khune']],
['the object marker',['کتاب را','ketâb râ'],['کتابو','ketâbo']],
['“is” becomes -e',['خوب است','khub ast'],['خوبه','khube']],
['plural -hâ loses its h',['کتاب‌ها','ketâbhâ'],['کتابا','ketâbâ']],
['“also” joins the word',['من هم','man ham'],['منم','manam']],
['one',['یک','yek'],['یه','ye']],
['if',['اگر','agar'],['اگه','age']],
['other, then',['دیگر','digar'],['دیگه','dige']]]],
['How verbs change in speech','The stems of common verbs get shorter, and the endings -ad and -and become -e and -an.',['Meaning','Written','Spoken'],[
['he, she goes',['می‌رود','miravad'],['می‌ره','mire']],
['I want',['می‌خواهم','mikhâham'],['می‌خوام','mikhâm']],
['he, she says',['می‌گوید','miguyad'],['می‌گه','mige']],
['they come',['می‌آیند','miâyand'],['میان','miân']],
['I can',['می‌توانم','mitavânam'],['می‌تونم','mitunam']],
['he, she can',['می‌تواند','mitavânad'],['می‌تونه','mitune']],
['he, she is coming',['دارد می‌آید','dârad miâyad'],['داره میاد','dâre miâd']],
['I went to Tehran',['به تهران رفتم','be tehrân raftam'],['رفتم تهران','raftam tehrun']]]],
['Everyday words and written words','Books, news and official letters often pick a different word. The meaning stays the same. Read the written one, say the everyday one.',['Meaning','Everyday','Written or formal'],[
['also',['هم','ham'],['نیز','niz']],
['then, afterwards',['بعد','ba\'d'],['سپس','sepas']],
['some',['بعضی','ba\'zi'],['برخی','barkhi']],
['very, many',['خیلی','kheyli'],['بسیار','besyâr']],
['difficult',['سخت','sakht'],['دشوار','doshvâr']],
['old, ancient',['قدیمی','ghadimi'],['کهن','kohan']],
['is',['است','ast'],['می‌باشد','mibâshad']]]],
['Politeness: raise the other, lower yourself','For very polite talk Farsi changes the verb. One kind of verb honours the other person, another speaks modestly of yourself. Never use the honouring one about yourself.',['Meaning','About the other (honouring)','About yourself (modest)'],[
['to say',['فرمودید','farmudid'],['عرض کردم','arz kardam']],
['to come',['تشریف آوردید','tashrif âvardid'],['خدمت رسیدم','khedmat residam']],
['to go',['تشریف می‌برید','tashrif mibarid'],['رفع زحمت می‌کنم','raf\'-e zahmat mikonam']],
['I, you',['جنابعالی','jenâb-âli'],['بنده','bande']]]]];
const TRF=[['بفرمایید','befarmâyid','please: come in, sit, help yourself, after you'],['قابلی ندارد','ghâbeli nadârad','it is nothing (about a price or a gift; you still pay)'],['زحمت کشیدید','zahmat keshidid','you went to a lot of trouble'],['خسته نباشید','khaste nabâshid','said to someone who is working'],['دستتون درد نکنه','dastetun dard nakone','thank you (for something done or given)'],['قربان شما','ghorbân-e shomâ','you are very kind'],['جای شما خالی','jâ-ye shomâ khâli','we wished you were there'],['نه، مرسی، زحمت نکشید','na, mersi, zahmat nakeshid','no, thank you, please don\'t trouble yourself']];
/* page pictures: works in The Met's Open Access collection (public domain) */
const BAN={siyavush:'The fire ordeal of Siyavush, 1482'};
const ban=n=>`<figure class="ban"><img src="${im('b_'+n)}" alt="${esc(BAN[n])}"><figcaption>${esc(BAN[n])}. The Met.</figcaption></figure>`;
/* one word of the list, and the search by Farsi, English or Latin letters */
const addB=k=>`<button type="button" class="txt add" data-my="${esc(k)}" aria-pressed="${Object.hasOwn(S.mw,k)}">${Object.hasOwn(S.mw,k)?'✓ In my words (remove)':'+ Add to my words'}</button>`;
const wrow=w=>`<li>${w.id?spk(w.id,'Listen: '+w.l):w.v?`<button type="button" class="ply nat" data-v="${esc(w.v)}" aria-label="Hear a recording of ${esc(w.l||w.f)}">${ICO}</button>`:'<span class="nop"></span>'}<div><b>${esc(w.l)}</b><span class="soft">${esc(w.e.slice(0,4).join('; '))}</span>${addB(w.sk??mwKey(w.f,w.e[0]))}</div><span class="fa">${esc(w.f)}</span></li>`;
const wfind=(all,t)=>{let h;const ar=t=>t.replace(/[\u064b-\u0652\u200c\s]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[أآ]/g,'ا');
  if(/[\u0600-\u06ff]/.test(t)){const a=ar(t);h=all.filter(w=>(w.a??=ar(w.f)).includes(a)).sort((x,y)=>(x.a!==a)-(y.a!==a)||!!x.x-!!y.x||(!x.a.startsWith(a))-(!y.a.startsWith(a))||x.a.length-y.a.length)}
      else{const k=fold(t),re=new RegExp('(^|[^a-z])'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),score=w=>w.e.some(e=>e.toLowerCase()===t||e.toLowerCase()==='to '+t)?0:k&&(w.k??=fold(w.l))===k?1:w.e.some(e=>re.test(e))?2:k.length>1&&(w.k??=fold(w.l)).startsWith(k)?3:9;h=all.map(w=>[score(w),w]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||!!a[1].x-!!b[1].x||a[1].f.length-b[1].f.length).map(x=>x[1])};return h};
const wclick=async(e,all,after=()=>{})=>{const m=e.target.closest('[data-my]');if(m){const k=m.dataset.my;
        if(Object.hasOwn(S.mw,k)){delete S.mw[k];delete S.c['m:'+k]}else{const w=all.find(x=>mwKey(x.f,x.e[0])===k);if(!w)return;S.mw[k]=[mwTxt(w.f),mwTxt(w.l),mwTxt(w.e.slice(0,3).join('; ')),mwRef(w.id||w.v||'')]}
        save();const on=Object.hasOwn(S.mw,k);m.textContent=on?'✓ In my words (remove)':'+ Add to my words';m.setAttribute('aria-pressed',on);after();return}
      const b=e.target.closest('[data-v]');if(!b)return;const u=cmurl(b.dataset.v),fail=()=>{$('#wc').textContent="This recording can't be reached. If you are offline, save the recordings first (More, Word recordings)."};nstop();au.pause();
      let src=u;try{const m=await(await caches.open(RC)).match(u);if(m)src=URL.createObjectURL(await m.blob())}catch(x){}
      if(cm.src.startsWith('blob:'))URL.revokeObjectURL(cm.src);cm.onerror=fail;cm.src=src;cm.play().catch(()=>{})};
/* common first names, each said by a person. PN.n.W / PN.n.M = [farsi, latin, meaning, clip in audio/ or Wikimedia ref]; PN.c = credits */
const PN={"n":{"W":[["زهرا","Zahrâ","radiant","nm0"],["فاطمه","Fâteme","the Prophet's daughter","nm1"],["مریم","Maryam","Mary; also the tuberose flower","nm2"],["سارا","Sârâ","Sarah","nm3"],["آرزو","Ârezu","wish","nm4"],["الهام","Elhâm","inspiration","nm5"],["آزاده","Âzâde","free, noble","nm6"],["مرجان","Marjân","coral","nm7"],["شیرین","Shirin","sweet","nm8"],["مهسا","Mahsâ","like the moon","nm9"],["ترانه","Tarâne","song","nm10"],["فرشته","Fereshte","angel","nm11"],["طاهره","Tâhere","pure","nm12"],["ژاله","Zhâle","dew","nm13"],["بهار","Bahâr","spring","nm14"],["ستاره","Setâre","star","nm15"],["پروین","Parvin","the Pleiades","d3:Fa-پروين.ogg"],["یلدا","Yaldâ","the longest night of the year","08:LL-Q9168_(fas)-Afsham23-یَلدا.wav"],["پروانه","Parvâne","butterfly","4c:LL-Q9168_(fas)-Lapetitecorbeau-پروانه.wav"],["دریا","Daryâ","sea","8a:LL-Q9168_(fas)-Afsham23-دَریا.wav"],["باران","Bârân","rain","nm20"],["لاله","Lâle","tulip","nm21"],["زیبا","Zibâ","beautiful","41:LL-Q9168_(fas)-Afsham23-زیبا.wav"],["بنفشه","Banafshe","violet","76:LL-Q9168_(fas)-Darafsh-بنفشه.wav"],["اکرم","Akram","most generous","9c:Fa-اكرم.ogg"]],"M":[["محمد","Mohammad","praised","nm25"],["علی","Ali","exalted","nm26"],["حسین","Hoseyn","the Prophet's grandson","nm27"],["حسن","Hasan","good","nm28"],["رضا","Rezâ","contentment","e1:Fa-رضا.ogg"],["امیر","Amir","commander","nm30"],["احمد","Ahmad","most praised","nm31"],["امید","Omid","hope","nm32"],["محمود","Mahmud","praiseworthy","nm33"],["ابراهیم","Ebrâhim","Abraham","nm34"],["آرش","Ârash","the legendary archer","21:Fa-آرش.ogg"],["بهرام","Bahrâm","victory; also the planet Mars","a4:LL-Q9168_(fas)-Darafsh-بهرام.wav"],["جمشید","Jamshid","a king of the Shahnameh","nm37"],["فریدون","Fereydun","a hero king of the Shahnameh","nm38"],["ایرج","Iraj","a prince of the Shahnameh","nm39"],["رستم","Rostam","the great hero of the Shahnameh","nm40"],["سهراب","Sohrâb","Rostam's son","nm41"],["آرمین","Ârmin","a prince of old legend","nm42"],["آریا","Âryâ","noble; an old name of the Iranians","nm43"],["پرویز","Parviz","victorious","50:Fa-پرويز.ogg"],["شهرام","Shahrâm","from shâh, king","nm45"],["محسن","Mohsen","one who does good","nm46"],["مرتضی","Mortezâ","the approved one","nm47"],["مصطفی","Mostafâ","the chosen one","nm48"],["جواد","Javâd","generous","2e:Fa-جواد.ogg"]]},"c":[["Sârâ","Fa-سارا.ogg","Wikimedia Commons contributor","CC BY-SA 3.0",0],["Shirin","LL-Q9168_(fas)-Afsham23-شیرین.wav","Afsham23","CC BY-SA 4.0",0],["Mahsâ","LL-Q9168_(fas)-Darafsh-مهسا.wav","Darafsh","CC0",0],["Tarâne","LL-Q9168_(fas)-Darafsh-ترانه.wav","Darafsh","CC0",0],["Fereshte","LL-Q9168_(fas)-Lapetitecorbeau-فرشته.wav","Lapetitecorbeau","CC0",0],["Tâhere","Fa-طاهره.ogg","Wikimedia Commons contributor","CC BY-SA 3.0",0],["Zhâle","Fa-ژاله.ogg","Wikimedia Commons contributor","CC BY-SA 3.0",0],["Bahâr","LL-Q9168_(fas)-Afsham23-بَهار.wav","Afsham23","CC BY-SA 4.0",0],["Setâre","LL-Q9168_(fas)-Afsham23-سِتاره.wav","Afsham23","CC BY-SA 4.0",0],["Parvin","Fa-پروين.ogg","Wikimedia Commons contributor","CC BY-SA 3.0",0],["Yaldâ","LL-Q9168_(fas)-Afsham23-یَلدا.wav","Afsham23","CC BY-SA 4.0",0],["Parvâne","LL-Q9168_(fas)-Lapetitecorbeau-پروانه.wav","Lapetitecorbeau","CC BY-SA 4.0",0],["Daryâ","LL-Q9168_(fas)-Afsham23-دَریا.wav","Afsham23","CC BY-SA 4.0",0],["Bârân","LL-Q9168_(fas)-Darafsh-باران.wav","Darafsh","CC0",0],["Lâle","LL-Q9168_(fas)-Afsham23-لاله.wav","Afsham23","CC BY-SA 4.0",0],["Zibâ","LL-Q9168_(fas)-Afsham23-زیبا.wav","Afsham23","CC BY-SA 4.0",0],["Banafshe","LL-Q9168_(fas)-Darafsh-بنفشه.wav","Darafsh","CC0",0],["Akram","Fa-اكرم.ogg","Wikimedia Commons contributor","CC BY-SA 3.0",0],["Hasan","Fa-حسن_ارسنجانی.ogg","Diako1971","CC BY-SA 4.0",1],["Rezâ","Fa-رضا.ogg","Wikimedia Commons contributor","CC BY-SA 3.0",0],["Mahmud","Fa-محمود_عسگری.ogg","Diako1971","CC BY-SA 4.0",1],["Ârash","Fa-آرش.ogg","Diako1971","CC BY-SA 4.0",0],["Bahrâm","LL-Q9168_(fas)-Darafsh-بهرام.wav","Darafsh","CC0",0],["Parviz","Fa-پرويز.ogg","Wikimedia Commons contributor","CC BY-SA 3.0",0],["Javâd","Fa-جواد.ogg","Wikimedia Commons contributor","CC BY-SA 3.0",0]]};
const SEC='Language';
const tiles=l=>`<div class="units cards">${l.map(([h,t,x])=>`<a href="#${h}"><h3>${t}</h3><span class="soft">${x}</span></a>`).join('')}</div>`;
let PRE='',SQ='';   // a query handed to another page; the last search
const tabs=k=>`<h1>${SEC}</h1><div class="vf sub lang" role="navigation" aria-label="Parts of ${SEC}">${[['alphabet','Letters and Numbers'],['writing','Writing rules'],['wordlist','Words'],['phrases','Phrases'],['register','Formal and Spoken'],['names','Names']].map(([h,t])=>`<a href="#${h}"${h===k?' aria-current="page"':''}>${t}</a>`).join('')}</div>`;
/* every word of the app, once: [fa, latin, english, audio id] */
let WL=null;
const wordlist=()=>{if(WL)return WL;const m=new Map(),add=(f,l,e,id)=>{f=(f||'').replace(/[؟?!.،,:«»"]/g,'').trim();if(!f||!e||!/[\u0621-\u06cc]/.test(f))return;const k=f.replace(/[\u064b-\u0652]/g,'');const o=m.get(k);if(!o)m.set(k,{f,l:l||'',e:[e],id});else{if(!o.e.some(x=>x.toLowerCase()===e.toLowerCase()))o.e.push(e);o.l=o.l||l||'';o.id=o.id||id}};
  R.forEach((r,i)=>r.w.forEach((x,k)=>add(x[0],x[1],x[2],`r${i}_${k}`)));
  G.forEach((g,i)=>g.w.forEach((x,k)=>add(x[0],x[1],x[2],`v${i}_${k}`)));
  L.forEach((l,i)=>l[5].forEach((x,k)=>add(x[0],x[1],x[2],`w${i}_${k}`)));
  N.forEach((n,i)=>add(n[1],'',n[2]));
  VT.forEach(v=>add(v.a,v.A?v.A+'an':'',v.e));
  WB.forEach(([t,r])=>r.forEach(x=>add(x[0],x[1],x[2])));
  // single words met inside sentences (only where Farsi words and glosses line up)
  const sent=(fa,tr,gl)=>{const w=fa.split(' '),t=tr.split(' '),g=gl.map(x=>x.trim());if(w.length===g.length)w.forEach((x,j)=>add(x,t.length===w.length?t[j].replace(/[?!.,]/g,''):'',g[j]))};
  PH.forEach(x=>sent(x.fa,x.tr,x.gl));Object.values(RD).forEach(x=>x.gl&&sent(x.fa,x.tr,x.gl));
  const list=[...m.values()];
  // the large dictionary (Wiktionary): skip what the app already says with the same meaning
  const words=t=>t.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>2);
  (DX||[]).forEach(([f,l,e,v])=>{const o=m.get(f.replace(/[\u064b-\u0652]/g,''));if(o){const a=new Set(o.e.flatMap(words));if(words(e).some(w=>a.has(w)))return}list.push({f,l,e:e.split('; '),x:1,v})});
  const C=new Intl.Collator('fa');return WL=list.sort((a,b)=>C.compare(a.f,b.f))};
let DX=window.DICT||null,dxWait=null;
const loadDict=()=>DX?Promise.resolve():dxWait??=fetch('dict.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{DX=d;WL=null}).catch(e=>{dxWait=null;throw e});
/* saving the Wikimedia recordings: one at a time, slowly, waiting when the server says "too many" */
let RJ=null;
const recList=()=>[...new Set([...(DX||[]).filter(x=>x[3]).map(x=>x[3]),...NUM.filter(x=>x[3]).map(x=>x[3]),...[...PN.n.W,...PN.n.M].filter(x=>x[3].includes(':')).map(x=>x[3])].map(cmurl))];
const recSay=t=>{const m=$('#rm');if(m)m.textContent=t};
const recButtons=()=>{const b=$('#rd');if(b)b.textContent=RJ?'Stop':'Save the recordings'};
async function recState(){if(!$('#rm'))return;try{await loadDict()}catch(e){recSay('Open this page once with internet.');return}
  const c=await caches.open(RC),have=(await c.keys()).length,all=recList().length;if(!RJ){recSay(have?`${have.toLocaleString('en')} of ${all.toLocaleString('en')} saved on this device.`:`${all.toLocaleString('en')} recordings, none saved yet.`);$('#rx')&&($('#rx').hidden=!have)}}
async function recSave(){if(RJ){RJ.stop=true;return}const j=RJ={stop:false};recButtons();navigator.storage?.persist?.();
  const wait=ms=>new Promise(r=>setTimeout(r,ms));let fails=0,missing=0,n=0,msg='';
  try{await loadDict();const c=await caches.open(RC),have=new Set((await c.keys()).map(r=>r.url)),todo=recList().filter(u=>!have.has(new URL(u).href)),all=recList().length;
    for(let i=0;i<todo.length&&!j.stop;){let r=null;try{r=await fetch(todo[i],{mode:'cors'})}catch(e){}
      if(r&&r.ok){await c.put(todo[i],r);fails=0;n++;i++}
      else if(r&&r.status===404){missing++;i++}
      else{if(++fails>5){msg='Wikimedia is not answering now (no internet, or too many requests). Try again later: what is saved stays.';break}
        recSay(`Waiting a moment before going on… ${(have.size+n).toLocaleString('en')} of ${all.toLocaleString('en')} saved.`);await wait(20000*fails);continue}
      recSay(`${(have.size+n).toLocaleString('en')} of ${all.toLocaleString('en')} saved…`);await wait(700)}
    if(!msg)msg=j.stop?`Stopped. ${(have.size+n).toLocaleString('en')} of ${all.toLocaleString('en')} saved.`:`Done: ${(have.size+n).toLocaleString('en')} recordings saved on this device.${missing?` ${missing} could not be found.`:''}`}
  catch(e){msg='Not saved: this device may be out of space.'}
  RJ=null;recButtons();recSay(msg);const x=$('#rx');if(x)x.hidden=false}
function recPanel(){if(!window.caches){$('#rsec').hidden=true;return}$('#rd').onclick=recSave;$('#rx').onclick=async()=>{if(RJ)RJ.stop=true;await caches.delete(RC);recState()};recButtons();recState()}
const CREDITS="<b>Darafsh</b>: 600 (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener\">CC0</a>); <b>Afsham23</b>: 509 (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a>); <b>AdaM (uploader)</b>: 116 (<a href=\"https://creativecommons.org/licenses/by-sa/3.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 3.0</a>); <b>Diako1971</b>: 112 (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a>); <b>GerardM (uploader)</b>: 102 (<a href=\"https://creativecommons.org/licenses/by-sa/3.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 3.0</a>); <b>Mazanin</b>: 101 (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener\">CC0</a>); <b>Lapetitecorbeau</b>: 50 (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener\">CC0</a>), 45 (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a>); <b>AdaM</b>: 24 (<a href=\"https://creativecommons.org/licenses/by-sa/3.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 3.0</a>); <b>Berrely</b>: 22 (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener\">CC0</a>); <b>Soroor</b>: 6 (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a>); <b>Babr</b>: 4 (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener\">CC0</a>); <b>Mehdi</b>: 4 (<a href=\"https://creativecommons.org/licenses/by-sa/3.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 3.0</a>); <b>Mason</b>: 2 (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener\">CC0</a>); <b>Ugo14</b>: 1 (<a href=\"https://creativecommons.org/licenses/by-sa/3.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 3.0</a>); <b>Diako1971 (uploader)</b>: 1 (<a href=\"https://creativecommons.org/licenses/by-sa/3.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 3.0</a>); <b>Patchouli at English Wikipedia</b>: 1 (Public domain); <b>IpadKidRocks</b>: 1 (<a href=\"https://creativecommons.org/licenses/by/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY 4.0</a>); <b>Freshman404</b>: 1 (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a>); <b>Alirezazareiking</b>: 1 (<a href=\"https://creativecommons.org/licenses/by-sa/4.0/\" target=\"_blank\" rel=\"noopener\">CC BY-SA 4.0</a>); <b>SinaSabet28</b>: 1 (<a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener\">CC0</a>). Played or saved as the MP3 copies made by <a href=\"https://commons.wikimedia.org/wiki/Category:Persian_pronunciation\" target=\"_blank\" rel=\"noopener\">Wikimedia Commons</a>; each file there is named after the word it says.";
/* ---------- numbers ---------- */
const NUM=[[0,"صفر","sefr","03:LL-Q9168_(fas)-Afsham23-صِفر.wav"],[1,"یک","yek","0a:LL-Q9168_(fas)-Afsham23-یِک.wav"],[2,"دو","do","1f:LL-Q9168_(fas)-Afsham23-دُو.wav"],[3,"سه","se","61:Fa-سه.ogg"],[4,"چهار","chahâr","2d:LL-Q9168_(fas)-Afsham23-چَهار.wav"],[5,"پنج","panj","2a:Fa-پنج.ogg"],[6,"شش","shesh","e0:LL-Q9168_(fas)-Afsham23-شِش.wav"],[7,"هفت","haft","56:LL-Q9168_(fas)-Afsham23-هَفت.wav"],[8,"هشت","hasht","a8:LL-Q9168_(fas)-Afsham23-هَشت.wav"],[9,"نه","noh","98:LL-Q9168_(fas)-Afsham23-نُه.wav"],[10,"ده","dah","41:LL-Q9168_(fas)-Afsham23-دَه.wav"],[11,"یازده","yâzdah","c6:LL-Q9168_(fas)-Afsham23-یازدَه.wav"],[12,"دوازده","davâzdah","12:LL-Q9168_(fas)-Afsham23-دَوازدَه.wav"],[13,"سیزده","sizdah","bd:LL-Q9168_(fas)-Afsham23-سیزدَه.wav"],[14,"چهارده","chahârdah","a7:LL-Q9168_(fas)-Afsham23-چَهاردَه.wav"],[15,"پانزده","pânzdah"],[16,"شانزده","shânzdah","96:LL-Q9168_(fas)-Afsham23-شانزدَه.wav"],[17,"هفده","hefdah","df:LL-Q9168_(fas)-Afsham23-هِفدَه.wav"],[18,"هجده","hejdah","8f:LL-Q9168_(fas)-Afsham23-هِجدَه.wav"],[19,"نوزده","nuzdah","d7:LL-Q9168_(fas)-Afsham23-نوزدَه.wav"],[20,"بیست","bist","15:LL-Q9168_(fas)-Afsham23-بیست.wav"],[30,"سی","si","06:LL-Q9168_(fas)-Afsham23-سی.wav"],[40,"چهل","chehel","0e:LL-Q9168_(fas)-Afsham23-چِهِل.wav"],[50,"پنجاه","panjâh","d4:LL-Q9168_(fas)-Afsham23-پَنجاه.wav"],[60,"شصت","shast","a6:LL-Q9168_(fas)-Afsham23-شَصت.wav"],[70,"هفتاد","haftâd","6b:LL-Q9168_(fas)-Afsham23-هَفتاد.wav"],[80,"هشتاد","hashtâd","e1:LL-Q9168_(fas)-Afsham23-هَشتاد.wav"],[90,"نود","navad","b5:LL-Q9168_(fas)-Afsham23-نَوَد.wav"],[100,"صد","sad","c1:LL-Q9168_(fas)-Afsham23-صَد.wav"],[200,"دویست","devist","01:LL-Q9168_(fas)-Afsham23-دِویست.wav"],[300,"سیصد","sisad","25:LL-Q9168_(fas)-Afsham23-سیصَد.wav"],[400,"چهارصد","chahârsad"],[500,"پانصد","pânsad","66:LL-Q9168_(fas)-Afsham23-پانصَد.wav"],[600,"ششصد","sheshsad"],[700,"هفتصد","haftsad"],[800,"هشتصد","hashtsad"],[900,"نهصد","nohsad"],[1000,"هزار","hezâr","33:LL-Q9168_(fas)-Afsham23-هِزار.wav"],[10000,"ده هزار","dah hezâr"],[100000,"صد هزار","sad hezâr"],[1000000,"میلیون","milyun"],[1000000000,"میلیارد","milyârd"]],NM=Object.fromEntries(NUM.map(x=>[x[0],x]));
const faD=n=>n.toLocaleString('en').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]).replace(/,/g,'٬');
// parts of a number, biggest first: each part is a list of words, parts are joined with "o"
const parts=n=>{if(!n)return[[0]];const out=[];for(const g of[1e9,1e6,1e3]){const q=Math.floor(n/g);if(q){const w=g===1e3&&q===1?[]:parts(q);out.push([...w.flatMap((p,i)=>p.map((v,j)=>i<w.length-1&&j===p.length-1?[v]:v)),g]);n%=g}}
  if(n>=100){out.push([Math.floor(n/100)*100]);n%=100}if(n>20){out.push([Math.floor(n/10)*10]);n%=10}if(n)out.push([n]);return out};
const nwords=n=>{const w=[];parts(n).forEach((p,i,a)=>p.forEach((x,j)=>{const o=Array.isArray(x),v=o?x[0]:x;w.push([v,o||(i<a.length-1&&j===p.length-1)])}));return w};
const numFa=n=>nwords(n).map(([v,o])=>NM[v][1]+(o?' و':'')).join(' '),numTr=n=>nwords(n).map(([v,o])=>NM[v][2]+(o?'-o':'')).join(' ');
let nrun=0;
const numStop=()=>{nrun++;nstop();au.pause();cm.pause()};
const sayNum=async n=>{numStop();const me=nrun;for(const[v,o]of nwords(n)){if(me!==nrun)return;await synth(`num${v}${o&&v?'o':''}`)}};
// a base number: the Wikimedia recording of a person when it can be reached, the app voice otherwise
const sayBase=async v=>{const r=NM[v][3];if(!r)return sayNum(v);numStop();const me=nrun,u=cmurl(r);let s=u;
  try{const m=await(await caches.open(RC)).match(u);if(m)s=URL.createObjectURL(await m.blob())}catch(e){}
  if(me!==nrun)return;if(!s.startsWith('blob:')&&navigator.onLine===false)return sayNum(v);
  if(cm.src.startsWith('blob:'))URL.revokeObjectURL(cm.src);cm.onerror=()=>{if(me===nrun)sayNum(v)};cm.src=s;cm.play().catch(e=>{if(me===nrun&&e.name!=='AbortError')sayNum(v)})};
const numRow=x=>`<li><button type="button" class="ply${x[3]?' nat':''}" data-nb="${x[0]}" aria-label="Listen: ${x[0]}${x[3]?' (native speaker)':''}">${ICO}</button><div><b>${x[0].toLocaleString('en')} <span class="soft">${faD(x[0])}</span></b><span class="soft lat">${x[2]}</span></div><span class="fa">${x[1]}</span></li>`;
const numTable=(h,a,b)=>`<h3 style="margin-top:28px">${h}</h3><ul class="list">${NUM.filter(x=>x[0]>=a&&x[0]<=b).map(numRow).join('')}</ul>`;
const rnd=n=>Math.floor(Math.random()*n);
const LV={20:()=>rnd(21),100:()=>rnd(101),1000:()=>Math.random()<.3?100*(1+rnd(10)):101+rnd(899),1e9:()=>{const r=rnd(5);return r===0?[1e3,1e4,1e5,1e6,1e9][rnd(5)]:r<3?1001+rnd(8999):r===3?1000*(1+rnd(999)):1e6*(1+rnd(20))+1000*rnd(1000)}};
const near=(n,max)=>{const s=new Set([n]),add=x=>{if(Number.isInteger(x)&&x>=0&&x<=max&&s.size<4)s.add(x)},d=n<100?10:n<1000?100:1000,sw=+String(n).replace(/^(\d*)(\d)(\d)$/,'$1$3$2');
  for(const x of shuf([sw,n+1,n-1,n+d,n-d,n*10,n/10]))add(x);while(s.size<4)add(rnd(Math.min(max,Math.max(20,n*2))+1));return shuf([...s])};
let NQ={max:20,mode:'read',left:0,ok:0};
const numAsk=()=>{const box=$('#nq');if(!box)return;const{max,mode}=NQ;let n;do n=LV[max]();while(n===NQ.n);NQ.n=n;
  const q=mode==='read'?`<p class="fa" style="font-size:34px">${numFa(n)}</p><p class="soft">Which number is it?</p>`:mode==='say'?`<p style="font-size:40px;font-weight:900">${n.toLocaleString('en')}</p><p class="soft">Say it aloud, then choose.</p>`:`<button type="button" class="ply" id="nl" aria-label="Listen again">${ICO}</button><p class="soft">Which number do you hear?</p>`;
  box.innerHTML=`<p class="soft">Question ${11-NQ.left} of 10</p>${q}<div class="opts" style="margin-top:12px">${near(n,max).map(v=>`<button type="button" data-v="${v}">${mode==='say'?`<span class="fa">${numFa(v)}</span>`:v.toLocaleString('en')}</button>`).join('')}</div><p id="nf" style="margin-top:12px" aria-live="polite"></p>`;
  if(mode==='hear'){$('#nl').onclick=()=>sayNum(n);sayNum(n)}
  box.querySelector('.opts').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const ok=+b.dataset.v===n;NQ.ok+=ok;NQ.left--;
    box.querySelectorAll('[data-v]').forEach(z=>{z.disabled=true;if(+z.dataset.v===n)z.classList.add('ok')});if(!ok)b.classList.add('no');
    $('#nf').innerHTML=`<b>${ok?'Right.':'Not quite.'}</b> ${n.toLocaleString('en')} is <span class="fa">${numFa(n)}</span> (${numTr(n)}) <button type="button" class="txt" id="nh">Listen</button></p><p><button type="button" class="go" id="nn">${NQ.left?'Next':'See result'}</button>`;
    $('#nh').onclick=()=>sayNum(n);$('#nn').onclick=()=>{numStop();if(NQ.left)return numAsk();fin()[day()]=1;save();box.innerHTML=`<p style="font-size:22px"><b>${NQ.ok} out of 10.</b></p><p class="soft">This round counts for your day streak.</p>`}}};
const numHtml=()=>`<h2 id="numbers" style="margin-top:32px">Numbers</h2>
<h3 style="margin-top:14px">How numbers are made</h3><ul style="max-width:66ch;padding-left:20px">
<li>Say the biggest part first and join the parts with و, pronounced <b>o</b>. 25 is <span class="fa">بیست و پنج</span> (bist-o panj). 347 is <span class="fa">سیصد و چهل و هفت</span> (sisad-o chehel-o haft).</li>
<li>From 11 to 20 each number has its own word.</li>
<li>Most hundreds are the digit plus صد (sad). Three are different: 200 <span class="fa">دویست</span> (devist), 300 <span class="fa">سیصد</span> (sisad), 500 <span class="fa">پانصد</span> (pânsad).</li>
<li>Thousands, millions and billions come after their number, with no و: <span class="fa">دو هزار</span> (do hezâr) is 2,000. 1,000 is just <span class="fa">هزار</span>, but one million is <span class="fa">یک میلیون</span> (yek milyun).</li>
<li>So 1,250,300 is <span class="fa">${numFa(1250300)}</span> (${numTr(1250300)}).</li>
<li>After a number the noun stays singular: <span class="fa">سه کتاب</span> (se ketâb), three books.</li></ul>
${numTable('0 to 20',0,20)}${numTable('Tens',30,100)}${numTable('Hundreds up to a thousand',200,1000)}${numTable('Bigger numbers',1e4,1e9)}
<h3 style="margin-top:28px">Practise</h3><p class="soft">Ten questions. Choose how far to go.</p><div class="vf" id="nm">${[[20,'0–20'],[100,'to 100'],[1000,'to 1,000'],[1e9,'to a billion']].map(([v,l])=>`<button type="button" data-max="${v}" aria-pressed="${v===NQ.max}">${l}</button>`).join('')}</div>
<div class="row" style="margin-top:12px"><button type="button" data-mode="read">Read</button><button type="button" data-mode="say">Say</button><button type="button" data-mode="hear">Listen</button></div><div id="nq" style="margin-top:16px"></div>`;
const numBind=()=>{
  $('#gonum').onclick=()=>$('#numbers').scrollIntoView({block:'start'});
  app.querySelectorAll('[data-nb]').forEach(b=>b.onclick=()=>sayBase(+b.dataset.nb));
  $('#nm').onclick=e=>{const b=e.target.closest('[data-max]');if(!b)return;NQ.max=+b.dataset.max;$('#nm').querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',z===b));$('#nq').innerHTML=''};
  app.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{numStop();NQ={max:NQ.max,mode:b.dataset.mode,left:10,ok:0};numAsk()})};
const missed=()=>Object.keys(S.c).filter(k=>S.c[k][3]>0).map(k=>({k,n:S.c[k][3],x:P[k]||RD[k]||mine(k)||T[k]||K[k]})).filter(o=>o.x).sort((a,b)=>b.n-a.n||S.c[a.k][0]-S.c[b.k][0]).slice(0,20);
const missRow=({k,n,x})=>{const times=`<span class="soft">missed ${n} ${n===1?'time':'times'}</span>`;
  if(x.ln)return`<li><span class="nop"></span><div><b>${esc(x.t)}</b>${times}</div><span></span></li>`;
  return`<li>${spk(k)}<div><b class="lat">${esc(x.nm||x.tr)}</b><span class="soft">${esc(x.s||x.it)}</span>${times}</div><span class="fa">${esc(x.fa)}</span></li>`};
const sentences=()=>[...PH,...Object.values(RD).filter(x=>!x.w)];
const found=t=>{const box=$('#sr');if(!box)return;t=t.trim();SQ=t;if(t.length<2&&!/[\u0600-\u06ff]/.test(t)){box.innerHTML='<p class="soft">Type at least two letters.</p>';return}
  const low=t.toLowerCase(),k=fold(t),all=wordlist(),w=wfind(all,low),ph=sentences().filter(x=>x.it.toLowerCase().includes(low)||x.fa.includes(t)||(k.length>1&&fold(x.tr).includes(k))),vb=vfind(t),
    gr=GR.flatMap(([,l])=>l).filter(([n,x,r])=>(n+' '+x+' '+r.flat().join(' ')).toLowerCase().includes(low));
  const head=(h,n,to,l)=>`<h2 style="margin-top:30px">${h} <span class="soft">${n.toLocaleString('en')}</span></h2>${to&&n>l?`<p><button type="button" class="txt" data-to="${to}">See all in ${h}</button></p>`:''}`;
  box.innerHTML=(w.length?head('Words',w.length,'wordlist',8)+`<ul class="list" id="sw">${w.slice(0,8).map(wrow).join('')}</ul>`:'')
    +(ph.length?head('Phrases and sentences',ph.length,'',0)+`<ul class="list">${ph.slice(0,8).map(li).join('')}</ul>${ph.length>8?'<p class="soft">The first 8 are shown. Type more to narrow them down.</p>':''}`:'')
    +(vb.length?head('Verbs',vb.length,'verbs',5)+`<div class="vt" id="sv">${vb.slice(0,5).map(z=>vrow(z[1],z[2])).join('')}</div>`:'')
    +(gr.length?head('Grammar',gr.length,'grammar',8)+gr.slice(0,8).map(([n,x,r])=>`<details class="rec"><summary>${esc(n)}</summary><p style="max-width:66ch">${esc(x)}</p>${rows(r)}</details>`).join(''):'')
    ||'<p>Nothing found. Try another word.</p>';
  const sw=$('#sw'),sv=$('#sv');if(sw)sw.onclick=e=>wclick(e,all);if(sv)vbind(sv);
  box.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{PRE=t;location.hash=b.dataset.to})};
const V={
  search(){app.innerHTML=`<div class="in"><h1>Search</h1><p class="soft" style="margin:6px 0 14px">Words, phrases, verbs and grammar. Farsi, English or Latin letters.</p><input type="search" id="sq" aria-label="Search everything" placeholder="for example: water, آب, go" autocomplete="off" autocapitalize="off" spellcheck="false"><div id="sr" aria-live="polite"></div></div>`;
    const f=$('#sq');let tm;f.value=SQ;f.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>found(f.value),200)};if(SQ)found(SQ);else f.focus();
    if(!DX)loadDict().then(()=>{if(location.hash==='#search'&&f.value)found(f.value)},()=>{})},
  progress(){const k=streak(),ids=Object.keys(S.c),m=missed(),pc=a=>a.length?Math.round(a.reduce((n,i)=>n+Math.min(4,(S.c[i]||[0])[0])/4,0)/a.length*100):0,
      n=f=>ids.filter(f).length,
      bars=[['Read and write',pc(SEQ.map(x=>x.id))],['Everyday phrases',pc(PH.map(x=>x.id))],['Level 2',pc(G.slice(0,N2).flatMap(g=>g.ids))],['Level 3',pc(G.slice(N2,N3).flatMap(g=>g.ids))],['Level 4',pc(G.slice(N3).flatMap(g=>g.ids))]];
    app.innerHTML=`<div class="in"><a href="#today">Back to Home</a><h1 style="margin-top:12px">Your progress</h1>${flame()}
      <p>${n(i=>i[0]==='l')} letters, ${n(i=>/^[rv]\d|^m:/.test(i))} words, ${n(i=>P[i]||/^[sg]\d/.test(i))} phrases and sentences practised.</p>
      <ul class="prog">${bars.map(([t,v])=>`<li><span>${t}</span><span class="soft">${v}%</span><div class="bar"><i style="width:${v}%"></i></div></li>`).join('')}</ul>
      <h2 style="margin-top:30px">What you miss most</h2>${m.length?`<div class="row" style="margin-top:12px"><button class="go" id="pm">Practise these</button></div><ul class="list">${m.map(missRow).join('')}</ul>`:'<p class="soft">Nothing yet. Mistakes from your sessions will show up here.</p>'}</div>`;
    if(m.length)$('#pm').onclick=()=>run({due:m.slice(0,12).map(o=>o.k),newR:[],newG:[],tx:-1,dg:-1,newP:[],newL:[],newC:[],dl:-1})},
  today(){const p=plan(),rd=reading(),n=p.newM.length+p.newR.length+p.due.length+p.newP.length+p.newL.length+p.newC.length+(p.dl>=0?1:0)+p.newG.length+(p.tx>=0?1:0)+(p.dg>=0?1:0),kn=PH.filter(x=>known(x.id)).length,dd=Object.keys(S.days).length;
    const bits=[p.newR.length&&`lesson ${p.lesson+1} (${R[p.lesson].t.replace(/\?$/,'')})`,p.newG.length&&`level ${p.glesson<N2?2:p.glesson<N3?3:4}, lesson ${p.glesson+1} (${G[p.glesson].t.replace(/\?$/,'')})`,p.due.length&&`${p.due.length} to review`,p.newP.length&&`${p.newP.length} ${p.newP.length===1?'new phrase':'new phrases'}`,p.newL.length&&`${p.newL.length} ${p.newL.length>1?'new characters':'new character'}`,p.newC.length&&'a piece of culture',p.newM.length&&`${p.newM.length} of your words`,p.tx>=0&&'a short text',(p.dl>=0||p.dg>=0)&&'a dialogue'].filter(Boolean);
    app.innerHTML=`<section class="hero">${WALL}<div class="in"><div class="t"><h1>${n?(dd?'Ready for today?':'Learn to read and write Farsi'):'All done for today'}</h1>${flame()}<p>${n?`${bits.join(', ').replace(/^./,c=>c.toUpperCase())}. About ${mins(p)} ${mins(p)===1?'minute':'minutes'}.`:'Your next review will show up when you need it.'}</p>${n?`<button class="go" id="s">${p.done?'Continue':'Start'}</button>`:more()?`<button class="go" id="m">${rd||kn===PH.length?'Next lesson':'More new phrases'}</button>`:''}<a class="leggi" href="#progress">Your progress</a><a class="leggi" href="#painting">Read the verses in the painting</a></div></div></section>
    <div class="in"><h2>Read and write</h2><p class="soft">Twelve lessons. Each sentence uses only letters you already know.</p><div class="units">${R.map((r,i)=>`<a href="#r${i+1}"><h3>${i+1}. ${esc(r.t)}</h3><span class="soft">${Math.round(rp(i))}%</span><span class="fa" style="font-size:24px;text-align:left">${r.l.map(n=>L[n][0]).join(' ')||esc(r.w.map(x=>x[0]).join(' '))}</span><div class="bar"><i style="width:${rp(i)}%"></i></div></a>`).join('')}</div><h2 style="margin-top:38px">Everyday phrases</h2><p class="soft">${rd?'These join your sessions once you can read. You can listen to them any time. ':''}${kn} of ${PH.length} phrases seen${dd?`, ${dd} ${dd===1?'day':'days'} of study`:''}.${canSave?'':" Warning: this browser isn't saving your progress."}</p><div class="units">${U.map((u,i)=>`<a href="#u${i+1}"><h3>${esc(u.t)}</h3><span class="soft">${Math.round(pct(i))}%</span><span class="soft">${esc(u.s)}</span><div class="bar"><i style="width:${pct(i)}%"></i></div></a>`).join('')}</div>
    <h2 id="l2" style="margin-top:38px">Level 2: build your own sentences</h2><p class="soft">Eighteen lessons towards A2: past, future, "I want to", "if", and how to link ideas. Each has a short text to read, and every other lesson has a dialogue. They join your sessions after the phrases, or as soon as you open one.</p>${tiles([['verbs','500 verbs','All their tenses, and a search']])}${gl(0,N2)}
    <h2 id="l3" style="margin-top:38px">Level 3: read real Persian</h2><p class="soft">Sixteen lessons on B1 grammar: "had gone", "it was built", "if I had known", the language of the news, and a poem by Sa'di. The texts are longer. This level follows level 2.</p>${tiles([['words','Linking words','And how words are built']])}${gl(N2,N3)}
    <h2 id="l4" style="margin-top:38px">Level 4: two kinds of Persian</h2><p class="soft">Ten lessons towards B2: the words people write and the words they say, ta'ârof, proverbs, surprise, word families, and a conversation in verse by Hafez. This level follows level 3.</p>${tiles([['words','Written and spoken','Words side by side']])}${gl(N3,G.length)}</div>`;
    const s=$('#s'),m=$('#m');if(s)s.onclick=()=>run(plan());if(m)m.onclick=()=>run(plan(1))},
  lesson(i){const r=R[i];app.innerHTML=`<div class="in"><a href="#today">Back to Home</a><h1 style="margin-top:12px">${i+1}. ${esc(r.t)}</h1><p class="note" style="margin-top:16px;max-width:66ch">${esc(r.tip)}</p><div class="row" style="margin-top:16px"><button class="go" id="ls">${r.ids.every(known)?'Practise again':'Start this lesson'}</button></div>${r.l.length?`<h2 style="margin-top:30px">Letters</h2><div class="abc three">${r.l.map(n=>`<div><span class="fa">${L[n][0]}</span><b>${esc(L[n][1])}, ${esc(L[n][2])}</b><small>${esc(L[n][3])}</small></div>`).join('')}</div>`:''}<h2 style="margin-top:30px">Words</h2><ul class="list">${r.w.map((_,k)=>li(RD[`r${i}_${k}`])).join('')}</ul><h2 style="margin-top:30px">Sentences</h2><ul class="list">${r.s.map((_,k)=>li(RD[`s${i}_${k}`])).join('')}</ul></div>`;
    $('#ls').onclick=()=>run({due:[],newG:[],tx:-1,dg:-1,newR:r.ids,newP:[],newL:[],newC:[],dl:-1})},
  level2(i){const g=G[i],all=g.ids.every(known),nw=g.ids.filter(k=>!known(k)),part=nw.length<g.ids.length&&nw.length,none={due:[],newR:[],newG:[],newP:[],newL:[],newC:[],dl:-1,tx:-1,dg:-1};
    app.innerHTML=`<div class="in"><a href="#today">Back to Home</a><h1 style="margin-top:12px">${i+1}. ${esc(g.t)}</h1><p class="soft">${esc(g.s)}</p>${reading()?'<p class="note" style="margin-top:16px;max-width:66ch">This level is written in Farsi script. Finish the twelve reading lessons first and it will be much easier.</p>':''}<div class="row" style="margin-top:16px"><button class="go" id="ls">${all?'Practise again':part?'Continue this lesson':'Start this lesson'}</button></div>
    <h2 style="margin-top:30px">How it works</h2><p style="margin-top:8px;max-width:66ch">${esc(g.p)}</p>${tab(g)}
    <h2 style="margin-top:30px">Words</h2><ul class="list">${g.w.map((_,k)=>li(RD[`v${i}_${k}`])).join('')}</ul><h2 style="margin-top:30px">Sentences</h2><ul class="list">${g.q.map((_,k)=>li(RD[`g${i}_${k}`])).join('')}</ul>
    <h2 style="margin-top:30px">Read: ${esc(g.x[0])}</h2>${txt(TX[i])}<div class="row" style="margin-top:14px"><button id="sh">Show the translation</button><button id="tq">Read and answer 3 questions</button></div>${DG[i]?`<h2 style="margin-top:30px">Dialogue: ${esc(DG[i].t)}</h2><p class="soft">In spoken Farsi, the way people really talk.</p><button id="dl" style="margin-top:12px">Try the dialogue</button>`:''}</div>`;
    $('#ls').onclick=()=>run({...none,newG:all?g.ids:nw});$('#sh').onclick=e=>{e.target.textContent=$('.txt5').classList.toggle('on')?'Hide the translation':'Show the translation'};$('#tq').onclick=()=>run({...none,tx:i});if(DG[i])$('#dl').onclick=()=>run({...none,dg:i})},
  verbs(){app.innerHTML=`<div class="in"><a href="#today">Back to Home</a><h1 style="margin-top:12px">${VT.length} verbs, conjugated</h1><p class="soft" style="max-width:66ch;margin:8px 0 16px">Search in English or Farsi. Any form works: go, raftan, miravam, می‌روم. Tap a verb to see all its tenses.</p>
    <input type="search" id="q" aria-label="Search for a verb" placeholder="for example: go, miravam, رفتن" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="vf" role="group" aria-label="Which verbs to show">${[['top',`Most used (${VTOP})`],['irr',`Irregular (${VT.filter(virr).length})`],['all',`All (${VT.length})`]].map(([k,t])=>`<button data-k="${k}">${t}</button>`).join('')}</div><p class="soft" id="vn" role="status"></p><div class="vh" aria-hidden="true"><span>English</span><span>Infinitive</span><span>I do</span><span>I did</span></div><div class="vt" id="r"></div></div>`;
    let k='top';const f=$('#q'),r=$('#r'),d=()=>{const t=f.value.trim();let m;if(t)m=vfind(t);else m=VT.map((v,i)=>[0,i]).filter(([,i])=>k==='all'||(k==='top'?i<VTOP:virr(VT[i])));
      document.querySelectorAll('.vf button').forEach(b=>b.setAttribute('aria-pressed',!t&&b.dataset.k===k));
      $('#vn').textContent=t?(m.length?`${m.length} ${m.length===1?'verb':'verbs'} found among all ${VT.length}`:'No verbs found. Try a single word, for example: eat.'):k==='irr'?'With these the present stem has to be memorised. The past is always regular.':k==='top'?'The ones you will meet most often, the most useful first.':'';
      $('.vh').hidden=!m.length;r.innerHTML=m.map(z=>vrow(z[1],z[2])).join('')};
    f.oninput=d;document.querySelectorAll('.vf button').forEach(b=>b.onclick=()=>{k=b.dataset.k;f.value='';d()});
    vbind(r);d()},
  words(){app.innerHTML=`<div class="in"><a href="#today">Back to Home</a><h1 style="margin-top:12px">Linking words and word building</h1><p class="soft" style="max-width:66ch;margin:8px 0 6px">A reference for longer texts. You don't have to memorise it: come back when you meet one of these.</p>${WB.map(([t,rows])=>`<h2 style="margin-top:30px">${esc(t)}</h2><div class="vbs"><table class="tab">${rows.map(v=>`<tr><td>${esc(v[2])}</td><td><span class="fa">${v[0]}</span><b class="lat">${esc(v[1])}</b></td><td>${v[3]?`<span class="fa">${v[3]}</span><b class="lat">${esc(v[4])}</b><small>${esc(v[5])}</small>`:''}</td></tr>`).join('')}</table></div>`).join('')}</div>`},
  unit(i){const u=U[i];app.innerHTML=`<div class="in"><a href="#today">Back to Home</a><h1 style="margin-top:12px">${esc(u.t)}</h1><p class="soft">${esc(u.s)}</p><div class="row" style="margin-top:16px"><button id="dl">Try the dialogue</button></div><ul class="list">${u.f.map((_,k)=>li(P[`u${i}_${k}`])).join('')}</ul></div>`;
    $('#dl').onclick=()=>run({due:[],newR:[],newG:[],tx:-1,dg:-1,newP:[],newL:[],newC:[],dl:i})},
  phrases(){app.innerHTML=`<div class="in">${tabs('phrases')}<p class="soft" style="margin:6px 0 16px">Search in English or Farsi. Accents don't matter.</p><input type="search" id="q" aria-label="Search for a phrase" placeholder="for example: how much">${tiles([['verbs','500 verbs','Every tense, with a search'],['voices','1,000 sentences','Read by people'],['listen','Native speakers','Recordings from a university course']])}<div id="r"></div></div>`;
    const f=$('#q'),d=()=>{const t=f.value.trim().toLowerCase(),k=fold(t);const h=U.map((u,i)=>{const m=PH.filter(x=>x.u===i&&(!t||x.it.toLowerCase().includes(t)||x.fa.includes(t)||(k&&fold(x.tr).includes(k))));return m.length?`<h2 style="margin-top:28px">${esc(u.t)}</h2><ul class="list">${m.map(li).join('')}</ul>`:''}).join('')+(t?(a=>a.length?`<h2 style="margin-top:28px">Reading lessons and levels 2 to 4</h2><ul class="list">${a.map(li).join('')}</ul>`:'')(Object.values(RD).filter(x=>x.it.toLowerCase().includes(t)||x.fa.includes(t)||(k&&fold(x.tr).includes(k)))):'');$('#r').innerHTML=h||'<p style="margin-top:20px">No phrases found. Try a single word.</p>'};f.oninput=d;d()},
  alphabet(){app.innerHTML=`<div class="in">${tabs('alphabet')}<p class="soft">Farsi reads from right to left. Tap a letter to see it in words and to practise writing it.</p><div class="units cards"><button type="button" class="tile2" id="gonum"><h3>Numbers</h3><span class="soft">Up to a billion, with audio and exercises</span></button></div><div id="ld"></div><div class="abc">${TR.filter(x=>!x.num).map(l=>`<button data-l="${l.i}" class="${known(l.id)?'':'new'}"><span class="fa">${l.fa}</span><small>${esc(l.s)}</small></button>`).join('')}</div><p class="soft" style="margin-top:14px">Characters you haven't met in a session yet are in grey.</p>${numHtml()}</div>`;numBind();
    $('.abc').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const l=T['l'+b.dataset.l];$('#ld').innerHTML=`<div class="card" style="margin-top:16px"><div class="fa" style="font-size:44px">${forms(l)}</div><b>${esc(l.nm)}, ${esc(l.s)}</b><span>${esc(l.n)}</span>${NT.L[l.i]!==undefined?`<p style="margin:4px 0 0"><b>The sound, from a native speaker</b> ${pkurl('r:'+NT.L[l.i])?'':'<small class="soft">(needs internet)</small>'}</p><audio controls preload="none" src="${esc(pkurl('r:'+NT.L[l.i])||nurl(NT.L[l.i]))}" style="width:100%"></audio>`:''}<p style="margin:8px 0 0"><b>Practise writing it</b></p><div id="lp"></div><div class="row" style="justify-content:center"><button id="pc">Clear</button><button id="pk2">Check</button><button id="pg">Without the guide</button></div><p id="pm" role="status"></p><div class="gl">${l.w.map((w,j)=>`<span class="row">${spk(`w${l.i}_${j}`)}<span style="padding:0"><b class="fa" style="font-size:24px">${w[0]}</b>${esc(w[1])}, ${esc(w[2])}</span></span>`).join('')}</div></div>`;const p=pad(l.fa,false,true);let g=true;$('#lp').append(p.c);$('#pc').onclick=()=>{p.clear();$('#pm').textContent=''};
      $('#pk2').onclick=()=>{if(p.empty){$('#pm').textContent='Write the letter first.';return}const r=p.test();$('#pm').textContent=r.ok?'Nicely written.':r.miss?'A piece is missing. Check the dots too.':r.out?'Stay closer to the shape.':'Follow the whole shape, right to the end.'};
      $('#pg').onclick=()=>{g=!g;p.guide(g);p.clear();$('#pm').textContent='';$('#pg').textContent=g?'Without the guide':'Show the guide'};
      $('#ld').scrollIntoView({block:'start'})}},
  register(){const cell=([f,l])=>`<span class="fa">${esc(f)}</span><b class="lat">${esc(l)}</b>`;app.innerHTML=`<div class="in">${tabs('register')}<p class="soft" style="max-width:66ch">Farsi changes in two different ways. <b>Written or spoken</b> is about how words sound and which ones you pick. <b>Polite or familiar</b> is about who you are talking to. You can speak in the spoken way and still be polite: حالتون چطوره؟ (hâletun chetore?).</p>${RG.map(([t,x,h,r])=>`<h2 style="margin-top:30px">${esc(t)}</h2><p style="max-width:66ch;margin-top:6px">${esc(x)}</p><div class="vbs"><table class="tab"><tr>${h.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${r.map(([e,a,b])=>`<tr><td>${esc(e)}</td><td>${cell(a)}</td><td>${cell(b)}</td></tr>`).join('')}</table></div>`).join('')}<h2 style="margin-top:30px">Ta'ârof</h2><p style="max-width:66ch;margin-top:6px">Ta'ârof is the Iranian ritual of courtesy. Offers are often refused once or twice before they are accepted, so offer again, and don't take the first “no” as final. When it is offered to you, a polite refusal comes first.</p>${rows(TRF)}<h2 style="margin-top:30px">Go further</h2><p style="max-width:66ch;margin-top:6px">In <a href="#grammar">Grammar</a>, search for “Polite conversation” or “Spoken and written”. <a href="#words">Linking words and word building</a> has longer tables. Level 4 on <a href="#today">Home</a> has lessons on both.</p></div>`},
  names(){const row=([fa,tr,en,a])=>`<li><button type="button" class="ply nat" ${a.includes(':')?`data-v="${esc(a)}"`:`data-play="${a}"`} aria-label="Listen: ${esc(tr)} (native speaker)">${ICO}</button><div><b class="lat">${esc(tr)}</b><span class="soft">${esc(en)}</span></div><span class="fa">${esc(fa)}</span></li>`,
      link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`,lic={'CC0':'https://creativecommons.org/publicdomain/zero/1.0/','CC BY-SA 3.0':'https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/'};
    app.innerHTML=`<div class="in">${tabs('names')}<p class="soft" style="max-width:66ch">Fifty common first names, each said by a person. To give your name, say <span class="fa">اسم من سارا است</span> <b class="lat">(esm-e man Sârâ ast)</b>: my name is Sara.</p><p id="nmsg" class="soft" role="status"></p><h2 style="margin-top:24px">Women</h2><ul class="list">${PN.n.W.map(row).join('')}</ul><h2 style="margin-top:30px">Men</h2><ul class="list">${PN.n.M.map(row).join('')}</ul>
    <details class="rec" style="margin-top:24px"><summary>Who recorded these names</summary><p class="soft" style="max-width:66ch">Recordings from ${link('https://commonvoice.mozilla.org','Mozilla Common Voice')} (CC0, public domain) and from Wikimedia Commons. The Commons ones: ${PN.c.map(([n,f,who,l,cut])=>`${link('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f),esc(n))}, ${esc(who)}, ${link(lic[l],l)}${cut?' (first name cut from a full name, shared under the same licence)':''}`).join('; ')}. Silence was trimmed and the volume levelled in the ones saved in the app.</p></details></div>`;
    app.querySelector('.in').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;nstop();au.pause();cm.pause();$('#nmsg').textContent=navigator.onLine===false?'Some names need the internet, unless you save the recordings (More, Word recordings).':'';playRec(b.dataset.v)}},
  writing(){app.innerHTML=`<div class="in">${tabs('writing')}<p class="soft">How Farsi is written, one rule at a time.</p>${WR.map(([t,x,r])=>`<h2 style="margin-top:30px">${esc(t)}</h2><p style="max-width:66ch;margin-top:6px">${esc(x)}</p>${rows(r)}`).join('')}</div>`},
  wordlist(){if(!DX&&!V.noDict){loadDict().then(()=>{if(location.hash==='#wordlist'){const t=$('#q')?.value;V.wordlist();if(t){$('#q').value=t;$('#q').oninput()}}},()=>{V.noDict=1;if(location.hash==='#wordlist'){V.wordlist();V.noDict=0}})}
    const all=wordlist(),first=[...'آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی'];let n=100,letter='',my=false;
    const myCount=()=>{$('#myf').textContent=`My words (${Object.keys(S.mw).length})`;$('#myf').setAttribute('aria-pressed',my)};
    app.innerHTML=`<div class="in">${tabs('wordlist')}<input type="search" id="q" aria-label="Search for a word" placeholder="Search: water, آب, âb"><p class="myf"><button type="button" id="myf" aria-pressed="false"></button></p><div class="vf" id="fl" role="group" aria-label="First letter" style="direction:rtl">${first.map(c=>`<button data-c="${c}" aria-pressed="false" class="fa">${c}</button>`).join('')}</div><p id="wc" class="soft" role="status"></p><ul class="list" id="r"></ul><button id="mo" hidden>Show more</button><p class="soft" style="margin-top:26px">${all.length.toLocaleString('en')} words and word forms. Search in Farsi, English or Latin letters. Words you add with "Add to my words" come into your daily sessions.</p>${DX?'<p class="soft" style="font-size:15px">The words of the lessons, plus the Persian entries of <a href="https://en.wiktionary.org/wiki/Category:Persian_lemmas" target="_blank" rel="noopener">Wiktionary</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>), extracted with Wiktextract (kaikki.org) and shortened; some are Persian translations listed under English words. Lesson words come first in search results. A green dot on a button of a dictionary word means a recording of a person from <a href="https://commons.wikimedia.org/wiki/Category:Persian_pronunciation" target="_blank" rel="noopener">Wikimedia Commons</a> (free licences; the speaker is named in the file there). It needs the internet, unless you <a href="#more">save the recordings on this device</a>.</p>':`<p class="soft">${V.noDict?'The large dictionary could not be loaded. Open this page once with internet.':'Loading the large dictionary…'}</p>`}</div>`;
    const q=$('#q'),
    d=()=>{const t=q.value.trim().toLowerCase();let h;myCount();
      if(my){h=Object.entries(S.mw).map(([k,w])=>({sk:k,f:w[0],l:w[1],e:w[2].split('; '),id:w[3]&&!w[3].includes(':')?w[3]:'',v:w[3].includes(':')?w[3]:''})).filter(w=>!t||w.f.includes(t)||w.e[0].toLowerCase().includes(t)||fold(w.l).includes(fold(t)||'§'))}
      else if(!t)h=all.filter(w=>!letter||w.f[0]===letter);
      else h=wfind(all,t);
      $('#wc').textContent=(t||letter)&&!my?`${h.length.toLocaleString('en')} found`:'';
      $('#r').innerHTML=h.slice(0,n).map(wrow).join('')||`<li>${my?'No saved words yet. Find a word and tap "Add to my words".':'No word found.'}</li>`;$('#mo').hidden=h.length<=n};
    q.oninput=()=>{n=100;letter='';$('#fl').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));d()};
    $('#fl').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;letter=letter===b.dataset.c?'':b.dataset.c;q.value='';n=100;$('#fl').querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',z.dataset.c===letter));d()};
    $('#mo').onclick=()=>{n+=200;d()};
    $('#myf').onclick=()=>{my=!my;n=100;d()};
    $('#r').onclick=e=>wclick(e,all,myCount);d()},
  voices(){if(!SV){app.innerHTML=`<div class="in"><a href="#phrases">Back to Phrases</a><h1 style="margin-top:12px">Sentences read by people</h1><p class="soft" role="status">Loading…</p></div>`;loadSent().then(()=>{if(location.hash==='#voices')V.voices()},()=>{const p=app.querySelector('[role=status]');if(p)p.textContent='The sentences could not be loaded. Open this page once with internet.'});return}
    let lv=1,n=40;
    app.innerHTML=`<div class="in"><a href="#phrases">Back to Phrases</a><h1 style="margin-top:12px">Sentences read by people</h1><p class="soft" style="max-width:66ch;margin:8px 0 14px">Listen first, try to read, then check the English. These are everyday recordings by volunteers, with their mistakes and accents. There are no Latin letters here.</p><input type="search" id="q" aria-label="Search the sentences" placeholder="Search in English or Farsi"><div class="vf" id="lv" role="group" aria-label="Difficulty">${[[1,'Easy'],[2,'Medium'],[3,'Harder']].map(([k,t])=>`<button data-k="${k}">${t} (${SV.s.filter(x=>x[2]===k).length})</button>`).join('')}</div><p><button id="hen" aria-pressed="false">Hide the English</button></p><p id="vs" class="soft" role="status">The recordings (11 MB) are downloaded the first time you play one, then they also work without internet.</p><ul class="list" id="r"></ul><button id="mo">Show more</button><p class="soft" style="margin-top:22px;font-size:15px">Voices: <a href="https://commonvoice.mozilla.org" target="_blank" rel="noopener">Mozilla Common Voice</a> (CC0, public domain). English: <a href="https://github.com/facebookresearch/covost" target="_blank" rel="noopener">CoVoST 2</a> (CC0). Some translations are loose.</p></div>`;
    const q=$('#q'),r=$('#r'),hen=$('#hen');let hide=false;
    const d=()=>{const t=q.value.trim().toLowerCase(),h=SV.s.map((x,i)=>[x,i]).filter(([x])=>t?x[1].toLowerCase().includes(t)||x[0].includes(t):x[2]===lv);
      document.querySelectorAll('#lv button').forEach(b=>b.setAttribute('aria-pressed',!t&&+b.dataset.k===lv));
      r.innerHTML=h.slice(0,n).map(([x,i])=>`<li><button type="button" class="ply nat" data-i="${i}" aria-label="Play">${ICO}</button><div><span class="fa" dir="rtl" lang="fa" style="display:block;font-size:25px;text-align:right">${esc(x[0])}</span><span class="soft en"${hide?' hidden':''}>${esc(x[1])}</span></div></li>`).join('')||'<li>No sentence found.</li>';$('#mo').hidden=h.length<=n};
    q.oninput=()=>{n=40;d()};
    $('#lv').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;lv=+b.dataset.k;q.value='';n=40;d()};
    hen.onclick=()=>{hide=!hide;hen.textContent=hide?'Show the English':'Hide the English';hen.setAttribute('aria-pressed',hide);r.querySelectorAll('.en').forEach(z=>z.hidden=hide)};
    $('#mo').onclick=()=>{n+=40;d()};
    r.onclick=async e=>{const b=e.target.closest('[data-i]');if(!b)return;const x=SV.s[+b.dataset.i],m=$('#vs');nstop();au.pause();if(!SB)m.textContent='Downloading the recordings…';
      try{cm.onerror=null;cm.src=await sentUrl(x[3],x[4]);m.textContent='';await cm.play().catch(()=>{})}catch(z){m.textContent="The recordings can't be reached. Open this page once with internet."}};
    d()},
  grammar(){app.innerHTML=`<div class="in"><h1>Grammar</h1><p class="soft" style="max-width:66ch;margin:6px 0 4px">The rules by topic. Open one to see it with examples.</p>${tiles([['verbs','500 verbs','Conjugated in every tense'],['words','Linking words','And how words are built']])}<input type="search" id="gq" aria-label="Search the grammar" placeholder="for example: plural, râ, if">${GR.map(([h,t])=>`<section><h2 style="margin-top:28px">${esc(h)}</h2>${t.map(([n,x,r,ls])=>`<details class="rec"><summary>${esc(n)}</summary><p style="max-width:66ch">${esc(x)}</p>${rows(r)}${ls.length?`<p class="soft" style="margin:8px 0">Practise: ${ls.filter(i=>G[i-1]).map(i=>`<a href="#g${i}">lesson ${i}, ${esc(G[i-1].t)}</a>`).join(' · ')}</p>`:''}</details>`).join('')}</section>`).join('')}<p id="gn" hidden>Nothing found. Try another word.</p></div>`;
    $('#gq').oninput=e=>{const t=e.target.value.trim().toLowerCase();let n=0;app.querySelectorAll('section').forEach(sec=>{let m=0;sec.querySelectorAll('details').forEach(d=>{const ok=!t||d.textContent.toLowerCase().includes(t);d.hidden=!ok;if(ok)m++});sec.hidden=!m;n+=m});$('#gn').hidden=!!n}},
  listen(){const by={};NT.R.forEach(([v,u,k,f])=>((by[v+'|'+u]??={})[k]??=[]).push(f));
    app.innerHTML=`<div class="in"><a href="#phrases">Back to Phrases</a><h1 style="margin-top:12px">Listen to native speakers</h1><p class="soft" style="max-width:66ch;margin:8px 0 14px">${NT.R.length} recordings made for the free textbook <i>Persian of Iran Today</i>, University of Texas at Austin. ${PK?'They are saved on this device, so they also play without internet.':"They play from the university's site, so you need the internet."} ${PK&&Object.keys(PK.T).length?'Conversations and readings also show their text while they play, with English if you want it.':''} The texts and their English meanings are in the book: <a href="${UT}" target="_blank" rel="noopener">open the book's page</a>.</p><p style="max-width:66ch;margin-bottom:18px">Start with the conversations of Unit 1: listen twice without reading, then follow the text.</p><div id="np" class="card" hidden><b id="nt"></b><audio id="nx" controls preload="none" style="width:100%"></audio><div id="ntx" lang="fa" dir="rtl"></div></div>${Object.entries(by).map(([k,g],i)=>{const[v,u]=k.split('|');return`<details class="rec" ${i?'':'open'}><summary>${v==='1'?'Book 1':'Book 2'}, unit ${u}</summary>${Object.entries(g).map(([n,f])=>`<h3>${n}</h3><div class="vf">${f.map((x,j)=>`<button data-f="${x}" data-n="${v==='1'?'Book 1':'Book 2'}, unit ${u}: ${n.toLowerCase()} ${j+1}" aria-label="${n} ${j+1}">${j+1}</button>`).join('')}</div>`).join('')}</details>`}).join('')}</div>`;
    const x=$('#nx');app.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{nstop();au.pause();$('#np').hidden=false;$('#nt').textContent=b.dataset.n;x.src=pkurl('r:'+b.dataset.f)||nurl(b.dataset.f);const L=PK?.T[b.dataset.f]||[],box=$('#ntx');
      box.innerHTML=L.length?`<p class="soft" lang="en" dir="ltr">Automatic transcript, so expect mistakes. Tap a line to hear it again.</p>`+(L.some(l=>l[2])?`<button type="button" id="ten" lang="en" dir="ltr" aria-pressed="${S.en===1}">${S.en===1?'Hide English':'Show English'}</button>`:'')+L.map(([t,w,en])=>`<button type="button" class="tl" data-t="${+t}"><span class="fa">${esc(w)}</span>${en?`<span class="en" lang="en" dir="ltr"${S.en===1?'':' hidden'}>${esc(en)}</span>`:''}</button>`).join(''):'';
      const ten=box.querySelector('#ten');if(ten)ten.onclick=()=>{S.en===1?delete S.en:S.en=1;save();ten.textContent=S.en===1?'Hide English':'Show English';ten.setAttribute('aria-pressed',S.en===1);box.querySelectorAll('.en').forEach(z=>z.hidden=S.en!==1)};
      const ls=[...box.querySelectorAll('.tl')];ls.forEach(l=>l.onclick=()=>{x.currentTime=+l.dataset.t;x.play().catch(()=>{})});
      x.ontimeupdate=()=>{let c;for(const l of ls)if(x.currentTime>=+l.dataset.t-.1)c=l;if(c&&c.getAttribute('aria-current')!=='true')box.scrollTop=c.offsetTop-box.offsetTop-40;ls.forEach(l=>l.setAttribute('aria-current',l===c))};
      box.scrollTop=0;if(L.length)$('#np').scrollIntoView({block:'start'});x.play().catch(()=>{});app.querySelectorAll('[data-f]').forEach(z=>z.setAttribute('aria-pressed',z===b))});
    x.onerror=()=>{$('#nt').textContent="This recording can't be reached. Check your internet connection and try again."}},
  painting(){const t=n=>VERSI.slice(n,n+2).map(v=>`<p>${v.map(e=>esc(e[2])).join(' ')}</p>`).join('');
    app.innerHTML=`<div class="in"><a href="#today">Back to Home</a><h1 style="margin-top:12px">Zâl rescued by the Simurgh</h1><p class="soft" style="max-width:62ch;margin:8px 0 18px">Zâl is born with white hair, and his father abandons him on the mountain. The Simurgh finds him and carries him to its nest.</p><div class="mini"><figure><div class="qd"><img src="${im('mini')}" alt="Persian miniature: the Simurgh flying to its nest on the rock with Zâl in its claws"><div class="cart su">${t(0)}</div><div class="cart giu">${t(2)}</div></div><button id="tr" aria-pressed="true">Show the original writing</button></figure>
      <div><h2>The verses, one by one</h2><ol class="versi">${VERSI.map(v=>`<li>${v.map(e=>`<span class="fa">${e[0]}</span><b class="lat">${esc(e[1])}</b><span>${esc(e[2])}</span>`).join('')}</li>`).join('')}</ol><p class="note">This is literary Persian from a thousand years ago. It helps you follow the scene, but it isn't how people talk today. The words <b>simorgh</b>, <b>kuh</b> (mountain) and <b>sang</b> (stone) are still in use.</p><p class="soft" style="margin-top:14px;font-size:15px">Miniature attributed to Sâdeqi Beg, from the Shâhnâme of Shâh Abbâs I, around the 1590s. Chester Beatty Library, Dublin. Public domain, via <a href="https://commons.wikimedia.org/wiki/File:Zal_Rescued_by_the_Simurgh.jpg" target="_blank" rel="noopener">Wikimedia Commons</a>, cropped.</p></div></div></div>`;
    $('#tr').onclick=e=>{const o=$('.qd').classList.toggle('orig');e.target.textContent=o?'Show the translation':'Show the original writing';e.target.setAttribute('aria-pressed',!o)}},
  culture(){app.innerHTML=`<div class="in">${ban('siyavush')}<h1>Culture in Farsi</h1><p class="soft" style="max-width:60ch;margin-top:6px">Sayings, festivals and legends. Each day's session brings a new one, but you can read them any time.</p>${tiles([['painting','The Simurgh painting','Read the verses in it']])}<h2 style="margin-top:26px">Library</h2><p class="soft" style="max-width:60ch;margin-top:4px">Short articles in English with words in Farsi, to read whenever you like.</p><div class="units">${LIB.map(([id,t,c])=>`<a href="#lib-${id}"><h3>${esc(t)}</h3><span class="soft">${c.length} articles</span></a>`).join('')}</div><h2 style="margin-top:34px">In Farsi</h2>${KU.map(c=>`<div class="sec"><span class="soft">${esc(c.k)}</span><h2 style="margin-bottom:10px">${esc(c.t)}</h2>${cul(c)}</div>`).join('')}</div>`},
  library(id){const [,title,cards]=LIB.find(p=>p[0]===id);
    app.innerHTML=`<div class="in"><a href="#culture">Back to Culture</a><h1 style="margin-top:12px">${esc(title)}</h1>${cards.map(c=>`<details class="rec art"><summary>${esc(c.t)}</summary>${c.img?`<figure><img src="${im('k_'+c.img)}" alt="${esc(LIB_IMG[c.img][1])}" loading="lazy"><figcaption class="soft">${esc(LIB_IMG[c.img][1])}. <a href="https://www.metmuseum.org/art/collection/search/${LIB_IMG[c.img][0]}" target="_blank" rel="noopener">The Metropolitan Museum of Art</a>, public domain.</figcaption></figure>`:''}<p>${esc(c.x)}</p>${c.v?`<div class="poem"><p class="soft">${esc(c.by)}</p>${c.v.map(([f,e])=>`<div><span class="fa" lang="fa" dir="rtl">${esc(f)}</span><span>${esc(e)}</span></div>`).join('')}<p class="soft">English translation made for this app. ${esc(c.chk)}</p></div>`:''}<div class="ex">${c.k.map(([f,l,e])=>`<div><span class="fa">${esc(f)}</span><b class="lat">${esc(l)}</b><span class="soft">${esc(e)}</span></div>`).join('')}</div><p class="soft src">${c.src?'To read more: '+esc(c.src)+'.':'A general introduction, not taken from a particular book.'}</p></details>`).join('')}</div>`},
  more(msg=''){app.innerHTML=`<div class="in"><h1>More</h1>${tiles([['progress','Your progress','Days, lessons and what you miss']])}
    <div class="sec"><h2>Latin letters</h2><p style="max-width:62ch;margin:8px 0 14px">Hide them in lists and readings to train your eye on Farsi. Tap a hidden one to see it.</p><button type="button" id="hlm">${S.hl?'Show the Latin letters':'Hide the Latin letters'}</button></div>
    <div class="sec" style="border:0;margin-top:0"><h2>Pace</h2><div class="row" style="margin-top:14px"><label style="flex:1 1 220px">Minutes a day<select id="mn">${[5,10,15].map(m=>`<option ${m===S.min?'selected':''}>${m}</option>`).join('')}</select></label></div><p style="max-width:62ch;margin:20px 0 12px">${S.skip?'The reading lessons are switched off, so your sessions use everyday phrases.':'The app teaches reading and writing first. If you already know the alphabet, go straight to the everyday phrases.'}</p><button id="sk">${S.skip?'Bring back the reading lessons':'I can already read Farsi'}</button></div>
    <div class="sec"><h2>Voices</h2><p style="max-width:62ch;margin:8px 0 14px">${Object.keys(NT.N).length} cards are spoken by native speakers, from recordings of the University of Texas. Their speaker button has a green dot. ${PK?'They are saved on this device and work without internet. For everything else you hear a synthetic voice.':'They need the internet: without it, and for everything else, you hear a synthetic voice.'}</p><button id="vo" aria-pressed="${S.nat!==0}">${S.nat!==0?'Use only the synthetic voice':'Use native speakers when possible'}</button><div style="margin-top:14px;max-width:62ch">${PK?`<p><b>Recordings saved on this device</b> (${Math.round(PK.blob.size/1e6)} MB).</p><button id="pkd" style="margin-top:8px">Remove them from this device</button>`:`<p>Have your own copy of the recordings, the file <b>farsi-voices.pack</b>? Load it once on each device and they work without internet.</p><label for="pk" style="display:block;margin-top:8px"><b>Choose the voices file</b></label><input id="pk" type="file" style="margin-top:6px;max-width:100%">`}<p id="pkm" role="status"></p></div><p style="margin-top:14px"><a href="#listen"><b>Listen to native speakers: conversations, words and readings</b></a></p></div>
    <div class="sec" id="rsec"><h2>Word recordings</h2><p style="max-width:62ch;margin:8px 0 14px">Some dictionary words have a recording of a person, from Wikimedia Commons. Save them on this device to hear them without internet: about 45 MB. It can take half an hour or more, keep this page open. If it stops, press the button again and it carries on. Use Wi-Fi.</p><div class="row"><button id="rd">Save the recordings</button><button id="rx" hidden>Delete the saved recordings</button></div><p id="rm" role="status" class="soft" style="margin-top:10px"></p><details style="margin-top:10px"><summary>Who recorded them, and licences</summary><p class="soft" style="max-width:66ch">${CREDITS}</p></details></div>
    <div class="sec"><h2>Move your progress to another device</h2><p style="max-width:62ch;margin:8px 0 14px">Your progress is stored only on this device. Copy the code, send it to the other device and paste it into the box below. Progress is merged, not overwritten.</p><button id="cp">Copy the code</button><label style="display:block;margin-top:16px">Code from another device<textarea id="cd" rows="3"></textarea></label><button id="im" style="margin-top:10px">Merge progress</button><p id="ms" role="status" style="margin-top:10px;font-weight:800">${esc(msg)}</p></div>
    <div class="sec"><h2>How to read the Latin letters</h2><p style="max-width:66ch;margin-top:8px"><b>â</b> is dark and open, like the a in "father". <b>a</b> is like the a in "cat". <b>e</b> is as in "bed", <b>i</b> is ee as in "see", <b>o</b> is short and rounded, <b>u</b> is oo as in "moon". <b>sh</b>, <b>ch</b> and <b>j</b> are as in "shoe", "cheese" and "jam". <b>zh</b> is the s in "pleasure". <b>kh</b> is raspy, like the ch in Scottish "loch". <b>gh</b> is like a French r, at the back of the throat. <b>g</b> is always as in "go", <b>h</b> is always pronounced, and <b>'</b> is a small catch, as in "uh-oh".</p><p style="max-width:66ch;margin-top:10px">The voices are synthetic, which is fine for review. For real intonation, listen to native speakers too.</p></div>
    <div class="sec"><h2>Sites that teach Farsi</h2><ul class="sites">${SITES.map(s=>`<li><h3><a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a></h3>${s[2]}</li>`).join('')}</ul></div>
    <div class="sec"><h2>Start over</h2><p style="margin:8px 0 12px">This deletes all progress on this device.</p><div id="rz"><button id="rs">Delete progress</button></div></div></div>`;
    recPanel();$('#sk').onclick=()=>{S.skip?delete S.skip:S.skip=1;save();V.more()};
    if($('#pk'))$('#pk').onchange=async e=>{const f=e.target.files[0];if(!f)return;const m=$('#pkm');m.textContent='Saving the recordings…';
      try{const p=await pkread(f);await pkdb('readwrite',o=>o.put(f,'pack'));pkuse(await pkread(await pkdb('readonly',o=>o.get('pack'))));navigator.storage?.persist?.();if(location.hash==='#more'){V.more();$('#pkm').textContent='Done. The recordings are on this device.'}}
      catch(x){m.textContent=['type','short'].includes(x.message)?'This is not the complete voices file.':'This device could not save the file. Check the free space, or leave private browsing.'}};
    if($('#pkd'))$('#pkd').onclick=async()=>{await pkdb('readwrite',o=>o.delete('pack'));pkuse(null);V.more()};
    $('#hlm').onclick=()=>{setLat(!S.hl);V.more();$('#hlm').focus()};
    $('#mn').onchange=e=>{S.min=+e.target.value;save()};$('#vo').onclick=()=>{S.nat=S.nat===0?1:0;save();V.more();$('#vo').focus()};
    $('#cp').onclick=async()=>{const c=btoa(JSON.stringify(S).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')));try{await navigator.clipboard.writeText(c);$('#ms').textContent='Code copied.'}catch(e){$('#cd').value=c;$('#cd').select();$('#ms').textContent='Copy the code from the box above.'}};
    $('#im').onclick=()=>{try{const o=clean(JSON.parse(atob($('#cd').value.replace(/\s/g,''))));let n=0;
        for(const k in o.mw)if(!Object.hasOwn(S.mw,k)){S.mw[k]=o.mw[k];n++}
        for(const k in o.c)if(!S.c[k]||o.c[k][2]>S.c[k][2]){S.c[k]=o.c[k];n++}
        fin();for(const k in o.days)S.days[k]=Math.max(S.days[k]||0,o.days[k]);Object.assign(S.f,o.f||o.days&&Object.fromEntries(Object.keys(o.days).map(k=>[k,1])));Object.assign(S.dlg,o.dlg);if(o.skip)S.skip=1;save();$('#cd').value='';$('#ms').textContent=n?`Done: ${n} ${n===1?'item':'items'} updated.`:'Already up to date.'}
      catch(e){$('#ms').textContent="The code isn't complete. Copy the whole thing again."}};
    $('#rs').onclick=()=>{$('#rz').innerHTML='<div class="row"><button class="go" id="ry">Yes, delete everything</button><button id="rn">Cancel</button></div>';$('#rn').onclick=()=>V.more();$('#ry').onclick=()=>{S={v:1,c:{},days:{},dlg:{},mw:{},min:S.min};save();V.more('Progress deleted.')}}}
};
const SITES=[
["Chai and Conversation","https://chaiandconversation.com/courses/speak-persian","Podcast and 15-20 minute lessons on spoken Farsi, with reading and writing in a separate course. The idea of starting from phrases with the alphabet alongside comes from here."],
["Mango Languages","https://www.mangolanguages.com/available-languages/farsi","Phrases broken down word by word, and your voice compared with a model voice. You'll find both here too."],
["Pimsleur","https://www.pimsleur.com/learn-farsi","Audio only: it asks you to recall and say a phrase at growing intervals. It inspired the \"Say it out loud\" exercise."],
["Clozemaster","https://www.clozemaster.com/blog/persian-farsi-duolingo/","Words learned inside whole sentences. Better from intermediate level."],
["Persian Online, University of Texas","https://sites.la.utexas.edu/persian_online_resources/","Free grammar with audio, including how written and spoken Farsi differ. Look here when a rule makes you curious."]];
const route=()=>{if(document.body.classList.contains('busy')&&$('.ses')&&location.hash==='#today'&&!$('#hm')){return}
  document.body.classList.remove('busy');const h=location.hash.slice(1)||'today',m=h.match(/^u(\d+)$/),m2=h.match(/^r(\d+)$/),m3=h.match(/^g(\d+)$/),ml=h.match(/^lib-(\w+)$/);if(ml&&LIB.some(p=>p[0]===ml[1])){document.querySelectorAll('#nav a').forEach(a=>a.getAttribute('href')==='#culture'?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));V.library(ml[1]);scrollTo(0,0);return}
  const k=m&&U[m[1]-1]?'today':V[h]&&!['unit','lesson','level2','library'].includes(h)?h:'today',nk=k==='painting'?'culture':k==='verbs'||k==='words'?'grammar':['listen','voices','phrases','writing','wordlist','register','names'].includes(k)?'alphabet':k==='progress'?'today':k;
  document.querySelectorAll('#nav a').forEach(a=>a.getAttribute('href')==='#'+nk?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  m&&U[m[1]-1]?V.unit(m[1]-1):m2&&R[m2[1]-1]?V.lesson(m2[1]-1):m3&&G[m3[1]-1]?V.level2(m3[1]-1):V[k]();scrollTo(0,0);
  const tab=$('.sub.lang [aria-current]');if(tab)tab.parentNode.scrollLeft=tab.offsetLeft-tab.parentNode.offsetLeft-(tab.parentNode.clientWidth-tab.clientWidth)/2;
  if(PRE){const q=PRE,f=$(k==='grammar'?'#gq':'#q');PRE='';if(f){f.value=q;f.oninput({target:f})}}};
/* Latin letters can be hidden: tap a blurred one to see it */
const setLat=h=>{h?S.hl=1:delete S.hl;save();document.body.classList.toggle('nolat',!!h);const b=$('#lt');if(b)latLabel(b)},
  latLabel=b=>{b.textContent=S.hl?'Show Latin letters':'Hide Latin letters';b.setAttribute('aria-pressed',!!S.hl)};
document.body.classList.toggle('nolat',!!S.hl);
new MutationObserver(()=>{const box=app.querySelector(':scope>.in');if(!box||$('#lt')||$('#hlm')||!box.querySelector('.lat'))return;const b=document.createElement('button');b.type='button';b.id='lt';latLabel(b);b.onclick=()=>setLat(!S.hl);(box.querySelector(':scope>.sub')||box.querySelector(':scope>h1')||box.firstChild).after(b)}).observe(app,{childList:true,subtree:true});
document.addEventListener('click',e=>{if(!S.hl)return;const t=e.target.closest('.lat:not(.show)');if(t){e.preventDefault();e.stopPropagation();t.classList.add('show')}},true);
addEventListener('hashchange',route);route();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist&&location.protocol==='https:')navigator.storage.persist().catch(()=>{});
}
