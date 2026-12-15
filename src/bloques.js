/* ===================== v19: PLAN POR BLOQUES DE SEMANAS ===================== */
const OBJ_PLAN={
 definir:{n:'Definir',d:'Perder grasa manteniendo la fuerza',ciclo:[['mant',5],['desc',1]]},
 volumen:{n:'Ganar músculo',d:'Más volumen y luego más peso',ciclo:[['acum',4],['int',3],['desc',1]]},
 fuerza:{n:'Más fuerza',d:'Subir tus marcas en los básicos',ciclo:[['acum',3],['int',3],['desc',1]]}
};
const BLOQ={
 acum:{n:'Acumulación',c:'#5ff3e6',d:'Más series y repeticiones algo más altas. Peso cómodo, dejando 2–3 en reserva.'},
 int:{n:'Intensificación',c:'#ff3d9a',d:'Menos series y más peso. Repeticiones bajas en los básicos, dejando 1–2 en reserva.'},
 mant:{n:'Mantener fuerza',c:'#ffd166',d:'En definición: pesos altos en los básicos con pocas series, para no perder músculo.'},
 desc:{n:'Descarga',c:'#9d8cc9',d:'Semana suave: mitad de series y un 10 % menos de peso.'}
};
function lunesDe(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
function crearPlan(obj,hasta){
  const ini=lunesDe(new Date()), fin=parseD(hasta); if(!(fin>ini)) return null;
  const ciclo=OBJ_PLAN[obj].ciclo, bloques=[]; let d=new Date(ini), i=0;
  while(d<fin&&bloques.length<40){const [t,sem]=ciclo[i%ciclo.length];const f=new Date(d);f.setDate(f.getDate()+7*sem);bloques.push({t,ini:dkey(d),fin:dkey(new Date(Math.min(f,fin)))});d=f;i++}
  return {obj,inicio:dkey(ini),hasta,bloques};
}
function bloqueHoy(){
  const P2=S.perfil.planBloques; if(!P2||!Array.isArray(P2.bloques)||!OBJ_PLAN[P2.obj]) return null; const h=hoyK();
  const i=P2.bloques.findIndex(b=>h>=b.ini&&h<b.fin); if(i<0) return h>=P2.hasta?{terminado:true}:null;
  const b=P2.bloques[i], sem=Math.floor((Date.now()-parseD(b.ini).getTime())/(7*864e5))+1, tot=Math.round((parseD(b.fin)-parseD(b.ini))/(7*864e5));
  return Object.assign({i,sem,tot,sig:P2.bloques[i+1]||null},b);
}
/* efectos del bloque en el entreno */
const _enDesc19=enDescarga;
enDescarga=function(){const b=bloqueHoy();return _enDesc19()||!!(b&&b.t==='desc')};
const _rango19=rangoDe;
rangoDe=function(ej){
  const r=_rango19(ej), b=bloqueHoy(); if(!r||!b||!b.t) return r; const e=EXM[ej];
  if(PEQUENOS.includes(e.p[0])) return r;
  if(b.t==='acum') return e.c?[8,12]:[12,15];
  if(b.t==='int') return e.c?[5,8]:[8,12];
  if(b.t==='mant') return e.c?[5,8]:[10,15];
  return r;
};
const _plan19=planNivel;
planNivel=function(tid,nivel,R){
  const out=_plan19(tid,nivel,R), b=bloqueHoy(); if(!b||!b.t||b.t==='desc') return out;
  out.forEach((x,i)=>{const e=EXM[x.ej]||{};
    if(b.t==='acum'&&(e.c||i<3)&&x.series_obj<5) x.series_obj+= b.sem>=3?1:(i<2?1:0);
    if(b.t==='int'&&!e.c&&x.series_obj>2) x.series_obj--;
    if(b.t==='mant'&&!e.c&&x.series_obj>2) x.series_obj--;});
  return out;
};
const _sug19=sugerencia;
sugerencia=function(ej,obj,C){
  const r=_sug19(ej,obj,C), b=bloqueHoy(); if(!r||!b||!b.t) return r;
  const tip={acum:'Bloque de acumulación: deja 2–3 repeticiones en reserva.',int:'Bloque de intensificación: deja solo 1–2 en reserva.',mant:'Definición: intenta mover el mismo peso que en volumen; si baja un poco, es normal.',desc:''}[b.t];
  if(tip) r.txt=(r.txt||'')+'<div class="small bq-tip" style="color:'+BLOQ[b.t].c+'">'+tip+'</div>';
  return r;
};
const _motDesc19=motivoDescarga;
motivoDescarga=function(){return S.perfil.planBloques?null:_motDesc19()};
/* tarjetas */
function bloqueHoyCard(){
  const b=bloqueHoy(); if(!b) return '';
  if(b.terminado) return '<div class="card stack bq-hoy"><div class="eyebrow">Plan por bloques</div><h2>Plan terminado</h2><div class="small">Llegaste a tu fecha objetivo. Crea un plan nuevo en Progreso.</div></div>';
  const B=BLOQ[b.t];
  return '<button class="card bq-hoy" data-act="go" data-v="progreso" style="text-align:left;width:100%;--bq:'+B.c+'"><span class="eyebrow">Plan · '+esc(OBJ_PLAN[S.perfil.planBloques.obj].n)+'</span><span class="bq-l"><b>'+B.n+'</b><span class="num">semana '+b.sem+' de '+b.tot+'</span></span><span class="small muted">'+B.d+(b.sig?' Después: '+BLOQ[b.sig.t].n.toLowerCase()+'.':'')+'</span></button>';
}
function planCard(){
  const P2=bloqueHoy()!==null||(S.perfil.planBloques&&Array.isArray(S.perfil.planBloques.bloques)&&OBJ_PLAN[S.perfil.planBloques.obj])?S.perfil.planBloques:null, b=bloqueHoy();
  if(!P2||ui.planEdit){
    const o=ui.planObj||((faseActual()||{}).id==='def'?'definir':'volumen'), h=ui.planHasta||(()=>{const d=new Date();d.setMonth(d.getMonth()+4);return dkey(d)})();
    const prev=crearPlan(o,h);
    return '<div class="card stack plan"><div><div class="eyebrow">Plan por bloques de semanas</div><h2>'+(P2?'Cambiar plan':'Crea tu plan')+'</h2></div><div class="small muted">Elige objetivo y fecha. La app reparte las semanas en bloques y ajusta sola las series, las repeticiones y el peso de cada entreno.</div>'+
     '<div class="row" style="gap:6px">'+Object.entries(OBJ_PLAN).map(([k,v])=>'<button class="chip'+(o===k?' on':'')+'" data-act="planObj" data-v="'+k+'">'+v.n+'</button>').join('')+'</div><div class="small">'+esc(OBJ_PLAN[o].d)+'</div>'+
     '<label class="f">Hasta<input type="date" data-planhasta value="'+h+'" min="'+dkey(new Date(Date.now()+14*864e5))+'"></label>'+(prev?timeline(prev,null):'<div class="small muted">Elige una fecha de al menos 2 semanas.</div>')+
     '<div class="row"><button class="btn primary" data-act="planGuardar"'+(prev?'':' disabled')+'>Empezar este plan</button>'+(P2?'<button class="btn" data-act="planCancelar">Cancelar</button>':'')+'</div></div>';
  }
  return '<div class="card stack plan"><div class="row between"><div><div class="eyebrow">Plan por bloques · hasta el '+fmtD(P2.hasta)+'</div><h2>'+esc(OBJ_PLAN[P2.obj].n)+'</h2></div><button class="btn sm" data-act="planEditar">Cambiar</button></div>'+
   (b&&!b.terminado?'<div class="bq-act" style="--bq:'+BLOQ[b.t].c+'"><b>'+BLOQ[b.t].n+'</b> · semana '+b.sem+' de '+b.tot+'<div class="small">'+BLOQ[b.t].d+'</div></div>':'')+timeline(P2,b)+
   '<div class="bq-ley">'+Object.entries(BLOQ).filter(([k])=>P2.bloques.some(x=>x.t===k)).map(([k,v])=>'<span><i style="background:'+v.c+'"></i>'+v.n+'</span>').join('')+'</div>'+
   '<button class="btn sm ghost danger" data-act="planQuitar">Quitar plan</button></div>';
}
function timeline(P2,b){
  const ini=parseD(P2.inicio).getTime(), fin=parseD(P2.hasta).getTime(), tot=fin-ini, hoy=Date.now();
  return '<div class="bq-tl" role="img" aria-label="Calendario del plan">'+P2.bloques.map(x=>{const a=parseD(x.ini).getTime(),z=parseD(x.fin).getTime();return '<i title="'+BLOQ[x.t].n+' · '+fmtD(x.ini)+'" style="left:'+((a-ini)/tot*100)+'%;width:'+((z-a)/tot*100)+'%;background:'+BLOQ[x.t].c+'"></i>'}).join('')+
   (hoy>=ini&&hoy<=fin?'<b class="bq-yo" style="left:'+((hoy-ini)/tot*100)+'%" title="Hoy"></b>':'')+'</div><div class="row between small muted"><span>'+fmtD(P2.inicio)+'</span><span>'+Math.round(tot/(7*864e5))+' semanas</span><span>'+fmtD(P2.hasta)+'</span></div>';
}
const _act19b=act;
act=function(el){const a=el.dataset.act;
  if(a==='planObj'){ui.planObj=el.dataset.v;render();return}
  if(a==='planGuardar'){const o=ui.planObj||((faseActual()||{}).id==='def'?'definir':'volumen'),h=ui.planHasta||(()=>{const d=new Date();d.setMonth(d.getMonth()+4);return dkey(d)})(),p=crearPlan(o,h);if(!p)return toast('Elige una fecha de al menos 2 semanas.');S.perfil.planBloques=p;ui.planEdit=false;savePerfil();toast('📅 Plan creado: '+p.bloques.length+' bloques hasta el '+fmtD(h));render();return}
  if(a==='planEditar'){ui.planEdit=true;ui.planObj=S.perfil.planBloques.obj;ui.planHasta=S.perfil.planBloques.hasta;render();return}
  if(a==='planCancelar'){ui.planEdit=false;render();return}
  if(a==='planQuitar'){if(ui.confirm!=='planQuitar'){ui.confirm='planQuitar';toast('Pulsa otra vez «Quitar plan» para confirmarlo');return}ui.confirm=null;delete S.perfil.planBloques;savePerfil();toast('Plan quitado');render();return}
  return _act19b(el)};
document.addEventListener('change',ev=>{const t=ev.target;if(t&&t.matches&&t.matches('[data-planhasta]')){ui.planHasta=t.value;render()}});
