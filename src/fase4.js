/* ===================== v24 · FASE 4: perfil por partes, subida en lote, iPhone ===================== */
/* --- el perfil se guarda también por apartados (fila «perfilk/<clave>»), y al bajar gana el apartado --- */
let perfilSnap=null;
function snapPerfil(){perfilSnap={};for(const k in (S.perfil||{}))perfilSnap[k]=JSON.stringify(S.perfil[k])}
snapPerfil();
const _savePerfil24=savePerfil;
savePerfil=function(){
  if(CLOUD&&session&&perfilSnap){const t=Date.now(),P=S.perfil||{};
    for(const k in P){const j=JSON.stringify(P[k]);if(perfilSnap[k]!==j)dbWrite('perfilk/'+k,{v:P[k],t})}
    for(const k in perfilSnap){if(!(k in P))dbWrite('perfilk/'+k,{v:null,t,del:true})}
  }
  snapPerfil(); return _savePerfil24.apply(this,arguments);
};
function unirPartes(perfil,partes){if(!perfil||!partes)return perfil;const p=Object.assign({},perfil);
  for(const k in partes){const d=partes[k];if(!d||typeof d!=='object'||!('t' in d))continue;if(d.del)delete p[k];else p[k]=d.v}return p}

/* --- subida en lote: un envío para todo lo pendiente --- */
async function flush(){
  if(!CLOUD||!session||flushing) return; flushing=true; let again=false;
  try{
    const keys=Object.keys(pend),snap={};keys.forEach(k=>snap[k]=pend[k]);
    const ups=[],dels=[],now=new Date().toISOString();
    for(const k of keys){const i=k.indexOf('/'),col=k.slice(0,i),id=k.slice(i+1);if(snap[k]==null)dels.push([col,id]);else ups.push({user_id:session.user.id,col,id,data:snap[k],updated_at:now})}
    const fallan=new Set();
    for(let j=0;j<ups.length;j+=200){const lote=ups.slice(j,j+200);const {error}=await sb.from('forja').upsert(lote,{onConflict:'user_id,col,id'});
      if(error){ // si el lote falla, fila a fila: una fila mala no bloquea las demás
        if(!lote.length||/fetch|network|Failed|timeout/i.test(error.message||''))throw error;
        for(const r of lote){const {error:e2}=await sb.from('forja').upsert(r,{onConflict:'user_id,col,id'});if(e2){if(/fetch|network|Failed|timeout/i.test(e2.message||''))throw e2;fallan.add(r.col+'/'+r.id);logErr(e2,'subida '+r.col+'/'+r.id)}}}}
    for(const [col,id] of dels){const {error}=await sb.from('forja').delete().eq('col',col).eq('id',id);if(error)throw error}
    for(const k of keys){if(fallan.has(k))continue;if(pend[k]===snap[k])delete pend[k];else again=true} savePend();
    if(fallan.size){setSync('pend');again=false} else if(nPend()) again=true; else setSync('nube');
  }catch(e){ logErr(e,'subida'); setSync('pend'); }
  finally{ flushing=false; if(again) setTimeout(flush,300); }
}

/* --- iPhone: instalar en la pantalla de inicio e insignia en el icono --- */
const ES_IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const INSTALADA=window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
function instalarCard(){
  if(!ES_IOS||INSTALADA||EN_PC) return ''; try{if(localStorage.getItem('forja.instalarNo')===hoyK().slice(0,7))return ''}catch(e){}
  return '<div class="card stack instalar"><div class="eyebrow">Importante en iPhone</div><h2>Añade Forja a la pantalla de inicio</h2><div class="small">Abierta desde Safari, el iPhone puede borrar los datos guardados en el móvil si pasan semanas sin usarla, y no puede avisarte. Instalada, no.</div><ol class="small" style="margin:0;padding-left:18px"><li>Pulsa <b>Compartir</b> (el cuadrado con la flecha) abajo en Safari.</li><li>Elige <b>Añadir a pantalla de inicio</b>.</li><li>Abre Forja desde el icono nuevo.</li></ol><button class="btn sm ghost" data-act="instalarNo">Ahora no</button></div>';
}
let _badgeN=-1;
function ponerInsignia(){try{if(!('setAppBadge' in navigator))return;const n=(typeof revPendiente==='function'&&revPendiente()?1:0)+(typeof arreglosPendientes==='function'?arreglosPendientes().length:0);if(n===_badgeN)return;_badgeN=n;n?navigator.setAppBadge(n):navigator.clearAppBadge()}catch(e){logErr(e)}}
const _render24=render; render=function(){const r=_render24.apply(this,arguments);ponerInsignia();return r};

const _act24=act;
act=function(el){const a=el.dataset.act;
  if(a==='instalarNo'){try{localStorage.setItem('forja.instalarNo',hoyK().slice(0,7))}catch(e){}return render()}
  return _act24(el)};
