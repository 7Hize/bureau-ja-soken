{
/* ====== Outils ====== */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nl=v=>esc(v).replace(/\n/g,'<br>');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const pd=s=>{if(!s||!/^\d{4}-\d\d-\d\d/.test(s))return null;const[a,b,c]=s.slice(0,10).split('-').map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fd=s=>{const d=pd(s);return d?d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'Sans date'};
const fds=s=>{const d=pd(s);return d?d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'—'};
const plain=h=>{if(!h)return'';const d=new DOMParser().parseFromString(String(h),'text/html');return d.body.textContent||''};
const clean=h=>{if(!h)return'';if(window.DOMPurify)return DOMPurify.sanitize(String(h),{FORBID_TAGS:['style','form','input','button','textarea','select','script','iframe','object','embed','link','meta'],FORBID_ATTR:['style','color','bgcolor']});return esc(plain(h)).replace(/\n/g,'<br>')};
const safeSrc=s=>{s=String(s||'');return(/^[a-z0-9-]+\.(jpe?g|png|webp)$/i.test(s)||/^\/_blob\//.test(s)||/^https:\/\//.test(s)||/^data:image\/(png|jpe?g|webp|gif);base64,/.test(s))?s:''};
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3200)};

/* ====== Schémas ====== */
const ST_R=["À l'étude",'En préparation','En expérimentation','En attente de résultats','En développement','Terminé','Abandonné'];
const ST_E=['Prévue','En cours','Réalisée — résultats à saisir','Réalisée','À reproduire','Échec','Abandonnée'];
const ST_P=['Brouillon','En attente de résultats','Validé','Archivé'];
const CLS=['Interne','Restreint','Confidentiel','Secret'];
const CAT=['Document scientifique','Note personnelle','Illustration anatomique','Schéma','Relevé visuel','Parchemin','Résultat expérimental','Document récupéré','Recherches des parents'];
const CATK={'Document scientifique':'文','Note personnelle':'記','Illustration anatomique':'体','Schéma':'図','Relevé visuel':'写','Parchemin':'巻','Résultat expérimental':'果','Document récupéré':'拾','Recherches des parents':'親'};
const EVT=['Séance de travail','Expérience prévue','Échéance','Étape du projet'];
const DONE=['Réalisée — résultats à saisir','Réalisée','À reproduire','Échec'];
const COLS=['research','experiments','reports','journal','archives','events','origins'];
const SC={
 research:{one:'recherche',title:x=>x.name,fields:[
  {k:'name',l:'Nom du projet',t:'text',req:1,w:1},{k:'status',l:'Statut',t:'select',o:ST_R},{k:'progress',l:'Progression (%)',t:'number'},
  {k:'startDate',l:'Date de commencement',t:'date'},{k:'weeks',l:'Durée prévue (semaines)',t:'number'},{k:'domains',l:'Domaines scientifiques',t:'text',w:1},
  {k:'description',l:'Description',t:'area'},{k:'objectives',l:'Objectifs',t:'area'},{k:'hypotheses',l:'Hypothèses',t:'area'},
  {k:'phases',l:'Phases (une ligne par semaine)',t:'area'},{k:'notes',l:'Notes et documents',t:'rich'}]},
 experiments:{one:'expérience',title:x=>(x.num?'n°'+x.num+' — ':'')+(x.name||''),fields:[
  {k:'num',l:'1. Numéro',t:'text',req:1},{k:'name',l:'2. Nom',t:'text',req:1},{k:'date',l:'3. Date',t:'date'},{k:'researchId',l:'4. Projet associé',t:'ref',c:'research'},
  {k:'domain',l:'Domaine',t:'text'},{k:'status',l:'Statut',t:'select',o:ST_E},
  {k:'objective',l:'5. Objectif',t:'area'},{k:'hypothesis',l:'6. Hypothèse',t:'area'},{k:'material',l:'7. Matériel utilisé',t:'area'},{k:'protocol',l:'8. Protocole expérimental',t:'area'},
  {k:'deroulement',l:'9. Déroulement',t:'area'},{k:'observations',l:'10. Observations',t:'area'},{k:'results',l:'11. Résultats (consignés après l’expérience)',t:'area'},
  {k:'anomalies',l:'12. Anomalies',t:'area'},{k:'conclusion',l:'13. Conclusion',t:'area'},{k:'next',l:'14. Prochaine étape',t:'area'},{k:'images',l:'Images, schémas, illustrations',t:'images'}]},
 reports:{one:'rapport',title:x=>(x.dossier?'n°'+x.dossier+' — ':'')+(x.title||''),fields:[
  {k:'dossier',l:'Numéro de dossier',t:'text',req:1},{k:'title',l:'Titre',t:'text',req:1},{k:'date',l:'Date',t:'date'},{k:'classification',l:'Classification',t:'select',o:CLS},
  {k:'experimentId',l:'Expérience associée',t:'ref',c:'experiments'},{k:'researchId',l:'Recherche associée',t:'ref',c:'research'},{k:'status',l:'Statut',t:'select',o:ST_P},
  {k:'body',l:'Corps du rapport',t:'rich'},{k:'observations',l:'Observations',t:'area'},{k:'conclusion',l:'Conclusion',t:'area'}]},
 journal:{one:'journée',title:x=>x.title,fields:[
  {k:'date',l:'Date de la séance',t:'date',req:1},{k:'title',l:'Titre de la journée',t:'text',req:1},
  {k:'summary',l:'Résumé des événements',t:'area'},{k:'actions',l:'Actions menées',t:'area'},{k:'research',l:'Recherches menées',t:'area'},
  {k:'experiments',l:'Expériences réalisées',t:'area'},{k:'characters',l:'Individus rencontrés',t:'area'},{k:'discoveries',l:'Découvertes et observations',t:'area'},
  {k:'problems',l:'Problèmes rencontrés',t:'area'},{k:'conclusions',l:'Conclusions provisoires',t:'area'},{k:'intentions',l:'Prochaines intentions',t:'area'},
  {k:'decision',l:'Décision importante (facultatif)',t:'text',w:1},
  {k:'researchIds',l:'Recherches liées',t:'refs',c:'research'},{k:'experimentIds',l:'Expériences liées',t:'refs',c:'experiments'},{k:'body',l:'Page libre',t:'rich'}]},
 archives:{one:'document',title:x=>x.title,fields:[
  {k:'title',l:'Titre',t:'text',req:1},{k:'category',l:'Catégorie',t:'select',o:CAT},{k:'date',l:'Date',t:'date'},{k:'tags',l:'Tags (séparés par des virgules)',t:'tags'},
  {k:'researchId',l:'Recherche liée',t:'ref',c:'research'},{k:'file',l:'Fichier joint (image ou PDF)',t:'file'},{k:'description',l:'Description',t:'area'},{k:'body',l:'Contenu',t:'rich'}]},
 origins:{one:'dossier',title:x=>x.title,fields:[]},
 events:{one:'échéance',title:x=>x.title,fields:[
  {k:'date',l:'Date',t:'date',req:1},{k:'title',l:'Intitulé',t:'text',req:1},{k:'type',l:'Type',t:'select',o:EVT},{k:'done',l:'Réalisé / validé',t:'check'},
  {k:'researchId',l:'Recherche liée',t:'ref',c:'research'},{k:'experimentId',l:'Expérience liée',t:'ref',c:'experiments'},{k:'note',l:'Note',t:'area'}]}
};

/* ====== Stockage ====== */
const S={};COLS.forEach(c=>S[c]=[]);let META={};
let db=null,assets=null,dl=null,mode='load';
const LS='jasoken-lab-v1';
const setStatus=(k,m)=>{const e=$('#status');e.className='status '+k;e.querySelector('span').textContent=m};
function lsLoad(){try{const o=JSON.parse(localStorage.getItem(LS)||'{}');COLS.forEach(c=>S[c]=Array.isArray(o[c])?o[c]:[]);META=o.meta||{}}catch(e){}}
function lsSave(){try{localStorage.setItem(LS,JSON.stringify({...S,meta:META}))}catch(e){toast('Sauvegarde locale impossible : exporte tes données.')}}
async function save(col,obj){if(mode==='snap'||document.body.classList.contains('ro')){toast('Consultation seule : ces archives ne peuvent pas être modifiées ici.');throw {code:'read_only'}}
 const id=obj.id||uid();const data=JSON.parse(JSON.stringify(obj));delete data.id;
 data.updatedAt=Date.now();if(!data.createdAt)data.createdAt=data.updatedAt;
 if(mode==='db'){try{await db.doc(col+'/'+id).set(data)}catch(e){if(e?.code==='invalid_argument'){document.body.classList.add('ro');toast('Consultation seule : ces archives ne peuvent pas être modifiées ici.');throw e}toast(e?.code==='quota_exceeded'?'Stockage plein : supprime des éléments ou exporte.':'Enregistrement impossible ('+(e?.code||'erreur')+').');throw e}}
 else{const i=S[col].findIndex(x=>x.id===id);const v={...data,id};i<0?S[col].push(v):S[col][i]=v;lsSave();render()}
 return id}
async function del(col,id){if(document.body.classList.contains('ro')){toast('Consultation seule.');return}if(mode==='db'){await db.doc(col+'/'+id).delete()}else{S[col]=S[col].filter(x=>x.id!==id);lsSave();render()}}
async function saveMeta(m){if(document.body.classList.contains('ro')){toast('Consultation seule.');return}META={...META,...m};if(mode==='db'){await db.doc('meta/book').set(META)}else{lsSave();render()}}
const get=(c,id)=>S[c].find(x=>x.id===id);
const byDate=(a,b)=>(b.date||b.startDate||'').localeCompare(a.date||a.startDate||'')||(b.updatedAt||0)-(a.updatedAt||0);
const T=(c,x)=>x?(SC[c].title(x)||'Sans titre'):'';
const demoB=x=>x?.demo?' <span class="demo">SPÉCIMEN</span>':'';

/* ====== État UI ====== */
const ui={view:'bureau',sel:{},q:'',jq:'',ef:{q:'',r:'',d:'',s:'num'},af:{q:'',c:''},cal:null,day:null,tlr:null};
const VIEWS=['origines','bureau','journal','recherches','experiences','rapports','archives','calendrier','livre','recherche'];
function route(){const h=location.hash.slice(1);ui.view=VIEWS.includes(h)?h:'bureau';render();window.scrollTo(0,0)}
addEventListener('hashchange',route);
const go=(v,col,id)=>{if(col&&id)ui.sel[col]=id;if(location.hash==='#'+v)render();else location.hash=v};

/* ====== Rendu ====== */
let lastV=null;
function render(){
 const vw=$('#view');if(lastV!==ui.view){vw.classList.remove('enter');void vw.offsetWidth;vw.classList.add('enter');lastV=ui.view}else vw.classList.remove('enter');
 const lb=safeSrc(META.bgLayer)||'fond.jpg',lf=safeSrc(META.fgLayer)||'personnage.webp';if($('#layBg').getAttribute('src')!==lb)$('#layBg').src=lb;if($('#layFg').getAttribute('src')!==lf)$('#layFg').src=lf;$('#bLayReset').hidden=!(META.bgLayer||META.fgLayer);
 const a=document.activeElement,aid=a&&a.id&&$('#view').contains(a)?a.id:null,ss=aid&&a.selectionStart;
 $$('#nav a').forEach(x=>x.classList.toggle('on',x.dataset.v===ui.view));
 $('#scene').style.display=ui.view==='bureau'?'':'none';
 const mp=mainProject();$('#plProj').textContent=mp?mp.name:'aucun pour l’instant';
 const f={bureau:vBureau,journal:vJournal,recherches:vRecherches,experiences:vExperiences,rapports:vRapports,archives:vArchives,calendrier:vCalendrier,livre:vLivre,origines:vOrigines,recherche:vSearch}[ui.view];
 let html;try{html=f()}catch(e){console.error(e);html='<p class="empty">Erreur d’affichage : '+esc(e.message)+'</p>'}
 $('#view').dataset.v=ui.view;$('#view').innerHTML=html;
 if(ui.view==='bureau'){thrLater();setTimeout(threads,500);$$('#board img').forEach(i=>i.complete||i.addEventListener('load',thrLater,{once:true}))}
 if(aid){const e=document.getElementById(aid);if(e){e.focus();try{e.setSelectionRange(ss,ss)}catch(_){}}}
}
function mainProject(){const live=S.research.filter(r=>!['Terminé','Abandonné'].includes(r.status));const l=live.filter(r=>!r.demo);return (l.length?l:live).sort((a,b)=>(a.startDate||'').localeCompare(b.startDate||''))[0]}
const BRUSH=['M0 8 C80 3 160 11 260 6 S460 2 600 9','M0 7 C120 11 230 3 340 8 S500 12 600 6','M0 9 C90 5 200 12 300 7 S480 3 600 8'];
const head=(t,k,sub,btns='')=>{const [kj,ro]=String(k).split(' · ');const b=BRUSH[(t.length+kj.length)%3];return `<div class="vh"><div class="ttl"><span class="big" aria-hidden="true">${kj}</span><div><h2>${t}${ro?` <small>${ro}</small>`:''}</h2><svg class="brush" viewBox="0 0 600 12" preserveAspectRatio="none" aria-hidden="true"><path d="${b}" stroke="#b0372b" stroke-width="3" fill="none" stroke-linecap="round"/></svg>${sub?`<p>${sub}</p>`:''}</div></div><div class="row">${btns}</div></div>`};
const fieldBlock=(l,v)=>v&&String(v).trim()?`<div class="f"><h4>${esc(l)}</h4><div>${esc(v)}</div></div>`:'';
const richBlock=(l,v)=>v&&plain(v).trim()||/<img|<table/.test(v||'')?`<div class="f"><h4>${esc(l)}</h4><div class="wrapbox rich">${clean(v)}</div></div>`:'';
const link=(v,col,x)=>x?`<a href="#${v}" data-go="${v}|${col}|${esc(x.id)}">${esc(T(col,x))}</a>`:'';

/* --- Bureau --- */
function vBureau(){
 const mp=mainProject();const done=S.experiments.filter(x=>DONE.includes(x.status)).length;
 let day='',pr=0;if(mp){pr=+mp.progress||0;const s=pd(mp.startDate);if(s){const n=Math.floor((new Date()-s)/864e5)+1,tot=(+mp.weeks||6)*7;day=n<1?'Commence le '+fd(mp.startDate):'Jour '+Math.min(n,tot)+' / '+tot+(n>tot?' (prolongé : jour '+n+')':'')}}
 const acts=COLS.flatMap(c=>S[c].map(x=>({c,x}))).filter(o=>o.x.updatedAt).sort((a,b)=>b.x.updatedAt-a.x.updatedAt).slice(0,7);
 const VC={research:'recherches',experiments:'experiences',reports:'rapports',journal:'journal',archives:'archives',events:'calendrier',origins:'origines'};
 const t=today();
 const next=[...S.events.filter(e=>!e.done&&(e.date||'')>=t).map(e=>({d:e.date,l:e.title,c:'events',x:e})),...S.experiments.filter(e=>e.status==='Prévue'||e.status==='En cours').map(e=>({d:e.date,l:'Expérience '+T('experiments',e),c:'experiments',x:e}))].sort((a,b)=>(a.d||'9').localeCompare(b.d||'9')).slice(0,6);
 const missing=S.experiments.filter(e=>DONE.includes(e.status)&&!S.reports.some(r=>r.experimentId===e.id));
 const notes=[...S.journal].sort(byDate).slice(0,3);
 const demos=COLS.reduce((n,c)=>n+S[c].filter(x=>x.demo).length,0);
 const others=S.research.filter(r=>mp&&r.id!==mp.id&&!['Terminé','Abandonné'].includes(r.status));
 const KJ={research:'研',experiments:'実',reports:'報',journal:'日',archives:'保',events:'予',origins:'起'};
 const ja=(typeof dossier==='function'&&dossier('ja'))||{};const por=safeSrc(ja.portrait&&ja.portrait.src)||'portrait-ja.jpg';
 const px=Math.max(0,Math.min(100,pr))*5.96+2;
 return `${head('Vue d’ensemble','概要','Registre du laboratoire. Chaque séance consignée enrichit le Grand Livre.',`<button class="btn red" data-new="journal">Consigner la séance du jour</button><button class="btn ghost" data-new="experiments">Nouvelle expérience</button>`)}
 <section class="board" id="board"><svg class="threads" id="threads" aria-hidden="true"></svg>
 <div class="pp a-pola"><i class="pin" data-pin="pola"></i><button class="polaroid" data-or-goto="ja" aria-label="Ouvrir le dossier personnel de Ja Sôken"><img src="${esc(por)}" alt="Portrait de Ja Sôken"><span class="x" aria-hidden="true">壱</span><span class="c">Sujet n°1 — moi-même<small>aucun autre sujet. jamais.</small></span></button></div>
 <div class="pp a-proj"><span class="under"></span><span class="under u2"></span><svg class="board-clip" viewBox="0 0 130 40" aria-hidden="true"><rect x="10" y="10" width="110" height="26" rx="5" fill="#6d6a62"/><rect x="18" y="4" width="94" height="14" rx="4" fill="#8a877e"/><rect x="40" y="0" width="50" height="10" rx="5" fill="none" stroke="#8a877e" stroke-width="4"/></svg><i class="pin" data-pin="proj" style="top:10px;left:6%"></i>
  <div class="ppr t1" style="--bp:70% 20%"><span class="sk" aria-hidden="true">糸針</span>
  ${mp?`<div class="proj"><div class="seal" style="--pc:${Math.max(0,Math.min(100,pr))}%"><b>${pr}%</b></div><h3>${esc(mp.name)}${demoB(mp)}</h3>
   <div class="meta"><span>Statut : <b>${esc(mp.status||'—')}</b></span>${day?`<span><b>${esc(day)}</b></span>`:''}<span>Progression déclarée : <b>${pr}%</b></span></div>
   <div class="prog"><svg viewBox="0 0 600 22" preserveAspectRatio="none" aria-hidden="true"><path d="M2 11 C150 6 300 15 598 10" stroke="#6e5a3e77" stroke-width="2" fill="none" stroke-dasharray="6 5"/><path d="M2 11 C${px*.35} 8 ${px*.7} 14 ${px} 11" stroke="#b0372b" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${px}" cy="11" r="5" fill="#b0372b"/></svg><span class="lbl" style="left:${Math.min(80,pr+2)}%">← ici.</span></div>
   ${others.length?`<div class="others">${others.map(r=>`<span>${esc(r.name)} : <b>${+r.progress||0} %</b></span>`).join('')}</div>`:''}</div><span class="marg">ne pas s'arrêter.</span>`:'<p class="empty">Aucun projet en cours. Crée une recherche dans la rubrique Recherches.</p>'}
  <i class="ring-stain" style="right:-46px;top:-56px"></i></div></div>
 <div class="pp a-env"><i class="pin" data-pin="env" style="left:22%"></i><a class="env" href="#origines" aria-label="Ouvrir Les Origines"><span class="flap"></span><span class="wax">起</span><span class="lbl">Les Origines — ${OIDS.length} dossiers</span><span class="lbl2">SCELLÉ</span></a></div>
 <div class="a-stats">
  <div class="pp"><i class="pin"></i><div class="ppr t2 stat"><b>${done}</b><span>expériences réalisées</span><span class="sk" aria-hidden="true">実</span></div></div>
  <div class="pp"><i class="tape"></i><div class="ppr t1 stat" style="--bp:10% 80%"><b>${S.reports.length}</b><span>rapports archivés</span><span class="sk" aria-hidden="true">報</span></div></div>
  <div class="pp"><i class="pin"></i><div class="ppr t3 stat"><b>${S.journal.length}</b><span>journées consignées</span><span class="sk" aria-hidden="true">日</span></div></div>
  <div class="pp"><i class="clip" style="right:12px"></i><div class="ppr t2 stat" style="--bp:60% 0%"><b>${S.archives.length}</b><span>documents d’archives</span><span class="sk" aria-hidden="true">保</span></div></div>
 </div>
 <div class="pp a-notes lined"><span class="under"></span><i class="tape"></i><i class="pin r" data-pin="notes"></i><div class="ppr t3"><span class="sk" aria-hidden="true">覚</span><h3><span class="ks">覚書</span>Dernières notes</h3>${notes.length?notes.map(j=>`<p class="note"><b>${esc(fd(j.date))}</b>${esc((j.discoveries||j.summary||j.title||'').slice(0,220))}${demoB(j)}</p>`).join(''):'<p class="empty">Le journal est encore vierge.</p>'}</div></div>
 <div class="pp a-next"><span class="under"></span><i class="pin" data-pin="next"></i><div class="ppr t1" style="--bp:40% 90%"><span class="sk" aria-hidden="true">次</span><h3><span class="ks">次</span>Prochaines étapes</h3>${next.length?`<ul class="act rgl">${next.map(o=>`<li><span>${link(VC[o.c],o.c,o.x).replace(esc(T(o.c,o.x)),esc(o.l))}</span><span class="hand">${esc(fds(o.d))}</span></li>`).join('')}</ul>`:'<p class="empty">Rien de planifié. Ajoute une échéance dans le calendrier.</p>'}
 ${missing.length?`<p style="margin:10px 0 0"><span class="chip red">Rapports manquants : ${missing.length}</span> ${missing.map(e=>link('experiences','experiments',e)).join(', ')}</p>`:''}</div></div>
 <div class="pp a-act"><i class="clip"></i><div class="ppr t3" style="--bp:0 30%"><span class="sk" aria-hidden="true">動</span><h3><span class="ks">動</span>Activités</h3>${acts.length?acts.slice(0,6).map(o=>`<div class="bact"><span class="ty" aria-hidden="true">${KJ[o.c]||'記'}</span><div>${link(VC[o.c],o.c,o.x)}<small>${SC[o.c].one} · ${new Date(o.x.updatedAt).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</small></div></div>`).join(''):'<p class="empty">Aucune activité enregistrée.</p>'}</div></div>
 <div class="pp a-id"><div class="holder"><span class="strap"></span><div class="idc"><div class="top"><span>REGISTRE DES SHINOBI</span><i>木ノ葉</i></div><img src="${esc(por)}" alt=""><dl><dt>Nom</dt><dd>Sôken Ja</dd><dt>Rang</dt><dd>Genin</dd><dt>Clan</dt><dd>—</dd><dt>Nature</dt><dd>Suiton · Bakuton</dd><dt>Équipe</dt><dd>Yamanaka H.</dd></dl><div class="sig"><b>N° 012-874</b>Ja Sôken</div><span class="holo" aria-hidden="true">火</span></div></div></div>
 <div class="pp a-bag"><i class="tape" style="left:30%;top:-8px;width:60px"></i><div class="bag"><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M14 70 C30 20 50 80 66 34 S96 18 108 56" stroke="#b0372b" stroke-width="2.2" fill="none"/><path d="M20 66 C40 40 60 70 80 44" stroke="#8a1f16" stroke-width="1.2" fill="none" opacity=".7"/><circle cx="66" cy="34" r="2.5" fill="#b0372b"/></svg><div class="lab"><b>PIÈCE TIS-005-F</b><span>fragment de fil — cicatrice joue dr.</span></div></div></div>
 <div class="pp a-news"><i class="pin" data-pin="news" style="left:12%"></i><div class="news"><div class="mast"><b>Gazette de Konoha</b><i>木ノ葉新報</i></div><h5>Un laboratoire du quartier est placé sous scellés</h5><p>Les deux occupants, Tokubetsu Jônin attachés à <span>xxxxxxxxxxxxx</span>, n'ont pu être entendus. L'enquête ouverte sur des travaux non déclarés a été <span>xxxxxxxxx</span> le lendemain. Un enfant aurait été confié aux services du village. Les registres saisis ont été <span>xxxxxxxxxxxxxxxx</span> par ordre <span>xxxxxxxxx</span>. Aucun autre commentaire n'a été donné.</p><span class="q">qui a caviardé ?</span></div></div>
 <div class="pp a-chak"><i class="clip" style="right:18px"></i><div class="ppr t2 chak"><span class="sk" aria-hidden="true">試</span><h3><span class="ks">試</span>Papier à chakra</h3><div class="strips"><div class="strip"><b>一</b><i></i></div><div class="strip"><b>二</b><i></i></div><div class="strip"><b>三</b><i></i></div></div><small>un : mouillé. deux : froissé.<br>trois : mouillé, mais moins.</small></div>
  <svg class="keytag" viewBox="0 0 72 150" aria-hidden="true"><circle cx="36" cy="12" r="10" fill="none" stroke="#a6a39a" stroke-width="3"/><path d="M36 22 v8" stroke="#a6a39a" stroke-width="3"/><path d="M14 34 Q36 26 58 34 L62 128 Q36 142 10 128Z" fill="#8a1f16" stroke="#5a120c" stroke-width="2"/><circle cx="36" cy="42" r="4" fill="#1b140f"/><text x="36" y="80" text-anchor="middle" font-size="16" fill="#f0d9c4" font-family="Yuji Syuku,serif">研究室</text><text x="36" y="112" text-anchor="middle" font-size="22" fill="#f0d9c4" font-family="Reggae One,serif">07</text></svg></div>
 <svg class="deco spool" viewBox="0 0 110 130" aria-hidden="true"><rect x="18" y="18" width="74" height="92" fill="#8a1f16"/><g stroke="#c0453a" stroke-width="2"><path d="M18 30h74M18 38h74M18 46h74M18 54h74M18 62h74M18 70h74M18 78h74M18 86h74M18 94h74M18 102h74"/></g><ellipse cx="55" cy="112" rx="46" ry="14" fill="#5a3d25"/><ellipse cx="55" cy="18" rx="46" ry="14" fill="#6b4a2e" stroke="#3a2616" stroke-width="2"/><ellipse cx="55" cy="16" rx="10" ry="4" fill="#2a1a0e"/><g transform="rotate(-4 55 59)"><rect x="32" y="48" width="46" height="22" fill="#d8c7a0"/><text x="42" y="65" font-size="15" font-family="Caveat,cursive" font-weight="700" fill="#3a2a1c">F-3</text></g></svg>
 </section>
 ${demos?`<p class="row bmore"><span class="empty">${demos} spécimen(s) de registre sont présents.</span><button class="btn ghost sm" id="rmDemo">Retirer les spécimens</button></p>`:''}`}

/* --- Journal --- */
function vJournal(){
 const all=[...S.journal].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.createdAt||0)-(b.createdAt||0));
 const q=ui.jq.toLowerCase();
 const list=all.map((x,i)=>({x,p:i+1})).filter(o=>!q||JSON.stringify(o.x).toLowerCase().includes(q)).reverse();
 let cur=get('journal',ui.sel.journal)||all[all.length-1];
 const idx=cur?all.indexOf(cur):-1;
 const J=SC.journal.fields;
 return `${head('Journal de bord','日誌 · nisshi','Une page par séance de travail, dans l’ordre chronologique.','<button class="btn red" data-new="journal">Nouvelle page</button>')}
 <div class="split"><div><div class="flt"><input id="jq" type="search" placeholder="Rechercher dans le journal" value="${esc(ui.jq)}"></div>
 <div class="list">${list.length?list.map(o=>`<button class="li ${cur&&o.x.id===cur.id?'on':''}" data-sel="journal|${esc(o.x.id)}"><small>Page ${o.p} · ${esc(fd(o.x.date))}</small><b>${esc(o.x.title||'Sans titre')}</b>${o.x.demo?'<span class="demo">SPÉCIMEN</span>':''}</button>`).join(''):'<p class="empty">Aucune page.</p>'}</div></div>
 <div>${cur?`${journalPage(cur,idx,all.length)}
 <div class="pager"><button class="btn ghost sm" ${idx>0?`data-sel="journal|${esc(all[idx-1].id)}"`:'disabled'}>← Page précédente</button><div class="row"><button class="btn sm" data-edit="journal|${esc(cur.id)}">Modifier</button><button class="btn ghost sm" data-del="journal|${esc(cur.id)}">Supprimer</button></div><button class="btn ghost sm" ${idx<all.length-1?`data-sel="journal|${esc(all[idx+1].id)}"`:'disabled'}>Page suivante →</button></div>`
 :'<div class="page"><h2>Page blanche</h2><p class="hand">Aucune séance consignée pour l’instant.</p></div>'}</div></div>`}
function journalPage(j,idx,tot){
 const lines=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const sec=(n,k,l,body)=>body?`<section class="rr-s"><h4><span class="rr-n">${R[si++]}</span><i>${k}</i>${l}</h4>${body}</section>`:'';
 const R=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];let si=0;const N=()=>R[si++];
 const mp=mainProject(),s=mp&&pd(mp.startDate),d=pd(j.date),tot42=mp?(+mp.weeks||6)*7:0;
 const dn=s&&d?Math.floor((d-s)/864e5)+1:0;
 const rs=(j.researchIds||[]).map(i=>get('research',i)).filter(Boolean),ex=(j.experimentIds||[]).map(i=>get('experiments',i)).filter(Boolean);
 const list=(v,cls='rr-ol')=>{const L=lines(v);return L.length>1?`<ol class="${cls}">${L.map(x=>`<li>${esc(x.replace(/^[-•\s]+/,''))}</li>`).join('')}</ol>`:L.length?`<div class="rr-p">${esc(L[0])}</div>`:''};
 const chips=a=>a.map(x=>link(x.c,x.k,x.x)).join(' ');
 return `<article class="doc jp">
 <div class="hd"><div><div class="rg">Journal de bord — Ja Sôken</div><small>Konohagakure · Laboratoire « Le Fil et l’Aiguille » · Page ${idx+1} sur ${tot}</small></div><div class="stamp">Page ${idx+1}</div></div>
 <div class="rp-top"><div class="rp-no"><i>日</i><b>${dn>0?dn:idx+1}</b><small>${dn>0?'jour':'page'}</small></div><div><span class="rp-k">${esc(fd(j.date))||'Sans date'}</span><h2 class="rr-t">${esc(j.title||'Sans titre')}${demoB(j)}</h2>${j.summary?`<p class="rp-sub">${esc(String(j.summary).split('\n')[0].slice(0,160))}${String(j.summary).length>160?'…':''}</p>`:''}</div></div>
 <div class="id"><div><span>Chercheur</span>Ja Sôken</div><div><span>Date</span>${esc(fd(j.date))||'—'}</div><div><span>Jour du cycle</span>${dn>0?dn+(tot42?' / '+tot42:''):'—'}</div><div><span>Expériences liées</span>${ex.length}</div><div><span>Recherches liées</span>${rs.length}</div><div><span>Page</span>${idx+1} / ${tot}</div></div>
 ${sec(0,'経過','Résumé des événements',j.summary?`<div class="rr-p">${esc(j.summary)}</div>`:'')}
 ${sec(0,'行動','Actions menées',list(j.actions))}
 ${sec(0,'研究','Recherches menées',list(j.research))}
 ${sec(0,'実験','Expériences réalisées',(list(j.experiments)||'')+(ex.length?`<div class="f"><div>${chips(ex.map(x=>({c:'experiences',k:'experiments',x})))}</div></div>`:'')||'')}
 ${sec(0,'人物','Individus rencontrés',lines(j.characters).length?`<div class="rr-h">${lines(j.characters).map((h,i)=>`<div><span>${String(i+1).padStart(2,'0')}</span>${esc(h.replace(/^[-•\s]+/,''))}</div>`).join('')}</div>`:'')}
 ${sec(0,'発見','Découvertes et observations',j.discoveries?`<div class="rr-res"><p>${esc(j.discoveries)}</p></div>`:'')}
 ${sec(0,'問題','Problèmes rencontrés',lines(j.problems).length?`<ul class="jp-pb">${lines(j.problems).map(x=>`<li>${esc(x.replace(/^[-•\s]+/,''))}</li>`).join('')}</ul>`:'')}
 ${sec(0,'結論','Conclusions provisoires',j.conclusions?`<div class="rp-concl">${esc(j.conclusions)}</div>`:'')}
 ${sec(0,'次','Prochaines intentions',lines(j.intentions).length?lines(j.intentions).map(x=>`<p class="rr-nx rp-next jp-nx">→ ${esc(x.replace(/^[-•\s]+/,''))}</p>`).join(''):'')}
 ${j.decision?`<div class="jp-dec"><i>決</i><div><span>Décision importante</span>${esc(j.decision)}</div></div>`:''}
 ${rs.length?sec(0,'資料','Recherches liées',`<div class="f"><div>${chips(rs.map(x=>({c:'recherches',k:'research',x})))}</div></div>`):''}
 ${j.body&&(plain(j.body).trim()||/<img|<table/.test(j.body))?sec(0,'覚書','Page libre',`<div class="wrapbox rich">${clean(j.body)}</div>`):''}
 <div class="sign rp-sign"><span class="rp-dist">Carnet personnel · ne quitte pas le laboratoire</span><span class="s">Ja Sôken</span><span class="hanko">縫</span></div></article>`}
function linksBlock(x){const r=(x.researchIds||[]).map(i=>get('research',i)).filter(Boolean),e=(x.experimentIds||[]).map(i=>get('experiments',i)).filter(Boolean);if(!r.length&&!e.length)return'';return `<div class="f"><h4>Liens</h4><div>${r.map(y=>link('recherches','research',y)).join(', ')}${r.length&&e.length?' · ':''}${e.map(y=>link('experiences','experiments',y)).join(', ')}</div></div>`}

/* --- Recherches --- */
function vRecherches(){
 const L=[...S.research].sort((a,b)=>(b.startDate||'').localeCompare(a.startDate||''));
 const cur=get('research',ui.sel.research)||L[0];
 return `${head('Recherches','研究 · kenkyū','Chaque projet scientifique de Ja Sôken a sa fiche.','<button class="btn red" data-new="research">Nouvelle recherche</button>')}
 <div class="rcards">${L.map(r=>`<button class="rc ${cur&&cur.id===r.id?'on':''}" data-sel="research|${esc(r.id)}"><h3>${esc(r.name)}</h3><span class="row"><span class="chip ${r.status==='Terminé'?'green':r.status==='Abandonné'?'':'red'}">${esc(r.status||'—')}</span>${r.demo?'<span class="demo">SPÉCIMEN</span>':''}</span><div class="bar"><i style="width:${+r.progress||0}%"></i></div><small class="empty">Depuis le ${esc(fd(r.startDate))} · ${S.experiments.filter(e=>e.researchId===r.id).length} expérience(s)</small></button>`).join('')||'<p class="empty">Aucune recherche.</p>'}</div>
 ${cur?`<div class="rrbar">${detailHead('research',cur,`<button class="btn sm ghost" data-new="experiments" data-pre="researchId|${esc(cur.id)}">+ Expérience liée</button>`)}</div>${researchReport(cur,L)}`:''}`}
function researchReport(r,L){
 const ord=[...S.research].sort((a,b)=>(a.startDate||'').localeCompare(b.startDate||'')),no='R-'+String(ord.indexOf(r)+1).padStart(3,'0');
 const ex=S.experiments.filter(e=>e.researchId===r.id).sort((a,b)=>String(a.num||'').localeCompare(String(b.num||''),'fr',{numeric:true}));
 const done=ex.filter(e=>DONE.includes(e.status)),plan=ex.filter(e=>!DONE.includes(e.status));
 const reps=S.reports.filter(x=>x.researchId===r.id||get('experiments',x.experimentId)?.researchId===r.id).sort(byDate);
 const docs=S.archives.filter(x=>x.researchId===r.id).sort(byDate),jr=S.journal.filter(j=>(j.researchIds||[]).includes(r.id)).sort(byDate);
 const pr=Math.max(0,Math.min(100,+r.progress||0)),wk=Math.max(1,+r.weeks||6),s=pd(r.startDate),t=today();
 const cw=s?Math.floor((new Date()-s)/(7*864e5))+1:0;
 const lines=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
 const ph=lines(r.phases),obj=lines(r.objectives),hyp=lines(r.hypotheses);
 const sec=(n,k,l,body)=>body?`<section class="rr-s"><h4><span class="rr-n">${n}</span><i>${k}</i>${l}</h4>${body}</section>`:'';
 const cut=(v,n)=>{v=String(v||'').replace(/\s+/g,' ').trim();return v.length>n?v.slice(0,n).replace(/\s\S*$/,'')+'…':v};
 const last=[...done].sort(byDate).slice(0,3);
 const weeks=[];for(let w=0;w<Math.max(wk,ph.length);w++){const a=s?ymd(addD(s,7*w)):'',b=s?ymd(addD(s,7*w+6)):'';const st=!s?'':t>b?'past':t>=a?'now':'';
  const n=ex.filter(e=>e.date&&a&&e.date>=a&&e.date<=b).length;
  weeks.push(`<li class="${st}"><span class="rr-w">S${w+1}</span><div><b>${esc(ph[w]||'Semaine '+(w+1))}</b><small>${s?esc(fds(a))+' → '+esc(fds(b)):''}${n?' · '+n+' expérience'+(n>1?'s':''):''}${st==='now'?' · <em>en cours</em>':st==='past'?' · close':''}</small></div></li>`)}
 return `<article class="doc rr">
 <div class="hd"><div><div class="rg">Archives scientifiques — Ja Sôken</div><small>Konohagakure · Laboratoire « Le Fil et l’Aiguille » · Rapport de recherche ${no}</small></div><div class="stamp">${esc(r.status||'—')}</div></div>
 <h2 class="rr-t">${esc(r.name)}${demoB(r)}</h2>
 ${r.domains?`<p class="rr-dom">${lines(String(r.domains).replace(/[,;·]/g,'\n')).map(d=>`<span class="chip">${esc(d)}</span>`).join(' ')}</p>`:''}
 <div class="id"><div><span>Chercheur</span>Ja Sôken</div><div><span>Ouverture</span>${esc(fd(r.startDate))||'—'}</div><div><span>Durée prévue</span>${wk} semaines</div><div><span>Semaine en cours</span>${s?(cw<1?'pas encore commencée':Math.min(cw,wk)+' / '+wk+(cw>wk?' (prolongée)':'')):'—'}</div><div><span>Statut</span>${esc(r.status||'—')}</div><div><span>Dossier</span>${no}</div></div>
 <div class="rr-kpi">
  <div class="rr-g" style="--pc:${pr}%"><b>${pr}%</b><small>progression</small></div>
  <div class="rr-k"><b>${done.length}</b><span>expérience${done.length>1?'s':''} réalisée${done.length>1?'s':''}</span></div>
  <div class="rr-k"><b>${plan.length}</b><span>prévue${plan.length>1?'s':''} ou en cours</span></div>
  <div class="rr-k"><b>${reps.length}</b><span>rapport${reps.length>1?'s':''}</span></div>
  <div class="rr-k"><b>${docs.length}</b><span>document${docs.length>1?'s':''}</span></div>
  <div class="rr-k"><b>${jr.length}</b><span>journée${jr.length>1?'s':''} liée${jr.length>1?'s':''}</span></div>
 </div>
 ${sec('I','概要','Résumé du programme',r.description?`<div class="rr-p">${esc(r.description)}</div>`:'')}
 ${sec('II','目的','Objectifs',obj.length?`<ol class="rr-ol">${obj.map(o=>`<li>${esc(o.replace(/^[-•\d.)\s]+/,''))}</li>`).join('')}</ol>`:'')}
 ${sec('III','仮説','Hypothèses de travail',hyp.length?`<div class="rr-h">${hyp.map((h,i)=>`<div><span>H${i+1}</span>${esc(h.replace(/^[-•\s]+/,''))}</div>`).join('')}</div>`:'')}
 ${sec('IV','工程','Plan de travail',`<ol class="rr-tl">${weeks.join('')}</ol>`)}
 ${sec('V','実験','Registre des expériences',ex.length?`<div class="wrapbox"><table class="rr-tab"><tr><th>N°</th><th>Expérience</th><th>Date</th><th>Statut</th><th>Conclusion</th></tr>${ex.map(e=>`<tr><td class="rr-num"><span>${esc(e.num||'?')}</span></td><td>${link('experiences','experiments',e).replace(esc(T('experiments',e)),esc(e.name||'Sans nom'))}</td><td class="rr-d">${e.date?esc(e.date.slice(8,10)+'/'+e.date.slice(5,7)):'—'}</td><td><span class="chip ${DONE.includes(e.status)?'green':'red'}">${esc(e.status||'—')}</span></td><td>${esc(cut(e.conclusion||e.results,140))||'<span class="empty">en attente</span>'}</td></tr>`).join('')}</table></div>`:'<p class="empty">Aucune expérience rattachée pour l’instant.</p>')}
 ${sec('VI','所見','Derniers résultats',last.length?last.map(e=>`<div class="rr-res"><div class="rr-rh">n°${esc(e.num||'?')} — ${esc(e.name||'')}<small>${esc(fd(e.date))}</small></div>${e.results?`<p>${esc(cut(e.results,360))}</p>`:'<p class="empty">Résultats non consignés.</p>'}${e.anomalies?`<p class="rr-an">Anomalie : ${esc(cut(e.anomalies,200))}</p>`:''}${e.next?`<p class="rr-nx">→ ${esc(cut(e.next,180))}</p>`:''}</div>`).join(''):'')}
 ${sec('VII','資料','Pièces du dossier',reps.length||docs.length||jr.length?`<div class="rr-docs">${reps.length?`<div><h5>Rapports</h5>${reps.map(x=>`<p>${link('rapports','reports',x)}</p>`).join('')}</div>`:''}${docs.length?`<div><h5>Documents d’archives</h5>${docs.map(x=>`<p>${link('archives','archives',x)}</p>`).join('')}</div>`:''}${jr.length?`<div><h5>Journées</h5>${jr.map(x=>`<p>${link('journal','journal',x)}</p>`).join('')}</div>`:''}</div>`:'')}
 ${r.notes&&(plain(r.notes).trim()||/<img|<table/.test(r.notes))?sec('VIII','覚書','Notes et annexes',`<div class="wrapbox rich">${clean(r.notes)}</div>`):''}
 <div class="sign"><span class="s">Ja Sôken</span><span class="hanko">縫</span></div></article>`}
const assoc=(l,c,v,f)=>{const a=S[c].filter(f).sort(byDate);return `<div class="f"><h4>${l} (${a.length})</h4><div>${a.length?a.map(x=>link(v,c,x)).join(' · '):'<span class="empty">Aucun pour l’instant.</span>'}</div></div>`};
function detailHead(c,x,extra=''){const sub=c==='research'?`${esc(x.status||'')} · commencé le ${esc(fd(x.startDate))} · ${+x.progress||0}%`:c==='experiments'?`${esc(fd(x.date))} · ${esc(x.status||'')}${x.domain?' · '+esc(x.domain):''}`:esc(fd(x.date));
 return `<div class="vh" style="margin-bottom:10px"><div><h3 style="font-size:26px">${esc(T(c,x))}${demoB(x)}</h3><p>${sub}</p></div><div class="row">${extra}<button class="btn sm" data-edit="${c}|${esc(x.id)}">Modifier</button><button class="btn ghost sm" data-del="${c}|${esc(x.id)}">Supprimer</button></div></div>`}

/* --- Expériences --- */
function vExperiences(){
 const f=ui.ef,q=f.q.toLowerCase();
 let L=S.experiments.filter(x=>(!q||JSON.stringify(x).toLowerCase().includes(q))&&(!f.r||x.researchId===f.r)&&(!f.d||x.domain===f.d));
 L.sort(f.s==='date'?byDate:(a,b)=>String(a.num||'').localeCompare(String(b.num||''),'fr',{numeric:true}));
 const doms=[...new Set(S.experiments.map(x=>x.domain).filter(Boolean))];
 const cur=get('experiments',ui.sel.experiments)||L[0];
 const E=SC.experiments.fields;
 return `${head('Expériences','実験 · jikken','Une fiche par expérience. Les résultats ne sont consignés qu’après observation.','<button class="btn red" data-new="experiments">Nouvelle expérience</button>')}
 <div class="flt"><input id="efq" type="search" placeholder="Rechercher (n°, nom, contenu)" value="${esc(f.q)}"><select id="efr" aria-label="Projet"><option value="">Tous les projets</option>${S.research.map(r=>`<option value="${esc(r.id)}" ${f.r===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select><select id="efd" aria-label="Domaine"><option value="">Tous les domaines</option>${doms.map(d=>`<option ${f.d===d?'selected':''}>${esc(d)}</option>`).join('')}</select><select id="efs" aria-label="Tri"><option value="num" ${f.s==='num'?'selected':''}>Tri par numéro</option><option value="date" ${f.s==='date'?'selected':''}>Tri par date</option></select></div>
 <div class="split"><div class="list">${L.map(x=>`<button class="li ${cur&&cur.id===x.id?'on':''}" data-sel="experiments|${esc(x.id)}"><small>n°${esc(x.num||'?')} · ${esc(fds(x.date))} · ${esc(x.status||'')}</small><b>${esc(x.name||'Sans nom')}</b>${x.demo?'<span class="demo">SPÉCIMEN</span>':''}</button>`).join('')||'<p class="empty">Aucune expérience.</p>'}</div>
 <div>${cur?`<div class="rrbar">${detailHead('experiments',cur,`<button class="btn sm ghost" data-mkrep="${esc(cur.id)}">Rédiger le rapport</button>`)}</div>${expPage(cur)}`:''}</div></div>`}
function expPage(x){
 const lines=v=>String(v||'').split('\n').map(y=>y.trim()).filter(Boolean);
 const sec=(n,k,l,body)=>body?`<section class="rr-s"><h4><span class="rr-n">${R[si++]}</span><i>${k}</i>${l}</h4>${body}</section>`:'';
 const R=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII'];let si=0;const N=()=>R[si++];
 const txt=v=>v&&String(v).trim()?`<div class="rr-p">${esc(v)}</div>`:'';
 const list=v=>{const L=lines(v);return L.length>1?`<ol class="rr-ol">${L.map(y=>`<li>${esc(y.replace(/^(\d+[.)]|[-•])\s*/,''))}</li>`).join('')}</ol>`:txt(v)};
 const rs=get('research',x.researchId),reps=S.reports.filter(r=>r.experimentId===x.id).sort(byDate),jr=S.journal.filter(j=>(j.experimentIds||[]).includes(x.id)).sort(byDate);
 const done=DONE.includes(x.status),imgs=(x.images||[]).filter(im=>safeSrc(im.src));
 return `<article class="doc xp">
 <div class="hd"><div><div class="rg">Fiche d’expérience — Ja Sôken</div><small>Konohagakure · Laboratoire « Le Fil et l’Aiguille »${rs?' · '+esc(rs.name):''}</small></div><div class="stamp">${esc(x.status||'—')}</div></div>
 <div class="rp-top"><div class="rp-no"><i>実</i><b>${esc(x.num||'?')}</b><small>expérience</small></div><div><span class="rp-k">${esc(fd(x.date))||'Sans date'}${x.domain?' · '+esc(x.domain):''}</span><h2 class="rr-t">${esc(x.name||'Sans nom')}${demoB(x)}</h2>${rs?`<p class="rp-sub">Programme : ${link('recherches','research',rs)}</p>`:''}</div></div>
 <div class="id"><div><span>Chercheur</span>Ja Sôken</div><div><span>Sujet</span>Ja Sôken (soi-même)</div><div><span>Date</span>${esc(fd(x.date))||'—'}</div><div><span>Domaine</span>${esc(x.domain||'—')}</div><div><span>Statut</span>${esc(x.status||'—')}</div><div><span>Rapports</span>${reps.length}</div></div>
 ${sec(0,'目的','Objectif',txt(x.objective))}
 ${sec(0,'仮説','Hypothèse',lines(x.hypothesis).length?`<div class="rr-h">${lines(x.hypothesis).map((h,i)=>`<div><span>H${i+1}</span>${esc(h.replace(/^[-•\s]+/,''))}</div>`).join('')}</div>`:'')}
 ${sec(0,'器材','Matériel utilisé',lines(x.material).length?`<div class="xp-mat">${String(x.material).split(/[;\n]/).map(y=>y.trim()).filter(Boolean).map(y=>`<span>${esc(y)}</span>`).join('')}</div>`:'')}
 ${sec(0,'手順','Protocole expérimental',list(x.protocol))}
 ${sec(0,'経過','Déroulement',txt(x.deroulement))}
 ${sec(0,'所見','Observations',txt(x.observations))}
 ${sec(0,'結果','Résultats',String(x.results||'').trim()?`<div class="rr-res"><p>${esc(x.results)}</p></div>`:`<div class="xp-wait">${done?'Résultats à saisir.':'En attente des résultats expérimentaux.'}</div>`)}
 ${sec(0,'異常','Anomalies',lines(x.anomalies).length?`<ul class="jp-pb">${lines(x.anomalies).map(y=>`<li>${esc(y.replace(/^[-•\s]+/,''))}</li>`).join('')}</ul>`:'')}
 ${sec(0,'結論','Conclusion',x.conclusion?`<div class="rp-concl">${esc(x.conclusion)}</div>`:'')}
 ${sec(0,'次','Prochaine étape',lines(x.next).length?lines(x.next).map(y=>`<p class="rr-nx rp-next jp-nx">→ ${esc(y)}</p>`).join(''):'')}
 ${sec(0,'図','Images et schémas',imgs.length?`<div class="xp-img">${imgs.map(im=>`<a href="${esc(safeSrc(im.src))}" target="_blank" rel="noopener"><img src="${esc(safeSrc(im.src))}" alt="${esc(im.name||'')}"><span>${esc(im.name||'')}</span></a>`).join('')}</div>`:'')}
 ${sec(0,'資料','Pièces liées',reps.length||jr.length?`<div class="rr-docs">${reps.length?`<div><h5>Rapports</h5><div class="f"><div>${reps.map(r=>link('rapports','reports',r)).join(' ')}</div></div></div>`:''}${jr.length?`<div><h5>Journées</h5><div class="f"><div>${jr.map(j=>link('journal','journal',j)).join(' ')}</div></div></div>`:''}</div>`:(done?'<p class="chip red">Rapport manquant</p>':''))}
 <div class="sign rp-sign"><span class="rp-dist">Sujet unique : le chercheur lui-même</span><span class="s">Ja Sôken</span><span class="hanko">縫</span></div></article>`}

/* --- Rapports --- */
const repLen=r=>{const s=[`Rapport n°${r.dossier||''} — ${r.title||''}`,r.date,r.classification,'Ja Sôken',plain(r.body),r.observations,r.conclusion,'Signature : Ja Sôken'].filter(Boolean).join('\n');return s.length};
function vRapports(){
 const L=[...S.reports].sort((a,b)=>String(b.dossier||'').localeCompare(String(a.dossier||''),'fr',{numeric:true}));
 const cur=get('reports',ui.sel.reports)||L[0];
 return `${head('Rapports scientifiques','報告書 · hōkokusho','Documents officiels du laboratoire. Limite : 4 000 caractères par rapport.','<button class="btn red" data-new="reports">Nouveau rapport</button>')}
 <div class="split"><div class="list">${L.map(x=>`<button class="li ${cur&&cur.id===x.id?'on':''}" data-sel="reports|${esc(x.id)}"><small>Dossier n°${esc(x.dossier||'?')} · ${esc(x.classification||'')} · ${esc(x.status||'')}</small><b>${esc(x.title||'Sans titre')}</b>${x.demo?'<span class="demo">SPÉCIMEN</span>':''}</button>`).join('')||'<p class="empty">Aucun rapport.</p>'}</div>
 <div>${cur?docHTML(cur)+`<div class="row" style="margin-top:12px"><button class="btn sm" data-edit="reports|${esc(cur.id)}">Modifier</button><button class="btn ghost sm" data-exprep="${esc(cur.id)}">Exporter (imprimable / PDF)</button><button class="btn ghost sm" data-del="reports|${esc(cur.id)}">Supprimer</button><span class="count ${repLen(cur)>4000?'over':''}">${repLen(cur).toLocaleString('fr-FR')} / 4 000 caractères</span></div>`:''}</div></div>`}
function docHTML(r){const ex=get('experiments',r.experimentId),rs=get('research',r.researchId)||get('research',ex?.researchId);
 const sec=(n,k,l,body)=>body?`<section class="rr-s"><h4><span class="rr-n">${n}</span><i>${k}</i>${l}</h4>${body}</section>`:'';
 const cut=(v,n)=>{v=String(v||'').replace(/\s+/g,' ').trim();return v.length>n?v.slice(0,n).replace(/\s\S*$/,'')+'…':v};
 const pre=v=>`<div class="rr-p">${esc(v)}</div>`;
 const len=repLen(r),pc=Math.min(100,Math.round(len/40));
 const jr=ex?S.journal.filter(j=>(j.experimentIds||[]).includes(ex.id)).sort(byDate):[];
 const docs=rs?S.archives.filter(a=>a.researchId===rs.id&&a.date&&r.date&&a.date<=r.date).sort(byDate).slice(0,4):[];
 const sib=S.reports.filter(x=>x.id!==r.id&&ex&&x.experimentId===ex.id);
 const n=String(r.dossier||'—');const hasB=!!(r.body&&(plain(r.body).trim()||/<img|<table/.test(r.body)));
 let si=1;const R=['I','II','III','IV','V','VI','VII','VIII'];const N=()=>R[si++-1];
 return `<article class="doc rp">
 <div class="hd"><div><div class="rg">Archives scientifiques — Ja Sôken</div><small>Konohagakure · Laboratoire « Le Fil et l’Aiguille » · Dossier n°${esc(n)}</small></div><div class="stamp">${esc(r.classification||'Interne')}</div></div>
 <div class="rp-top"><div class="rp-no"><i>報</i><b>${esc(n)}</b><small>dossier</small></div><div><span class="rp-k">Rapport scientifique</span><h2 class="rr-t">${esc(r.title||'Sans titre')}${demoB(r)}</h2>${ex?`<p class="rp-sub">Rédigé à la suite de l’expérience ${link('experiences','experiments',ex)}</p>`:''}</div></div>
 <div class="id"><div><span>Chercheur</span>Ja Sôken</div><div><span>Date</span>${esc(fd(r.date))||'—'}</div><div><span>Expérience</span>${ex?esc(ex.num?'n°'+ex.num:T('experiments',ex)):'—'}</div><div><span>Programme</span>${rs?esc(rs.name):'—'}</div><div><span>Statut</span>${esc(r.status||'—')}</div><div><span>Classification</span>${esc(r.classification||'Interne')}</div></div>
 <div class="rp-len"><span>Longueur du rapport</span><div class="bar"><i style="width:${pc}%"></i></div><b class="${len>4000?'over':''}">${len.toLocaleString('fr-FR')} / 4 000 caractères</b></div>
 ${!hasB&&ex&&(ex.objective||ex.hypothesis)?sec(N(),'経緯','Contexte de l’expérience',`<div class="rp-ctx">${ex.objective?`<div><h5>Objectif</h5><p>${esc(cut(ex.objective,320))}</p></div>`:''}${ex.hypothesis?`<div><h5>Hypothèse</h5><p>${esc(cut(ex.hypothesis,320))}</p></div>`:''}</div>`):''}
 ${hasB?sec(N(),'本文','Compte rendu',`<div class="wrapbox rich">${clean(r.body)}</div>`):''}
 ${!hasB&&ex&&ex.results?sec(N(),'結果','Résultats consignés',`<div class="rr-res"><p>${esc(ex.results)}</p>${ex.anomalies?`<p class="rr-an">Anomalie : ${esc(ex.anomalies)}</p>`:''}</div>`):''}
 ${r.observations?sec(N(),'所見','Observations',pre(r.observations)):''}
 ${r.conclusion?sec(N(),'結論','Conclusion',`<div class="rp-concl">${esc(r.conclusion)}</div>`):''}
 ${!hasB&&ex&&ex.next?sec(N(),'次','Suite prévue',`<p class="rr-nx rp-next">→ ${esc(ex.next)}</p>`):''}
 ${jr.length||docs.length||sib.length?sec(N(),'資料','Pièces jointes au dossier',`<div class="rr-docs">${jr.length?`<div><h5>Journées</h5>${jr.map(x=>`<p>${link('journal','journal',x)}</p>`).join('')}</div>`:''}${docs.length?`<div><h5>Documents d’archives</h5>${docs.map(x=>`<p>${link('archives','archives',x)}</p>`).join('')}</div>`:''}${sib.length?`<div><h5>Autres rapports</h5>${sib.map(x=>`<p>${link('rapports','reports',x)}</p>`).join('')}</div>`:''}</div>`):''}
 <div class="sign rp-sign"><span class="rp-dist">Exemplaire unique · ne quitte pas le laboratoire</span><span class="s">Ja Sôken</span><span class="hanko">縫</span></div></article>`}

/* --- Archives --- */
function vArchives(){
 const f=ui.af,q=f.q.toLowerCase();
 const L=S.archives.filter(x=>(!f.c||x.category===f.c||(f.c==='Dossiers des Origines'&&(x.tags||[]).includes('origines')))&&(!q||JSON.stringify(x).toLowerCase().includes(q))).sort(byDate);
 const cur=get('archives',ui.sel.archives);
 return `${head('Archives','保管庫 · hokanko','Bibliothèque centrale : documents, notes, schémas, parchemins et recherches des parents.','<button class="btn red" data-new="archives">Ajouter un document</button>')}
 <div class="flt"><input id="afq" type="search" placeholder="Rechercher (titre, tag, contenu)" value="${esc(f.q)}"><select id="afc" aria-label="Catégorie"><option value="">Toutes les catégories</option><option ${f.c==='Dossiers des Origines'?'selected':''}>Dossiers des Origines</option>${CAT.map(c=>`<option ${f.c===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
 ${cur?`<div class="rrbar">${detailHead('archives',cur,`<button class="btn sm ghost" data-sel="archives|">Refermer la pièce</button>`)}</div>${archPage(cur)}<div style="height:30px"></div>`:''}
 ${(()=>{const OD=OIDS.map(i=>dossier(i)).filter(d=>(!f.c||f.c==='Dossiers des Origines'||(f.c==='Recherches des parents'&&d.id!=='ja'))&&(!q||JSON.stringify(d).toLowerCase().includes(q)));return OD.length?`<h3 style="font-size:18px;margin:4px 0 10px">Dossiers des Origines <small class="hand" style="font-family:Inter">起源 · reliés à la rubrique Les Origines</small></h3><div class="rcards" style="margin-bottom:22px">${OD.map(d=>`<button class="acard" data-or-goto="${d.id}"><div class="th">${esc(d.kanji||OT[d.id].kanji)}</div><div class="b"><b>${esc(d.title)}</b><br><small class="empty">${esc(d.archive)} · ${esc(d.classification)} · ${d.sections.filter(filled).length}/${d.sections.length} sections${d.isNew?' · dossier vierge':''}</small></div></button>`).join('')}</div>`:''})()}
 <div class="rcards">${L.map(x=>{const s=x.file&&/^image\//.test(x.file.type||'')&&safeSrc(x.file.src);return `<button class="acard" data-sel="archives|${esc(x.id)}"><div class="th">${s?`<img src="${esc(s)}" alt="">`:esc(CATK[x.category]||'文')}</div><div class="b"><b>${esc(x.title||'Sans titre')}</b>${x.demo?' <span class="demo">SPÉCIMEN</span>':''}<br><small class="empty">${esc(x.category||'')} · ${esc(fds(x.date))}</small></div></button>`}).join('')||'<p class="empty">Aucun document archivé.</p>'}</div>`}
function archPage(x){
 const sec=(k,l,body)=>body?`<section class="rr-s"><h4><span class="rr-n">${R[si++]}</span><i>${k}</i>${l}</h4>${body}</section>`:'';
 const R=['I','II','III','IV','V','VI'];let si=0;
 const m=String(x.title||'').match(/^([A-Z]{2,6}-\d+[A-Z]?)\s*[—-]\s*(.*)$/),code=m?m[1]:'',ttl=m?m[2]:(x.title||'Sans titre');
 const rs=get('research',x.researchId),k=CATK[x.category]||'文';
 const f=x.file,src=f&&safeSrc(f.src),isImg=src&&/^image\//.test(f.type||'');
 const sib=rs?S.archives.filter(a=>a.id!==x.id&&a.researchId===rs.id).sort(byDate).slice(0,6):[];
 return `<article class="doc ar">
 <div class="hd"><div><div class="rg">Archives du laboratoire — Ja Sôken</div><small>Konohagakure · Laboratoire « Le Fil et l’Aiguille » · Pièce ${esc(code||'non cotée')}</small></div><div class="stamp">${esc(x.category||'Document')}</div></div>
 <div class="rp-top"><div class="rp-no"><i>保</i><b class="ar-k">${esc(k)}</b><small>${esc(code||'pièce')}</small></div><div><span class="rp-k">${esc(fd(x.date))||'Sans date'}${x.category?' · '+esc(x.category):''}</span><h2 class="rr-t">${esc(ttl)}${demoB(x)}</h2>${rs?`<p class="rp-sub">Versée au programme ${link('recherches','research',rs)}</p>`:''}</div></div>
 <div class="id"><div><span>Cote</span>${esc(code||'—')}</div><div><span>Date</span>${esc(fd(x.date))||'—'}</div><div><span>Catégorie</span>${esc(x.category||'—')}</div><div><span>Programme</span>${rs?esc(rs.name):'—'}</div><div><span>Archiviste</span>Ja Sôken</div><div><span>Pièce jointe</span>${f?(isImg?'image':'fichier'):'aucune'}</div></div>
 ${(x.tags||[]).length?`<p class="ar-tags">${x.tags.map(t=>`<span class="chip red">#${esc(t)}</span>`).join(' ')}</p>`:''}
 ${sec('概要','Description',x.description?`<div class="rr-p">${esc(x.description)}</div>`:'')}
 ${sec('図','Pièce jointe',src?(isImg?`<a class="ar-img" href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt="${esc(f.name||ttl)}"><span>${esc(f.name||ttl)}</span></a>`:`<div class="f"><div><a href="${esc(src)}" target="_blank" rel="noopener">Ouvrir le fichier : ${esc(f.name||'pièce jointe')}</a></div></div>`):'')}
 ${x.body&&(plain(x.body).trim()||/<img|<table/.test(x.body))?sec('本文','Contenu de la pièce',`<div class="wrapbox rich">${clean(x.body)}</div>`):''}
 ${sec('資料','Autres pièces du même programme',sib.length?`<div class="f"><div>${sib.map(a=>link('archives','archives',a)).join(' ')}</div></div>`:'')}
 <div class="sign rp-sign"><span class="rp-dist">Archive scellée · consultation sur place</span><span class="s">Ja Sôken</span><span class="hanko">縫</span></div></article>`}
function fileView(f){if(!f)return'';const s=safeSrc(f.src);if(!s)return'';return /^image\//.test(f.type||'')?`<p><a href="${esc(s)}" target="_blank" rel="noopener"><img src="${esc(s)}" alt="${esc(f.name||'')}" style="max-width:100%;max-height:420px;border:1px solid var(--line)"></a></p>`:`<p><a href="${esc(s)}" target="_blank" rel="noopener">Ouvrir le fichier : ${esc(f.name||'pièce jointe')}</a></p>`}

/* --- Calendrier --- */
function dayItems(d){const out=[];
 S.events.forEach(e=>{if(e.date===d)out.push({t:'ev',l:(e.done?'✓ ':'')+e.title,c:'events',x:e,v:'calendrier'})});
 S.experiments.forEach(e=>{if(e.date===d)out.push({t:'exp',l:'Exp. '+T('experiments',e),c:'experiments',x:e,v:'experiences'})});
 S.journal.forEach(e=>{if(e.date===d)out.push({t:'jr',l:'Journal : '+(e.title||''),c:'journal',x:e,v:'journal'})});
 S.reports.forEach(e=>{if(e.date===d)out.push({t:'rp',l:'Rapport n°'+(e.dossier||''),c:'reports',x:e,v:'rapports'})});return out}
function vCalendrier(){
 const now=new Date();if(!ui.cal)ui.cal=[now.getFullYear(),now.getMonth()];
 const [Y,M]=ui.cal,first=new Date(Y,M,1),start=addD(first,-((first.getDay()+6)%7));
 const t=today(),days=[];for(let i=0;i<42;i++)days.push(addD(start,i));
 const sel=ui.day||t;const its=dayItems(sel);
 const R=get('research',ui.tlr)||mainProject();
 return `${head('Calendrier scientifique','予定 · yotei','Séances, expériences prévues, échéances et chronologie du projet.',`<button class="btn red" data-new="events" data-pre="date|${esc(sel)}">Ajouter une échéance</button>`)}
 <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))"><div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="btn ghost sm" id="calP" aria-label="Mois précédent">←</button><div class="calm"><i>${['一','二','三','四','五','六','七','八','九','十','十一','十二'][M]}月</i><div><b>${first.toLocaleDateString('fr-FR',{month:'long'})}</b><span>${Y}</span></div></div><button class="btn ghost sm" id="calN" aria-label="Mois suivant">→</button></div>
 <div class="cal">${['L','M','M','J','V','S','D'].map(d=>`<div class="h">${d}</div>`).join('')}${days.map(d=>{const k=ymd(d),it=dayItems(k);return `<button data-day="${k}" class="${d.getMonth()!==M?'out':''} ${k===t?'td':''} ${k===sel?'sel':''} ${it.length?'has':''}"><b>${d.getDate()}</b>${it.slice(0,3).map(o=>`<i class="t-${o.t}">${esc(o.l)}</i>`).join('')}${it.length>3?`<i>+${it.length-3}</i>`:''}</button>`}).join('')}</div></div>
 <div class="card calday">${(()=>{const D=pd(sel)||new Date();const TK={ev:['予','Échéance'],exp:['実','Expérience'],jr:['日','Journal'],rp:['報','Rapport']};
 return `<div class="cd-h"><div class="cd-n"><b>${D.getDate()}</b><small>${D.toLocaleDateString('fr-FR',{month:'short'})}</small></div><div><span class="cd-w">${D.toLocaleDateString('fr-FR',{weekday:'long'})}</span><h3>${esc(fd(sel))}</h3><span class="cd-c">${its.length?its.length+' élément'+(its.length>1?'s':'')+' consigné'+(its.length>1?'s':''):'Aucune entrée'}</span></div></div>
 ${its.length?`<div class="cd-list">${its.map(o=>{const k=TK[o.t]||['記',''];const lab=o.c==='events'?esc(o.x.title||''):esc(o.l.replace(/^(Exp\. |Journal : )/,''));
  return `<div class="cd-it t-${o.t}"><span class="cd-k">${k[0]}</span><div><small>${k[1]}${o.c==='events'&&o.x.type&&o.x.type!=='Échéance'?' · '+esc(o.x.type):''}${o.c==='events'&&o.x.done?' · fait':''}</small>${o.c==='events'?`<button class="cd-ev" data-edit="events|${esc(o.x.id)}">${lab}</button><span class="cd-ro">${lab}</span>`:link(o.v,o.c,o.x).replace(esc(T(o.c,o.x)),lab)}</div></div>`}).join('')}</div>`:'<p class="cd-empty">Rien ce jour-là.</p>'}`})()}</div></div>
 <div class="card" style="margin-top:18px"><div class="vh" style="margin-bottom:10px"><h3 style="margin:0">Chronologie du projet</h3><select id="tlr" class="btn ghost sm" aria-label="Projet">${S.research.map(r=>`<option value="${esc(r.id)}" ${R&&R.id===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select></div>${R?timeline(R):'<p class="empty">Crée une recherche avec une date de commencement pour voir sa chronologie.</p>'}</div>`}
function timeline(R){const s=pd(R.startDate);if(!s)return '<p class="empty">Ce projet n’a pas de date de commencement.</p>';
 const n=Math.max(1,+R.weeks||6),ph=String(R.phases||'').split('\n').map(x=>x.trim()).filter(Boolean),t=today();
 const exps=S.experiments.filter(e=>e.researchId===R.id);
 let h='<div class="tl">';for(let w=0;w<n;w++){const a=ymd(addD(s,7*w)),b=ymd(addD(s,7*w+6));
  const ex=exps.filter(e=>e.date>=a&&e.date<=b),ev=S.events.filter(e=>(e.researchId===R.id||!e.researchId)&&e.date>=a&&e.date<=b);
  const st=t>b?'past':t>=a?'now':'';
  h+=`<div class="wk ${st}"><div><b>Semaine ${w+1}</b><br><small class="empty">${esc(fds(a))} → ${esc(fds(b))}</small></div><div>${ph[w]?`<div class="hand">${esc(ph[w])}</div>`:''}
  ${ex.map(e=>{const done=DONE.includes(e.status),miss=done&&!S.reports.some(r=>r.experimentId===e.id);return `<span class="chip ${done?'green':''}">${done?'Réalisée':'Prévue'} · ${link('experiences','experiments',e)}</span>${miss?' <span class="chip red">rapport manquant</span>':''}`}).join(' ')}
  ${ev.map(e=>`<span class="chip ${e.done?'green':''}">${e.done?'✓ ':''}${esc(e.title)}</span>`).join(' ')}
  ${!ex.length&&!ev.length?'<span class="empty">Aucune expérience planifiée cette semaine.</span>':''}</div></div>`}
 return h+'</div>'}

/* --- Grand livre --- */
function bookData(){
 const it=[];
 S.research.filter(x=>!x.demo).forEach(r=>it.push({d:r.startDate,k:'Ouverture d’une recherche',c:'research',x:r}));
 S.journal.filter(x=>!x.demo).forEach(j=>it.push({d:j.date,k:'Journal de bord',c:'journal',x:j}));
 S.experiments.filter(x=>!x.demo).forEach(e=>it.push({d:e.date,k:'Expérience',c:'experiments',x:e}));
 S.reports.filter(x=>!x.demo).forEach(r=>it.push({d:r.date,k:'Rapport',c:'reports',x:r}));
 S.events.filter(x=>!x.demo&&x.done&&x.type==='Étape du projet').forEach(e=>it.push({d:e.date,k:'Étape validée',c:'events',x:e}));
 it.sort((a,b)=>(a.d||'9999').localeCompare(b.d||'9999')||(a.x.createdAt||0)-(b.x.createdAt||0));
 const ch=[];let p=3;const ord=OIDS.map(i=>get('origins',i)).filter(Boolean);if(ord.length){const c={key:'or',t:'Prologue — Les Origines',items:[]};ord.forEach(x=>c.items.push({d:'',k:'Les Origines',c:'origins',x,p:p++}));ch.push(c)}
 it.forEach(o=>{const d=pd(o.d),key=d?d.getFullYear()+'-'+pad(d.getMonth()+1):'sans';let c=ch[ch.length-1];if(!c||c.key!==key){c={key,t:d?d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'}):'Sans date',items:[]};ch.push(c)}o.p=p++;c.items.push(o)});
 return {ch,p,ann:S.archives.filter(x=>!x.demo).sort(byDate)}}
const ROM=n=>['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'][n]||String(n+1);
function bookEntry(o){const x=o.x;
 if(o.c==='origins')return dossierBody(x,{book:true});
 if(o.c==='journal')return `<h3 style="font-size:26px">${esc(x.title)}</h3><div class="dt">${esc(fd(x.date))}</div>${SC.journal.fields.filter(f=>f.t==='area'||f.k==='decision').map(f=>fieldBlock(f.l,x[f.k])).join('')}${richBlock('Page libre',x.body)}`;
 if(o.c==='experiments')return `<h3 style="font-size:26px">Expérience ${esc(T('experiments',x))}</h3><div class="dt">${esc(fd(x.date))} · ${esc(x.status||'')}</div>${SC.experiments.fields.filter(f=>f.t==='area').map(f=>fieldBlock(f.l,x[f.k])).join('')}`;
 if(o.c==='reports')return docHTML(x);
 if(o.c==='research')return `<h3 style="font-size:26px">${esc(x.name)}</h3><div class="dt">Commencé le ${esc(fd(x.startDate))}</div>${fieldBlock('Description',x.description)}${fieldBlock('Objectifs',x.objectives)}${fieldBlock('Hypothèses',x.hypotheses)}`;
 return `<h3 style="font-size:24px">${esc(x.title)}</h3><div class="dt">${esc(fd(x.date))}</div>${fieldBlock('Note',x.note)}`}
function bookHTML(forExport){
 const B=bookData(),m=META;let toc='',body='';
 B.ch.forEach((c,i)=>{toc+=`<li class="ch"><span>Chapitre ${ROM(i)} — ${esc(c.t)}</span><span>${c.items[0].p}</span></li>`+c.items.map(o=>`<li><span>${esc(o.k)} : ${esc(T(o.c,o.x))}</span><span>${o.p}</span></li>`).join('');
  body+=`<div class="chap"><small>Chapitre ${ROM(i)}</small><h3 style="text-transform:capitalize">${esc(c.t)}</h3></div>`+c.items.map(o=>`<section class="page bpage"><span class="pn">Page ${o.p}</span><div class="kind">${esc(o.k)}</div>${bookEntry(o)}</section>`).join('')});
 const ex=S.experiments.filter(x=>!x.demo).sort((a,b)=>String(a.num||'').localeCompare(String(b.num||''),'fr',{numeric:true}));
 const idx=`<section class="page bpage"><div class="kind">Index</div><h3 style="font-size:26px">Index des expériences</h3>${ex.length?`<ul class="toc">${ex.map(e=>{const o=B.ch.flatMap(c=>c.items).find(y=>y.x===e);return `<li><span>n°${esc(e.num||'?')} — ${esc(e.name||'')} (${esc(e.status||'')})</span><span>${o?o.p:'—'}</span></li>`}).join('')}</ul>`:'<p class="empty">Aucune expérience encore.</p>'}</section>`;
 const ann=`<section class="page bpage"><div class="kind">Annexes</div><h3 style="font-size:26px">Documents d’archives</h3>${B.ann.length?B.ann.map(a=>`<div class="f"><h4>${esc(a.title)} — ${esc(a.category||'')} · ${esc(fds(a.date))}</h4><div>${esc(a.description||'')}</div>${forExport?'':fileView(a.file)}</div>`).join(''):'<p class="empty">Aucun document annexé.</p>'}</section>`;
 const concl=`<section class="page bpage"><div class="kind">Conclusion générale</div>${m.conclusion?`<div style="white-space:pre-wrap">${esc(m.conclusion)}</div>`:'<p class="empty">La conclusion générale sera écrite quand le cycle de recherche le permettra.</p>'}</section>`;
 return `<div class="book"><div class="cover"><div class="k">${esc(m.kanji||'糸針')}</div><h2>${esc(m.title||'Le Grand Livre de Ja Sôken')}</h2><p>${esc(m.subtitle||'Travaux du laboratoire « Le Fil et l’Aiguille » — Konohagakure')}</p><p>« Tout être peut être défait. Tout être peut être recomposé. »</p><div class="thread"></div></div>
 <section class="page bpage"><span class="pn">Page 2</span><div class="kind">Table des matières</div><ul class="toc">${toc||'<li><span class="empty">Le livre est vide : il se remplira avec tes journées, expériences et rapports.</span></li>'}<li class="ch"><span>Index des expériences</span><span></span></li><li class="ch"><span>Annexes</span><span></span></li><li class="ch"><span>Conclusion générale</span><span></span></li></ul></section>
 ${body}${idx}${ann}${concl}</div>`}
function vLivre(){const n=COLS.reduce((k,c)=>k+S[c].filter(x=>x.demo).length,0);
 return `${head('Le Grand Livre','書 · sho','Compilé automatiquement, dans l’ordre chronologique. Les spécimens n’y figurent pas.','<button class="btn ghost" id="bCover">Personnaliser la couverture et la conclusion</button><button class="btn red" id="bBook">Exporter le livre (imprimable / PDF)</button>')}${n?`<p class="empty">${n} spécimen(s) sont exclus du livre.</p>`:''}${bookHTML(false)}`}

/* --- Recherche globale --- */
function vSearch(){const q=ui.q.trim().toLowerCase();
 const V={research:['recherches','Recherches'],experiments:['experiences','Expériences'],reports:['rapports','Rapports'],journal:['journal','Journal'],archives:['archives','Archives'],events:['calendrier','Calendrier'],origins:['origines','Origines']};
 if(!q)return head('Recherche','検索','Tape un mot dans la barre de recherche.');
 const parts=COLS.map(c=>{const h=S[c].filter(x=>JSON.stringify(x).toLowerCase().includes(q)).sort(byDate);return h.length?`<section><h3>${V[c][1]} (${h.length})</h3><ul class="act">${h.map(x=>`<li><span>${c==='events'?`<button class="btn ghost sm" data-edit="events|${esc(x.id)}">${esc(T(c,x))}</button>`:link(V[c][0],c,x)}</span><span class="hand">${esc(fds(x.date||x.startDate))}</span></li>`).join('')}</ul></section>`:''}).join('');
 return head('Recherche','検索 · kensaku','Résultats pour « '+esc(ui.q)+' »')+`<div class="hits">${parts||'<p class="empty">Aucun résultat.</p>'}</div>`}

/* ====== Éditeur ====== */
let ED=null;
function refOpts(c,v){return `<option value="">—</option>`+S[c].map(x=>`<option value="${esc(x.id)}" ${v===x.id?'selected':''}>${esc(T(c,x))}</option>`).join('')}
function fieldInput(f,v){const id='fe_'+f.k;
 switch(f.t){
 case 'text':case 'date':case 'number':return `<label class="${f.w?'w':''}">${esc(f.l)}<input id="${id}" type="${f.t}" value="${esc(v??'')}" ${f.t==='number'?'min="0"':''}></label>`;
 case 'tags':return `<label>${esc(f.l)}<input id="${id}" type="text" value="${esc((v||[]).join(', '))}"></label>`;
 case 'select':return `<label>${esc(f.l)}<select id="${id}">${f.o.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
 case 'check':return `<label style="flex-direction:row;align-items:center;gap:8px"><input id="${id}" type="checkbox" ${v?'checked':''} style="min-height:auto;width:22px;height:22px">${esc(f.l)}</label>`;
 case 'area':return `<label class="w">${esc(f.l)}<textarea id="${id}">${esc(v??'')}</textarea></label>`;
 case 'ref':return `<label>${esc(f.l)}<select id="${id}">${refOpts(f.c,v)}</select></label>`;
 case 'refs':return `<div class="w"><label>${esc(f.l)}</label><div class="chk" id="${id}">${S[f.c].length?S[f.c].map(x=>`<label><input type="checkbox" value="${esc(x.id)}" ${(v||[]).includes(x.id)?'checked':''}> ${esc(T(f.c,x))}</label>`).join(''):'<span class="empty">Rien à lier pour l’instant.</span>'}</div></div>`;
 case 'rich':return `<div class="w"><label>${esc(f.l)}</label><div class="tb" data-for="${id}"><button type="button" data-c="h2">Titre</button><button type="button" data-c="h3">Sous-titre</button><button type="button" data-c="p">Paragraphe</button><button type="button" data-c="bold"><b>G</b></button><button type="button" data-c="italic"><i>I</i></button><button type="button" data-c="ul">• Liste</button><button type="button" data-c="ol">1. Liste</button><button type="button" data-c="table">Tableau</button><button type="button" data-c="img">Image</button><button type="button" data-c="annot" class="hand" style="color:var(--red)">Annotation</button></div><div class="ed rich" id="${id}" contenteditable="true" aria-label="${esc(f.l)}">${clean(v||'')}</div></div>`;
 case 'images':return `<div class="w"><label>${esc(f.l)}</label><div class="imgs" id="${id}"></div><button type="button" class="btn ghost sm" data-up="${id}" style="margin-top:6px">Ajouter une image</button></div>`;
 case 'file':return `<div><label>${esc(f.l)}</label><div id="${id}" class="hand"></div><button type="button" class="btn ghost sm" data-up="${id}" style="margin-top:6px">Choisir un fichier</button></div>`;
 }}
function openEditor(col,item,pre){
 const x=item?JSON.parse(JSON.stringify(item)):{...(pre||{})};
 if(!item){if(col==='journal'||col==='events'||col==='experiments'||col==='reports'||col==='archives')x.date=x.date||today();if(col==='research'){x.startDate=x.startDate||today();x.weeks=x.weeks||6;x.status=x.status||"À l'étude";x.progress=x.progress||0}
  if(col==='experiments'&&!x.num){const m=Math.max(0,...S.experiments.map(e=>parseInt(e.num)||0));x.num=String(m+1).padStart(3,'0');x.status='Prévue';if(!x.researchId&&mainProject())x.researchId=mainProject().id}
  if(col==='reports'&&!x.dossier){const m=Math.max(0,...S.reports.map(e=>parseInt(e.dossier)||0));x.dossier=String(m+1).padStart(3,'0');x.classification='Confidentiel';x.status=x.status||'Brouillon'}
  if(col==='journal'&&!x.researchIds&&mainProject())x.researchIds=[mainProject().id]}
 ED={col,x,id:item?.id||null,images:x.images||[],file:x.file||null};
 const s=SC[col];
 $('#sheet').innerHTML=`<h3>${item?'Modifier':'Nouvelle fiche'} — ${s.one}</h3>${x.demo?'<p><span class="demo">SPÉCIMEN</span> Ce document est un spécimen de registre.</p>':''}<form id="edf" class="form">${s.fields.map(f=>fieldInput(f,x[f.k])).join('')}</form>
 <input type="file" id="upIn" hidden><div class="foot"><span class="count" id="cnt"></span><div class="row"><button class="btn ghost" id="edCancel" type="button">Annuler</button><button class="btn red" id="edSave" type="button">Enregistrer</button></div></div>`;
 drawUploads();$('#modal').classList.add('on');countRep();
 const first=$('#sheet input,#sheet textarea');first&&first.focus()}
function drawUploads(){if(!ED)return;const im=$('#fe_images');if(im)im.innerHTML=ED.images.map((m,i)=>safeSrc(m.src)?`<figure><img src="${esc(safeSrc(m.src))}" alt="${esc(m.name||'')}"><button type="button" data-rmimg="${i}" aria-label="Retirer">✕</button></figure>`:'').join('')||'<span class="empty">Aucune image.</span>';
 const fl=$('#fe_file');if(fl)fl.innerHTML=ED.file?`${esc(ED.file.name||'fichier')} <button type="button" class="btn ghost sm" data-rmfile="1">Retirer</button>`:'<span class="empty">Aucun fichier.</span>'}
function collect(){const x={...ED.x};SC[ED.col].fields.forEach(f=>{const e=document.getElementById('fe_'+f.k);if(!e&&f.t!=='images')return;
 switch(f.t){case 'number':x[f.k]=e.value===''?'':Number(e.value);break;case 'check':x[f.k]=e.checked;break;case 'tags':x[f.k]=e.value.split(',').map(s=>s.trim()).filter(Boolean);break;
 case 'refs':x[f.k]=[...e.querySelectorAll('input:checked')].map(i=>i.value);break;case 'rich':x[f.k]=clean(e.innerHTML);break;case 'images':x[f.k]=ED.images;break;case 'file':x[f.k]=ED.file;break;default:x[f.k]=e.value}});return x}
function countRep(){if(!ED||ED.col!=='reports')return;const n=repLen(collect()),c=$('#cnt');c.textContent=n.toLocaleString('fr-FR')+' / 4 000 caractères'+(n>4000?' — trop long, raccourcis avant d’enregistrer':'');c.classList.toggle('over',n>4000)}
async function saveEditor(){const x=collect();const miss=SC[ED.col].fields.filter(f=>f.req&&!String(x[f.k]??'').trim());if(miss.length){toast('À remplir : '+miss.map(f=>f.l).join(', '));return}
 if(ED.col==='reports'&&repLen(x)>4000){toast('Le rapport dépasse 4 000 caractères ('+repLen(x)+'). Raccourcis-le.');return}
 if(ED.id)x.id=ED.id;const b=$('#edSave');b.disabled=true;b.textContent='Enregistrement…';
 try{const c=ED.col,id=await save(c,x);ui.sel[c]=id;closeModal();toast('Enregistré.');const V={research:'recherches',experiments:'experiences',reports:'rapports',journal:'journal',archives:'archives',events:'calendrier'};if(ui.view!=='bureau'&&ui.view!==V[c]&&!(c==='events'&&ui.view==='calendrier'))go(V[c]);else render()}catch(e){b.disabled=false;b.textContent='Enregistrer'}}
function closeModal(){if(ED&&ED.or&&ED.or.sec&&ED.or.dirty){clearTimeout(osT);saveSec()}$('#modal').classList.remove('on');$('#sheet').innerHTML='';ED=null}
async function upload(file,keepAlpha){
 if(assets){try{const r=await assets.upload(file);return {src:r.url||('/_blob/'+r.id),id:r.id,name:file.name,type:r.contentType||file.type}}catch(e){toast('Envoi refusé : '+(e?.message||e?.code||'erreur'));return null}}
 if(!/^image\//.test(file.type)){toast('Sans stockage de fichiers, seules les images peuvent être jointes.');return null}
 const img=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=URL.createObjectURL(file)});
 const k=Math.min(1,900/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
 return keepAlpha?{src:cv.toDataURL('image/png'),name:file.name,type:'image/png'}:{src:cv.toDataURL('image/jpeg',.72),name:file.name,type:'image/jpeg'}}
let upTarget=null;

/* ====== Dialogue de confirmation ====== */
function confirmBox(msg,ok,label='Supprimer'){$('#sheet').innerHTML=`<h3>Confirmation</h3><p>${msg}</p><div class="foot"><span></span><div class="row"><button class="btn ghost" id="cfNo">Annuler</button><button class="btn red" id="cfYes">${esc(label)}</button></div></div>`;$('#modal').classList.add('on');$('#cfNo').onclick=closeModal;$('#cfYes').onclick=async()=>{$('#cfYes').disabled=true;try{await ok()}finally{closeModal();render()}}}

/* ====== Export / import ====== */
async function saveFile(name,data,mime){
 if(dl){try{await dl.save({filename:name,data});toast('Fichier proposé au téléchargement.');return}catch(e){try{await dl.save({filename:name,data:new Blob([data],{type:mime})});toast('Fichier proposé au téléchargement.');return}catch(e2){if(e2?.code==='cancelled'||e2?.code==='declined')return}}}
 $('#sheet').innerHTML=`<h3>Copier le contenu</h3><p>Le téléchargement n’est pas disponible ici. Copie ce contenu et colle-le dans un fichier nommé <b>${esc(name)}</b>.</p><textarea id="cpT" style="width:100%;min-height:240px;font:13px monospace" readonly></textarea><div class="foot"><span></span><div class="row"><button class="btn ghost" id="cpX">Fermer</button><button class="btn red" id="cpC">Copier</button></div></div>`;
 $('#cpT').value=data;$('#modal').classList.add('on');$('#cpX').onclick=closeModal;$('#cpC').onclick=async()=>{try{await navigator.clipboard.writeText(data);toast('Copié.')}catch(e){$('#cpT').select();toast('Sélectionne le texte et copie-le (Ctrl+C).')}}}
function absUrls(h){return h.replace(/(src|href)="\/_blob\//g,'$1="'+location.origin+'/_blob/')}
let PCSS='';fetch('parchemin.css').then(r=>r.ok?r.text():'').then(x=>{PCSS=x.replace(/url\(fonts\//g,'url('+new URL('fonts/',location.href).href)}).catch(()=>{});
function printDoc(title,inner){const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n')+'\n'+PCSS+'\n.doc,.page,.odoc,.card{transform:none!important}';
 return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(title)}</title><link href="https://fonts.googleapis.com/css2?family=Reggae+One&family=Shippori+Mincho:wght@500;700;800&family=Yuji+Syuku&family=Caveat:wght@500;700&display=swap" rel="stylesheet"><style>${css}
:root{color-scheme:dark}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{padding:24px}.cover::before{display:none}.page,.doc{box-shadow:none}.bpage,.doc{break-inside:avoid-page}.chap{break-before:page}.cover{break-after:page}@media print{body{padding:0}@page{margin:16mm}}</style></head><body><p style="font:13px sans-serif;color:#A1A1AA" class="noprint">Pour obtenir un PDF : Fichier → Imprimer → Enregistrer au format PDF.</p><style>@media print{.noprint{display:none}}</style>${absUrls(inner)}</body></html>`}
function exportJSON(){const o={app:'bureau-ja-soken',version:1,exportedAt:new Date().toISOString(),meta:META};COLS.forEach(c=>o[c]=S[c]);saveFile('bureau-ja-soken-'+today()+'.json',JSON.stringify(o,null,1),'application/json')}
async function importJSON(file){let o;try{o=JSON.parse(await file.text())}catch(e){toast('Fichier illisible.');return}
 const n=COLS.reduce((k,c)=>k+(Array.isArray(o[c])?o[c].length:0),0);if(!n&&!o.meta){toast('Aucune donnée reconnue dans ce fichier.');return}
 confirmBox(`Importer ${n} élément(s) ? Les éléments portant le même identifiant seront remplacés ; les autres sont conservés.`,async()=>{let k=0;for(const c of COLS)for(const x of(Array.isArray(o[c])?o[c]:[])){if(!x||typeof x!=='object')continue;try{await save(c,{...x,id:String(x.id||uid()).replace(/[^\w\-.~:@+]/g,'')||uid()});k++}catch(e){}}if(o.meta&&typeof o.meta==='object')await saveMeta(o.meta);toast(k+' élément(s) importé(s).')},'Importer')}

/* ====== Événements ====== */
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-new],[data-edit],[data-del],[data-sel],[data-go],[data-day],[data-mkrep],[data-exprep],[data-up],[data-rmimg],[data-rmfile],.tb button,#rmDemo,#bBg,#bFg,#bLayReset,#calP,#calN,#bCover,#bBook,#edCancel,#edSave,#bExport,#bImport');
 if(!t)return;
 if(t.dataset.go){e.preventDefault();const[v,c,id]=t.dataset.go.split('|');if(c==='events'){openEditor('events',get('events',id));return}go(v,c,id);return}
 if(t.dataset.new){const pre={};if(t.dataset.pre){const[k,v]=t.dataset.pre.split('|');pre[k]=v}openEditor(t.dataset.new,null,pre);return}
 if(t.dataset.edit){const[c,id]=t.dataset.edit.split('|');openEditor(c,get(c,id));return}
 if(t.dataset.del){const[c,id]=t.dataset.del.split('|');const x=get(c,id);confirmBox(`Supprimer définitivement « ${esc(T(c,x))} » ? Cette action ne peut pas être annulée (pense à exporter une sauvegarde).`,async()=>{await del(c,id);delete ui.sel[c];toast('Supprimé.')});return}
 if(t.dataset.sel){const[c,id]=t.dataset.sel.split('|');ui.sel[c]=id;render();if(c==='archives'&&id)document.querySelector('.rrbar')?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(t.dataset.day){ui.day=t.dataset.day;render();return}
 if(t.dataset.mkrep){const ex=get('experiments',t.dataset.mkrep);openEditor('reports',null,{experimentId:ex.id,researchId:ex.researchId||'',title:ex.name||'',date:ex.date||today(),observations:ex.observations||'',conclusion:ex.conclusion||'',status:String(ex.results||'').trim()?'Brouillon':'En attente de résultats'});return}
 if(t.dataset.exprep){const r=get('reports',t.dataset.exprep);saveFile('rapport-'+(r.dossier||'x')+'-ja-soken.html',printDoc('Rapport n°'+(r.dossier||''),docHTML(r)),'text/html');return}
 if(t.dataset.up){upTarget=t.dataset.up;const i=$('#upIn');i.accept=upTarget==='fe_file'?'image/*,application/pdf':'image/*';i.value='';i.click();return}
 if(t.dataset.rmimg){ED.images.splice(+t.dataset.rmimg,1);drawUploads();return}
 if(t.dataset.rmfile){ED.file=null;drawUploads();return}
 if(t.matches('.tb button')){e.preventDefault();const ed=document.getElementById(t.parentElement.dataset.for);ed.focus();const c=t.dataset.c;
  if(c==='h2'||c==='h3'||c==='p')document.execCommand('formatBlock',false,c);else if(c==='bold'||c==='italic')document.execCommand(c);
  else if(c==='ul')document.execCommand('insertUnorderedList');else if(c==='ol')document.execCommand('insertOrderedList');
  else if(c==='table')document.execCommand('insertHTML',false,'<table><tbody>'+'<tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>'.repeat(3)+'</tbody></table><p><br></p>');
  else if(c==='annot'){const s=getSelection().toString()||'annotation';document.execCommand('insertHTML',false,'<span class="annot">'+esc(s)+'</span>&nbsp;')}
  else if(c==='img'){ED.richTarget=ed;ED.range=getSelection().rangeCount?getSelection().getRangeAt(0):null;upTarget='rich';const i=$('#upIn');i.accept='image/*';i.value='';i.click()}
  countRep();return}
 if(t.id==='bBg'||t.id==='bFg'){upTarget=t.id==='bBg'?'bgLayer':'fgLayer';let i=$('#upLay');if(!i){i=document.createElement('input');i.type='file';i.id='upLay';i.hidden=true;document.body.appendChild(i)}i.accept=upTarget==='fgLayer'?'image/png,image/webp,image/*':'image/*';i.value='';i.click();return}
 if(t.id==='bLayReset'){await saveMeta({bgLayer:'',fgLayer:''});toast('Images d’origine rétablies.');return}
 if(t.id==='rmDemo'){const L=COLS.flatMap(c=>S[c].filter(x=>x.demo).map(x=>[c,x.id]));confirmBox(`Retirer les ${L.length} spécimen(s) de registre ? Les autres documents ne sont pas touchés.`,async()=>{for(const[c,id]of L)await del(c,id);toast('Spécimens retirés.')});return}
 if(t.id==='calP'||t.id==='calN'){let[y,m]=ui.cal;m+=t.id==='calN'?1:-1;if(m<0){m=11;y--}if(m>11){m=0;y++}ui.cal=[y,m];render();return}
 if(t.id==='bBook'){saveFile('grand-livre-ja-soken.html',printDoc(META.title||'Le Grand Livre de Ja Sôken',bookHTML(true)),'text/html');return}
 if(t.id==='bCover'){$('#sheet').innerHTML=`<h3>Couverture et conclusion</h3><div class="form"><label>Grand kanji<input id="mk" value="${esc(META.kanji||'糸針')}"></label><label>Titre<input id="mt" value="${esc(META.title||'Le Grand Livre de Ja Sôken')}"></label><label class="w">Sous-titre<input id="ms" value="${esc(META.subtitle||'Travaux du laboratoire « Le Fil et l’Aiguille » — Konohagakure')}"></label><label class="w">Conclusion générale<textarea id="mc" style="min-height:160px">${esc(META.conclusion||'')}</textarea></label></div><div class="foot"><span></span><div class="row"><button class="btn ghost" id="edCancel">Annuler</button><button class="btn red" id="mSave">Enregistrer</button></div></div>`;$('#modal').classList.add('on');
  $('#mSave').onclick=async()=>{await saveMeta({kanji:$('#mk').value,title:$('#mt').value,subtitle:$('#ms').value,conclusion:$('#mc').value});closeModal();toast('Livre mis à jour.')};return}
 if(t.id==='edCancel'){closeModal();return}
 if(t.id==='edSave'){saveEditor();return}
 if(t.id==='bExport'){exportJSON();return}
 if(t.id==='bImport'){$('#fImport').value='';$('#fImport').click();return}
});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='upLay'){const f=t.files[0];if(!f)return;toast('Envoi en cours…');const r=await upload(f,upTarget==='fgLayer');if(r){await saveMeta({[upTarget]:r.src});toast('Bandeau mis à jour.')}return}
 if(t.id==='upIn'){const f=t.files[0];if(!f)return;toast('Envoi en cours…');const r=await upload(f);if(r&&upTarget==='banner'){await saveMeta({banner:r.src});toast('Bandeau mis à jour.');return}if(!r||!ED)return;
  if(upTarget==='fe_images'){ED.images.push(r);drawUploads()}else if(upTarget==='fe_file'){ED.file=r;drawUploads()}
  else if(upTarget==='rich'){const ed=ED.richTarget;ed.focus();if(ED.range){const s=getSelection();s.removeAllRanges();s.addRange(ED.range)}document.execCommand('insertHTML',false,`<img src="${esc(r.src)}" alt="${esc(r.name||'')}">`)}
  toast('Ajouté.');return}
 if(t.id==='fImport'&&t.files[0]){importJSON(t.files[0]);return}
 if(t.id==='efr'){ui.ef.r=t.value;render()}if(t.id==='efd'){ui.ef.d=t.value;render()}if(t.id==='efs'){ui.ef.s=t.value;render()}
 if(t.id==='afc'){ui.af.c=t.value;render()}if(t.id==='tlr'){ui.tlr=t.value;render()}
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='jq'){ui.jq=t.value;render()}if(t.id==='efq'){ui.ef.q=t.value;render()}if(t.id==='afq'){ui.af.q=t.value;render()}
 if(t.id==='gq'){ui.q=t.value;if(ui.view!=='recherche'){location.hash='recherche'}else render()}
 if(ED&&ED.col==='reports'&&$('#modal').contains(t))countRep()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal').classList.contains('on'))closeModal()});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});

/* ====== Les Origines ====== */
const P=t=>'<p>'+esc(t)+'</p>';
const REG='<table><tbody><tr><th>Expérience</th><th>Résultat</th><th>Échecs</th><th>Observations</th></tr><tr><td><br></td><td><br></td><td><br></td><td><br></td></tr></tbody></table>';
const REST='<h3>Connaissances manquantes</h3><ul><li><br></li></ul><h3>Expériences non réalisées</h3><ul><li><br></li></ul><h3>Hypothèses non vérifiées</h3><ul><li><br></li></ul>';
const mk=a=>a.map((s,i)=>({id:'s'+(i+1),g:s[0],t:s[1],body:s[2]||'',hint:s[3]||'',tpl:!!s[4],note:''}));
const OT={
 parents:{n:'01',kanji:'家系',title:'Archives familiales — Origines et héritage',sub:'Les parents de Ja Sôken',archive:'ORIG-01',classification:'Secret',author:'',state:'En cours de rédaction',sections:mk([
  ['Identité','Nom du père','','À renseigner.'],['Identité','Nom de la mère','','À renseigner.'],['Identité','Origines familiales','','D’où vient la famille Sôken ?'],['Identité','Parcours','','Formation, carrière, place au village.'],['Identité','Spécialités scientifiques','','À renseigner.'],['Identité','Domaines de connaissances','','À renseigner.'],
  ['Histoire','Rencontre et parcours commun','','Comment se sont-ils rencontrés ?'],['Histoire','Intérêt pour les sciences du vivant','','D’où leur vient cette passion ?'],['Histoire','Développement des recherches','','Comment leurs travaux ont-ils grandi ?'],
  ['Histoire','Fascination pour les poupées vaudou',P('Leurs recherches s’inspiraient de l’imagerie des poupées vaudou.'),'Origine de cette fascination, symboles, objets…'],
  ['Histoire','Vision du corps humain',P('Ils cherchaient à comprendre les possibilités de modification du corps humain : manipulation des tissus, transplantation cellulaire, liens entre le corps, le chakra et les individus.'),''],
  ['Histoire','Relation avec leur fils','','À renseigner.'],
  ['Héritage scientifique','Premières recherches','','À renseigner.'],['Héritage scientifique','Connaissances anatomiques','','À renseigner.'],['Héritage scientifique','Travaux sur les cellules','','À renseigner.'],['Héritage scientifique','Transferts cellulaires','','À renseigner.'],['Héritage scientifique','Reconstruction corporelle','','À renseigner.'],['Héritage scientifique','Chakra et Fuinjutsu','','À renseigner.'],
  ['Les expérimentations sur Ja','Manipulations corporelles',P('Durant son enfance, Ja a servi de sujet d’expérience à ses parents. Son corps était régulièrement ouvert, décousu, recousu et manipulé.'),'À documenter.'],
  ['Les expérimentations sur Ja','Ouvertures et sutures répétées','','À renseigner.'],
  ['Les expérimentations sur Ja','Cicatrices et traces',P('Sa peau porte les traces de ces expériences.'),'Emplacements, aspect… (voir aussi le dossier 03).'],
  ['Les expérimentations sur Ja','Observations des parents','','Que notaient-ils ? (lien possible avec l’expérience n°001)'],
  ['Les expérimentations sur Ja','Conséquences physiques et psychologiques','','À renseigner.'],
  ['Les expérimentations sur Ja','Comment Ja a vécu cette enfance','','À renseigner.']])},
 projet:{n:'02',kanji:'人形',title:'Projet originel — La Poupée',sub:'Le projet inachevé des parents',archive:'ORIG-02',classification:'Secret',author:'',state:'Inachevé',unfinished:true,sections:mk([
  ['1. Vision initiale','Ambition et objectif','','Que cherchaient-ils à comprendre et à accomplir ?'],
  ['2. Fondements scientifiques','Anatomie'],['2. Fondements scientifiques','Cellules'],['2. Fondements scientifiques','Conservation biologique'],['2. Fondements scientifiques','Transferts cellulaires'],['2. Fondements scientifiques','Compatibilité entre organismes'],['2. Fondements scientifiques','Régénération'],['2. Fondements scientifiques','Reconstruction tissulaire'],['2. Fondements scientifiques','Interaction entre cellules et chakra'],
  ['3. Protocole originel','Étapes imaginées','','Les étapes prévues pour atteindre leur objectif.'],
  ['4. Expériences réalisées','Registre des expériences connues',REG,'Une ligne par expérience retrouvée.',1],
  ['5. Échecs et limites','Ce qui les bloquait','','Difficultés scientifiques restées sans réponse.'],
  ['6. Interruption du projet','Circonstances de l’abandon','','Pourquoi et comment le projet s’est-il arrêté ? À définir.'],
  ['7. Travaux restants','Liste des manques',REST,'',1],
  ['8. Transmission','Ce que Ja a hérité',P('Ja reprend les recherches de ses parents pour les dépasser, et non pour les reproduire.'),''],
  ['8. Transmission','Ce que Ja fait différemment',P('Ja mène toutes ses expériences sur son propre corps et ses propres cellules, jamais sur autrui.'),'']])},
 ja:{n:'03',kanji:'個人',title:'Dossier individuel — Ja Sôken',sub:'Fiche personnelle',archive:'ORIG-03',classification:'Confidentiel',author:'Ja Sôken',state:'En cours de rédaction',sections:mk([
  ['Identité','Nom',P('Ja Sôken')],['Identité','Village',P('Konohagakure')],['Identité','Fonction','','À renseigner.'],['Identité','Rang','','À renseigner.'],['Identité','Âge','','À renseigner.'],['Identité','Spécialités','','À renseigner.'],
  ['Apparence','Description physique','','Le portrait principal se règle dans l’en-tête du dossier.'],['Apparence','Cicatrices',P('Sa peau porte les traces des expériences de son enfance.'),'Emplacements, aspect, coutures visibles…'],['Apparence','Particularités corporelles','','À renseigner.'],['Apparence','Tenue et identité visuelle','','À renseigner.'],
  ['Psychologie','Traits de caractère',P('Méthodique, convaincu de ses recherches.'),''],['Psychologie','Vision du monde','','À renseigner.'],['Psychologie','Rapport à la science','','À renseigner.'],['Psychologie','Rapport à ses parents','','À renseigner.'],['Psychologie','Rapport à son propre corps','','À renseigner.'],['Psychologie','Rapport aux autres','','À renseigner.'],['Psychologie','Qualités','','À renseigner.'],['Psychologie','Défauts','','À renseigner.'],['Psychologie','Peurs et contradictions','','À renseigner.'],
  ['Histoire personnelle','Enfance','','À renseigner.'],['Histoire personnelle','Les expérimentations parentales','','Voir le dossier 01.'],['Histoire personnelle','Évolution','','À renseigner.'],['Histoire personnelle','Devenir scientifique','','Comment est-il devenu le chercheur qu’il est aujourd’hui ?'],
  ['Vision scientifique','Philosophie',P('Ja Sôken considère le corps humain comme une matière dont les propriétés peuvent être comprises, étudiées et transformées. Il souhaite reprendre les travaux de ses parents sans simplement reproduire leurs expériences : il cherche à dépasser leurs limites et à comprendre comment chaque individu pourrait être façonné.')+'<p><i>« Tout être peut être défait. Tout être peut être recomposé. »</i></p>',''],
  ['Ambitions','Objectifs','<ul><li>Reprendre les recherches familiales.</li><li>Comprendre les mécanismes cellulaires.</li><li>Développer ses propres méthodes expérimentales.</li><li>Approfondir les interactions entre chakra et organisme.</li><li>Aboutir à son propre projet scientifique.</li></ul>','']])}
};
const OIDS=['parents','projet','ja'];
function dossier(id){const s=get('origins',id);if(s)return s;const t=OT[id];return {id,isNew:true,title:t.title,kanji:t.kanji,archive:t.archive,classification:t.classification,author:t.author,state:t.state,created:'',sections:JSON.parse(JSON.stringify(t.sections)),history:[],images:[],portrait:null,experimentIds:[]}}
const filled=s=>!s.tpl&&(plain(s.body).trim()||/<img|<table/.test(s.body||''));
const grp=d=>{const m=[];(d.sections||[]).forEach(s=>{let g=m.find(x=>x.g===s.g);if(!g){g={g:s.g,s:[]};m.push(g)}g.s.push(s)});return m};
async function saveDossier(d){const x=JSON.parse(JSON.stringify(d));delete x.isNew;if(!x.created)x.created=today();return save('origins',x)}
function addHist(d,label){d.history=d.history||[];const l=d.history[0];if(l&&l.label===label&&Date.now()-l.at<6e5)l.at=Date.now();else d.history.unshift({at:Date.now(),label});d.history=d.history.slice(0,40)}
const ROMN=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const OGK=g=>{const s=String(g).toLowerCase();const M=[['identit','身'],['apparence','姿'],['psycholog','心'],['histoire personnelle','歴'],['histoire','史'],['vision scientifique','学'],['ambition','志'],['héritage','遺'],['expérimentations sur ja','験'],['dossier clos','封'],['vision initiale','初'],['fondements','基'],['protocole','法'],['expériences réalisées','実'],['échecs','敗'],['interruption','断'],['travaux restants','残'],['transmission','伝']];for(const[k,v]of M)if(s.includes(k))return v;return '記'};
function dossierBody(d,o={}){const t=OT[d.id]||{},G=grp(d),edit=!o.book&&!o.exp;
 const port=safeSrc(d.portrait?.src);
 let h=`<article class="odoc"><div class="ocov"><div class="okj">${esc(d.kanji||t.kanji||'')}</div><div><small class="oconf">Archives confidentielles · Konohagakure</small><h2>${esc(d.title||t.title)}</h2>
 <div class="id"><div><span>Numéro d’archive</span>${esc(d.archive||'—')}</div><div><span>Classification</span>${esc(d.classification||'—')}</div><div><span>Date de création</span>${d.created?esc(fd(d.created)):'—'}</div><div><span>Auteur</span>${esc(d.author||'À renseigner')}</div><div><span>État</span>${esc(d.state||'—')}</div></div>
 ${t.unfinished?'<p style="margin:10px 0 0"><span class="chip red">Travail inachevé — projet interrompu</span></p>':''}</div>${port&&/^image\//.test(d.portrait.type||'image/')?`<img class="oport" src="${esc(port)}" alt="Portrait">`:''}</div>`;
 if(!o.book)h+=`<nav class="otoc"><h4>Table des matières</h4>${G.map(g=>`<div><b>${esc(g.g)}</b>${g.s.map(s=>edit?`<button class="otl ${filled(s)?'ok':''}" data-or-jump="${esc(s.id)}">${esc(s.t)}</button>`:`<span class="otl ${filled(s)?'ok':''}">${esc(s.t)}</span>`).join('')}</div>`).join('')}</nav>`;
 const ex=(d.experimentIds||[]).map(i=>get('experiments',i)).filter(Boolean);
 if(ex.length)h+=`<div class="f" style="margin:16px 0"><h4>Liens avec les expériences actuelles de Ja</h4><div class="row">${ex.map(e=>edit?`<span class="chip red">${link('experiences','experiments',e)}</span>`:`<span class="chip red">${esc(T('experiments',e))}</span>`).join('')}</div></div>`;
 let gi=0;G.forEach(g=>{const ss=o.book?g.s.filter(filled):g.s;if(!ss.length)return;gi++;h+=`<h3 class="og"><span class="og-n">${ROMN[gi-1]||gi}</span><i>${OGK(g.g)}</i>${esc(String(g.g).replace(/^\d+\.\s*/,''))}</h3>`+ss.map(s=>`<section class="os ${filled(s)||s.tpl?'':'os-e'}" id="os-${esc(s.id)}"><div class="osh"><h4>${esc(s.t)}</h4>${edit?`<button class="btn ghost sm" data-or-sec="${esc(s.id)}">Modifier</button>`:''}</div>${filled(s)||s.tpl?`<div class="wrapbox rich">${clean(s.body)}</div>`:`<p class="empty">${esc(s.hint||'À renseigner.')}</p>`}${s.note?`<div class="oann">✎ ${nl(s.note)}</div>`:''}</section>`).join('')});
 const la=S.archives.filter(a=>((d.id!=='ja'&&a.category==='Recherches des parents')||(a.tags||[]).map(x=>x.toLowerCase()).includes('origines'))).sort(byDate);
 if(la.length&&!o.book)h+=`<h3 class="og"><i>保</i>Documents d’archives liés</h3><div class="row">${la.map(a=>edit?`<span class="chip">${link('archives','archives',a)}</span>`:`<span class="chip">${esc(a.title)}</span>`).join('')}</div>`;
 const im=(d.images||[]).filter(x=>safeSrc(x.src));
 if(im.length)h+=`<h3 class="og"><i>図</i>Illustrations et pièces jointes</h3><div class="imgs">${im.map(x=>`<a href="${esc(safeSrc(x.src))}" target="_blank" rel="noopener"><img src="${esc(safeSrc(x.src))}" alt="${esc(x.name||'')}"></a>`).join('')}</div>`;
 if(!o.book&&(d.history||[]).length)h+=`<details class="ohist"><summary>Historique des modifications (${d.history.length})</summary><ul>${d.history.map(x=>`<li><span>${esc(x.label)}</span><span class="hand">${new Date(x.at).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span></li>`).join('')}</ul></details>`;
 return h+`<div class="sign"><span class="s">${esc(d.author||'Archives Sôken')}</span><span class="hanko">${esc((d.kanji||'縫').slice(0,1))}</span></div></article>`}
function vOrigines(){const id=ui.sel.origins;
 if(id&&OT[id]){const d=dossier(id);return `<div class="vh"><div class="row"><button class="btn ghost sm" data-or-back="1">← Les Origines</button>${d.isNew?'<span class="hand">Dossier vierge : il sera versé aux archives à la première inscription.</span>':''}</div><div class="row"><button class="btn ghost sm" data-or-head="${id}">Modifier l’en-tête</button><button class="btn ghost sm" data-or-add="${id}">Ajouter une section</button><button class="btn red sm" data-or-exp="${id}">Exporter (imprimable / PDF)</button></div></div>${dossierBody(d)}`}
 return head('Les Origines','起源 · kigen','Mémoire historique de Ja Sôken : ses parents, leur projet inachevé et son propre parcours. Les rubriques vierges restent à documenter.')+
 `<div class="ocards">${OIDS.map(i=>{const d=dossier(i),t=OT[i],n=d.sections.length,f=d.sections.filter(filled).length;return `<button class="oc" data-or-open="${i}"><span class="okj">${esc(d.kanji||t.kanji)}</span><span class="onum">${t.n}</span><small class="oconf">${esc(d.archive)} · ${esc(d.classification)}</small><h3>${esc(d.title)}</h3><p>${esc(t.sub)}</p><div class="bar"><i style="width:${n?Math.round(f/n*100):0}%"></i></div><small class="hand">${f} / ${n} sections renseignées${t.unfinished?' · inachevé':''}</small></button>`}).join('')}</div>`}
let osT=null;
function openSec(did,sid){const d=dossier(did);const s=sid?d.sections.find(x=>x.id===sid):{id:'s'+uid(),g:'',t:'',body:'',note:'',hint:'',tpl:false};
 ED={col:'origins',x:{},id:null,images:[],file:null,or:{d:did,sec:s.id,dirty:false}};
 const gs=[...new Set(d.sections.map(x=>x.g))];
 $('#sheet').innerHTML=`<h3>${sid?esc(s.t):'Nouvelle section'}</h3>${s.hint?`<p class="hand" style="margin-top:-8px">${esc(s.hint)}</p>`:''}<div class="form"><label>Titre de la section<input id="os_t" value="${esc(s.t)}"></label><label>Partie<input id="os_g" list="os_gl" value="${esc(s.g||gs[gs.length-1]||'')}"></label><datalist id="os_gl">${gs.map(g=>`<option value="${esc(g)}">`).join('')}</datalist>${fieldInput({k:'secbody',t:'rich',l:'Contenu'},s.body)}<label class="w">Annotation personnelle<textarea id="os_n" placeholder="Note personnelle du chercheur">${esc(s.note||'')}</textarea></label></div>
 <input type="file" id="upIn" hidden><div class="foot"><span class="count" id="osSt">Enregistrement automatique activé</span><div class="row">${sid?'<button class="btn ghost" id="osDel">Supprimer la section</button>':''}<button class="btn red" id="osClose">Fermer</button></div></div>`;
 $('#modal').classList.add('on');$('#os_t').focus()}
async function saveSec(){if(!ED||!ED.or||!ED.or.sec)return;const t=$('#os_t')?.value.trim(),g=$('#os_g')?.value.trim(),b=$('#fe_secbody')?.innerHTML,n=$('#os_n')?.value,st=$('#osSt'),o=ED.or;
 if(b===undefined)return;if(!t){if(st)st.textContent='Donne un titre pour enregistrer.';return}
 const d=JSON.parse(JSON.stringify(dossier(o.d)));let s=d.sections.find(x=>x.id===o.sec);if(!s){s={id:o.sec,hint:''};d.sections.push(s)}
 Object.assign(s,{t,g:g||'Notes',body:clean(b),note:n||'',tpl:false});addHist(d,'Section « '+t+' » modifiée');o.dirty=false;
 try{await saveDossier(d);if(st&&ED&&ED.or===o)st.textContent='Enregistré automatiquement à '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}catch(e){if(st)st.textContent='Échec de l’enregistrement.'}}
function openHead(did){const d=dossier(did);ED={col:'origins',x:{},id:null,images:JSON.parse(JSON.stringify(d.images||[])),file:d.portrait||null,or:{d:did,head:true}};
 $('#sheet').innerHTML=`<h3>En-tête du dossier</h3><div class="form">${fieldInput({k:'oh_title',l:'Titre officiel',t:'text',w:1},d.title)}${fieldInput({k:'oh_archive',l:'Numéro d’archive',t:'text'},d.archive)}${fieldInput({k:'oh_cls',l:'Classification',t:'select',o:CLS},d.classification)}${fieldInput({k:'oh_created',l:'Date de création',t:'date'},d.created||today())}${fieldInput({k:'oh_author',l:'Auteur',t:'text'},d.author)}${fieldInput({k:'oh_state',l:'État',t:'select',o:['En cours de rédaction','Complet','Inachevé']},d.state)}${fieldInput({k:'oh_kanji',l:'Kanji',t:'text'},d.kanji)}
 ${fieldInput({k:'oh_exp',l:'Liens avec les expériences actuelles de Ja',t:'refs',c:'experiments'},d.experimentIds||[])}${did==='ja'?fieldInput({k:'file',l:'Portrait principal (image)',t:'file'}):''}${fieldInput({k:'images',l:'Illustrations et pièces jointes (images)',t:'images'})}</div>
 <input type="file" id="upIn" hidden><div class="foot"><span></span><div class="row"><button class="btn ghost" id="edCancel">Annuler</button><button class="btn red" id="ohSave">Enregistrer</button></div></div>`;
 drawUploads();$('#modal').classList.add('on')}
document.addEventListener('click',async e=>{const t=e.target.closest('[data-or-goto],[data-or-open],[data-or-back],[data-or-jump],[data-or-sec],[data-or-add],[data-or-head],[data-or-exp],#osClose,#osDel,#ohSave');if(!t)return;
 if(t.dataset.orGoto){ui.sel.origins=t.dataset.orGoto;go('origines');return}
 if(t.dataset.orOpen){ui.sel.origins=t.dataset.orOpen;render();scrollTo(0,0);return}
 if(t.dataset.orBack){ui.sel.origins=null;render();return}
 if(t.dataset.orJump){document.getElementById('os-'+t.dataset.orJump)?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(t.dataset.orSec){openSec(ui.sel.origins,t.dataset.orSec);return}
 if(t.dataset.orAdd){openSec(t.dataset.orAdd,null);return}
 if(t.dataset.orHead){openHead(t.dataset.orHead);return}
 if(t.dataset.orExp){const d=dossier(t.dataset.orExp);saveFile('dossier-'+(d.archive||d.id)+'.html',printDoc(d.title,dossierBody(d,{exp:true})),'text/html');return}
 if(t.id==='osClose'){clearTimeout(osT);if(ED?.or?.dirty)await saveSec();closeModal();return}
 if(t.id==='osDel'){const o=ED.or;confirmBox('Supprimer cette section du dossier ? Son contenu sera perdu.',async()=>{const d=JSON.parse(JSON.stringify(dossier(o.d)));const s=d.sections.find(x=>x.id===o.sec);d.sections=d.sections.filter(x=>x.id!==o.sec);addHist(d,'Section « '+(s?.t||'')+' » supprimée');await saveDossier(d);toast('Section supprimée.')});return}
 if(t.id==='ohSave'){const d=JSON.parse(JSON.stringify(dossier(ED.or.d)));const v=k=>document.getElementById('fe_'+k).value;
  Object.assign(d,{title:v('oh_title')||d.title,archive:v('oh_archive'),classification:v('oh_cls'),created:v('oh_created'),author:v('oh_author'),state:v('oh_state'),kanji:v('oh_kanji'),experimentIds:[...document.querySelectorAll('#fe_oh_exp input:checked')].map(i=>i.value),images:ED.images});
  if(ED.or.d==='ja')d.portrait=ED.file;addHist(d,'En-tête modifié');await saveDossier(d);closeModal();toast('Dossier enregistré.');return}
});
document.addEventListener('input',e=>{if(ED&&ED.or&&ED.or.sec&&$('#modal').contains(e.target)){ED.or.dirty=true;clearTimeout(osT);const st=$('#osSt');if(st)st.textContent='Modifications en cours…';osT=setTimeout(saveSec,1000)}});


/* ====== Fils rouges du tableau ====== */
function threads(){const b=document.getElementById('board'),s=document.getElementById('threads');if(!b||!s||getComputedStyle(s).display==='none')return;
 const r=b.getBoundingClientRect(),p=k=>{const e=b.querySelector('[data-pin="'+k+'"]');if(!e)return null;const q=e.getBoundingClientRect();return[q.left+q.width/2-r.left,q.top+q.height/2-r.top]};
 let h='';for(const[a,c]of[['pola','proj'],['proj','env'],['notes','next']]){const A=p(a),C=p(c);if(!A||!C)continue;const d=`M${A[0].toFixed(1)} ${A[1].toFixed(1)} Q${((A[0]+C[0])/2).toFixed(1)} ${(Math.max(A[1],C[1])+36).toFixed(1)} ${C[0].toFixed(1)} ${C[1].toFixed(1)}`;
  h+=`<path d="${d}" stroke="#000" stroke-width="3" fill="none" opacity=".35" transform="translate(3 6)"/><path d="${d}" stroke="#b0372b" stroke-width="1.8" fill="none"/>`}
 s.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);s.innerHTML=h}
let thrT=0;const thrLater=()=>{clearTimeout(thrT);thrT=setTimeout(threads,60)};
addEventListener('resize',thrLater);addEventListener('load',thrLater);document.fonts?.ready?.then(thrLater);

/* ====== Parallax du bandeau ====== */
{const sc=$('#scene'),bg=$('#layBg'),fg=$('#layFg'),bl=$('#bloom'),rm=matchMedia('(prefers-reduced-motion: reduce)');
 let tx=0,ty=0,cx=0,cy=0,raf=0;
 const amp=()=>rm.matches?0:1;
 const tick=()=>{cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;const k=amp();
  fg.style.transform=`translate3d(${(cx*26*k).toFixed(2)}px,${(cy*14*k).toFixed(2)}px,0)`;
  bg.style.transform=`translate3d(${(-cx*14*k).toFixed(2)}px,${(-cy*9*k).toFixed(2)}px,0) scale(1.02)`;bl&&(bl.style.transform=`translate3d(${(cx*18*k).toFixed(2)}px,${(cy*10*k).toFixed(2)}px,0)`);
  if(Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001)raf=requestAnimationFrame(tick);else raf=0};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};
 sc.addEventListener('pointermove',e=>{if(e.target.closest('button'))return;const r=sc.getBoundingClientRect();tx=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width)*2-1));ty=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height)*2-1));if(e.pointerType!=='mouse'){tx*=.6;ty*=.6}kick()});
 const home=()=>{tx=0;ty=0;kick()};
 sc.addEventListener('pointerleave',home);sc.addEventListener('pointercancel',home);sc.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')home()});
 rm.addEventListener?.('change',kick);tick()}

/* ====== Brouillon conservé lors d'une mise à jour ====== */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>ED?{col:ED.col,id:ED.id,x:collect(),images:ED.images,file:ED.file}:{});

/* ====== Démarrage ====== */
async function boot(d0){
 route();
 const timer=setTimeout(()=>{if(mode!=='db-ok')setStatus('warn','Les archives ne répondent pas encore…')},10000);
 let d=null;try{d=await window.claude?.use?.('db')}catch(e){}
 if(!d){clearTimeout(timer);let snap=null;try{const r=await fetch('data.json',{cache:'no-store'});if(r.ok)snap=await r.json()}catch(e){}
  if(snap&&Array.isArray(snap.research)){mode='snap';COLS.forEach(c=>S[c]=Array.isArray(snap[c])?snap[c]:[]);META=snap.meta||{};document.body.classList.add('ro');setStatus('local','Consultation publique des archives');render()}
  else{mode='local';lsLoad();setStatus('local','Sauvegarde locale à ce navigateur : exporte régulièrement');render()}}
 else{db=d;mode='db';const ok={};
  COLS.forEach(c=>db.collection(c).onSnapshot(s=>{S[c]=s.docs.map(x=>({...x.data(),id:x.id}));if(!s.metadata.fromCache){ok[c]=1;if(Object.keys(ok).length===COLS.length){clearTimeout(timer);setStatus('db','Archives synchronisées')}}if(!ED)render();else if(!$('#modal').contains(document.activeElement))render()},err=>{clearTimeout(timer);setStatus('err','Archives inaccessibles ('+(err?.code||'erreur')+')')}));
  db.doc('meta/book').onSnapshot(s=>{META=s.exists?{...s.data()}:{};render()},()=>{})}
 try{assets=await window.claude?.use?.('assets')}catch(e){}
 try{dl=await window.claude?.use?.('downloads')}catch(e){}
 if(d0&&d0.col&&SC[d0.col]&&d0.col!=='origins'){openEditor(d0.col,d0.id?{...d0.x,id:d0.id}:null,d0.id?null:d0.x);if(ED){ED.images=d0.images||[];ED.file=d0.file||null;drawUploads()}}
}
hot?.ready?hot.ready(boot):boot(hot?.data??{});
}
