/* v23: registro de errores. Los guarda (los 50 últimos) en el móvil para verlos en Yo. */
function leerErrores(){try{return JSON.parse(localStorage.getItem('forja.errores')||'[]')}catch(e){return []}}
function logErr(e,donde){try{const m=String(e&&(e.stack||e.message)||e).split('\n').slice(0,2).join(' · ').slice(0,300);if(/JSON\.parse|Unexpected end of JSON|null is not an object \(evaluating 'JSON/.test(m)&&!donde)return;
  const L=leerErrores(),t=new Date().toISOString().slice(5,16).replace('T',' ');if(L.length&&L[L.length-1].m===m){L[L.length-1].n=(L[L.length-1].n||1)+1}else L.push({t,m});localStorage.setItem('forja.errores',JSON.stringify(L.slice(-50)))}catch(_){}}
window.addEventListener('error',ev=>logErr(ev.error||ev.message,'global'));
window.addEventListener('unhandledrejection',ev=>logErr(ev.reason,'promesa'));
