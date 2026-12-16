/* ===================== v18: 10 MEJORAS DE FUERZA ===================== */
/* las series guardan también las repeticiones en reserva (RIR) */
function allSets(){
  const out=[];
  for(const e of entrenosOrden()) (e.ejercicios||[]).forEach((x,xi)=>(x.series||[]).forEach((s,si)=>out.push({ej:x.ej,peso:+s.peso||0,reps:+s.reps||0,t:s.t,eid:e.id,xi,si,rmin:x.rmin,rir:s.rir!=null?+s.rir:null})));
  return out.sort((a,b)=>a.t-b.t);
}
function bwEn(t){let v=null;for(const p of pesosOrden()){if(parseD(p.fecha).getTime()<=t)v=+p.kg;else break}return v||null}
function factorMaq(id){const f=((S.perfil.factorMaq)||{})[id];return f>0?f:1}
function repsEf(s){return (+s.reps||0)+(s.rir!=null?Math.min(+s.rir,4):0)}                       // 2) cuenta las reps que te sobraban
function e1rmFz(peso,s){const r=repsEf(s),cap=(s&&s.ej&&EXM[s.ej]&&EXM[s.ej].c)?10:12;return peso*(1+Math.min(r,cap)/30)*(r>cap?1-Math.min(.08,(r-cap)*.01):1)} // 1) hasta 10 reps en básicos y 12 en aislamiento
function decaimiento(t,ref){const w=(ref-t)/(7*864e5);return w<=12?1:Math.max(.85,1-(w-12)*.01)}       // 4) marcas viejas pierden peso
const _marca18=marcaDe;
marcaDe=function(id,sets,bw){
  if(tipoFz(id)!=='k') return _marca18(id,sets,bw);
  let best=0,set=null,ref=0; for(const s of sets) if(s.t>ref) ref=s.t; if(!ref) ref=Date.now();
  const ahora=bw||pesoCorp(), fm=factorMaq(id);
  for(const s of sets){ if(s.ej!==id||!(s.peso>0)||!(s.reps>0)) continue;
    let v=e1rmFz(s.peso*fm,s);
    const b=bwEn(s.t); if(ahora&&b) v*=Math.pow(ahora/b,0.67);                                      // 5) tu peso de ese día
    v*=decaimiento(s.t,ref);
    if(v>best){best=v;set=s} }
  return best>0?{v:best,set}:null;
};
/* 7) 2 días para dar rango · 8) rango general por músculo · 10) fiabilidad */
const MUSC_GRANDES=['pecho','dorsales','trapecio','hombro-frontal','hombro-lateral','hombro-posterior','biceps','triceps','cuadriceps','isquios','gluteos','gemelos','abdominales'];
const _ft18=fuerzaTodo;
fuerzaTodo=function(C,hasta){
  const F=_ft18(C,hasta); if(F._v18) return F; F._v18=true;
  const dias={}; C.sets.forEach(s=>{if(hasta&&s.t>=hasta)return;(dias[s.ej]=dias[s.ej]||new Set()).add(dkey(new Date(s.t)))});
  // fiabilidad por MÚSCULO: días distintos en que entrenaste ese músculo (con cualquier ejercicio)
  const dM={}; Object.keys(dias).forEach(id=>{const e=EXM[id];if(!e)return;e.p.forEach(g=>{const S2=dM[g]=dM[g]||new Set();dias[id].forEach(d=>S2.add(d))})});
  const diasM={}; Object.keys(dM).forEach(g=>diasM[g]=dM[g].size);
  const nivF=n=>n>=4?'alta':n>=2?'media':'baja';
  F.diasM=diasM; F.fiabM={}; Object.keys(diasM).forEach(g=>F.fiabM[g]=nivF(diasM[g]));
  Object.keys(F.out).forEach(id=>{const x=F.out[id],e=EXM[id]||{p:[]};x.dias=dias[id]?dias[id].size:0;
    x.musc=e.p[0]; x.diasM=e.p.length?Math.max(...e.p.map(g=>diasM[g]||0)):x.dias;
    x.fiab=nivF(x.diasM);x.est=!!(x.st&&x.st.est);x.provisional=!!(x.n&&x.diasM<2)});
  if(typeof congelarLesion==='function') congelarLesion(F,C,hasta); // modo lesión: lo que no puedes entrenar no baja
  const ok=id=>F.out[id].n&&!F.out[id].provisional;
  const grupos={}; Object.keys(MUSC).forEach(g=>{const L=Object.keys(F.out).filter(id=>ok(id)&&EXM[id].p.includes(g)).map(id=>F.out[id].n.pct).sort((a,b)=>b-a).slice(0,3);if(L.length)grupos[g]=L.reduce((a,b)=>a+b,0)/L.length});
  const subs={}; Object.keys(SUB).forEach(k=>{const L=Object.keys(F.out).filter(id=>ok(id)&&(subPesos(EXM[id])[k]||0)>=.8).map(id=>F.out[id].n.pct).sort((a,b)=>b-a).slice(0,3);if(L.length)subs[k]=L.reduce((a,b)=>a+b,0)/L.length});
  const gm=MUSC_GRANDES.filter(g=>grupos[g]!=null), con=Object.keys(F.out).filter(ok);
  const pw=g=>g==='abdominales'?.5:1; F.media=gm.length?gm.reduce((a,g)=>a+grupos[g]*pw(g),0)/gm.reduce((a,g)=>a+pw(g),0):0; // abdominales cuentan la mitad
  const cnt=[0,0,0,0,0,0]; con.forEach(id=>cnt[F.out[id].n.t]++);
  F.grupos=grupos; F.subs=subs; F.cnt=cnt; F.n=con.length; F.musculos=gm.length;
  return F;
};
function fzTags(x){
  if(!x||!x.n) return '';
  return (x.provisional?'<span class="tag-fz prov" title="Solo has entrenado este músculo 1 día: no cuenta todavía para tu rango general">provisional</span>':'')+
    (x.est?'<span class="tag-fz est" title="Este ejercicio no tiene estándar oficial; está estimado">estimado</span>':'')+
    (!x.provisional&&x.fiab==='media'?'<span class="tag-fz med" title="Has entrenado este músculo 2–3 días: el rango es orientativo">fiabilidad media</span>':'');
}
/* 9) ritmo de mejora */
function ritmoFz(id,C){
  const now=Date.now(), L=C.sets.filter(s=>s.ej===id&&s.peso>0&&s.reps>0);
  const b=(a,z)=>Math.max(0,...L.filter(s=>s.t>=now-z*7*864e5&&s.t<now-a*7*864e5).map(s=>e1rmFz(s.peso*factorMaq(id),s)));
  const rec=b(0,4), ant=b(4,8); if(!rec||!ant) return null;
  return {mes:(rec/ant-1)*100, rec};
}
function ritmoHTML(id,x){
  if(!x||!x.n||!x.st||x.st.t!=='k') return '';
  const R=ritmoFz(id,computeAll()); let t='';
  if(R){const m=Math.round(R.mes*10)/10;
    t=m>0.4?'Subes un <b>'+String(m).replace('.',',')+' %</b> al mes'+(x.n.next&&x.mk?(()=>{const obj=x.st.v[Math.min(4,(x.n.mix?x.n.mix.fzT:x.n.t))];const falta=obj/x.mk.v-1;const sem=falta>0?Math.ceil(falta*100/(m/4.3)):0;return sem>0&&sem<200?' · a este ritmo, siguiente rango en <b>~'+sem+' semana'+(sem>1?'s':'')+'</b>':''})():'')
     :m<-0.4?'Has bajado un <b>'+String(Math.abs(m)).replace('.',',')+' %</b> en el último mes':'Estable en el último mes';}
  else t='Hace falta un mes de datos para calcular tu ritmo';
  return '<div class="ritmo small">📈 '+t+'.</div>'+maqHTML(id);
}
/* 3) ajuste por máquina */
const FACTORES=[[1,'Normal'],[0.5,'Polea 2:1 (×0,5)'],[0.75,'×0,75'],[1.25,'×1,25']];
function maqHTML(id){
  const e=EXM[id]; if(!e||barraDe(e)) return '';
  const f=factorMaq(id);
  return '<details class="maq small"><summary>Ajuste de máquina'+(f!==1?' · <b>×'+String(f).replace('.',',')+'</b>':'')+'</summary><div class="muted">Si esta máquina pesa distinto de lo que marca (por ejemplo, una polea doble), elige el factor y la fuerza se recalcula.</div><div class="row" style="gap:6px;margin-top:6px">'+
   FACTORES.map(([v,n])=>'<button class="chip'+(f===v?' on':'')+'" data-act="fzMaq" data-id="'+id+'" data-f="'+v+'">'+n+'</button>').join('')+'</div></details>';
}
/* 6) aviso de marcas imposibles */
document.addEventListener('submit',ev=>{
  const f=ev.target; if(!f||f.dataset.form!=='set') return; const A=activo(); if(!A) return;
  const xi=+f.dataset.x, x=A.ejercicios[xi]; if(!x||(ui.edit&&ui.edit.xi===xi)) return;
  const p=parseFloat(String((f.querySelector('input[data-d=peso]')||{}).value||'').replace(',','.')), r=parseInt((f.querySelector('input[data-d=reps]')||{}).value,10);
  if(!(r>0)||!(p>=0)) return; const key=x.ej+'|'+p+'|'+r; if(ui.raroOk===key) return;
  let motivo=null; const tp=tipoFz(x.ej);
  if(r>30&&tp!=='s'&&!['abdominales','oblicuos'].includes((EXM[x.ej]||{p:[]}).p[0])) motivo=r+' repeticiones seguidas es muchísimo.';
  else if(p>0&&tp==='k'){const C=computeAll(), L=C.sets.filter(s=>s.ej===x.ej&&s.peso>0), d=new Set(L.map(s=>dkey(new Date(s.t)))).size, b=Math.max(0,...L.map(s=>e1rm(s.peso,s.reps)));
    if(b&&d>=2&&e1rm(p,r)>b*1.3) motivo='Es un '+Math.round((e1rm(p,r)/b-1)*100)+' % más que tu récord en este ejercicio.'}
  if(!motivo) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  let el=document.getElementById('raro'); if(!el){el=document.createElement('div');el.id='raro';document.body.appendChild(el)}
  el.hidden=false; ui._raroForm=f; ui._raroKey=key;
  el.innerHTML='<div class="raro-in" role="alertdialog" aria-modal="true" aria-label="Revisa la serie"><div class="eyebrow">Revisa la serie</div><h2>'+fmtKg(p)+' kg × '+r+'</h2><p>'+esc(motivo)+' ¿Seguro que está bien apuntado?</p><div class="row" style="flex-wrap:nowrap"><button class="btn primary" data-act="raroOk">Sí, es correcto</button><button class="btn" data-act="raroNo">Corregir</button></div></div>';
  setTimeout(()=>{const b=el.querySelector('[data-act=raroNo]');b&&b.focus()},50);
},true);

/* ===================== v18: 10 MEJORAS DE LA RECOMENDACIÓN ===================== */
function sesionesDe(ej,n){ // últimas n sesiones terminadas con ese ejercicio: [{t,series,best}]
  const out=[]; for(const s of terminados().slice().reverse()){const x=(s.ejercicios||[]).find(y=>y.ej===ej&&(y.series||[]).some(z=>+z.peso>0||+z.reps>0));if(!x)continue;
    out.push({t:s.inicio,series:x.series,rmin:x.rmin,rmax:x.rmax,best:Math.max(...x.series.map(z=>e1rmFz((+z.peso||0)*factorMaq(ej),{reps:z.reps,rir:z.rir})))}); if(out.length>=n)break}
  return out;
}
function estancado(ej){ // 3) sin mejora en las 3 últimas sesiones
  const L=sesionesDe(ej,6); if(L.length<4) return false;
  const ult3=Math.max(...L.slice(0,3).map(s=>s.best)), antes=Math.max(...L.slice(3).map(s=>s.best));
  return ult3<=antes*1.01;
}
const _sug18=sugerencia;
sugerencia=function(ej,obj,C){
  const r=_sug18(ej,obj,C), e=EXM[ej]; if(!r||!e||r.peso===''||enDescarga()) return r;
  const rmin=obj?.rmin??e.rmin, rmax=obj?.rmax??e.rmax, inc=e.inc||1, L=sesionesDe(ej,1)[0];
  if(L){ // 1) RIR muy alto y todo al máximo: salto doble
    const top=Math.max(...L.series.map(z=>+z.peso||0)), work=L.series.filter(z=>(+z.peso||0)===top), rirs=work.map(z=>z.rir).filter(v=>v!=null);
    if(rirs.length===work.length&&rirs.length&&Math.min(...rirs)>=4&&work.every(z=>+z.reps>=rmax)&&+r.peso<=top+inc&&e.inc>0){const np=top+2*inc;Object.assign(r,{peso:np,reps:rmin,txt:'Hiciste '+rmax+' en todas y te sobraban 4 o más: sube dos saltos, a <b>'+fmtKg(np)+' kg</b>.'})}
  }
  if(estancado(ej)&&+r.peso>0){const np=Math.max(0,Math.round(+r.peso*.9/inc)*inc);Object.assign(r,{peso:np,reps:rmax,txt:'⚠️ <b>Estancado</b> en las 3 últimas sesiones. Hoy baja a <b>'+fmtKg(np)+' kg</b> y haz '+rmax+' limpias; desde ahí vuelve a subir. También puedes probar una variación (⇄).'});r.estancado=true}
  // 2) doble progresión explicada
  r.txt+='<div class="dp small">Objetivo: <b>'+fmtKg(+r.peso)+' kg × '+(r.reps>=rmax?rmax:r.reps+'–'+rmax)+'</b>. Cuando hagas '+rmax+' en todas las series, sube a '+fmtKg(+r.peso+inc)+' kg.</div>';
  return r;
};
/* 6) rangos de repeticiones según el ejercicio · 9) orden y descansos */
const BARRA_PESADA=['banca','sentadilla','peso-muerto','militar','remo-barra','inclinado-barra','sentadilla-frontal','peso-muerto-sumo','hip-thrust'];
const PEQUENOS=['hombro-lateral','hombro-posterior','gemelos','abdominales','oblicuos','antebrazo'];
function rangoDe(ej){
  const e=EXM[ej]; if(!e) return null; const tp=tipoFz(ej);
  if(tp==='r'||tp==='s'||e.cardio) return null;
  if(PEQUENOS.includes(e.p[0])) return [12,20];
  if(BARRA_PESADA.includes(ej)) return [5,8];
  if(e.c){const pr=prefRango();return pr?pr.r:[6,10]}
  return [10,15];
}
(function(){ for(const e of EX){ if(e.cardio) continue; if(e.c) e.d=Math.max(e.d||0,150); else if(e.d) e.d=clamp(e.d,75,90) } })();
const _nuevo18=nuevoEntreno;
nuevoEntreno=function(tid,nivel){
  const habia=activo(); _nuevo18(tid,nivel); const A=activo(); if(habia||!A) return;
  let cambio=false;
  (A.ejercicios||[]).forEach(x=>{if((x.series||[]).length)return;const rg=rangoDe(x.ej);if(rg&&(x.rmin!==rg[0]||x.rmax!==rg[1])){x.rmin=rg[0];x.rmax=rg[1];cambio=true}});
  if(!(A.ejercicios||[]).some(x=>x.ss)){const ord=A.ejercicios.map((x,i)=>[x,i]).sort((a,b)=>((EXM[b[0].ej]||{}).c?1:0)-((EXM[a[0].ej]||{}).c?1:0)||a[1]-b[1]).map(z=>z[0]);if(ord.some((x,i)=>x!==A.ejercicios[i])){A.ejercicios=ord;cambio=true}}
  if(cambio) saveEntreno(A);
};
/* 4) series repartidas para llegar a 10–20 por músculo a la semana */
const _plan18=planNivel;
planNivel=function(tid,nivel,R){
  const out=_plan18(tid,nivel,R); if(enDescarga()) return out;
  const ws=weekSets(computeAll().sets), visto={};
  out.forEach(x=>{const g=(EXM[x.ej]||{p:[]}).p[0];if(!g||visto[g])return;visto[g]=1;
    if(ws[g]<6&&x.series_obj<5){x.series_obj++;x.nota='+1 serie: vas corto de '+MUSC[g].n.toLowerCase()+' esta semana'}
    else if(ws[g]>=18&&x.series_obj>2){x.series_obj--;x.nota='−1 serie: ya llevas mucho '+MUSC[g].n.toLowerCase()}});
  return out;
};
/* 5) proteger la pierna */
const PIERNA=['cuadriceps','isquios','gluteos','gemelos'];
function diasSinPierna(){const T=terminados().filter(e=>(e.ejercicios||[]).some(x=>(x.series||[]).length&&EXM[x.ej]&&PIERNA.includes(EXM[x.ej].p[0])));if(!T.length)return null;return Math.floor((Date.now()-Math.max(...T.map(e=>e.inicio)))/864e5)}
function piernaCard(){
  const d=diasSinPierna(); if(activo()||d==null||d<8||!DIA.pierna) return '';
  return '<div class="card stack aviso-pierna"><div class="eyebrow">Ojo</div><h2>'+d+' días sin pierna</h2><div class="small">Tu tren superior va muy por delante. Haz pierna en el próximo entreno, aunque hoy no toque: la app te lo deja preparado.</div><button class="btn primary" data-act="startTpl" data-t="pierna">Hacer pierna hoy</button></div>';
}
/* 7) descarga automática */
function motivoDescarga(){
  if(enDescarga()) return null; const T=terminados(); if(T.length<12) return null;
  try{if(localStorage.getItem('forja.desc.no')===weekKey(Date.now()))return null}catch(e){}
  const d=S.perfil.descarga, ult=d&&d.ini?parseD(d.ini).getTime():Math.min(...T.map(e=>e.inicio));
  const sem=Math.floor((Date.now()-ult)/(7*864e5));
  const est=[...new Set(T.slice(-12).flatMap(e=>(e.ejercicios||[]).map(x=>x.ej)))].filter(estancado);
  const canso=T.filter(e=>e.inicio>Date.now()-7*864e5&&e.animo&&['cansado','malo'].includes(e.animo.m)).length;
  if(est.length>=3) return {txt:est.length+' ejercicios llevan 3 sesiones sin mejorar ('+est.slice(0,3).map(k=>EXM[k].n).join(', ')+'…).'};
  if(canso>=2) return {txt:'Esta semana has dicho '+canso+' veces que vienes cansado o malo.'};
  if(sem>=7) return {txt:'Llevas '+sem+' semanas seguidas apretando sin descargar.'};
  return null;
}
function descargaAutoCard(){
  const M=motivoDescarga(); if(!M||activo()) return '';
  return '<div class="card stack descarga-auto"><div class="eyebrow">Semana de descarga</div><h2>Toca bajar una semana</h2><div class="small">'+esc(M.txt)+' Una semana suave (mitad de series y un 10 % menos de peso) te deja volver más fuerte.</div><div class="row" style="flex-wrap:nowrap"><button class="btn primary" data-act="descargaIni">Empezar descarga</button><button class="btn" data-act="descNo">Ahora no</button></div></div>';
}
/* 8) ajuste después de la primera serie */
const _save18=saveEntreno;
saveEntreno=function(e){
  const vivo=e&&!e.fin, prev=vivo?((ui._n18||{})[e.id]||{}):null;
  _save18(e);
  if(!vivo) return;
  ui._n18=ui._n18||{}; const now={}; (e.ejercicios||[]).forEach((x,xi)=>now[xi]=(x.series||[]).length); ui._n18[e.id]=now;
  try{ (e.ejercicios||[]).forEach((x,xi)=>{
    if(now[xi]!==1||prev[xi]!==0) return; const s=x.series[0], ex=EXM[x.ej]; if(!ex||!(+s.peso>0)||tipoFz(x.ej)!=='k') return;
    const L=sesionesDe(x.ej,1)[0]; if(!L||!L.best) return;
    const hoy=e1rmFz(+s.peso*factorMaq(x.ej),s), ratio=hoy/L.best, inc=ex.inc||1;
    if(ratio>=1.05){const np=+s.peso+inc; if(np>+s.peso){ui.draft[xi]=Object.assign({},ui.draft[xi],{peso:np});render();setTimeout(()=>toast('🔥 Hoy vas fuerte: en la siguiente serie sube a '+fmtKg(np)+' kg'),1600)}}
    else if(ratio<=0.92){const np=Math.max(0,+s.peso-inc); if(np<+s.peso){ui.draft[xi]=Object.assign({},ui.draft[xi],{peso:np});render();setTimeout(()=>toast('Hoy cuesta más: en la siguiente serie baja a '+fmtKg(np)+' kg y cuida la técnica'),1600)}}
  }) }catch(err){}
};
/* 9) versión corta */
function versionCorta(){
  const A=activo(); if(!A) return; const x=JSON.parse(JSON.stringify(A)), pend=x.ejercicios.map((y,i)=>[y,i]).filter(([y])=>(y.series||[]).length<y.series_obj);
  const quedan=pend.sort((a,b)=>((EXM[b[0].ej]||{}).c?1:0)-((EXM[a[0].ej]||{}).c?1:0)||a[1]-b[1]).slice(0,4).map(z=>z[1]);
  x.ejercicios=x.ejercicios.filter((y,i)=>(y.series||[]).length||quedan.includes(i)); x.ejercicios.forEach(y=>{if((y.series||[]).length<y.series_obj)y.series_obj=Math.max((y.series||[]).length,Math.min(y.series_obj,3))}); x.corto=true;
  saveEntreno(x); toast('⏱ Versión corta: '+quedan.length+' ejercicios, máximo 3 series'); render();
}
/* 10) aprender de ti */
function aprendizaje(){
  const porEj={}; terminados().forEach(e=>(e.ejercicios||[]).forEach(x=>{if(tipoFz(x.ej)!=='k')return;const ok=(x.series||[]).filter(z=>+z.peso>0&&+z.reps>0);if(!ok.length)return;
    const reps=ok.map(z=>+z.reps).sort((a,b)=>a-b)[Math.floor(ok.length/2)];(porEj[x.ej]=porEj[x.ej]||[]).push({t:e.inicio,reps,best:Math.max(...ok.map(z=>e1rmFz(+z.peso*factorMaq(x.ej),z)))})}));
  const B={'5–7':[],'8–10':[],'11–15':[]}, G={'1–3 días':[],'4–6 días':[],'7+ días':[]};
  Object.values(porEj).forEach(L=>{L.sort((a,b)=>a.t-b.t);for(let i=1;i<L.length;i++){const d=(L[i].best/L[i-1].best-1)*100, r=L[i-1].reps, gap=(L[i].t-L[i-1].t)/864e5;if(Math.abs(d)>25)continue;
    (r<=7?B['5–7']:r<=10?B['8–10']:r<=15?B['11–15']:[]).push(d);(gap<=3.5?G['1–3 días']:gap<=6.5?G['4–6 días']:G['7+ días']).push(d)}});
  const res=o=>Object.entries(o).map(([k,v])=>({k,n:v.length,m:v.length?v.reduce((a,b)=>a+b,0)/v.length:null}));
  return {reps:res(B),gap:res(G)};
}
function prefRango(){
  const A=aprendizaje().reps.filter(x=>x.n>=6&&x.m!=null).sort((a,b)=>b.m-a.m); if(A.length<2||A[0].m-A[1].m<0.5) return null;
  return {k:A[0].k,r:A[0].k==='5–7'?[5,7]:A[0].k==='8–10'?[8,10]:[11,15]};
}
function aprendeCard(){
  const A=aprendizaje(), tot=A.reps.reduce((a,x)=>a+x.n,0); if(tot<6) return '';
  const fila=x=>'<div class="apr"><span>'+x.k+'</span><span class="bar"><i class="'+((x.m||0)<0?'neg':'')+'" style="width:'+(x.m==null?0:clamp(Math.abs(x.m)*12,4,100))+'%"></i></span><b class="num">'+(x.m==null?'—':(x.m>0?'+':'')+x.m.toFixed(1).replace('.',',')+' %')+'</b><span class="small muted">'+x.n+'</span></div>';
  const pr=prefRango(), bg=A.gap.filter(x=>x.n>=4&&x.m!=null).sort((a,b)=>b.m-a.m)[0];
  return '<div class="card stack aprende"><div><div class="eyebrow">La app aprende de ti</div><h2>Lo que mejor te funciona</h2></div>'+
   '<div class="small muted">Cuánto sube tu fuerza de una sesión a la siguiente según cómo entrenaste:</div>'+
   '<div class="vsec">Repeticiones por serie</div>'+A.reps.map(fila).join('')+'<div class="vsec">Días entre sesiones del mismo ejercicio</div>'+A.gap.map(fila).join('')+
   '<div class="small">'+(pr?'Con tus datos, en los ejercicios básicos te funciona mejor <b>'+pr.k+' repeticiones</b>: la app ya te los pone así.':'Todavía no hay una diferencia clara: sigue apuntando y la app ajustará tus rangos sola.')+(bg?' Rindes más cuando repites un ejercicio cada <b>'+bg.k+'</b>.':'')+'</div></div>';
}
const _act18=act;
act=function(el){const a=el.dataset.act;
  if(a==='fzMaq'){S.perfil.factorMaq=Object.assign({},S.perfil.factorMaq,{[el.dataset.id]:+el.dataset.f});if(+el.dataset.f===1)delete S.perfil.factorMaq[el.dataset.id];savePerfil();toast('Fuerza recalculada con el ajuste de máquina');render();return}
  if(a==='raroOk'){const f=ui._raroForm;ui.raroOk=ui._raroKey;const el2=document.getElementById('raro');if(el2)el2.hidden=true;if(f&&f.isConnected){f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))}return}
  if(a==='raroNo'){const el2=document.getElementById('raro');if(el2)el2.hidden=true;const f=ui._raroForm;const i=f&&f.querySelector('input[data-d=peso]');i&&i.focus();return}
  if(a==='descNo'){try{localStorage.setItem('forja.desc.no',weekKey(Date.now()))}catch(e){}render();return}
  if(a==='corto'){versionCorta();return}
  return _act18(el)};

function fzMTag(m,F){const f=F&&F.fiabM&&F.fiabM[m];if(!f||f==='alta')return '';return ' <span class="tag-fz '+(f==='baja'?'prov':'med')+'" title="Días que has entrenado este músculo: '+F.diasM[m]+'">'+(f==='baja'?'provisional':'fiab. media')+'</span>'}
