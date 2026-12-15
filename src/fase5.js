/* ===================== v25 · FASE 5: recomendaciones, puntos débiles, duración, grupo ===================== */
/* --- peso calculado desde tu 1RM y lo que sentiste la última vez --- */
function rirObjetivo(){const b=typeof bloqueHoy==='function'?bloqueHoy():null;return b&&b.t==='int'?1:2}
const _sug25=sugerencia;
sugerencia=function(ej,obj,C){const r=_sug25(ej,obj,C);if(!r||!C)return r;const e=EXM[ej];
  try{const best=C.best&&C.best[ej];
    if(best>0&&e&&e.inc>0&&(typeof tipoFz!=='function'||tipoFz(ej)==='k')){const reps=+(r.reps||obj&&obj.rmin||8),rir=rirObjetivo(),p=Math.round(best/(1+(reps+rir)/30)/e.inc)*e.inc;
      if(p>0&&Math.abs(p-(+r.peso||0))>=e.inc) r.txt+='<div class="small muted dp">Según tu 1RM ('+fmtKg(Math.round(best))+' kg): unos <b>'+fmtKg(p)+' kg</b> para '+reps+' reps dejando '+rir+'.</div>'}
    if(r.fecha){const E=Object.values(S.entrenos).find(x=>x&&x.inicio===r.fecha);const sen=E&&E.sensacion;
      if(sen==='duro') r.txt+='<div class="small dp" style="color:#ffd166">La última vez dijiste que fue duro: si hoy no vas sobrado, repite el peso.</div>';
      if(sen==='facil'&&r.peso&&e&&e.inc>0) r.txt+='<div class="small dp" style="color:#5ff3e6">La última vez fue fácil: si la primera serie sale bien, sube a '+fmtKg(+r.peso+e.inc)+' kg.</div>'}
  }catch(err){logErr(err)} return r};

/* --- ¿cómo ha ido? --- */
function sensacionCard(){const L=terminados().slice(-1)[0];if(!L||L.sensacion||activo())return '';if(Date.now()-(L.fin||L.inicio)>36*3600e3)return '';
  return '<div class="card stack sens"><div class="eyebrow">Tu último entreno</div><h3>¿Qué tal fue '+esc(L.nombre||'el entreno')+'?</h3><div class="row" role="group" aria-label="Cómo fue">'+[['facil','😎 Fácil'],['bien','💪 Bien'],['duro','🥵 Duro']].map(([k,n])=>'<button class="chip" data-act="sensacion" data-v="'+k+'" data-id="'+esc(L.id)+'">'+n+'</button>').join('')+'</div><div class="small muted">Lo uso para ajustar el peso que te propongo la próxima vez.</div></div>'}

/* --- tu punto débil recibe una serie más --- */
function musculoDebil(){try{const F=fuerzaTodo(computeAll());let w=null;for(const g of ['pecho','dorsales','hombro-frontal','hombro-lateral','hombro-posterior','biceps','triceps','cuadriceps','isquios','gluteos','gemelos']){const v=F.grupos[g];if(v==null)continue;if(!w||v<w.v)w={g,v}}return w}catch(e){logErr(e);return null}}
const _plan25=planNivel;
planNivel=function(tid,nivel,R){const out=_plan25(tid,nivel,R);const w=musculoDebil();if(!w||w.v>=60)return out;
  out.forEach(x=>{const e=EXM[x.ej];if(e&&e.p[0]===w.g&&x.series_obj<5){x.series_obj++;x.debil=true}});return out};

/* --- bloque nuevo: buen momento para variar --- */
function variarCard(){const b=typeof bloqueHoy==='function'?bloqueHoy():null;if(!b||!b.t||b.t==='desc'||b.sem!==1||!b.i)return '';const k='forja.variar.'+b.ini;try{if(localStorage.getItem(k))return ''}catch(e){}
  return '<div class="card stack"><div class="eyebrow">Bloque nuevo</div><h3>Buen momento para cambiar 1 o 2 ejercicios</h3><div class="small">Empieza un bloque de '+BLOQ[b.t].n.toLowerCase()+'. Cambiar un ejercicio por una variación (botón «Variaciones» de cada ejercicio) da un estímulo nuevo sin perder lo ganado.</div><button class="btn sm ghost" data-act="variarNo" data-k="'+k+'">Entendido</button></div>'}

/* --- tengo X minutos --- */
function ajustarDuracion(min){const A=activo();if(!A)return;const x=JSON.parse(JSON.stringify(A));
  const hecho=Math.round((Date.now()-x.inicio)/60000);let queda=Math.max(5,min-hecho);
  const pend=x.ejercicios.map((y,i)=>[y,i]).filter(([y])=>(y.series||[]).length<y.series_obj).sort((a,b)=>((EXM[b[0].ej]||{}).c?1:0)-((EXM[a[0].ej]||{}).c?1:0)||a[1]-b[1]);
  const keep=new Set();for(const [y,i] of pend){const e=EXM[y.ej]||{},falta=y.series_obj-(y.series||[]).length,porSerie=((e.d||90)+45)/60;let n=Math.min(falta,Math.floor(queda/porSerie));if(n<1)break;if(n<falta)y.series_obj=(y.series||[]).length+n;queda-=n*porSerie;keep.add(i)}
  x.ejercicios=x.ejercicios.filter((y,i)=>(y.series||[]).length||keep.has(i));x.corto=true;saveEntreno(x);ui.durOpen=false;
  toast('⏱ Ajustado a '+min+' min: '+keep.size+' ejercicio'+(keep.size===1?'':'s')+' por hacer');render()}
function durSheet(){if(!ui.durOpen)return '';return '<div class="card flat stack dur"><b>¿Cuánto tiempo te queda en total?</b><div class="row">'+[30,45,60,75].map(m=>'<button class="chip" data-act="durMin" data-v="'+m+'">'+m+' min</button>').join('')+'<button class="chip" data-act="durCorto">Solo lo básico</button><button class="chip" data-act="durNo">Cancelar</button></div></div>'}

/* --- grupo: reto del mes, privacidad y copiar entrenos --- */
const RETOS_MES=[['entrenos','Más entrenos','entrenos'],['series','Más series','series'],['vol','Más toneladas','t'],['prs','Más récords','récords']];
function retoMesCard(){const L=ui.ranking||[];if(!L.length)return '';const k=mesKey(new Date()),m=new Date().getMonth(),R=RETOS_MES[m%RETOS_MES.length];
  const fil=L.map(r=>{const d=((r.data||{}).meses||{})[k]||{};let v=+d[R[0]]||0;if(R[0]==='vol')v=Math.round(v/100)/10;return {n:r.nombre,v,yo:session&&r.user_id===session.user.id}}).sort((a,b)=>b.v-a.v);
  const dias=new Date(new Date().getFullYear(),m+1,0).getDate()-new Date().getDate();
  return '<div class="card stack retomes"><div class="row between"><div><div class="eyebrow">Reto de '+mesNombre(k)+'</div><h2>'+R[1]+'</h2></div><span class="pill">'+(dias?'quedan '+dias+' días':'último día')+'</span></div>'+
   fil.map((f,i)=>'<div class="row between'+(f.yo?' yo':'')+'"><span>'+(i===0&&f.v?'👑 ':(i+1)+'. ')+esc(f.n)+(f.yo?' (tú)':'')+'</span><b class="num">'+fmtN(f.v)+' '+R[2]+'</b></div>').join('')+'</div>'}
function privatizar(d){if(!S.perfil.ocultarPesos)return d;const c=JSON.parse(JSON.stringify(d));
  Object.values(c.fuerza||{}).forEach(f=>{f.e1rm=null;f.rel=null});Object.values(c.best||{}).forEach(b=>{b.s='';b.e=null});(c.muro||[]).forEach(p=>{p.ej=(p.ej||[]).map(([n])=>[n,'·'])});return c}
function privCard(){return '<div class="card flat stack small"><h3>Lo que ve el grupo</h3><label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" data-priv '+(S.perfil.ocultarPesos?'checked':'')+' style="width:22px;height:22px"> <span>Ocultar mis pesos y marcas. El grupo seguirá viendo tus rangos, tu constancia y que has entrenado.</span></label></div>'}
const _cuenta25=cuentaCard;cuentaCard=function(){return privCard()+_cuenta25()};
function copiarBtn(p,me){if(!p.ej||!p.ej.length||p.u===me)return '';return '<button class="btn sm ghost copiar" data-act="copiarEntreno" data-u="'+esc(p.u)+'" data-id="'+esc(p.id)+'">Hacer este entreno</button>'}
function copiarEntreno(u,id){const p=postsMuro().find(q=>q.u===u&&String(q.id)===String(id));if(!p)return;if(activo()){toast('Termina antes el entreno que tienes abierto');return}
  const porNombre={};EX.forEach(e=>porNombre[e.n.toLowerCase()]=e.id);const ids=p.ej.map(([n])=>porNombre[String(n).toLowerCase()]).filter(Boolean);
  if(!ids.length){toast('No reconozco esos ejercicios');return}
  const E={id:uid(),inicio:Date.now(),plantilla:'libre',nombre:'Como '+p.nombre+': '+p.nm,ejercicios:ids.map(ej=>{const r=rangoDe(ej)||[8,12];return {ej,series_obj:3,rmin:r[0],rmax:r[1],series:[]}})};
  saveEntreno(E);toast('Entreno copiado: '+ids.length+' ejercicios');go('entreno')}

/* --- grupo en directo (Supabase Realtime) --- */
(function vivo(){if(!CLOUD)return;if(typeof sb==='undefined'||!sb||!session){setTimeout(vivo,1500);return}
  try{let t1=null,t2=null;sb.channel('forja-vivo')
    .on('postgres_changes',{event:'*',schema:'public',table:'forja_ranking'},()=>{clearTimeout(t1);t1=setTimeout(()=>{if(typeof cargarRanking==='function')cargarRanking()},800)})
    .on('postgres_changes',{event:'*',schema:'public',table:'forja_gimnasio'},()=>{clearTimeout(t2);t2=setTimeout(()=>{if(typeof cargarGym==='function')cargarGym()},800)})
    .subscribe()}catch(e){logErr(e,'directo')}})();

const _render25=render;render=function(){const r=_render25.apply(this,arguments);try{
  if(ui.view==='ranking'&&CLOUD&&session){const ap=$('#app');if(ap&&!ap.querySelector('.retomes')){const h=retoMesCard();if(h){const st=ap.querySelector('.stack')||ap;const h1=st.querySelector('h1');(h1&&h1.parentElement&&h1.parentElement.parentElement===st?h1.parentElement:st.firstElementChild||st).insertAdjacentHTML('afterend',h)}}}
  if(ui.view==='entreno'&&ui.durOpen){const ap=$('#app');if(ap&&!ap.querySelector('.dur')){const h=ap.querySelector('.ex.cur')||ap.querySelector('.ex');if(h)h.insertAdjacentHTML('beforebegin',durSheet())}}
}catch(e){logErr(e)}return r};

const _act25=act;
act=function(el){const a=el.dataset.act;
  if(a==='sensacion'){const E=S.entrenos[el.dataset.id];if(E){const c=JSON.parse(JSON.stringify(E));c.sensacion=el.dataset.v;saveEntreno(c);toast('Apuntado: '+({facil:'fácil',bien:'bien',duro:'duro'})[el.dataset.v])}return render()}
  if(a==='variarNo'){try{localStorage.setItem(el.dataset.k,'1')}catch(e){}return render()}
  if(a==='corto'){ui.durOpen=!ui.durOpen;return render()}
  if(a==='durMin'){ajustarDuracion(+el.dataset.v);return} if(a==='durCorto'){ui.durOpen=false;versionCorta();return} if(a==='durNo'){ui.durOpen=false;return render()}
  if(a==='copiarEntreno'){copiarEntreno(el.dataset.u,el.dataset.id);return}
  return _act25(el)};
document.addEventListener('change',ev=>{const t=ev.target;if(t&&t.matches&&t.matches('[data-priv]')){S.perfil.ocultarPesos=t.checked;savePerfil();toast(t.checked?'El grupo ya no verá tus pesos':'El grupo vuelve a ver tus pesos')}});
