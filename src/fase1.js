/* ===================== v21 · FASE 1: cuenta, arreglos con permiso, copia de seguridad ===================== */
/* --- recuperar contraseña --- */
async function olvidePass(){
  const email=(($('#lgEmail')||{}).value||'').trim(); ui.lgEmail=email;
  if(!/^\S+@\S+\.\S+$/.test(email)){ui.lgMsg='Escribe tu email arriba y vuelve a pulsar «He olvidado mi contraseña».';return render()}
  ui.lgBusy=true;render();
  try{const url=location.origin+location.pathname;const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:url});if(error)throw error;
    ui.lgMsg='Te hemos mandado un email a '+email+'. Ábrelo en este dispositivo y pulsa el enlace para poner una contraseña nueva.'}
  catch(e){ui.lgMsg='No se pudo enviar: '+(e&&e.message||e)}
  ui.lgBusy=false;render();
}
function vNuevaPass(){
  return '<div class="stack" style="max-width:420px;margin:8vh auto 0"><div><div class="eyebrow">Forja Gym</div><h1>Contraseña nueva</h1></div>'+
   '<form class="card stack" data-form="nuevaPass"><label class="f" for="np1">Contraseña nueva<input id="np1" type="password" autocomplete="new-password" minlength="6" required></label><label class="f" for="np2">Repítela<input id="np2" type="password" autocomplete="new-password" minlength="6" required></label>'+
   (ui.npMsg?'<div class="sug">'+esc(ui.npMsg)+'</div>':'')+'<button class="btn big primary" type="submit">Guardar contraseña</button></form></div>';
}
(function esperarSb(){ if(typeof sb==='undefined'||!sb){ if(CLOUD) setTimeout(esperarSb,300); return; }
  sb.auth.onAuthStateChange(ev=>{ if(ev==='PASSWORD_RECOVERY'){ ui.nuevaPass=true; render(); } });
  if(/type=recovery/.test(location.hash)) ui.nuevaPass=true;
})();
const _vLogin21=vLogin;
vLogin=function(){
  if(ui.nuevaPass) return vNuevaPass();
  return _vLogin21().replace('<button class="btn" type="button" data-act="crearCuenta"','<button class="btn ghost sm" type="button" data-act="olvide">He olvidado mi contraseña</button><button class="btn" type="button" data-act="crearCuenta"');
};
const _render21=render;
render=function(){ if(ui.nuevaPass&&CLOUD){ $('#app').innerHTML=vNuevaPass(); return; } return _render21.apply(this,arguments); };
const _entrar21=entrar;
entrar=async function(modo){ await _entrar21(modo); if(ui.lgMsg&&/signup|sign up|not allowed/i.test(ui.lgMsg)){ui.lgMsg='Las cuentas nuevas están cerradas: Forja es solo para el grupo. Pídele a Darío que te dé de alta.';render()} };
document.addEventListener('submit',async ev=>{ if(ev.target.dataset.form!=='nuevaPass') return; ev.preventDefault(); ev.stopImmediatePropagation();
  const a=$('#np1').value,b=$('#np2').value; if(a.length<6){ui.npMsg='Al menos 6 caracteres.';return render()} if(a!==b){ui.npMsg='No coinciden.';return render()}
  const {error}=await sb.auth.updateUser({password:a}); if(error){ui.npMsg='No se pudo guardar: '+error.message;return render()}
  ui.nuevaPass=false; ui.npMsg=''; history.replaceState(null,'',location.pathname); toast('Contraseña cambiada'); render();
},true);

/* --- arreglos del grupo: se muestran y el dueño decide --- */
function arreglosPendientes(){
  if(!session||!GYM||!Array.isArray(GYM.arreglos)) return [];
  const me=session.user.id, hechos=S.perfil.arreglos||[], no=S.perfil.arreglosNo||[];
  return GYM.arreglos.filter(a=>a&&a.uid===me&&!hechos.includes(a.id)&&!no.includes(a.id)).map(a=>{let n=0;
    Object.values(S.entrenos||{}).forEach(e=>{if(!e||!e.fin)return;(e.ejercicios||[]).forEach(x=>{if(x.ej!==a.ej)return;(x.series||[]).forEach(s=>{if(+s.peso===+a.de.peso&&(a.de.reps==null||+s.reps===+a.de.reps))n++})})});
    return Object.assign({n},a)}).filter(a=>a.n>0);
}
function aplicarUnArreglo(id){
  const a=arreglosPendientes().find(x=>x.id===id); if(!a) return; let n=0;
  Object.values(S.entrenos||{}).forEach(e=>{if(!e||!e.fin)return;let cambio=false;const c=JSON.parse(JSON.stringify(e));
    (c.ejercicios||[]).forEach(x=>{if(x.ej!==a.ej)return;(x.series||[]).forEach(s=>{if(+s.peso===+a.de.peso&&(a.de.reps==null||+s.reps===+a.de.reps)){s.peso=+a.a.peso;cambio=true;n++}})});
    if(cambio)saveEntreno(c)});
  S.perfil.arreglos=(S.perfil.arreglos||[]).concat([id]); savePerfil(); toast('🛠 '+n+' serie'+(n>1?'s':'')+' corregida'+(n>1?'s':'')); render();
}
aplicarArreglos=function(){ if(ui.view==='hoy'&&arreglosPendientes().length) render(); };
function arreglosCard(){
  const L=arreglosPendientes(); if(!L.length||activo()) return '';
  return '<div class="card stack arreglos"><div class="eyebrow">Corrección propuesta por el grupo</div>'+L.map(a=>{const e=EXM[a.ej];return '<div class="stack" style="gap:6px"><div><b>'+esc(e?e.n:a.ej)+'</b>: '+a.n+' serie'+(a.n>1?'s':'')+' con '+fmtKg(+a.de.peso)+' kg'+(a.de.reps!=null?' × '+a.de.reps:'')+' pasarían a <b>'+fmtKg(+a.a.peso)+' kg</b>.</div>'+(a.motivo?'<div class="small muted">'+esc(a.motivo)+'</div>':'')+
    '<div class="row"><button class="btn sm primary" data-act="arrSi" data-v="'+esc(a.id)+'">Aplicar</button><button class="btn sm" data-act="arrNo" data-v="'+esc(a.id)+'">No, está bien así</button></div></div>'}).join('')+'</div>';
}

/* --- copia de seguridad --- */
function bajarArchivo(nombre,texto,tipo){
  const blob=new Blob([texto],{type:tipo}), f=new File([blob],nombre,{type:tipo});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){ navigator.share({files:[f],title:nombre}).catch(()=>{}); return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=nombre; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
}
function exportarJSON(){
  const d={app:'forja',version:1,exportado:new Date().toISOString(),perfil:S.perfil,entrenos:S.entrenos,pesos:S.pesos};
  bajarArchivo('forja-copia-'+hoyK()+'.json',JSON.stringify(d,null,1),'application/json'); S.perfil.ultimaCopia=hoyK(); savePerfil(); render();
}
function exportarCSV(){
  const q=v=>{v=v==null?'':String(v);return /[",;\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const filas=[['fecha','hora','entreno','ejercicio','serie','peso_kg','reps','rir','tipo']];
  Object.values(S.entrenos||{}).filter(e=>e&&e.fin).sort((a,b)=>a.inicio-b.inicio).forEach(e=>{const d=new Date(e.inicio);
    (e.ejercicios||[]).forEach(x=>(x.series||[]).forEach((s,i)=>filas.push([dkey(d),String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),e.nombre||e.plantilla||'',EXM[x.ej]?EXM[x.ej].n:x.ej,i+1,s.peso,s.reps,s.rir==null?'':s.rir,s.tipo||'normal'])))});
  bajarArchivo('forja-series-'+hoyK()+'.csv','﻿'+filas.map(r=>r.map(q).join(';')).join('\n'),'text/csv');
}
async function leerCopia(input){
  const f=input.files&&input.files[0]; if(!f) return;
  try{const d=JSON.parse(await f.text()); if(d.app!=='forja'||!d.entrenos) throw new Error('No es una copia de Forja');
    ui.copia=d; ui.copiaRes={e:Object.keys(d.entrenos).length,p:Object.keys(d.pesos||{}).length,nuevos:Object.keys(d.entrenos).filter(k=>!S.entrenos[k]).length,fecha:(d.exportado||'').slice(0,10)}; render();
  }catch(e){toast('No se pudo leer: '+(e.message||e))}
  input.value='';
}
function restaurarCopia(){
  const d=ui.copia; if(!d) return; let n=0;
  Object.entries(d.entrenos).forEach(([k,e])=>{ if(!S.entrenos[k]||JSON.stringify(S.entrenos[k])!==JSON.stringify(e)){S.entrenos[k]=e;dbWrite('entrenos/'+k,e);n++} });
  Object.entries(d.pesos||{}).forEach(([k,p])=>{ if(!S.pesos[k]){S.pesos[k]=p;dbWrite('pesos/'+k,p)} });
  if(d.perfil){ const keep=S.perfil; S.perfil=Object.assign({},d.perfil,{fotos:keep.fotos||d.perfil.fotos,revisiones:(keep.revisiones||[]).length>=(d.perfil.revisiones||[]).length?keep.revisiones:d.perfil.revisiones}); savePerfil(); }
  lsSave(); programarRanking(); ui.copia=null; ui.copiaRes=null; toast('Copia restaurada: '+n+' entreno'+(n===1?'':'s')+' recuperado'+(n===1?'':'s')); render();
}
function copiaCard(){
  const u=S.perfil.ultimaCopia, dias=u?Math.round((Date.now()-parseD(u))/864e5):null, r=ui.copiaRes;
  return '<div class="card stack copia"><div><div class="eyebrow">Tus datos</div><h2>Copia de seguridad</h2></div>'+
   '<div class="small muted">'+(u?'Última copia: '+fmtD(u)+(dias>30?' · hace más de un mes':''):'Aún no has descargado ninguna copia.')+' Guarda el archivo en iCloud Drive o en el PC: con él recuperas todo aunque pase algo con la nube.</div>'+
   '<div class="row"><button class="btn primary" data-act="copiaJSON">Descargar copia completa</button><button class="btn" data-act="copiaCSV">Series en Excel (CSV)</button></div>'+
   '<label class="btn ghost sm" style="align-self:flex-start">Restaurar desde una copia<input type="file" accept="application/json,.json" data-copia hidden></label>'+
   (r?'<div class="sug stack" style="gap:8px"><div>La copia del <b>'+(r.fecha?fmtD(r.fecha):'?')+'</b> tiene '+r.e+' entrenos ('+r.nuevos+' que no están ahora) y '+r.p+' pesos. Se añade lo que falte y se actualiza lo que haya cambiado; no se borra nada.</div><div class="row"><button class="btn sm primary" data-act="copiaSi">Restaurar</button><button class="btn sm" data-act="copiaNo">Cancelar</button></div></div>':'')+'</div>';
}

/* --- borrar todos mis datos --- */
async function borrarTodo(){
  const t=(($('#borrarTxt')||{}).value||'').trim().toUpperCase(); if(t!=='BORRAR'){toast('Escribe BORRAR para confirmar');return}
  try{ const me=session.user.id;
    const {data:fs}=await sb.storage.from('fotos').list(me,{limit:1000}); if(fs&&fs.length) await sb.storage.from('fotos').remove(fs.map(f=>me+'/'+f.name));
    let r=await sb.from('forja').delete().eq('user_id',me); if(r.error) throw r.error;
    r=await sb.from('forja_ranking').delete().eq('user_id',me); if(r.error) throw r.error;
    pend={}; savePend(); localStorage.removeItem(LS); toast('Datos borrados'); await sb.auth.signOut();
  }catch(e){ toast('No se pudo borrar todo: '+(e&&e.message||e)); }
}
function peligroCard(){
  if(!CLOUD||!session) return '';
  return '<details class="card peligro"><summary><b>Borrar todos mis datos</b></summary><div class="stack" style="margin-top:10px"><div class="small">Borra tus entrenos, pesos, perfil, fotos y tu fila del ranking de la nube y de este móvil. <b>No se puede deshacer.</b> Descarga antes una copia si la quieres. Tu cuenta sigue existiendo para que puedas volver a entrar.</div>'+
   '<label class="f" for="borrarTxt">Escribe BORRAR para confirmar<input id="borrarTxt" autocomplete="off"></label><button class="btn sm danger" data-act="borrarTodo">Borrar todo para siempre</button></div></details>';
}
const _cuenta21=cuentaCard; cuentaCard=function(){ return _cuenta21()+copiaCard()+peligroCard(); };

const _act21=act;
act=function(el){const a=el.dataset.act;
  if(a==='olvide'){olvidePass();return} if(a==='arrSi'){aplicarUnArreglo(el.dataset.v);return}
  if(a==='arrNo'){S.perfil.arreglosNo=(S.perfil.arreglosNo||[]).concat([el.dataset.v]);savePerfil();toast('Vale, no se cambia nada');render();return}
  if(a==='copiaJSON'){exportarJSON();return} if(a==='copiaCSV'){exportarCSV();return}
  if(a==='copiaSi'){restaurarCopia();return} if(a==='copiaNo'){ui.copia=null;ui.copiaRes=null;render();return}
  if(a==='borrarTodo'){borrarTodo();return}
  return _act21(el)};
document.addEventListener('change',ev=>{const t=ev.target;if(t&&t.matches&&t.matches('[data-copia]'))leerCopia(t)});
