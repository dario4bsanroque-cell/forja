/* ===================== v27 · MODO LESIÓN (muñeca y demás zonas) ===================== */
// Con la muñeca lesionada solo vale lo que no se agarra con la mano, y algunos ejercicios a una mano con el brazo sano.
const LES_SIN_MANO={muneca:['prensa','extension-cuad','curl-femoral','curl-femoral-sentado','gemelos-pie','gemelos-sentado','gemelos-prensa','hack','abductor','aductor-maq','patada-gluteo',
  'crunch','crunch-inverso','plancha','plancha-lateral','bicicleta','giros-rusos','cardio-cinta','cardio-bici','cardio-eliptica','cardio-escaleras','cardio-andar']};
const LES_UNA_MANO={muneca:['curl-manc','curl-concentrado','curl-martillo','curl-polea','laterales','laterales-polea','elev-frontales','extension-manc','patada','triceps-polea','triceps-cuerda','press-hombro-manc','pajaros-polea']};
const LADO_N={izq:'izquierda',der:'derecha'};
function lesionActiva(){const L=S.perfil.lesionActiva;return L&&L.zona&&!L.hasta?L:null}
function lesionCubre(L,id){if(!L)return 'libre';if(LES_SIN_MANO[L.zona])return LES_SIN_MANO[L.zona].includes(id)?'libre':(LES_UNA_MANO[L.zona]||[]).includes(id)?'unaMano':'no';
  return (LES[L.zona]||[]).includes(id)?'no':'libre'}
function periodosLesion(){const H=(S.perfil.lesionesHist||[]).slice();const A=lesionActiva();if(A)H.push(A);return H}

/* el plan del día: se quita lo que carga la zona, se cambia por una alternativa del mismo hueco o se hace a una mano */
const _plan27=planNivel;
planNivel=function(tid,nivel,R){const out=_plan27(tid,nivel,R),L=lesionActiva();if(!L)return out;
  const usados=new Set(out.map(x=>x.ej)),slots=(DIA[tid]&&DIA[tid].slots)||[],res=[];
  out.forEach(x=>{const c=lesionCubre(L,x.ej);
    if(c==='libre'){res.push(x);return}
    if(c==='unaMano'&&L.lado){res.push(Object.assign(x,{unaMano:true}));return}
    const slot=slots.find(s=>s.includes(x.ej))||[];
    const alt=slot.find(id=>!usados.has(id)&&disponible(id)&&(lesionCubre(L,id)==='libre'||(lesionCubre(L,id)==='unaMano'&&L.lado)));
    if(alt){usados.add(alt);const r=rangoDe(alt)||[x.rmin,x.rmax];res.push(Object.assign({},x,{ej:alt,rmin:r[0],rmax:r[1],unaMano:lesionCubre(L,alt)==='unaMano',porLesion:x.ej}))}
  });
  return res};

/* fuerza: lo que no puedes entrenar se queda como estaba el día de la lesión (y 6 semanas más para volver) */
function congelarLesion(F,C,hasta){
  if(hasta) return;
  for(const p of periodosLesion()){
    const ini=parseD(p.desde).getTime(), fin=p.hasta?parseD(p.hasta).getTime():null;
    if(fin&&Date.now()-fin>42*864e5) continue;
    let F0; try{F0=fuerzaTodo(C,ini)}catch(e){logErr(e,'lesión');continue}
    Object.keys(F0.out).forEach(id=>{const a=F0.out[id],x=F.out[id];if(!a||!a.n||!x||lesionCubre(p,id)==='libre')return;
      if(!x.n||x.n.pct<a.n.pct){x.n=a.n;x.congelado=true;x.provisional=false}});
  }
}
const _fzTags27=fzTags; fzTags=function(x){return _fzTags27(x)+(x&&x.congelado?'<span class="tag-fz les" title="Tu nivel no baja mientras te recuperas">❄ En pausa por lesión</span>':'')};

/* vuelta progresiva: 3 semanas subiendo del 50 % al 85 % del peso que te tocaría */
function vueltaFactor(id){const H=S.perfil.lesionesHist||[];for(let i=H.length-1;i>=0;i--){const p=H[i];if(!p.hasta||lesionCubre(p,id)==='libre')continue;
  const d=(Date.now()-parseD(p.hasta).getTime())/864e5;if(d<0||d>=21)return null;return d<7?{f:.5,sem:1}:d<14?{f:.7,sem:2}:{f:.85,sem:3}}return null}
const _sug27=sugerencia;
sugerencia=function(ej,obj,C){const r=_sug27(ej,obj,C);if(!r)return r;const e=EXM[ej]||{};
  const L=lesionActiva();if(L&&lesionCubre(L,ej)==='unaMano'&&L.lado)r.txt='<div class="small dp les-una">✋ Solo con el brazo '+(L.lado==='izq'?'derecho':'izquierdo')+': la mano '+LADO_N[L.lado]+' no sujeta ni apoya nada.</div>'+r.txt;
  const v=vueltaFactor(ej);if(v&&r.peso>0){const inc=e.inc||2.5,p=Math.max(inc,Math.round(r.peso*v.f/inc)*inc);r.txt+='<div class="small dp" style="color:#5ff3e6">Vuelta tras la lesión, semana '+v.sem+' de 3: hoy '+fmtKg(p)+' kg ('+Math.round(v.f*100)+' %). Si molesta, para.</div>';r.peso=p}
  return r};

/* tarjetas */
function lesionHoyCard(){const L=lesionActiva();if(!L||activo())return '';const dias=Math.max(0,Math.round((Date.now()-parseD(L.desde).getTime())/864e5));
  return '<div class="card stack lesion"><div class="eyebrow">Modo lesión · '+esc(LES_N[L.zona]||L.zona)+(L.lado?' '+LADO_N[L.lado]:'')+' · día '+(dias+1)+'</div><h3>Entrena lo que puedas sin cargar la '+esc((LES_N[L.zona]||L.zona).toLowerCase())+'</h3>'+
   '<div class="small">Tus entrenos ya vienen sin esos ejercicios'+(L.zona==='muneca'?': pierna en máquinas, abdominales sin agarre'+(L.lado?' y el brazo sano a una mano':'')+'. Puedes hacer pierna 2 veces por semana mientras dure':'')+'. Tu nivel de lo que no puedes entrenar está en pausa y no baja.</div>'+
   '<div class="row"><button class="btn sm primary" data-act="go" data-v="entreno">Entrenar</button><button class="btn sm" data-act="lesionFin">Ya estoy bien</button></div></div>'}
function lesionCard(){const L=lesionActiva(),u=ui.lesForm||{zona:'muneca',lado:''};
  if(L) return '<div class="card flat stack small lesion"><h3>Modo lesión activado</h3><div>'+esc(LES_N[L.zona]||L.zona)+(L.lado?' '+LADO_N[L.lado]:'')+' desde el '+fmtD(L.desde)+'.</div><button class="btn sm" data-act="lesionFin">Ya estoy bien: empezar la vuelta</button></div>';
  return '<div class="card flat stack small"><h3>Modo lesión</h3><div class="muted">Si te lesionas, la app quita de tus entrenos lo que carga esa zona, te propone alternativas y pone en pausa tu nivel de esos ejercicios para que no baje.</div>'+
   '<div class="row" role="group" aria-label="Zona">'+Object.entries(LES_N).map(([k,n])=>'<button class="chip'+(u.zona===k?' on':'')+'" data-act="lesZona" data-v="'+k+'" aria-pressed="'+(u.zona===k)+'">'+n+'</button>').join('')+'</div>'+
   '<div class="row" role="group" aria-label="Lado">'+[['','No importa'],['izq','Izquierda'],['der','Derecha']].map(([k,n])=>'<button class="chip'+(u.lado===k?' on':'')+'" data-act="lesLado" data-v="'+k+'" aria-pressed="'+(u.lado===k)+'">'+n+'</button>').join('')+'</div>'+
   '<button class="btn sm primary" data-act="lesionIni">Activar modo lesión</button></div>'}
const _cuenta27=cuentaCard; cuentaCard=function(){return lesionCard()+_cuenta27()};

const _act27=act;
act=function(el){const a=el.dataset.act;
  if(a==='lesZona'){ui.lesForm=Object.assign({zona:'muneca',lado:''},ui.lesForm,{zona:el.dataset.v});return render()}
  if(a==='lesLado'){ui.lesForm=Object.assign({zona:'muneca',lado:''},ui.lesForm,{lado:el.dataset.v});return render()}
  if(a==='lesionIni'){const u=Object.assign({zona:'muneca',lado:''},ui.lesForm);S.perfil.lesionActiva={zona:u.zona,lado:u.lado||null,desde:hoyK()};savePerfil();ui.lesForm=null;toast('🩹 Modo lesión activado');return render()}
  if(a==='lesionFin'){const L=lesionActiva();if(L){const p=Object.assign({},L,{hasta:hoyK()});S.perfil.lesionesHist=(S.perfil.lesionesHist||[]).concat([p]).slice(-20);delete S.perfil.lesionActiva;savePerfil();
      toast('💪 ¡A volver! 3 semanas subiendo poco a poco');}return render()}
  return _act27(el)};
/* si con la lesión ese día se queda vacío, no se crea un entreno vacío */
const _nuevo27=nuevoEntreno;
nuevoEntreno=function(tid,nivel){const r=_nuevo27.apply(this,arguments);const L=lesionActiva(),A=activo();
  if(L&&A&&!(A.ejercicios||[]).length){delEntreno(A.id);deshacerInfo=null;
    toast(L.lado?'Con la lesión no queda nada de este día: hoy haz pierna':'Con la lesión no queda nada de este día. Haz pierna, o dime el lado en Yo → Modo lesión para entrenar el brazo sano');
    setTimeout(()=>go('hoy'),50)}
  return r};
