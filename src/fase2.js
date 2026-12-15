/* ===================== v22 · FASE 2: uso diario, navegación, accesibilidad ===================== */
/* --- barra de 5 pestañas; Fuerza y Cuerpo dentro de Progreso --- */
VIEWS.splice(0,VIEWS.length,['hoy','Hoy'],['entreno','Entreno'],['progreso','Progreso'],['ranking','Grupo'],['yo','Yo']);
const GRUPO_PROG=['progreso','fuerza','cuerpo'];
renderTabs=function(){const a=activo();const nav=document.querySelector('nav.tabs');if((CLOUD&&!session)||ui.enTest||ui.nuevaPass){nav.hidden=true;return}nav.hidden=false;nav.classList.remove('con-apps');
  const cur=GRUPO_PROG.includes(ui.view)?'progreso':ui.view;
  $('#tabs').innerHTML=VIEWS.map(([k,n])=>'<button class="tab'+(cur===k?' on':'')+'" data-act="go" data-v="'+k+'" aria-current="'+(cur===k?'page':'false')+'">'+ICONS[k]+(k==='entreno'&&a?'<i class="live" aria-hidden="true"></i>':'')+'<span>'+n+'</span></button>').join('')};
function segmProgreso(){return '<div class="segm" role="tablist" aria-label="Apartados de Progreso">'+[['progreso','Evolución'],['fuerza','Fuerza'],['cuerpo','Cuerpo']].map(([k,n])=>'<button role="tab" class="'+(ui.view===k?'on':'')+'" aria-selected="'+(ui.view===k)+'" data-act="go" data-v="'+k+'">'+n+'</button>').join('')+'</div>'}
const _render22=render;
render=function(){const r=_render22.apply(this,arguments);try{
    if(GRUPO_PROG.includes(ui.view)&&!(CLOUD&&(!session||!ui.loaded))&&!ui.nuevaPass){const ap=$('#app');if(ap&&!ap.querySelector(':scope > .segm'))ap.insertAdjacentHTML('afterbegin',segmProgreso())}
    if(ui.view==='yo'&&EN_PC){const ap=$('#app');if(ap&&!ap.querySelector('.apps-pc'))ap.insertAdjacentHTML('afterbegin','<a class="btn apps-pc" href="/menu.php">← Menú principal (Apps)</a>')}
    pintarDeshacer();
  }catch(e){if(typeof logErr==='function')logErr(e)} return r};

/* --- Hoy: tarjeta principal, 3 avisos como mucho y el resto en carrusel --- */
function hoyResto(C,avisos,extras){
  const A=avisos.filter(Boolean), arriba=A.slice(0,3), mas=A.slice(3).concat(extras.filter(Boolean));
  return arriba.join('')+(mas.length?'<section class="hoy-mas" aria-label="Más para hoy"><div class="row between"><div class="eyebrow">Más para hoy</div><span class="small muted">'+mas.length+' · desliza →</span></div><div class="carr">'+mas.map(h=>'<div class="carr-i">'+h+'</div>').join('')+'</div></section>':'');
}

/* --- deshacer --- */
let deshacerInfo=null;
function deshacer(msg,fn){clearTimeout(deshacer._t);deshacerInfo={msg,fn};pintarDeshacer();deshacer._t=setTimeout(()=>{deshacerInfo=null;pintarDeshacer()},7000);const t=$('#toast');if(t)t.hidden=true}
function pintarDeshacer(){let el=document.getElementById('undo');if(!el){el=document.createElement('div');el.id='undo';el.setAttribute('role','status');document.body.appendChild(el)}
  if(!deshacerInfo){el.hidden=true;return} el.hidden=false; el.innerHTML='<span>'+esc(deshacerInfo.msg)+'</span><button class="btn sm" data-act="deshacer">Deshacer</button>'}

/* --- tipos de serie --- */
const TIPOS=[['','Normal'],['cal','Calentamiento'],['drop','Drop'],['fallo','Al fallo']];
const TIPO_N={cal:'Calent.',drop:'Drop',fallo:'Fallo'};
function tipoRow(xi,ed){const A=activo();const cur=ed?((A&&A.ejercicios[xi].series[ed.si]||{}).tipo||''):((ui.draft[xi]||{}).tipo||'');
  return '<div class="tipos" role="group" aria-label="Tipo de serie">'+TIPOS.map(([k,n])=>'<button type="button" class="chip'+(cur===k?' on':'')+'" data-act="tipoSerie" data-x="'+xi+'" data-v="'+k+'" aria-pressed="'+(cur===k)+'">'+n+'</button>').join('')+'</div>'}
function tipoPill(s){return s&&s.tipo?'<span class="pill tipo t-'+s.tipo+'">'+TIPO_N[s.tipo]+'</span>':''}
let tipoPend=null;
document.addEventListener('submit',ev=>{const f=ev.target;if(f.dataset.form!=='set')return;const xi=+f.dataset.x,A=activo();if(!A||ui.edit)return;const t=(ui.draft[xi]||{}).tipo;tipoPend=t?{xi,tipo:t,n:(A.ejercicios[xi].series||[]).length}:null},true);
const _save22=saveEntreno;
saveEntreno=function(e){ if(tipoPend&&!e.fin){const x=e.ejercicios[tipoPend.xi];if(x&&x.series&&x.series.length===tipoPend.n+1){x.series[tipoPend.n].tipo=tipoPend.tipo;if(tipoPend.tipo==='cal'){const d=ui.draft[tipoPend.xi];if(d)d.tipo=''}}tipoPend=null} return _save22(e)};
const _all22=allSets;
allSets=function(){return _all22().filter(s=>{const e=S.entrenos[s.eid];const z=e&&e.ejercicios[s.xi]&&e.ejercicios[s.xi].series[s.si];return !(z&&z.tipo==='cal')})};

/* --- «última vez» serie por serie y calentamiento en máquinas y mancuernas --- */
function ultimaSerie(ej,si){const L=sesionesDe(ej,1)[0];if(!L)return '';const s=(L.series||[]).filter(z=>z.tipo!=='cal')[si];if(!s)return '';const d=Math.round((Date.now()-L.t)/864e5);
  return '<div class="ult small"><span class="muted">Última vez · serie '+(si+1)+':</span> <b class="num">'+pesoTxt(ej,s.peso)+' × '+s.reps+'</b>'+(s.rir!=null?' <span class="muted num">RIR '+s.rir+'</span>':'')+' <span class="muted">· hace '+(d<=1?'1 día':d+' días')+'</span></div>'}
function calentarHTML(w,e){const inc=e.inc||2.5,r=v=>Math.max(inc,Math.round(v/inc)*inc);const L=[[r(w*.5),8],[r(w*.7),4],[r(w*.85),2]].filter(([p],i,a)=>i===0||p>a[i-1][0]);
  return '<div class="warm small"><b>Calentamiento:</b> '+L.map(([p,n])=>'<span class="num">'+fmtKg(p)+'×'+n+'</span>').join(' → ')+' <span class="muted">· márcalas como «Calentamiento» y no cuentan</span></div>'}

/* --- editar entrenos pasados --- */
function abrirEditor(id){const e=S.entrenos[id];if(!e)return;ui.edp=JSON.parse(JSON.stringify(e));pintarEditor()}
function dtLocal(ms){const d=new Date(ms),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}
function pintarEditor(){let el=document.getElementById('edp');if(!el){el=document.createElement('div');el.id='edp';document.body.appendChild(el)}
  const E=ui.edp;if(!E){el.hidden=true;document.body.classList.remove('wr-open');return} el.hidden=false;document.body.classList.add('wr-open');
  const dur=Math.round((E.fin-E.inicio)/60000);
  el.innerHTML='<div class="edp-in" role="dialog" aria-modal="true" aria-label="Editar entreno"><div class="row between"><div><div class="eyebrow">Editar entreno</div><h2>'+esc(E.nombre||'Entreno')+'</h2></div><button class="btn sm ghost" data-act="edpCerrar" aria-label="Cerrar">✕</button></div>'+
   '<div class="row" style="flex-wrap:nowrap;gap:8px"><label class="f" style="flex:2">Empezó<input type="datetime-local" data-edp="inicio" value="'+dtLocal(E.inicio)+'"></label><label class="f" style="flex:1">Minutos<input type="number" min="5" max="300" inputmode="numeric" data-edp="dur" value="'+dur+'"></label></div>'+
   (E.ejercicios||[]).map((x,xi)=>{const e=EXM[x.ej]||{n:x.ej};return '<div class="card flat stack edp-ej"><div class="row between"><b>'+esc(e.n)+'</b><button class="btn sm ghost danger" data-act="edpQuitarEj" data-x="'+xi+'">Quitar</button></div>'+
     (x.series||[]).map((s,si)=>'<div class="edp-s"><span class="sn num">'+(si+1)+'</span><label><span class="sr">Peso serie '+(si+1)+'</span><input type="number" step="0.25" inputmode="decimal" data-edp="'+xi+'.'+si+'.peso" value="'+esc(s.peso)+'"></label><span class="muted">kg ×</span><label><span class="sr">Repeticiones serie '+(si+1)+'</span><input type="number" step="1" min="0" inputmode="numeric" data-edp="'+xi+'.'+si+'.reps" value="'+esc(s.reps)+'"></label><label><span class="sr">RIR serie '+(si+1)+'</span><select data-edp="'+xi+'.'+si+'.rir"><option value="">RIR</option>'+[0,1,2,3,4,5].map(r=>'<option'+(s.rir!=null&&+s.rir===r?' selected':'')+'>'+r+'</option>').join('')+'</select></label><button class="btn sm ghost" data-act="edpBorrarS" data-x="'+xi+'" data-s="'+si+'" aria-label="Borrar serie '+(si+1)+'">✕</button></div>').join('')+
     '<button class="btn sm" data-act="edpMasS" data-x="'+xi+'">+ Serie</button></div>'}).join('')+
   '<div class="row edp-pie"><button class="btn primary" data-act="edpGuardar">Guardar cambios</button><button class="btn" data-act="edpCerrar">Cancelar</button></div></div>';
}
function guardarEditor(){const E=ui.edp;if(!E)return;const antes=JSON.parse(JSON.stringify(S.entrenos[E.id]));
  E.ejercicios=(E.ejercicios||[]).map(x=>Object.assign(x,{series:(x.series||[]).filter(s=>+s.reps>0||+s.peso>0)})).filter(x=>x.series.length);
  if(!E.ejercicios.length){toast('El entreno se quedaría vacío: bórralo desde el historial');return}
  saveEntreno(E);ui.edp=null;pintarEditor();render();deshacer('Entreno guardado',()=>{saveEntreno(antes);render()})}
document.addEventListener('change',ev=>{const t=ev.target;if(!t.dataset||t.dataset.edp==null||!ui.edp)return;const k=t.dataset.edp,E=ui.edp;
  if(k==='inicio'){const ms=new Date(t.value).getTime();if(ms>0){const d=E.fin-E.inicio;const off=ms-E.inicio;E.inicio=ms;E.fin=ms+d;(E.ejercicios||[]).forEach(x=>(x.series||[]).forEach(s=>{if(s.t)s.t+=off}))}return}
  if(k==='dur'){const m=+t.value;if(m>0)E.fin=E.inicio+m*60000;return}
  const [xi,si,c]=k.split('.');const s=E.ejercicios[+xi].series[+si];const v=String(t.value).replace(',','.');
  if(c==='rir')s.rir=v===''?null:+v; else s[c]=v===''?0:+v;
});

/* --- tema: Noche (por defecto) o Sol --- */
function aplicarTema(){document.documentElement.dataset.modo=localStorage.getItem('forja.modo')||'noche'}
aplicarTema();
function temaCard(){const m=localStorage.getItem('forja.modo')||'noche';return '<div class="card flat stack small"><h3>Pantalla</h3><div class="row" role="group" aria-label="Tema">'+[['noche','🌙 Noche'],['sol','☀️ Sol (más contraste)']].map(([k,n])=>'<button class="chip'+(m===k?' on':'')+'" data-act="modo" data-v="'+k+'" aria-pressed="'+(m===k)+'">'+n+'</button>').join('')+'</div></div>'}
const _cuenta22=cuentaCard; cuentaCard=function(){return temaCard()+_cuenta22()};

/* --- esqueleto de carga --- */
function esqueleto(n){return '<div class="stack" aria-busy="true" aria-label="Cargando">'+Array.from({length:n},(_,i)=>'<div class="card skel" style="height:'+(i?84:140)+'px"></div>').join('')+'</div>'}

const _act22=act;
act=function(el){const a=el.dataset.act,A=activo();
  if(a==='deshacer'){const d=deshacerInfo;deshacerInfo=null;clearTimeout(deshacer._t);pintarDeshacer();if(d){d.fn();toast('Deshecho')}return}
  if((a==='delSet'||a==='quitarEj')&&A){const snap=JSON.parse(JSON.stringify(A));const r=_act22(el);deshacer(a==='delSet'?'Serie borrada':'Ejercicio quitado',()=>{saveEntreno(snap);render()});return r}
  if(a==='delEntreno'){const id=el.dataset.id,snap=S.entrenos[id]&&JSON.parse(JSON.stringify(S.entrenos[id]));const r=_act22(el);if(snap)deshacer('Entreno borrado',()=>{saveEntreno(snap);render()});return r}
  if(a==='delPeso'){const f=el.dataset.f,snap=S.pesos[f];const r=_act22(el);if(snap)deshacer('Peso borrado',()=>{savePeso(f,snap.kg);render()});return r}
  if(a==='tipoSerie'){const xi=+el.dataset.x,v=el.dataset.v;if(ui.edit&&ui.edit.xi===xi&&A){const c=JSON.parse(JSON.stringify(A));const s=c.ejercicios[xi].series[ui.edit.si];if(s){s.tipo=v||undefined;if(!v)delete s.tipo;_save22(c)}}else{ui.draft[xi]=Object.assign({},ui.draft[xi],{tipo:v})}return render()}
  if(a==='editPasado'){abrirEditor(el.dataset.id);return}
  if(a==='edpCerrar'){ui.edp=null;pintarEditor();return} if(a==='edpGuardar'){guardarEditor();return}
  if(a==='edpBorrarS'){ui.edp.ejercicios[+el.dataset.x].series.splice(+el.dataset.s,1);pintarEditor();return}
  if(a==='edpMasS'){const x=ui.edp.ejercicios[+el.dataset.x],l=(x.series||[]).slice(-1)[0]||{peso:0,reps:0};x.series.push({peso:l.peso,reps:l.reps,rir:null,t:(l.t||ui.edp.inicio)+120000});pintarEditor();return}
  if(a==='edpQuitarEj'){ui.edp.ejercicios.splice(+el.dataset.x,1);pintarEditor();return}
  if(a==='modo'){localStorage.setItem('forja.modo',el.dataset.v);aplicarTema();return render()}
  return _act22(el)};
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&ui.edp){ui.edp=null;pintarEditor()}});
