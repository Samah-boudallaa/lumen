/* ---------- État ---------- */
const KEY='reglab-samah-v1';
let S={q:{},err:{},cards:{},read:{},exams:[],days:{},examDate:'',theme:'',late:true,run:null};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const view=$('#view');
const dkey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=Math.imul(31,h)+s.charCodeAt(i)|0;return 'q'+(h>>>0).toString(36)};
const QS=BANK.map(b=>({t:b[0],q:b[1],o:[b[2],...b[3]],e:b[4]}));
const inScope=t=>S.late||!TOPICS[t].late;
const typeset=(el=view)=>{if(window.MathJax&&MathJax.typesetPromise)MathJax.typesetPromise([el]).catch(()=>{})};
/* le texte des questions contient des < et > : on les protège sans toucher aux formules déjà écrites en \lt */
const esc=s=>String(s).replace(/&(?!\w+;)/g,'&amp;').replace(/<(?![/]?(b|u|i|code|br)\b)/g,'&lt;');

function record(item,ok){
  const id=hash(item.q), s=S.q[id]||(S.q[id]={t:item.t,n:0,ok:0,last:0});
  s.n++;s.ok+=ok?1:0;s.last=ok?1:0;
  const e=S.err[id];
  if(!ok)S.err[id]={t:item.t,q:item.q,o:item.o,e:item.e,streak:0,calc:!!item.calc};
  else if(e&&++e.streak>=2)delete S.err[id];
  S.days[dkey()]=(S.days[dkey()]||0)+1;
  save();badge();
}
const badge=()=>{const n=Object.keys(S.err).length,b=$('#errbadge');b.textContent=n;b.hidden=!n};

/* maîtrise d'un thème : réussite (dernière réponse) pondérée par le nombre de questions vues */
function mastery(t){
  const a=Object.values(S.q).filter(x=>x.t===t);
  if(!a.length)return 0;
  return Math.round(100*a.filter(x=>x.last).length/Math.max(a.length,8));
}
function readiness(){
  const ts=Object.keys(TOPICS).filter(inScope);
  const m=ts.reduce((s,t)=>s+mastery(t),0)/ts.length;
  const rec=RECAP.filter(r=>inScope(r.t)),rd=100*rec.filter(r=>S.read[r.id]).length/rec.length;
  const cs=CARDS.map((c,i)=>[c,i]).filter(([c])=>inScope(c[0])),cd=100*cs.reduce((s,[c,i])=>s+Math.min(S.cards[i]||0,4)/4,0)/cs.length;
  return Math.round(.55*m+.2*rd+.25*cd);
}
const head=(h,p)=>`<header class="stack" style="gap:4px"><h1>${h}</h1>${p?`<p class="lead">${p}</p>`:''}</header>`;

/* ---------- Tableau de bord ---------- */
function vHome(){
  const r=readiness(),nerr=Object.keys(S.err).length,answered=Object.values(S.q).reduce((s,x)=>s+x.n,0);
  let streak=0;const d=new Date();if(!S.days[dkey(d)])d.setDate(d.getDate()-1);while(S.days[dkey(d)]){streak++;d.setDate(d.getDate()-1)}
  const days=[];for(let i=27;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);days.push(`<i class="${S.days[dkey(x)]?'on':''} ${i?'':'today'}" title="${dkey(x)} : ${S.days[dkey(x)]||0} réponses"></i>`)}
  let count='Ajoute la date de ton examen';
  if(S.examDate){const n=Math.round((new Date(S.examDate+'T00:00')-new Date(dkey()+'T00:00'))/864e5);count=n>0?`J − ${n} avant l'examen`:n===0?'C\'est aujourd\'hui, bon courage !':'Examen passé'}
  const ts=Object.keys(TOPICS).filter(inScope), weak=ts.slice().sort((a,b)=>mastery(a)-mastery(b))[0];
  const recDone=RECAP.filter(x=>inScope(x.t)&&S.read[x.id]).length,recN=RECAP.filter(x=>inScope(x.t)).length;
  const best=S.exams.length?Math.max(...S.exams.map(e=>e.note)):null;
  view.innerHTML=`
  <section class="card hero"><div class="stack">
    <p class="muted">Bonjour Samah</p>
    <h1>${nerr?`${nerr} question${nerr>1?'s':''} t'attend${nerr>1?'ent':''} dans ton carnet d'erreurs`:answered?'Continue, ton carnet d\'erreurs est vide':'Commence par un test de départ de 10 questions'}</h1>
    <p class="muted">${nerr?'Rejouer ses erreurs est le moyen le plus rapide de gagner des points.':`Thème à travailler en priorité : <b>${TOPICS[weak].n}</b>.`}</p>
    <div class="row">${nerr?'<a class="btn primary" href="#erreurs">Rejouer mes erreurs</a>':'<button class="btn primary" data-act="diag">Lancer 10 questions</button>'}<a class="btn" href="#examen">Passer un examen blanc</a></div>
  </div><div class="ring" style="--v:${r}"><div><strong>${r}%</strong><span class="small muted">prête</span></div></div></section>
  <div class="grid4">
    <div class="card stat"><strong>${streak} j</strong><span class="small muted">série en cours</span></div>
    <div class="card stat"><strong>${answered}</strong><span class="small muted">réponses données</span></div>
    <div class="card stat"><strong>${recDone}/${recN}</strong><span class="small muted">fiches maîtrisées</span></div>
    <div class="card stat"><strong>${best===null?'—':f(best,1)+'/20'}</strong><span class="small muted">meilleur examen</span></div>
  </div>
  <section class="stack"><h2>La méthode en 4 passages</h2><div class="grid">
    <a class="card" href="#recap"><h3>1. Comprendre</h3><p class="small muted">Lis le récap et coche chaque fiche quand tu peux l'expliquer sans regarder.</p></a>
    <a class="card" href="#flashcards"><h3>2. Mémoriser</h3><p class="small muted">Flashcards à répétition : les cartes ratées reviennent en premier.</p></a>
    <a class="card" href="#calculs"><h3>3. Calculer</h3><p class="small muted">Des exercices dont les nombres changent à chaque fois.</p></a>
    <a class="card" href="#examen"><h3>4. Simuler</h3><p class="small muted">QCM chronométré, note sur 20 et correction détaillée.</p></a>
  </div></section>
  <section class="card stack"><div class="row between"><h2>Maîtrise par thème</h2><span class="small muted">clique pour t'entraîner</span></div>
    ${ts.map(t=>`<a href="#qcm" class="topic" data-topic="${t}" style="color:inherit;text-decoration:none"><span>${TOPICS[t].n}</span><span class="bar"><i style="width:${mastery(t)}%"></i></span><span>${mastery(t)}%</span></a>`).join('')}
  </section>
  <div class="grid">
    <section class="card stack"><h2>28 derniers jours</h2><div class="days">${days.join('')}</div></section>
    <section class="card stack"><h2>${count}</h2><label class="small muted" for="examdate">Date de l'examen</label><input type="date" id="examdate" value="${S.examDate}">
      <label class="row small"><input type="checkbox" id="late" ${S.late?'checked':''}> Inclure la fin du chapitre 2 (après le repère « Arrivé ICI » de ton support)</label></section>
  </div>`;
  $('#examdate').onchange=e=>{S.examDate=e.target.value;save();vHome()};
  $('#late').onchange=e=>{S.late=e.target.checked;save();vHome()};
  const b=$('[data-act=diag]');if(b)b.onclick=()=>{startQuiz(shuffle(QS.filter(q=>inScope(q.t))).slice(0,10),'Test de départ');location.hash='qcm'};
  $$('[data-topic]').forEach(a=>a.onclick=()=>{quizCfg.topic=a.dataset.topic;quiz=null});
}

/* ---------- Récap ---------- */
let recFilter=0,recSearch='';
function vRecap(){
  view.innerHTML=head('Le récap : ce qu\'il faut absolument savoir','Ouvre une fiche, explique-la à voix haute, puis coche « Je maîtrise ».')+
  `<div class="row" id="rf">${[['Tout',0],['Chapitre 1 · simple',1],['Chapitre 2 · multiple',2],['TP et R',3]].map(([n,c])=>`<button class="chip" aria-pressed="${recFilter===c}" data-c="${c}">${n}</button>`).join('')}
   <input type="search" id="rs" placeholder="Chercher : p-valeur, AIC, levier…" value="${recSearch}" aria-label="Chercher dans le récap" style="flex:1;min-width:180px"></div>
  <section class="card stack"><h2>Les 10 réflexes qui rapportent des points</h2><ol class="stack" style="margin:0;padding-left:22px;gap:5px">
  <li>Corrélation ≠ causalité. r = 0 ≠ absence de relation.</li><li>Pente = Cov / <b>V(x)</b>.</li><li>R² = part de variance expliquée, jamais « % de bonnes prédictions ».</li>
  <li>Interpréter un β : unités + « les autres variables fixées ».</li><li>p &lt; α → on rejette H₀. La p-valeur n'est pas P(H₀).</li>
  <li>0 dans l'IC → non significatif.</li><li>F global significatif = au moins une variable, pas toutes.</li><li>ddl résiduels = n − p − 1.</li>
  <li>R² ne baisse jamais ; AIC et BIC : le plus petit gagne.</li><li>Intervalle de prédiction plus large que l'IC de la moyenne.</li></ol></section>
  <div class="stack" id="list"></div>`;
  const draw=()=>{
    const s=recSearch.toLowerCase();
    const list=RECAP.filter(r=>inScope(r.t)&&(!recFilter||TOPICS[r.t].c===recFilter)&&(!s||(r.title+r.html).toLowerCase().includes(s)));
    $('#list').innerHTML=list.map(r=>`<details class="sec" ${s?'open':''}><summary>${r.title}${S.read[r.id]?'<span class="tag" style="color:var(--good)">maîtrisée</span>':TOPICS[r.t].late?'<span class="tag warn">fin du ch. 2</span>':''}</summary><div class="body">${r.html}
      <div class="row"><label class="btn"><input type="checkbox" data-r="${r.id}" ${S.read[r.id]?'checked':''}> Je maîtrise</label><button class="btn ghost" data-train="${r.t}">M'entraîner sur ce thème</button></div></div></details>`).join('')||'<p class="muted">Aucune fiche ne correspond. Essaie un autre mot.</p>';
    $$('[data-r]').forEach(c=>c.onchange=()=>{S.read[c.dataset.r]=c.checked;save()});
    $$('[data-train]').forEach(b=>b.onclick=()=>{quizCfg.topic=b.dataset.train;quiz=null;location.hash='qcm'});
    typeset($('#list'));
  };
  $$('#rf .chip').forEach(b=>b.onclick=()=>{recFilter=+b.dataset.c;vRecap();typeset()});
  $('#rs').oninput=e=>{recSearch=e.target.value;draw()};
  draw();
}

/* ---------- Formulaire ---------- */
let hideF=false;
function vFormulas(){
  view.innerHTML=head('Formulaire','Active le mode masqué, écris la formule sur une feuille, puis clique pour vérifier.')+
  `<div class="row"><button class="btn ${hideF?'primary':''}" id="hf">${hideF?'Tout afficher':'Mode masqué'}</button></div>
  <div class="grid">${FORMULAS.filter(x=>inScope(x[0])).map(x=>`<div class="card formula ${hideF?'hidden-f':''}" ${hideF?'tabindex="0" role="button"':''}><h3>${x[1]}</h3><div class="reveal"><div>${x[2]}</div></div></div>`).join('')}</div>`;
  $('#hf').onclick=()=>{hideF=!hideF;vFormulas();typeset()};
  $$('.formula').forEach(c=>{c.onclick=()=>c.classList.remove('hidden-f');c.onkeydown=e=>{if(e.key==='Enter')c.classList.remove('hidden-f')}});
}

/* ---------- Flashcards (boîtes de Leitner) ---------- */
let deck=null,deckTopic='all';
function buildDeck(){deck=shuffle(CARDS.map((c,i)=>i).filter(i=>inScope(CARDS[i][0])&&(deckTopic==='all'||CARDS[i][0]===deckTopic))).sort((a,b)=>(S.cards[a]||0)-(S.cards[b]||0))}
const topicSelect=(id,val,all)=>`<select id="${id}" aria-label="Thème"><option value="all">${all}</option>${Object.keys(TOPICS).filter(inScope).map(t=>`<option value="${t}" ${t===val?'selected':''}>${TOPICS[t].n}</option>`).join('')}</select>`;
function vCards(){
  if(!deck)buildDeck();
  const ids=CARDS.map((c,i)=>i).filter(i=>inScope(CARDS[i][0]));
  const boxes=[0,1,2,3,4].map(b=>ids.filter(i=>Math.min(S.cards[i]||0,4)===b).length);
  const i=deck[0], c=CARDS[i];
  view.innerHTML=head('Flashcards','Réponds dans ta tête, retourne la carte, puis juge-toi honnêtement.')+
  `<div class="row between">${topicSelect('dt',deckTopic,'Tous les thèmes')}<span class="muted small">${deck.length} carte(s) restantes dans ce tour</span></div>
  <div class="boxes">${['Nouvelle','Fragile','En cours','Solide','Acquise'].map((n,k)=>`<div><strong>${boxes[k]}</strong>${n}</div>`).join('')}</div>
  ${c?`<div class="flip"><button class="flip-in" id="flip" aria-label="Retourner la carte"><span class="face"><span class="tag">${TOPICS[c[0]].n}</span><span>${c[1]}</span><span class="small muted">Clique ou appuie sur Espace</span></span><span class="face back"><span>${c[2]}</span></span></button></div>
  <div class="row" style="justify-content:center"><button class="btn" id="no">À revoir (1)</button><button class="btn primary" id="yes">Je savais (2)</button></div>`
  :`<div class="card stack"><h2>Tour terminé</h2><p class="muted">Refais un tour : les cartes les moins sûres passeront en premier.</p><div class="row"><button class="btn primary" id="again">Nouveau tour</button></div></div>`}`;
  $('#dt').onchange=e=>{deckTopic=e.target.value;deck=null;vCards();typeset()};
  if(!c){$('#again').onclick=()=>{deck=null;vCards();typeset()};return}
  const next=ok=>{S.cards[i]=ok?Math.min((S.cards[i]||0)+1,4):1;S.days[dkey()]=(S.days[dkey()]||0)+1;save();deck.shift();if(!ok)deck.splice(Math.min(4,deck.length),0,i);vCards();typeset()};
  $('#flip').onclick=()=>$('#flip').classList.toggle('on');
  $('#no').onclick=()=>next(false);$('#yes').onclick=()=>next(true);
}

/* ---------- Moteur de quiz (QCM, calculs, erreurs) ---------- */
const prep=item=>({...item,order:shuffle(item.o.map((_,i)=>i))});
const optsHTML=(it,chosen,reveal)=>`<div class="opts">${it.order.map((k,n)=>{let c='';if(reveal){if(k===0)c='right';else if(k===chosen)c='wrong'}else if(k===chosen)c='sel';return `<button class="opt ${c}" data-k="${k}" ${reveal?'disabled':''}><b>${'ABCD'[n]}</b><span>${esc(it.o[k])}</span></button>`}).join('')}</div>`;
let quiz=null,quizCfg={topic:'all'};
function startQuiz(items,title){quiz={items:items.map(prep),i:0,ok:0,chosen:null,title}}
function quizHTML(){
  const it=quiz.items[quiz.i];
  if(!it)return `<div class="card stack"><h2>${quiz.title} : ${quiz.ok}/${quiz.items.length}</h2><p class="muted">${quiz.ok===quiz.items.length?'Sans faute.':'Les questions ratées sont dans ton carnet d\'erreurs.'}</p><div class="row"><button class="btn primary" id="restart">Recommencer une série</button><a class="btn" href="#erreurs">Carnet d'erreurs</a></div></div>`;
  const done=quiz.chosen!==null;
  return `<div class="bar"><i style="width:${100*quiz.i/quiz.items.length}%"></i></div>
  <section class="card stack"><div class="row between"><span class="tag">${TOPICS[it.t].n}</span><span class="small muted">${quiz.i+1}/${quiz.items.length} · ${quiz.ok} juste(s)</span></div>
  <p class="q">${esc(it.q)}</p>${optsHTML(it,quiz.chosen,done)}
  ${done?`<div class="note ${quiz.chosen===0?'ok':'trap'}" role="status"><b>${quiz.chosen===0?'Juste.':'Faux.'}</b>${esc(it.e)}</div><div class="row"><button class="btn primary" id="next">${quiz.i+1<quiz.items.length?'Question suivante':'Voir le score'} (Entrée)</button></div>`:'<p class="small muted">Touches A, B, C, D pour répondre.</p>'}</section>`;
}
function bindQuiz(redraw,restart){
  $$('#qz .opt').forEach(b=>b.onclick=()=>{if(quiz.chosen!==null)return;quiz.chosen=+b.dataset.k;const ok=quiz.chosen===0;quiz.ok+=ok;record(quiz.items[quiz.i],ok);redraw()});
  const n=$('#next');if(n)n.onclick=()=>{quiz.i++;quiz.chosen=null;redraw()};
  const r=$('#restart');if(r)r.onclick=restart;
}
function qcmSeries(){const pool=QS.filter(q=>inScope(q.t)&&(quizCfg.topic==='all'||q.t===quizCfg.topic));
  /* d'abord les questions jamais vues ou ratées */
  const score=q=>{const s=S.q[hash(q.q)];return !s?0:s.last?2:1};
  startQuiz(shuffle(pool).sort((a,b)=>score(a)-score(b)).slice(0,quizCfg.topic==='all'?15:pool.length),'Série terminée')}
function vQcm(){
  if(!quiz||quiz.mode)qcmSeries();
  view.innerHTML=head('QCM d\'entraînement','Correction immédiate avec l\'explication. Les questions jamais vues ou ratées passent en premier.')+
  `<div class="row">${topicSelect('qt',quizCfg.topic,'Mélange de tous les thèmes')}<button class="btn ghost" id="new">Nouvelle série</button></div><div class="stack" id="qz">${quizHTML()}</div>`;
  const redraw=()=>{$('#qz').innerHTML=quizHTML();bindQuiz(redraw,()=>{qcmSeries();redraw()});typeset($('#qz'))};
  $('#qt').onchange=e=>{quizCfg.topic=e.target.value;qcmSeries();redraw()};
  $('#new').onclick=()=>{qcmSeries();redraw()};
  bindQuiz(redraw,()=>{qcmSeries();redraw()});
}
let calcKey='all';
function vCalc(){
  const keys=Object.keys(GEN).filter(k=>inScope(GEN[k].t));
  const series=()=>{const ks=calcKey==='all'?shuffle(keys).slice(0,8):Array(5).fill(calcKey);startQuiz(ks.map(gen),'Calculs terminés');quiz.mode='calc'};
  if(!quiz||quiz.mode!=='calc')series();
  view.innerHTML=head('Atelier calculs','Prends une feuille et ta calculatrice. Les nombres changent à chaque série, la méthode reste.')+
  `<div class="row" id="ck">${['all',...keys].map(k=>`<button class="chip" data-k="${k}" aria-pressed="${calcKey===k}">${k==='all'?'Mélange':GEN[k].n}</button>`).join('')}</div><div class="stack" id="qz">${quizHTML()}</div>`;
  const redraw=()=>{$('#qz').innerHTML=quizHTML();bindQuiz(redraw,()=>{series();redraw()});typeset($('#qz'))};
  $$('#ck .chip').forEach(b=>b.onclick=()=>{calcKey=b.dataset.k;$$('#ck .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));series();redraw()});
  bindQuiz(redraw,()=>{series();redraw()});
}
let errQuiz=false;
function vErrors(){
  const list=Object.values(S.err);
  if(errQuiz&&quiz&&quiz.mode==='err'){
    view.innerHTML=head('Rejouer mes erreurs','Une question sort du carnet après 2 bonnes réponses de suite.')+`<div class="stack" id="qz">${quizHTML()}</div>`;
    const redraw=()=>{$('#qz').innerHTML=quizHTML();bindQuiz(redraw,()=>{errQuiz=false;vErrors();typeset()});typeset($('#qz'))};
    bindQuiz(redraw,()=>{errQuiz=false;vErrors();typeset()});return;
  }
  view.innerHTML=head('Carnet d\'erreurs','Chaque question ratée atterrit ici. Elle sort après 2 bonnes réponses de suite.')+
  (list.length?`<div class="row"><button class="btn primary" id="replay">Rejouer ${list.length} question(s)</button></div>${list.map(e=>`<details class="sec"><summary><span style="flex:1;min-width:200px;font:500 .95rem var(--body)">${esc(e.q)}</span><span class="tag">${e.streak}/2</span></summary><div class="body"><div class="note ok"><b>Réponse</b>${esc(e.o[0])}</div><p>${esc(e.e)}</p></div></details>`).join('')}`
  :`<div class="card stack"><h2>Rien à revoir pour le moment</h2><p class="muted">Fais une série de QCM ou un examen blanc : tes erreurs apparaîtront ici.</p><div class="row"><a class="btn primary" href="#qcm">Faire des QCM</a></div></div>`);
  const b=$('#replay');if(b)b.onclick=()=>{startQuiz(shuffle(list),'Erreurs rejouées');quiz.mode='err';errQuiz=true;vErrors();typeset()};
}

/* ---------- Examens blancs ---------- */
let timerId=null,negative=false,result=null;
function buildExam(seed,n){
  const prev=rand;rand=rng(seed);
  const nc=Math.round(n*.35);
  const keys=shuffle(Object.keys(GEN).filter(k=>inScope(GEN[k].t)));
  const calc=Array.from({length:nc},(_,i)=>gen(keys[i%keys.length]));
  /* questions de cours réparties sur tous les thèmes */
  const groups=shuffle(Object.keys(TOPICS).filter(inScope)).map(t=>shuffle(QS.filter(q=>q.t===t)));
  const th=[];for(let i=0;th.length<n-nc;i++){const g=groups[i%groups.length];if(g.length)th.push(g.pop())}
  const items=shuffle([...th,...calc]).map(prep);rand=prev;return items;
}
function startExam(name,seed,n,min){
  S.run={name,items:buildExam(seed,n),ans:Array(n).fill(null),flag:{},i:0,end:Date.now()+min*60000,dur:min,neg:negative};
  result=null;save();vExam();typeset();
}
function finishExam(){
  const r=S.run;if(!r)return;
  clearInterval(timerId);
  let ok=0,bad=0;r.items.forEach((it,i)=>{const a=r.ans[i];if(a===null)return;a===0?ok++:bad++;record(it,a===0)});
  r.items.forEach((it,i)=>{if(r.ans[i]===null)S.err[hash(it.q)]={t:it.t,q:it.q,o:it.o,e:it.e,streak:0}});
  const note=Math.max(0,(ok-(r.neg?bad*.25:0))*20/r.items.length);
  result={...r,ok,bad,note,used:Math.min(r.dur,Math.round((r.dur*60000-(r.end-Date.now()))/60000))};
  S.exams.unshift({name:r.name,note,date:dkey(),ok,n:r.items.length});S.exams=S.exams.slice(0,15);S.run=null;save();badge();
  vExam();typeset();window.scrollTo(0,0);
}
function vExam(){
  clearInterval(timerId);
  const r=S.run;
  if(r){
    const it=r.items[r.i],answered=r.ans.filter(a=>a!==null).length;
    view.innerHTML=`<section class="card stack"><div class="row between"><div><h2>${r.name}</h2><span class="small muted">${answered}/${r.items.length} répondues</span></div><span class="timer" id="tm" aria-live="off"></span></div>
      <div class="palette">${r.items.map((_,i)=>`<button data-i="${i}" class="${r.ans[i]!==null?'done':''} ${r.flag[i]?'flag':''} ${i===r.i?'cur':''}" aria-label="Question ${i+1}">${i+1}</button>`).join('')}</div></section>
    <section class="card stack"><div class="row between"><span class="small muted">Question ${r.i+1}</span><button class="chip" id="flag" aria-pressed="${!!r.flag[r.i]}">Marquer à revoir</button></div>
      <p class="q">${esc(it.q)}</p>${optsHTML(it,r.ans[r.i],false)}
      <div class="row between"><button class="btn" id="prev" ${r.i?'':'disabled'}>Précédente</button><button class="btn" id="nxt" ${r.i<r.items.length-1?'':'disabled'}>Suivante</button></div></section>
    <div class="row between"><button class="btn ghost" id="quit">Abandonner</button><button class="btn primary" id="end">Terminer et corriger</button></div><div id="confirm"></div>`;
    const go=i=>{r.i=i;save();vExam();typeset()};
    $$('.palette button').forEach(b=>b.onclick=()=>go(+b.dataset.i));
    $$('.opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;r.ans[r.i]=r.ans[r.i]===k?null:k;save();vExam();typeset()});
    $('#flag').onclick=()=>{r.flag[r.i]=!r.flag[r.i];go(r.i)};
    $('#prev').onclick=()=>go(r.i-1);$('#nxt').onclick=()=>go(r.i+1);
    const ask=(msg,fn)=>{$('#confirm').innerHTML=`<div class="note trap stack" role="alertdialog"><p>${msg}</p><div class="row"><button class="btn primary" id="yes">Confirmer</button><button class="btn" id="cancel">Continuer l'examen</button></div></div>`;$('#yes').onclick=fn;$('#cancel').onclick=()=>$('#confirm').innerHTML=''};
    $('#end').onclick=()=>{const left=r.items.length-r.ans.filter(a=>a!==null).length;left?ask(`Il reste ${left} question(s) sans réponse. Corriger quand même ?`,finishExam):finishExam()};
    $('#quit').onclick=()=>ask('Abandonner cet examen ? Il ne sera pas noté.',()=>{S.run=null;save();vExam();typeset()});
    const tick=()=>{const s=Math.max(0,Math.round((r.end-Date.now())/1000)),el=$('#tm');if(!el)return clearInterval(timerId);el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');el.classList.toggle('low',s<120);if(!s)finishExam()};
    timerId=setInterval(tick,1000);tick();return;
  }
  if(result){
    const by={};result.items.forEach((it,i)=>{const b=by[it.t]||(by[it.t]=[0,0]);b[1]++;b[0]+=result.ans[i]===0});
    view.innerHTML=head('Correction : '+result.name)+`<section class="card hero"><div class="stack"><h2>${result.note>=16?'Excellent niveau':result.note>=12?'Bon, quelques détails à consolider':result.note>=10?'Juste la moyenne : revois les thèmes faibles':'À retravailler, et c\'est le bon moment'}</h2>
      <p class="muted">${result.ok} juste(s), ${result.bad} fausse(s), ${result.items.length-result.ok-result.bad} sans réponse · ${result.used} min sur ${result.dur}</p>
      <div class="row"><button class="btn primary" id="back">Nouvel examen</button><a class="btn" href="#erreurs">Revoir mes erreurs</a></div></div>
      <div class="ring" style="--v:${result.note*5}"><div><strong>${f(result.note,1)}</strong><span class="small muted">sur 20</span></div></div></section>
      <section class="card stack"><h2>Par thème</h2>${Object.entries(by).map(([t,[a,b]])=>`<div class="topic"><span>${TOPICS[t].n}</span><span class="bar"><i style="width:${100*a/b}%"></i></span><span>${a}/${b}</span></div>`).join('')}</section>
      ${result.items.map((it,i)=>{const a=result.ans[i];return `<section class="card stack"><div class="row between"><span class="small muted">Question ${i+1} · ${TOPICS[it.t].n}</span><span class="tag" style="color:var(--${a===0?'good':'bad'})">${a===0?'juste':a===null?'sans réponse':'faux'}</span></div><p class="q">${esc(it.q)}</p>${optsHTML(it,a,true)}<p class="small muted">${esc(it.e)}</p></section>`}).join('')}`;
    $('#back').onclick=()=>{result=null;vExam();typeset()};return;
  }
  const list=[['Sujet A',101,20,30],['Sujet B',2027,20,30],['Sujet C',9091,30,45]];
  view.innerHTML=head('Examens blancs','QCM chronométré mêlant interprétation et calculs (environ un tiers). Aucune correction avant la fin, comme le jour J.')+
  `<div class="grid">${list.map(([n,s,q,m])=>`<div class="card stack"><h2>${n}</h2><p class="muted small">${q} questions · ${m} minutes</p><button class="btn primary" data-x="${n}|${s}|${q}|${m}">Commencer</button></div>`).join('')}
   <div class="card stack"><h2>Express</h2><p class="muted small">10 questions · 12 minutes · tirage nouveau</p><button class="btn" data-x="Express|0|10|12">Commencer</button></div>
   <div class="card stack"><h2>Sujet surprise</h2><p class="muted small">20 questions · 30 minutes · tirage nouveau</p><button class="btn" data-x="Sujet surprise|0|20|30">Commencer</button></div></div>
  <label class="row small"><input type="checkbox" id="neg" ${negative?'checked':''}> Mode sévère : −0,25 point par réponse fausse</label>
  <div class="note exam"><b>Stratégie</b>1er passage : tout ce que tu sais sans hésiter. Marque le reste. 2e passage : les calculs. Garde 3 minutes pour vérifier les signes, les degrés de liberté et le diviseur.</div>
  ${S.exams.length?`<section class="card stack"><h2>Historique</h2><div class="tbl"><table><tr><th>Date</th><th>Sujet</th><th>Justes</th><th>Note</th></tr>${S.exams.map(e=>`<tr><td>${e.date}</td><td>${e.name}</td><td>${e.ok}/${e.n}</td><td><b>${f(e.note,1)}/20</b></td></tr>`).join('')}</table></div></section>`:''}`;
  $('#neg').onchange=e=>negative=e.target.checked;
  $$('[data-x]').forEach(b=>b.onclick=()=>{const [n,s,q,m]=b.dataset.x.split('|');startExam(n,+s||Date.now()%1e9,+q,+m)});
}

/* ---------- Labo ---------- */
const PRESETS={
 'Publicité (cours)':[[1,3],[2,4],[3,4],[4,6],[5,7],[6,8]],
 'Point influent':[[1,3],[2,4],[3,4],[4,6],[5,7],[6,8],[10,3]],
 'Parabole (r = 0)':[[1,8],[2,5],[3,2],[4,1],[5,2],[6,5],[7,8]],
 'Exercice 1':[[1,2],[2,3],[3,5],[4,6]]
};
let pts=PRESETS['Publicité (cours)'].map(p=>p.slice()),squares=true,guess=null;
function stats(P){const n=P.length,mx=P.reduce((s,p)=>s+p[0],0)/n,my=P.reduce((s,p)=>s+p[1],0)/n;let vx=0,vy=0,c=0;P.forEach(([x,y])=>{vx+=(x-mx)**2/n;vy+=(y-my)**2/n;c+=(x-mx)*(y-my)/n});
  const a=vx?c/vx:0,b=my-a*mx,scr=P.reduce((s,[x,y])=>s+(y-a*x-b)**2,0),r=vx&&vy?c/Math.sqrt(vx*vy):NaN;return{n,mx,my,vx,vy,c,a,b,scr,sct:n*vy,r}}
const W=640,H=420,PX=x=>36+x*(W-48)/11,PY=y=>H-28-y*(H-40)/11;
function plotSVG(P,line,sq){
  const s=stats(P);let g='';
  for(let i=0;i<=10;i+=2)g+=`<line class="axis" x1="${PX(i)}" y1="${PY(0)}" x2="${PX(i)}" y2="${PY(11)}"/><line class="axis" x1="${PX(0)}" y1="${PY(i)}" x2="${PX(11)}" y2="${PY(i)}"/><text x="${PX(i)}" y="${H-10}" text-anchor="middle">${i}</text><text x="26" y="${PY(i)+4}" text-anchor="end">${i}</text>`;
  if(line){P.forEach(([x,y])=>{const yh=s.a*x+s.b;if(sq){const side=Math.abs(PY(y)-PY(yh));g+=`<rect class="sq" x="${PX(x)}" y="${Math.min(PY(y),PY(yh))}" width="${side}" height="${side}"/>`}g+=`<line class="res" x1="${PX(x)}" y1="${PY(y)}" x2="${PX(x)}" y2="${PY(yh)}"/>`});
    g+=`<line class="reg" x1="${PX(0)}" y1="${PY(s.b)}" x2="${PX(11)}" y2="${PY(s.a*11+s.b)}"/><rect class="g" x="${PX(s.mx)-5}" y="${PY(s.my)-5}" width="10" height="10"><title>Centre de gravité</title></rect>`}
  P.forEach(([x,y],i)=>g+=`<circle class="pt" data-i="${i}" cx="${PX(x)}" cy="${PY(y)}" r="8"/>`);
  return g;
}
const ROUT={
 est:['Estimate','L\'estimation β̂. Pour taille : 1 Mo de plus est associé à environ 7,04 ms de plus, à charge et cache fixés.'],
 se:['Std. Error','L\'erreur type : incertitude de l\'estimation. SE = s·√cⱼⱼ.'],
 t:['t value','Estimate / Std. Error. Pour le cache : −13,055 / 1,5759 ≈ −8,28.'],
 p:['Pr(>|t|)','p-valeur bilatérale pour H₀ : βⱼ = 0. Ici 6,8e-08 < 0,05 : on rejette. Ce n\'est pas la probabilité que H₀ soit vraie.'],
 s:['Residual standard error','s ≈ 3,86 ms : écart type estimé des erreurs, √(SCR/(n − p − 1)).'],
 df:['Degrés de liberté','n − p − 1 = 24 − 3 − 1 = 20.'],
 r2:['Multiple R-squared','96,9 % de la variance observée des latences est expliquée sur l\'apprentissage.'],
 ra:['Adjusted R-squared','R² pénalisé par le nombre de variables. Sert à comparer des modèles.'],
 f:['F-statistic','Test global H₀ : β₁ = β₂ = β₃ = 0, avec (3, 20) ddl.'],
 fp:['p-value (globale)','Très inférieure à 0,05 : au moins une variable contribue.']
};
function vLab(){
  const rb=(k,v)=>`<button data-r="${k}">${v}</button>`;
  view.innerHTML=head('Labo interactif','Voir pour retenir : déplace les points, ajoute-en d\'un clic, observe la droite réagir.')+
  `<section class="card stack"><div class="row" id="pre">${Object.keys(PRESETS).map(k=>`<button class="chip" data-p="${k}" aria-pressed="false">${k}</button>`).join('')}</div>
    <svg class="plot" id="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Nuage de points interactif avec droite de régression"></svg>
    <div class="row between small"><label class="row"><input type="checkbox" id="sq" ${squares?'checked':''}> Voir les carrés des résidus (ce que les MCO minimisent)</label><button class="btn ghost" id="pop">Retirer le dernier point</button></div>
    <div class="grid4" id="live"></div><p class="small muted" id="comment"></p></section>
  <section class="card stack"><h2>Devine r</h2><p class="small muted">Estime la corrélation à l'œil, un réflexe utile en QCM.</p><svg class="plot" id="gplot" viewBox="0 0 ${W} ${H}" style="max-width:420px" role="img" aria-label="Nuage mystère"></svg><div class="row" id="gopts"></div><p id="gres" role="status"></p></section>
  <section class="card stack"><h2>Décoder summary() de R</h2><p class="small muted">Latence d'une API. Clique sur une valeur encadrée pour savoir l'interpréter.</p>
<div class="rout">Coefficients:
             Estimate  Std. Error  t value  Pr(&gt;|t|)
(Intercept)   49.0638      2.4716   19.851  1.2e-14
taille        ${rb('est','7.0429')}      ${rb('se','0.4625')}   15.226  1.8e-12
charge         0.7932      0.0463   17.149  2.0e-13
cache        -13.0550      1.5759   ${rb('t','-8.284')}  ${rb('p','6.8e-08')}

Residual standard error: ${rb('s','3.86')} on ${rb('df','20')} degrees of freedom
Multiple R-squared: ${rb('r2','0.9694')},  Adjusted R-squared: ${rb('ra','0.9649')}
F-statistic: ${rb('f','211.6')} on 3 and 20 DF,  p-value: ${rb('fp','2.6e-15')}</div>
  <div class="note exam" id="rx" role="status"><b>Astuce</b>Lis toujours dans cet ordre : F global, puis chaque p-valeur, puis le signe des coefficients, puis R².</div></section>`;
  const svg=$('#plot');
  const draw=()=>{
    svg.innerHTML=plotSVG(pts,true,squares);const s=stats(pts);
    $('#live').innerHTML=[['Droite',`ŷ = ${f(s.a)}x ${s.b<0?'−':'+'} ${f(Math.abs(s.b))}`],['r',Number.isNaN(s.r)?'indéfini':f(s.r,3)],['R²',s.sct?f(1-s.scr/s.sct,3):'—'],['SCR',f(s.scr)]].map(([k,v])=>`<div class="stat card" style="padding:10px 12px"><span class="small muted">${k}</span><strong style="font-size:1.1rem">${v}</strong></div>`).join('');
    $('#comment').textContent=Number.isNaN(s.r)?'Variance nulle : r est indéfini.':Math.abs(s.r)<.2?'Peu ou pas de liaison linéaire. Regarde quand même la forme du nuage.':`Liaison linéaire ${Math.abs(s.r)>.8?'forte':'modérée'} ${s.r>0?'positive':'négative'}. SCE = ${f(s.sct-s.scr)}, SCT = ${f(s.sct)}.`;
  };
  let drag=null;
  const at=e=>{const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height,cl=v=>Math.round(Math.max(0,Math.min(11,v))*10)/10;return[cl((x-36)*11/(W-48)),cl((H-28-y)*11/(H-40))]};
  svg.onpointerdown=e=>{if(e.target.classList.contains('pt'))drag=+e.target.dataset.i;else{pts.push(at(e));drag=pts.length-1;draw()}svg.setPointerCapture(e.pointerId)};
  svg.onpointermove=e=>{if(drag!==null){pts[drag]=at(e);draw()}};
  svg.onpointerup=svg.onpointercancel=()=>drag=null;
  $$('#pre .chip').forEach(b=>b.onclick=()=>{pts=PRESETS[b.dataset.p].map(p=>p.slice());draw()});
  $('#sq').onchange=e=>{squares=e.target.checked;draw()};
  $('#pop').onclick=()=>{if(pts.length>2){pts.pop();draw()}};
  const newGuess=()=>{
    const slope=pick([-.8,-.6,0,.6,.8]),noise=pick([.4,1.2,2.5]);
    guess=Array.from({length:16},()=>{const x=.5+rand()*9;return[x,Math.max(.2,Math.min(10.8,5+slope*(x-5)+(rand()-.5)*2*noise))]});
    const r=stats(guess).r,opts=[r];let k=0;while(opts.length<4&&k++<200){const v=Math.round((rand()*2-1)*100)/100;if(opts.every(o=>Math.abs(o-v)>.28))opts.push(v)}
    $('#gplot').innerHTML=plotSVG(guess,false);$('#gres').textContent='';
    $('#gopts').innerHTML=shuffle(opts).map(v=>`<button class="btn" data-v="${v}">${f(v)}</button>`).join('')+'<button class="btn ghost" id="gn">Autre nuage</button>';
    $$('#gopts [data-v]').forEach(b=>b.onclick=()=>{$('#gres').textContent=+b.dataset.v===r?`Bravo, r ≈ ${f(r)}.`:`Pas tout à fait : r ≈ ${f(r)}.`;$('#gplot').innerHTML=plotSVG(guess,true)});
    $('#gn').onclick=newGuess;
  };
  $$('[data-r]').forEach(b=>b.onclick=()=>{$$('[data-r]').forEach(x=>x.classList.toggle('on',x===b));const [t,x]=ROUT[b.dataset.r];$('#rx').innerHTML=`<b>${esc(t)}</b>${esc(x)}`});
  draw();newGuess();
}

/* ---------- Navigation ---------- */
const VIEWS={accueil:vHome,recap:vRecap,formules:vFormulas,flashcards:vCards,labo:vLab,qcm:vQcm,calculs:vCalc,examen:vExam,erreurs:vErrors};
function route(){
  const h=location.hash.slice(1),v=VIEWS[h]?h:'accueil';
  clearInterval(timerId);document.body.classList.remove('menu');
  if(v!=='erreurs')errQuiz=false;
  $$('.nav').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  VIEWS[v]();typeset();window.scrollTo(0,0);
}
addEventListener('hashchange',route);
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  const k=e.key.toLowerCase(),i='abcd'.indexOf(k);
  if(i>=0){const o=$$('#view .opt')[i];if(o&&($('#qz')||S.run))o.click()}
  else if(k==='enter'&&!/BUTTON|A|SUMMARY/.test(e.target.tagName)){const n=$('#next');if(n)n.click()}
  else if(k===' '&&$('#flip')&&e.target.tagName!=='BUTTON'){e.preventDefault();$('#flip').click()}
  else if(k==='1'&&$('#no'))$('#no').click();
  else if(k==='2'&&$('#flip'))$('#yes').click();
});
$('#menu').onclick=()=>document.body.classList.toggle('menu');
$('.scrim').onclick=()=>document.body.classList.remove('menu');
$('#top').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
const root=document.documentElement;
if(S.theme)root.dataset.theme=S.theme;
$('#theme').onclick=()=>{const dark=root.dataset.theme?root.dataset.theme==='dark':!matchMedia('(prefers-color-scheme: light)').matches;S.theme=dark?'light':'dark';root.dataset.theme=S.theme;save()};
let armed=false;
$('#reset').onclick=e=>{const b=e.currentTarget;if(!armed){armed=true;b.textContent='Cliquer encore pour tout effacer';setTimeout(()=>{armed=false;b.textContent='Réinitialiser ma progression'},3500);return}try{localStorage.removeItem(KEY)}catch(x){}Object.assign(S,{q:{},err:{},cards:{},read:{},exams:[],days:{},examDate:'',run:null});quiz=null;deck=null;result=null;armed=false;b.textContent='Réinitialiser ma progression';badge();route()};

/* ---------- Réseau de points en arrière-plan ---------- */
(function(){
  const c=$('#net'),x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;let P=[],w,h;
  const size=()=>{w=c.width=innerWidth;h=c.height=innerHeight;P=Array.from({length:Math.min(70,w*h/22000|0)},()=>({x:Math.random()*w,y:Math.random()*h,u:(Math.random()-.5)*.18,v:(Math.random()-.5)*.18}));frame()};
  function frame(){x.clearRect(0,0,w,h);P.forEach((p,i)=>{if(!still){p.x=(p.x+p.u+w)%w;p.y=(p.y+p.v+h)%h}
    for(let j=i+1;j<P.length;j++){const q=P[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<130){x.strokeStyle=`rgba(47,160,190,${.3*(1-d/130)})`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}}
    x.fillStyle='rgba(140,110,240,.6)';x.beginPath();x.arc(p.x,p.y,2,0,7);x.fill()})}
  addEventListener('resize',size);size();
  if(!still)(function loop(){if(!document.hidden)frame();requestAnimationFrame(loop)})();
})();
badge();route();
