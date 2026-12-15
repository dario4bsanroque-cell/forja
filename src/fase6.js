/* ===================== v26 · avisos en el iPhone con la pantalla bloqueada ===================== */
const AVISOS_URL=(CFG.url||'')+'/functions/v1/avisos';
function b64aU8(s){const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...b].map(c=>c.charCodeAt(0)))}
const PUSH_OK='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let pushOn=false; try{pushOn=localStorage.getItem('forja.push')==='1'&&PUSH_OK&&Notification.permission==='granted'}catch(e){}
async function activarAvisos(){
  try{ if(!PUSH_OK) return toast(ES_IOS&&!INSTALADA?'Primero añade Forja a la pantalla de inicio':'Este navegador no admite avisos');
    const perm=await Notification.requestPermission(); if(perm!=='granted'){toast('Sin permiso no puedo avisarte');return render()}
    const r=await fetch(AVISOS_URL,{headers:{apikey:CFG.key}}); if(!r.ok) throw new Error('El servidor de avisos aún no está listo ('+r.status+')');
    const {vapid}=await r.json(); const reg=await navigator.serviceWorker.ready;
    let sub=await reg.pushManager.getSubscription(); if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64aU8(vapid)});
    const {error}=await sb.from('forja_push').upsert({endpoint:sub.endpoint,sub:sub.toJSON()}); if(error) throw error;
    pushOn=true; localStorage.setItem('forja.push','1'); programarRevision(); toast('🔔 Avisos activados'); render();
  }catch(e){ logErr(e,'avisos'); toast('No se pudieron activar: '+(e.message||e)); }
}
async function desactivarAvisos(){try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();if(sub){await sb.from('forja_push').delete().eq('endpoint',sub.endpoint);await sub.unsubscribe()}}catch(e){logErr(e)}pushOn=false;localStorage.removeItem('forja.push');toast('Avisos desactivados');render()}
let avisosListo=false;
if(CLOUD) fetch(AVISOS_URL,{headers:{apikey:CFG.key}}).then(r=>{if(r.ok){avisosListo=true;if(ui.view==='yo')render()}}).catch(()=>{});
function avisosPushCard(){
  if(!CLOUD||!session||(!avisosListo&&!pushOn)) return '';
  const est=!PUSH_OK?(ES_IOS&&!INSTALADA?'Para recibir avisos, añade antes Forja a la pantalla de inicio.':'Este navegador no admite avisos.'):Notification.permission==='denied'?'Tienes los avisos bloqueados: actívalos en Ajustes → Forja → Notificaciones.':'';
  return '<div class="card flat stack small"><h3>Avisos en el móvil</h3><div class="muted">Te aviso cuando acaba el descanso aunque tengas el móvil bloqueado, y el día de tu revisión mensual.</div>'+
   (est?'<div>'+est+'</div>':pushOn?'<div class="row"><span class="pill b">🔔 Activados</span><button class="btn sm ghost" data-act="pushOff">Desactivar</button></div>':'<button class="btn sm primary" data-act="pushOn">Activar avisos</button>')+'</div>'}
const _cuenta26=cuentaCard; cuentaCard=function(){return avisosPushCard()+_cuenta26()};
/* el aviso del descanso sigue al temporizador: se programa, se mueve con ±15 s y se quita si lo saltas o si estás mirando la app al acabar */
let progDesc=0, enVuelo=false;
async function avisoDescanso(){
  if(!pushOn||!CLOUD||!session||enVuelo) return; enVuelo=true;
  try{
    if(timer&&!timer.beeped){
      const falta=timer.end-Date.now();
      if(document.visibilityState==='visible'&&falta<4000){ if(progDesc>0){await sb.from('forja_avisos').delete().eq('clave','descanso');progDesc=-timer.end} }
      else if(progDesc!==timer.end&&progDesc!==-timer.end&&falta>5000){
        const sig=(timer.label||'').replace(/ · .*/,'');
        await sb.from('forja_avisos').upsert({user_id:session.user.id,clave:'descanso',enviar_en:new Date(timer.end).toISOString(),titulo:'⏱ Descanso terminado',cuerpo:'A por la siguiente serie'+(sig?': '+sig:''),url:'./#entreno',enviado:false},{onConflict:'user_id,clave'});
        progDesc=timer.end }
    } else if(progDesc>0){ await sb.from('forja_avisos').delete().eq('clave','descanso'); progDesc=0 }
  }catch(e){ logErr(e,'aviso descanso') } finally{ enVuelo=false }
}
setInterval(avisoDescanso,1000);
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') avisoDescanso() });
async function programarRevision(){
  if(!pushOn||!CLOUD||!session) return;
  try{ const dia=S.perfil.diaRevision||10, d=new Date(); let f=new Date(d.getFullYear(),d.getMonth(),dia,10,0,0);
    if(f<=d||revisiones().some(r=>r.fecha.slice(0,7)===mesK())) f=new Date(d.getFullYear(),d.getMonth()+1,dia,10,0,0);
    const clave='revision-'+dkey(f).slice(0,7);
    await sb.from('forja_avisos').upsert({user_id:session.user.id,clave,enviar_en:f.toISOString(),titulo:'📸 Toca tu revisión mensual',cuerpo:'7 fotos, peso y 3 medidas. Mejor por la mañana y en ayunas.',url:'./#hoy',enviado:false},{onConflict:'user_id,clave'});
  }catch(e){ logErr(e,'aviso revisión') }
}
setTimeout(programarRevision,8000);
const _act26=act;
act=function(el){const a=el.dataset.act;
  if(a==='pushOn'){activarAvisos();return} if(a==='pushOff'){desactivarAvisos();return}
  return _act26(el)};
