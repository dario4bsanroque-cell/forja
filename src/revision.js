/* ===================== v19: REVISIÓN MENSUAL GUIADA ===================== */
const POSES_REV=[['frente','Frente relajado','De frente, brazos sueltos. No metas ni saques tripa.','f'],['biceps-frente','Doble bíceps de frente','Brazos arriba, aprieta bíceps.','fa'],['pecho','Pecho y brazos','Brazos cruzados delante, aprieta pecho.','f'],['perfil-izq','Perfil izquierdo','Gírate: hombro izquierdo hacia el móvil.','s'],['perfil-der','Perfil derecho','Gírate al otro lado.','s'],['espalda','Espalda relajada','De espaldas, brazos sueltos.','f'],['biceps-espalda','Doble bíceps de espalda','De espaldas, brazos arriba.','fa']];
const SILREV={
 f:'<svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid meet"><g fill="none" stroke="#5ff3e6" stroke-width="1.4" stroke-dasharray="4 3" opacity=".9"><circle cx="50" cy="22" r="11"/><path d="M38 38q12 6 24 0l12 6q4 2 5 8l3 46-6 1-6-40-2 44q-1 8 2 14l-3 70h-9l-4-62-4 62h-9l-3-70q3-6 2-14l-2-44-6 40-6-1 3-46q1-6 5-8z"/></g></svg>',
 fa:'<svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid meet"><g fill="none" stroke="#5ff3e6" stroke-width="1.4" stroke-dasharray="4 3" opacity=".9"><circle cx="50" cy="22" r="11"/><path d="M38 40q12 6 24 0l8 2 14-4 6-22 7 2-6 30-20 8-3 42q-1 8 2 14l-3 70h-9l-4-62-4 62h-9l-3-70q3-6 2-14l-3-42-20-8-6-30 7-2 6 22 14 4z"/></g></svg>',
 s:'<svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid meet"><g fill="none" stroke="#5ff3e6" stroke-width="1.4" stroke-dasharray="4 3" opacity=".9"><circle cx="50" cy="22" r="11"/><path d="M44 36h12q6 2 8 10l2 40q0 10-4 16l2 8-3 76h-9l-2-60-2 60h-9l-1-76q-4-10-3-20l-2-40q2-12 11-14z"/></g></svg>'
};
function mesK(d){return dkey(d||new Date()).slice(0,7)}
function revisiones(){return (S.perfil.revisiones||[]).slice().sort((a,b)=>a.fecha<b.fecha?-1:1)}
function revPendiente(){const dia=S.perfil.diaRevision||10, hoy=new Date();if(hoy.getDate()<dia)return false;return !revisiones().some(r=>r.fecha.slice(0,7)===mesK())}
function revisionAvisoCard(){
  if(activo()||!revPendiente()) return '';
  const R=revisiones(), u=R[R.length-1];
  return '<div class="card stack rev-aviso"><div class="eyebrow">Revisión mensual</div><h2>Toca tu revisión del mes</h2><div class="small">7 fotos guiadas en el mismo sitio que '+(u?'la del '+fmtD(u.fecha):'la próxima vez')+', peso y 3 medidas. Unos 4 minutos. Mejor <b>por la mañana, en ayunas y sin haber entrenado</b>.</div><button class="btn primary" data-act="revIni">Empezar revisión</button></div>';
}
function fotoRevUrl(r,pose){const p=r&&r.fotos&&r.fotos[pose];if(!p)return null;if(p.startsWith('local:'))return (ui.revLocal||{})[p]||null;return fotoUrl[p]||null}
function revisionCard(){
  const R=revisiones(); setTimeout(cargarUrls,0);
  const nueva='<button class="btn primary" data-act="revIni">'+(R.length?'Nueva revisión':'Hacer mi primera revisión')+'</button>';
  if(!R.length) return '<div class="card stack revc"><div><div class="eyebrow">Cada mes · solo la ves tú</div><h2>Revisión mensual</h2></div><div class="small muted">La app te guía para hacer las 7 fotos siempre igual: misma altura del móvil, misma postura (con la silueta del mes anterior encima) y cuenta atrás para no tocar el móvil. Luego te las pone lado a lado con el mes anterior.</div>'+nueva+'</div>';
  const c=ui.revCmp||(ui.revCmp={}); let A=R.find(r=>r.fecha===c.a), B=R.find(r=>r.fecha===c.b); if(!B)B=R[R.length-1]; if(!A||A===B)A=R.length>1?R[R.length-2]:B;
  const pose=c.pose||'frente', ua=fotoRevUrl(A,pose), ub=fotoRevUrl(B,pose);
  const d=(k,cm,mejorBaja)=>{const a=k==='peso'?A.peso:(A.med||{})[k], b=k==='peso'?B.peso:(B.med||{})[k];if(a==null||b==null)return '';if(A===B)return '<div class="kpi"><b class="num">'+fmtKg(b)+'</b><span>'+cm+'</span></div>';const v=Math.round((b-a)*10)/10, ok=mejorBaja?v<0:v>0;return '<div class="kpi"><b class="num">'+fmtKg(b)+'</b><span>'+cm+'</span><small class="num" style="color:'+(v===0?'var(--muted)':ok?'var(--green)':'var(--red)')+'">'+(v>0?'+':'')+fmtKg(v)+'</small></div>'};
  const fase=(faseActual()||{}).id;
  const sel=(id,v)=>'<select data-revsel="'+id+'">'+R.map(r=>'<option value="'+r.fecha+'"'+(r===v?' selected':'')+'>'+fmtD(r.fecha)+'</option>').join('')+'</select>';
  return '<div class="card stack revc"><div class="row between"><div><div class="eyebrow">Cada mes · solo la ves tú</div><h2>Revisión mensual</h2></div><span class="pill b">'+R.length+' revisi'+(R.length>1?'ones':'ón')+'</span></div>'+
   (A!==B?'<div class="row" style="flex-wrap:nowrap;gap:8px"><label class="f" style="flex:1;min-width:0">Antes'+sel('a',A)+'</label><label class="f" style="flex:1;min-width:0">Después'+sel('b',B)+'</label></div>':'')+
   '<div class="kpis rev-k">'+d('peso','kg',fase==='def')+d('cintura','cintura',true)+d('brazo','brazo',false)+d('pecho','pecho',false)+'</div>'+
   '<div class="pk-chips">'+POSES_REV.map(([k,n])=>'<button class="chip'+(pose===k?' on':'')+'" data-act="revPose" data-v="'+k+'">'+n+'</button>').join('')+'</div>'+
   (ua&&ub&&A!==B?'<div class="cmp" id="cmpBox" style="--x:'+(c.x||50)+'%"><img src="'+esc(ub)+'" alt="Revisión del '+fmtD(B.fecha)+'"><div class="cmp-a"><img src="'+esc(ua)+'" alt="Revisión del '+fmtD(A.fecha)+'"></div><span class="cmp-l">'+fmtD(A.fecha)+'</span><span class="cmp-r">'+fmtD(B.fecha)+'</span></div><input type="range" min="0" max="100" value="'+(c.x||50)+'" data-revx aria-label="Desliza para comparar">'
     :'<div class="rev-par">'+[A,B].filter((r,i,a)=>a.indexOf(r)===i).map(r=>{const u=fotoRevUrl(r,pose);return '<figure>'+(u?'<img src="'+esc(u)+'" alt="'+esc(pose)+' '+fmtD(r.fecha)+'">':'<div class="vacia">'+(r.fotos&&r.fotos[pose]?'Cargando…':'Sin foto')+'</div>')+'<figcaption>'+fmtD(r.fecha)+'</figcaption></figure>'}).join('')+'</div>')+
   '<div class="row">'+nueva+'<label class="small muted" style="display:flex;align-items:center;gap:6px">Aviso el día <select data-revdia>'+[1,5,10,15,20,25].map(n=>'<option'+((S.perfil.diaRevision||10)===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label></div></div>';
}
/* flujo con la cámara */
let revStream=null;
function revCerrar(){ if(revStream){revStream.getTracks().forEach(t=>t.stop());revStream=null} clearInterval(ui._revCnt); const el=document.getElementById('rev'); if(el)el.hidden=true; document.body.classList.remove('wr-open'); window.removeEventListener('deviceorientation',revOri); ui.rev=null }
function revOri(ev){const b=ev.beta,g=ev.gamma;if(b==null)return;ui.revTilt={b,g};const el=document.querySelector('#rev .nivel');if(el){const ok=Math.abs(b-90)<6&&Math.abs(g||0)<6;el.className='nivel '+(ok?'ok':'');el.textContent=ok?'Móvil recto ✓':'Endereza el móvil ('+Math.round(b)+'°)'}}
async function revIni(){
  ui.rev={paso:'intro',i:0,fotos:{},prev:{},cam:'user',cuenta:10};
  let el=document.getElementById('rev'); if(!el){el=document.createElement('div');el.id='rev';document.body.appendChild(el)}
  el.hidden=false; document.body.classList.add('wr-open'); revPintar();
}
async function revCamara(){
  try{ if(revStream){revStream.getTracks().forEach(t=>t.stop());revStream=null}
    revStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:ui.rev.cam,width:{ideal:1280},height:{ideal:1920}},audio:false});
    const v=document.getElementById('revVid'); if(v){v.srcObject=revStream;await v.play().catch(()=>{})}
  }catch(e){ ui.rev.sinCam=true; revPintar() }
}
async function revEmpezar(){
  try{ if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission().catch(()=>{}) }catch(e){}
  window.addEventListener('deviceorientation',revOri);
  ui.rev.paso='pose'; revPintar(); revCamara();
}
function revPintar(){
  const el=document.getElementById('rev'), r=ui.rev; if(!el||!r) return;
  const R=revisiones(), ant=R[R.length-1];
  if(r.paso==='intro'){
    el.innerHTML='<div class="rev-in"><button class="btn sm ghost rev-x" data-act="revCerrar" aria-label="Cerrar">✕</button><div class="eyebrow">Revisión mensual</div><h1>Prepárate</h1><ul class="rev-check"><li>📍 El <b>mismo sitio</b> y la <b>misma luz</b> que la última vez.</li><li>📱 Apoya el móvil <b>de pie, a la altura del ombligo</b>, a unos 2 metros.</li><li>🩲 La <b>misma ropa</b> (por ejemplo, el mismo calzoncillo).</li><li>☀️ Mejor <b>por la mañana, en ayunas y sin entrenar</b>: así no te engaña el bombeo ni la comida.</li><li>⏱ Cada foto tiene <b>cuenta atrás</b>; ponte en la silueta y no toques el móvil.</li></ul>'+
     (ant&&ant.fotos?'<div class="small muted">Verás encima la foto del '+fmtD(ant.fecha)+' en transparente para ponerte igual.</div>':'')+
     '<button class="btn big primary" data-act="revEmpezar">Abrir la cámara</button><label class="file-alt small muted">¿La cámara no va? <span class="btn sm">Subir fotos de la galería<input type="file" accept="image/*" data-revfile hidden></span></label></div>';
    return;
  }
  if(r.paso==='pose'){
    const [k,n,tip,sil]=POSES_REV[r.i], prevUrl=r.prev[k], ghost=ant?fotoRevUrl(ant,k):null;
    el.innerHTML='<div class="rev-cam"><div class="rev-top"><button class="btn sm ghost" data-act="revCerrar" aria-label="Cerrar">✕</button><div style="min-width:0;flex:1"><div class="eyebrow">Foto '+(r.i+1)+' de '+POSES_REV.length+'</div><b class="rev-n">'+esc(n)+'</b><div class="small">'+esc(tip)+'</div></div><span class="nivel">Coloca el móvil</span></div>'+
     '<div class="rev-vis'+(r.cam==='user'?' espejo':'')+'">'+(prevUrl?'<img class="rev-shot" src="'+prevUrl+'" alt="Foto hecha">':(r.sinCam?'<div class="vacia" style="padding:20px">No se pudo abrir la cámara. Usa el botón de subir foto.</div>':'<video id="revVid" playsinline muted autoplay></video>')+
       (ghost?'<img class="rev-ghost" src="'+esc(ghost)+'" alt="">':'<div class="rev-sil">'+SILREV[sil]+'</div>')+'<div class="rev-linea"><span>ombligo aquí</span></div>')+
       (r.cnt!=null?'<div class="rev-cnt">'+r.cnt+'</div>':'')+'</div>'+
     '<div class="rev-bot">'+(prevUrl?'<button class="btn" data-act="revRepetir">Repetir</button><button class="btn primary" data-act="revSig">'+(r.i<POSES_REV.length-1?'Siguiente':'Terminar fotos')+'</button>'
       :'<button class="btn sm" data-act="revCam" title="Cambiar cámara">🔄</button><button class="btn sm" data-act="revT">'+r.cuenta+' s</button><button class="btn primary big" data-act="revDisparar">📸 Disparar</button><button class="btn sm ghost" data-act="revSaltar">Saltar</button>')+'</div>'+
     '<label class="file-alt small muted"><span class="lnk">o súbela desde la galería</span><input type="file" accept="image/*" data-revfile hidden></label></div>';
    if(!prevUrl&&!r.sinCam&&revStream){const v=document.getElementById('revVid');if(v){v.srcObject=revStream;v.play().catch(()=>{})}}
    if(ui.revTilt) revOri({beta:ui.revTilt.b,gamma:ui.revTilt.g});
    return;
  }
  if(r.paso==='medidas'){
    const up=ultimoPeso(), L=(S.perfil.medidas||[]).slice().sort((a,b)=>a.fecha<b.fecha?-1:1), ult=k=>{for(let i=L.length-1;i>=0;i--)if(L[i][k])return L[i][k];return ''};
    el.innerHTML='<div class="rev-in"><button class="btn sm ghost rev-x" data-act="revCerrar" aria-label="Cerrar">✕</button><div class="eyebrow">Revisión mensual · '+Object.keys(r.fotos).length+' fotos</div><h1>Peso y medidas</h1><div class="small muted">Con la cinta métrica, sin apretar. La cintura, a la altura del ombligo.</div>'+
     '<form class="stack" data-form="revMed" style="gap:10px"><div class="nejg md">'+[['peso','Peso (kg)',up&&up.kg],['cintura','Cintura (cm)',ult('cintura')],['brazo','Brazo contraído (cm)',ult('brazo')],['pecho','Pecho (cm)',ult('pecho')]].map(([k,n,v])=>'<label class="f">'+n+'<input data-revm="'+k+'" type="number" step="0.1" inputmode="decimal" placeholder="'+(v?fmtKg(v):'')+'"></label>').join('')+'</div><button class="btn big primary" type="submit">Guardar revisión</button></form></div>';
    return;
  }
  if(r.paso==='subiendo') el.innerHTML='<div class="rev-in"><div class="eyebrow">Revisión mensual</div><h1>Guardando…</h1><div class="small">Subiendo foto '+(r.sub||0)+' de '+Object.keys(r.fotos).length+'. No cierres la app.</div><div class="xpbar"><i style="width:'+Math.round((r.sub||0)/Math.max(1,Object.keys(r.fotos).length)*100)+'%"></i></div></div>';
}
function revDisparar(){
  const r=ui.rev; if(!r) return; clearInterval(ui._revCnt); r.cnt=r.cuenta; revPintar();
  ui._revCnt=setInterval(()=>{ r.cnt--; try{sonido(r.cnt>0?'set':'pr')}catch(e){}
    if(r.cnt<=0){clearInterval(ui._revCnt);r.cnt=null;revCapturar();return}
    const c=document.querySelector('#rev .rev-cnt'); if(c)c.textContent=r.cnt; },1000);
}
function revCapturar(){
  const r=ui.rev, v=document.getElementById('revVid'); if(!r||!v||!v.videoWidth){revPintar();return}
  const c=document.createElement('canvas'); c.width=v.videoWidth; c.height=v.videoHeight; const g=c.getContext('2d');
  if(r.cam==='user'){g.translate(c.width,0);g.scale(-1,1)} g.drawImage(v,0,0);
  c.toBlob(b=>{const k=POSES_REV[r.i][0];r.fotos[k]=b;if(r.prev[k])URL.revokeObjectURL(r.prev[k]);r.prev[k]=URL.createObjectURL(b);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){};revPintar()},'image/jpeg',0.9);
}
function revSiguiente(){const r=ui.rev;if(r.i<POSES_REV.length-1){r.i++;revPintar();if(!revStream&&!r.sinCam)revCamara()}else{if(revStream){revStream.getTracks().forEach(t=>t.stop());revStream=null}r.paso='medidas';revPintar()}}
async function revGuardar(){
  const r=ui.rev; if(!r) return; const m={}; document.querySelectorAll('[data-revm]').forEach(i=>{const v=parseFloat(String(i.value||i.placeholder).replace(',','.'));if(v>0)m[i.dataset.revm]=Math.round(v*10)/10});
  if(!Object.keys(r.fotos).length&&!Object.keys(m).length) return toast('Haz al menos una foto o apunta una medida.');
  r.paso='subiendo'; r.sub=0; revPintar();
  const fecha=hoyK(), fotos={};
  for(const [k,b] of Object.entries(r.fotos)){
    try{
      if(CLOUD&&session){const blob=await reducirFoto(b)||b, path=session.user.id+'/'+fecha+'-rev-'+k+'-'+uid()+'.jpg';const {error}=await sb.storage.from('fotos').upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;
        fotos[k]=path; S.perfil.fotos=(S.perfil.fotos||[]).concat([{path,fecha,pose:k,rev:1}]);}
      else {const key='local:'+fecha+'-'+k;ui.revLocal=ui.revLocal||{};ui.revLocal[key]=r.prev[k];fotos[k]=key}
    }catch(e){toast('No se pudo subir '+k+': '+(e&&e.message||e))}
    r.sub++; revPintar();
  }
  const {peso,...med}=m;
  if(peso>=40&&peso<=200) savePeso(fecha,peso);
  if(Object.keys(med).length){const L=(S.perfil.medidas||[]).filter(x=>x.fecha!==fecha),pv=(S.perfil.medidas||[]).find(x=>x.fecha===fecha);S.perfil.medidas=L.concat([Object.assign({},pv||{},{fecha},med)]).slice(-60)}
  const rev={fecha,peso:peso||null,med,fotos,hora:new Date().getHours()};
  S.perfil.revisiones=(S.perfil.revisiones||[]).filter(x=>x.fecha!==fecha).concat([rev]); savePerfil();
  const R=revisiones(); ui.revCmp={a:R.length>1?R[R.length-2].fecha:fecha,b:fecha,pose:'frente'};
  revCerrar(); cargarUrls(); go('progreso');
  fiesta({eyebrow:'Revisión mensual',titulo:'¡Revisión hecha!',sub:Object.keys(fotos).length+' fotos guardadas en privado'+(CLOUD&&session?'':' (en la demo no se guardan)'),lineas:[R.length>1?'En Progreso tienes la comparación con el '+fmtD(R[R.length-2].fecha)+'.':'El mes que viene podrás compararla.'],boton:'Ver comparación',confeti:120});
  setTimeout(()=>{const c=document.querySelector('.revc');c&&c.scrollIntoView({behavior:'smooth',block:'start'})},600);
}
async function revArchivo(input){
  const f=input.files&&input.files[0]; if(!f||!ui.rev) return; const r=ui.rev;
  if(r.paso==='intro'){r.paso='pose';r.sinCam=true}
  const k=POSES_REV[r.i][0]; r.fotos[k]=f; r.prev[k]=URL.createObjectURL(f); revPintar();
}
const _act19=act;
act=function(el){const a=el.dataset.act;
  if(a==='revIni'){revIni();return} if(a==='revCerrar'){revCerrar();return} if(a==='revEmpezar'){revEmpezar();return}
  if(a==='revDisparar'){revDisparar();return} if(a==='revRepetir'){const r=ui.rev,k=POSES_REV[r.i][0];delete r.fotos[k];if(r.prev[k])URL.revokeObjectURL(r.prev[k]);delete r.prev[k];revPintar();if(!revStream&&!r.sinCam)revCamara();return}
  if(a==='revSig'||a==='revSaltar'){clearInterval(ui._revCnt);ui.rev.cnt=null;revSiguiente();return}
  if(a==='revCam'){ui.rev.cam=ui.rev.cam==='user'?'environment':'user';revPintar();revCamara();return}
  if(a==='revT'){ui.rev.cuenta=ui.rev.cuenta===10?5:ui.rev.cuenta===5?15:10;revPintar();return}
  if(a==='revPose'){ui.revCmp=Object.assign({},ui.revCmp,{pose:el.dataset.v});render();return}
  return _act19(el)};
document.addEventListener('submit',ev=>{if(ev.target.dataset.form==='revMed'){ev.preventDefault();ev.stopImmediatePropagation();revGuardar()}},true);
document.addEventListener('change',ev=>{const t=ev.target;if(!t)return;
  if(t.matches&&t.matches('[data-revfile]'))revArchivo(t);
  if(t.matches&&t.matches('[data-revsel]')){ui.revCmp=Object.assign({},ui.revCmp,{[t.dataset.revsel]:t.value});render()}
  if(t.matches&&t.matches('[data-revdia]')){S.perfil.diaRevision=+t.value;savePerfil();toast('Te avisaré el día '+t.value+' de cada mes')}});
document.addEventListener('input',ev=>{const t=ev.target;if(t&&t.matches&&t.matches('[data-revx]')){const b=document.getElementById('cmpBox');if(b)b.style.setProperty('--x',t.value+'%');ui.revCmp=Object.assign({},ui.revCmp,{x:+t.value})}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&ui.rev)revCerrar()});
