/* ---------- Calculs générés : chaque appel donne de nouveaux nombres ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rand=Math.random;
const ri=(a,b)=>a+Math.floor(rand()*(b-a+1));
const pick=a=>a[Math.floor(rand()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const f=(x,d=2)=>{let s=(+x).toFixed(d);if(s.includes('.'))s=s.replace(/\.?0+$/,'');if(s==='-0')s='0';return s.replace('-','−').replace('.',',')};
/* 4 propositions distinctes : la bonne puis les erreurs typiques */
function mc(correct,wrongs,d=2,fmt){
  fmt=fmt||(v=>f(v,d));
  const out=[fmt(correct)];
  for(const w of wrongs){if(out.length<4&&Number.isFinite(w)){const s=fmt(w);if(!out.includes(s))out.push(s)}}
  let k=1;while(out.length<4&&k<60){const s=fmt(correct+(k%2?1:-1)*Math.ceil(k/2)*Math.max(Math.abs(correct)*.13,Math.pow(10,-d)*3));if(!out.includes(s))out.push(s);k++}
  return out;
}
const mk=(t,q,o,e)=>({t,q,o,e,calc:true});

const GEN = {
 pente:{t:'s2',n:'Pente a',f(){const vx=pick([2,4,5,8,10]),a=pick([.5,1.5,2,2.5,-1.5,-.5,3]),cov=a*vx,vy=Math.ceil(a*a*vx*1.4)+ri(1,6);
  return mk('s2',`On donne Cov(x,y) = ${f(cov)}, V(x) = ${f(vx)}, V(y) = ${f(vy)}. La pente de la droite des MCO vaut :`,mc(a,[cov/vy,vx/cov,cov/Math.sqrt(vx*vy),-a]),R`\(a=\operatorname{Cov}/V(x)\)`+` = ${f(cov)} / ${f(vx)} = ${f(a)}. On divise par V(x), pas par V(y).`)}},
 origine:{t:'s2',n:'Ordonnée à l\'origine',f(){const a=pick([1.5,2,-2,.8,2.5]),xb=ri(3,9),yb=ri(20,50),b=yb-a*xb;
  return mk('s2',`a = ${f(a)}, x̄ = ${xb}, ȳ = ${yb}. L'ordonnée à l'origine b vaut :`,mc(b,[yb+a*xb,xb-a*yb,a*xb-yb,yb-a]),`b = ȳ − a·x̄ = ${yb} − (${f(a)})×${xb} = ${f(b)}.`)}},
 correlation:{t:'s1',n:'Corrélation r',f(){const sx=pick([2,3,4,5]),sy=pick([3,4,6,10]),r=pick([.5,.6,.8,.9,-.7,-.8,-.4]),cov=r*sx*sy;
  return mk('s1',`Cov(x,y) = ${f(cov)}, V(x) = ${sx*sx}, V(y) = ${sy*sy}. Le coefficient de corrélation vaut :`,mc(r,[cov/(sx*sx*sy*sy),cov/(sx*sx),-r,r*r]),`r = Cov / √(V(x)·V(y)) = ${f(cov)} / (${sx}×${sy}) = ${f(r)}.`)}},
 droite:{t:'s2',n:'Droite à partir des données',f(){let ys,a,b,tries=0;do{ys=[ri(1,3)];for(let i=1;i<4;i++)ys.push(ys[i-1]+ri(0,3));const yb=ys.reduce((s,v)=>s+v,0)/4;a=ys.reduce((s,v,i)=>s+(i+1-2.5)*v,0)/5;b=yb-a*2.5;tries++}while(a===0&&tries<20);
  const L=(m,p)=>`ŷ = ${f(m)}x ${p<0?'−':'+'} ${f(Math.abs(p))}`;
  const o=[L(a,b)];for(const c of [L(a,-b||a),L(b||1,a),L(a*1.25,b),L(a,b+1),L(a,b-1)])if(o.length<4&&!o.includes(c))o.push(c);
  return mk('s2',`Données : x = (1, 2, 3, 4) et y = (${ys.join(', ')}). La droite des MCO est :`,o,`x̄ = 2,5, ȳ = ${f(ys.reduce((s,v)=>s+v,0)/4)}, V(x) = 1,25, Cov = ${f(a*1.25,4)}. Donc a = ${f(a)} et b = ȳ − 2,5a = ${f(b)}.`)}},
 residu:{t:'s3',n:'Résidu',f(){const a=ri(2,6),b=ri(3,15),x=ri(2,9),yh=a*x+b,e=pick([-5,-3,-2,2,3,4]),y=yh+e;
  return mk('s3',`Modèle ŷ = ${a}x + ${b}. On observe x = ${x}, y = ${y}. Le résidu vaut :`,mc(e,[-e,yh,y+yh,y-a*x]),`ŷ = ${a}×${x} + ${b} = ${yh}, e = y − ŷ = ${y} − ${yh} = ${f(e)}.`)}},
 predmult:{t:'m2',n:'Prédiction multiple',f(){const b0=ri(40,60),b1=ri(4,9),b2=pick([.5,.8,1.2]),b3=-ri(8,15),x1=ri(2,6),x2=pick([10,20,30,40]),c=pick([0,1,1]),y=b0+b1*x1+b2*x2+b3*c;
  return mk('m2',`ŷ = ${b0} + ${b1}·taille + ${f(b2)}·charge − ${-b3}·cache. Prédire pour taille = ${x1}, charge = ${x2}, cache = ${c}.`,mc(y,[b0+b1*x1+b2*x2-b3*c,y-b0,b0+b1*x1+b2*x2+b3*(1-c),y+b1]),`${b0} + ${b1}×${x1} + ${f(b2)}×${x2} − ${-b3}×${c} = ${f(y)}.`)}},
 r2:{t:'s3',n:'R²',f(){const sct=pick([200,400,500,800,1000]),r2=pick([.6,.72,.75,.84,.9,.95]),scr=Math.round(sct*(1-r2));
  return mk('s3',`SCT = ${sct} et SCR = ${scr}. Le R² vaut :`,mc(1-scr/sct,[scr/sct,scr/(sct-scr),(sct-scr)/(sct+scr),Math.sqrt(1-scr/sct)],3),`R² = 1 − SCR/SCT = 1 − ${scr}/${sct} = ${f(1-scr/sct,3)}.`)}},
 r2adj:{t:'m6',n:'R² ajusté',f(){const n=pick([21,25,31,41,51]),p=pick([2,3,4,5]),r2=pick([.6,.7,.8,.85,.9]),v=1-(1-r2)*(n-1)/(n-p-1);
  return mk('m6',`n = ${n}, p = ${p} variables explicatives, R² = ${f(r2)}. Le R² ajusté vaut environ :`,mc(v,[r2,1-(1-r2)*(n-p-1)/(n-1),1-(1-r2)*n/(n-p),r2*(n-p-1)/(n-1)],3),`1 − (1 − R²)(n − 1)/(n − p − 1) = 1 − ${f(1-r2)}×${n-1}/${n-p-1} = ${f(v,3)}.`)}},
 s2:{t:'m1',n:'Variance s²',f(){const n=pick([24,30,34,44]),p=pick([2,3,4]),s2=pick([4,9,12.5,15,25]),scr=s2*(n-p-1);
  return mk('m1',`SCR = ${f(scr)}, n = ${n}, p = ${p}. L'estimation sans biais s² de σ² vaut :`,mc(s2,[scr/n,scr/(n-p),scr/(n-1),Math.sqrt(s2)]),`s² = SCR/(n − p − 1) = ${f(scr)}/${n-p-1} = ${f(s2)}.`)}},
 rmse:{t:'s3',n:'RMSE',f(){const n=pick([20,25,40,50]),v=pick([2,3,4,5]),scr=v*v*n;
  return mk('s3',`SCR = ${scr} sur n = ${n} observations. La RMSE d'apprentissage vaut :`,mc(v,[v*v,Math.sqrt(scr/(n-2)),scr/n/2,Math.sqrt(scr)/n]),`RMSE = √(SCR/n) = √(${scr}/${n}) = ${v}. (s diviserait par n − p − 1.)`)}},
 fglobal:{t:'m3',n:'F global',f(){const p=pick([2,3,4,5]),df=pick([20,25,30,40]),n=df+p+1,cmr=pick([4,5,8,10]),F=pick([6,8,12,15,20]),sce=F*cmr*p,scr=cmr*df;
  return mk('m3',`SCE = ${sce}, SCR = ${scr}, n = ${n}, p = ${p}. La statistique F globale vaut :`,mc(F,[sce/scr,(sce/p)/(scr/n),(sce/df)/(scr/p),sce/cmr]),`F = (SCE/p)/(SCR/(n − p − 1)) = (${sce}/${p})/(${scr}/${df}) = ${F}.`)}},
 fr2:{t:'m3',n:'F depuis R²',f(){const p=pick([2,3,4]),df=pick([20,30,40]),n=df+p+1,r2=pick([.5,.6,.75,.8]),F=(r2/p)/((1-r2)/df);
  return mk('m3',`R² = ${f(r2)}, n = ${n}, p = ${p}. La statistique F globale vaut :`,mc(F,[r2/(1-r2),(r2/p)/((1-r2)/n),((1-r2)/p)/(r2/df),F*p]),`F = (R²/p)/((1 − R²)/(n − p − 1)) = (${f(r2)}/${p})/(${f(1-r2)}/${df}) = ${f(F)}.`)}},
 tstat:{t:'m3',n:'Statistique t et décision',f(){const se=pick([.5,.8,1.2,2,2.5]),t=pick([-4,-3,-1.5,-.8,.5,1.2,2.5,3,5]),b=t*se,rej=Math.abs(t)>2.086;
  const D=(v,r)=>`T = ${f(v)}, ${r?'on rejette H₀':'on ne rejette pas H₀'}`;
  return mk('m3',`β̂ = ${f(b)}, SE = ${f(se)}, 20 ddl, t₀,₉₇₅(20) = 2,086. Tester H₀ : β = 0 au seuil 5 %.`,[D(t,rej),D(t,!rej),D(se/b,Math.abs(se/b)>2.086),D(b*se,Math.abs(b*se)<=2.086)].filter((v,i,a)=>a.indexOf(v)===i),`T = β̂/SE = ${f(t)}. |T| ${rej?'>':'≤'} 2,086 donc ${rej?'on rejette':'on ne rejette pas'} H₀.`)}},
 ic:{t:'m3',n:'Intervalle de confiance',f(){const [df,tq]=pick([[10,2.228],[15,2.131],[20,2.086],[30,2.042]]),b=pick([7.04,-13.06,.79,2.4,-1.5,.6]),se=pick([.2,.46,.8,1.58]);
  const I=(c,h)=>`[${f(c-h)} ; ${f(c+h)}]`,h=tq*se,o=[I(b,h)];
  for(const c of [I(b,se),I(b,1.645*se),I(b,tq*se*se),I(b,2*h),I(se,tq*b/10+h)])if(o.length<4&&!o.includes(c))o.push(c);
  return mk('m3',`β̂ = ${f(b)}, SE = ${f(se)}, ${df} ddl, t₀,₉₇₅(${df}) = ${f(tq,3)}. L'IC à 95 % est :`,o,`β̂ ± t×SE = ${f(b)} ± ${f(tq,3)}×${f(se)} = ${I(b,h)}. ${(b-h)*(b+h)>0?'0 est exclu : significatif.':'0 est inclus : non significatif.'}`)}},
 fpart:{t:'m4',n:'F partiel',f(){const q=pick([2,3]),df=pick([20,30,40]),cm=pick([5,10,15]),F=pick([2,4,6,10]),s1=cm*df,s0=s1+F*q*cm;
  return mk('m4',`Modèle réduit : SCR₀ = ${s0}. Modèle complet : SCR₁ = ${s1}, avec ${df} ddl résiduels. On teste q = ${q} coefficients. F vaut :`,mc(F,[(s0-s1)/s1,((s0-s1))/(s1/df),((s0-s1)/q)/(s0/df),s0/s1]),`F = ((SCR₀ − SCR₁)/q)/(SCR₁/ddl) = (${s0-s1}/${q})/(${s1}/${df}) = ${F}.`)}},
 anova:{t:'m3',n:'Compléter une ANOVA',f(){const p=pick([2,3,4]),n=pick([25,31,41]),cm=pick([4,5,6]),scr=cm*(n-p-1),sce=p*pick([40,60,90]),sct=sce+scr;
  return mk('m3',`SCT = ${sct}, SCR = ${scr}, n = ${n}, p = ${p}. Le carré moyen de la régression vaut :`,mc(sce/p,[sce,sct/p,scr/p,sce/(n-p-1)]),`SCE = SCT − SCR = ${sce}, carré moyen = SCE/p = ${sce}/${p} = ${sce/p}.`)}},
 rdepuis:{t:'s3',n:'r à partir de R²',f(){const r=pick([.6,.7,.8,.9]),s=pick([-1,1]),r2=r*r;
  return mk('s3',`Régression simple : R² = ${f(r2)} et la pente est ${s<0?'négative':'positive'}. Le coefficient r vaut :`,mc(s*r,[-s*r,s*r2,s*r2*r2,-s*r2]),`En simple R² = r², et r a le signe de la pente : r = ${f(s*r)}.`)}},
 aic:{t:'m6',n:'AIC',f(){const n=pick([20,30,50]),p=pick([2,3,4]),v=pick([4,9,16]),scr=v*n,a=n*Math.log(v)+2*(p+2);
  return mk('m6',`n = ${n}, p = ${p}, SCR = ${scr}. Calculer AIC* = n·ln(SCR/n) + 2k (ln ${v} ≈ ${f(Math.log(v),4)}).`,mc(a,[n*Math.log(v)+2*p,n*Math.log(v)+2*(p+1),n*Math.log(scr)+2*(p+2),n*Math.log(v)+(p+2)*Math.log(n)]),`k = p + 2 = ${p+2}. AIC* = ${n}×${f(Math.log(v),4)} + ${2*(p+2)} = ${f(a)}.`)}}
};
function gen(key){return GEN[key].f()}
