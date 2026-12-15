/* ===================== v17: VARIACIONES DE CADA EJERCICIO ===================== */
function familiaDe(id){return (typeof FAM_DE!=='undefined'&&FAM_DE[id])||null}
function variacionesDe(id){
  const e=EXM[id]; if(!e) return {fam:null,familia:[],otras:[]};
  const fam=familiaDe(id), familia=fam?FAMILIAS[fam].filter(k=>EXM[k]&&!EXM[k].del):[];
  const usado={}; terminados().forEach(t=>(t.ejercicios||[]).forEach(x=>{usado[x.ej]=(usado[x.ej]||0)+1}));
  const otras=EX.filter(o=>!o.del&&!o.cardio&&o.id!==id&&!familia.includes(o.id)&&o.p[0]===e.p[0]).sort((a,b)=>(usado[b.id]||0)-(usado[a.id]||0)||(b.c?1:0)-(a.c?1:0)).slice(0,14);
  return {fam,familia,otras,usado};
}
function variFila(k,cur,usado,C){
  const o=EXM[k], b=C.best&&C.best[k], v=usado[k]||0;
  return '<button class="vrow'+(k===cur?' on':'')+'" data-act="variUsar" data-e="'+k+'"'+(k===cur?' disabled aria-current="true"':'')+'>'+fotoEj(k,'th')+'<span><b>'+esc(o.n)+'</b><span class="small">'+(b?'Tu mejor 1RM: '+fmtKg(Math.round(b*10)/10)+' kg':'Sin marca todavía')+(v?' · '+v+' '+(v===1?'vez':'veces'):'')+'</span></span><span class="go">'+(k===cur?'Ahora':'Usar')+'</span></button>';
}
function abrirVari(xi){
  const A=activo(); if(!A||!A.ejercicios[xi]) return; const x=A.ejercicios[xi], C=computeAll(), V=variacionesDe(x.ej), n=(x.series||[]).length;
  let el=document.getElementById('vari'); if(!el){el=document.createElement('div');el.id='vari';document.body.appendChild(el)}
  ui.variX=xi; el.hidden=false; document.body.classList.add('wr-open');
  el.innerHTML='<div class="vin2" role="dialog" aria-modal="true" aria-label="Variaciones de '+esc(EXM[x.ej].n)+'"><div class="vh"><div><div class="eyebrow">Variaciones</div><h2>'+esc(EXM[x.ej].n)+'</h2><div class="small muted">'+(n?'Ya llevas '+n+' serie'+(n>1?'s':'')+': la que elijas se añade debajo como ejercicio nuevo.':'Toca una para cambiarla en este entreno.')+'</div></div><button class="btn sm ghost" data-act="variCerrar" aria-label="Cerrar">✕</button></div>'+
   (V.familia.length>1?'<div class="vsec">Mismo movimiento · '+esc(V.fam)+'</div>'+V.familia.map(k=>variFila(k,x.ej,V.usado,C)).join('')+'<div class="small muted">Comparten la mejor marca y suman la constancia en Fuerza.</div>':'')+
   (V.otras.length?'<div class="vsec">Otros para '+esc(MUSC[EXM[x.ej].p[0]].n.toLowerCase())+'</div>'+V.otras.map(k=>variFila(k.id,x.ej,V.usado,C)).join(''):'')+'</div>';
  setTimeout(()=>{const b=el.querySelector('.vrow:not([disabled])');b&&b.focus()},60);
}
function cerrarVari(){const el=document.getElementById('vari');if(el)el.hidden=true;document.body.classList.remove('wr-open');ui.variX=null}
function usarVari(nuevo){
  const A=activo(), xi=ui.variX; if(!A||xi==null||!A.ejercicios[xi]||!EXM[nuevo]) return cerrarVari();
  const x=A.ejercicios[xi], antes=EXM[x.ej].n;
  if(!(x.series||[]).length){ x.ej=nuevo; if(ui.draft) delete ui.draft[xi]; toast('⇄ '+antes+' → '+EXM[nuevo].n) }
  else { A.ejercicios.splice(xi+1,0,{ej:nuevo,series_obj:x.series_obj,rmin:x.rmin,rmax:x.rmax,series:[]}); (ui.abierto||(ui.abierto={}))[xi+1]=true; toast('➕ '+EXM[nuevo].n+' añadido debajo') }
  saveEntreno(A); cerrarVari(); render();
  setTimeout(()=>{const el=document.getElementById('ex'+((x.series||[]).length?xi+1:xi));el&&el.scrollIntoView({behavior:'smooth',block:'start'})},120);
}
function variBtn(xi,x){
  const V=variacionesDe(x.ej), n=V.familia.length>1?V.familia.length-1+V.otras.length:V.otras.length;
  return n?'<button type="button" class="vari-btn" data-act="variAbrir" data-x="'+xi+'">⇄ Variaciones <span class="num">('+n+')</span></button>':'';
}
/* buscador con filtros por músculo */
const PK_GRUPOS=[['','Todos'],['pecho','Pecho'],['dorsales','Espalda'],['hombro','Hombro'],['biceps','Bíceps'],['triceps','Tríceps'],['pierna','Pierna'],['gluteos','Glúteo'],['abdomen','Abdomen'],['otros','Otros']];
function pkCoincide(e,g){
  if(!g) return true; const p=e.p;
  if(g==='hombro') return p.some(m=>/^hombro/.test(m)); if(g==='pierna') return p.some(m=>['cuadriceps','isquios','gemelos','aductores'].includes(m));
  if(g==='abdomen') return p.some(m=>['abdominales','oblicuos'].includes(m)); if(g==='dorsales') return p.some(m=>['dorsales','trapecio','lumbar'].includes(m));
  if(g==='otros') return p.some(m=>['antebrazo'].includes(m)); return p.includes(g);
}
function picker(){
  const q=ui.pickQ.toLowerCase(), g=ui.pickG||'';
  const list=EX.filter(e=>!e.del&&pkCoincide(e,g)&&(!q||e.n.toLowerCase().includes(q)||e.p.some(m=>MUSC[m].n.toLowerCase().includes(q))||topSubs(e).some(k=>SUB[k].n.toLowerCase().includes(q))));
  return '<div class="pk-chips" role="group" aria-label="Filtrar por músculo">'+PK_GRUPOS.map(([k,n])=>'<button class="chip'+(g===k?' on':'')+'" data-act="pickG" data-g="'+k+'">'+n+'</button>').join('')+'</div>'+
   '<label class="f" for="pickQ">Buscar por nombre o músculo<input id="pickQ" type="text" data-pick value="'+esc(ui.pickQ)+'" placeholder="p. ej. curl, remo, cabeza larga"></label><div class="picker">'+list.map(e=>'<button data-act="addEj" data-e="'+e.id+'" style="align-items:center">'+fotoEj(e.id,'th')+'<span style="flex:1">'+esc(e.n)+(e.custom?' <span class="pill g">grupo</span>':'')+'</span><span class="muted small">'+e.p.map(m=>MUSC[m].n).join(', ')+'</span></button>').join('')+(list.length?'':'<div class="empty small">Nada con ese filtro.</div>')+'</div><button class="btn sm" data-act="nejDesdeEntreno">¿No está? Crear ejercicio nuevo</button>';
}
/* entreno más fluido: al terminar un ejercicio te lleva al siguiente */
function avisoSiguiente(txt){let el=document.querySelector('.siguiente');if(el)el.remove();el=document.createElement('div');el.className='siguiente';el.setAttribute('role','status');el.textContent=txt;document.body.appendChild(el);setTimeout(()=>el.remove(),2600)}
const _save17=saveEntreno;
saveEntreno=function(e){
  const vivo=e&&!e.fin, antes=vivo?(ui._hechos17||{})[e.id]:null;
  _save17(e);
  if(!vivo) return;
  const ej=e.ejercicios||[], hechos=ej.map(x=>(x.series||[]).length>=x.series_obj), nh=hechos.filter(Boolean).length;
  ui._hechos17=ui._hechos17||{}; ui._hechos17[e.id]=nh;
  if(antes!=null&&nh>antes){
    const sig=ej.findIndex(x=>(x.series||[]).length<x.series_obj);
    if(sig>=0){ avisoSiguiente('▶ Siguiente: '+(EXM[ej[sig].ej]?EXM[ej[sig].ej].n:'ejercicio')); setTimeout(()=>{const el=document.getElementById('ex'+sig);el&&el.scrollIntoView({behavior:'smooth',block:'start'})},700) }
    else { avisoSiguiente('★ Todo hecho: pulsa TERMINAR'); setTimeout(()=>window.scrollTo({top:0,behavior:'smooth'}),700) }
  }
};
const _act17=act;
act=function(el){const a=el.dataset.act;
  if(a==='variAbrir'){abrirVari(+el.dataset.x);return}
  if(a==='variCerrar'){cerrarVari();return}
  if(a==='variUsar'){usarVari(el.dataset.e);return}
  if(a==='pickG'){ui.pickG=el.dataset.g;render();return}
  return _act17(el)};
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&ui.variX!=null)cerrarVari()});
document.addEventListener('click',ev=>{if(ev.target&&ev.target.id==='vari')cerrarVari()});
