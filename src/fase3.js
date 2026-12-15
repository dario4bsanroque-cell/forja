/* ===================== v23 · FASE 3: errores, caché de cálculos, aviso de versión nueva ===================== */
/* --- registro de errores (logErr se define al principio del script) --- */
function erroresCard(){const L=leerErrores();if(!L.length)return '';
  return '<details class="card flat small errlog"><summary><b>Registro de errores ('+L.length+')</b></summary><div class="stack" style="gap:6px;margin-top:8px">'+L.slice().reverse().slice(0,20).map(e=>'<div><span class="muted num">'+esc(e.t)+'</span> '+esc(e.m)+'</div>').join('')+'<button class="btn sm" data-act="errBorrar">Vaciar registro</button></div></details>'}
const _cuenta23=cuentaCard; cuentaCard=function(){return _cuenta23()+erroresCard()};

/* --- caché: el cálculo de fuerza solo se repite si cambian los datos --- */
let datosVer=0, _ultS=null;
const _lsSave23=lsSave; lsSave=function(){datosVer++;return _lsSave23.apply(this,arguments)};
function verDatos(){if(_ultS!==S){_ultS=S;datosVer++}return datosVer+'|'+Math.floor(Date.now()/60000)+'|'+(S.perfil&&S.perfil.factorMaq?JSON.stringify(S.perfil.factorMaq):'')}
const _compute23=computeAll; let _cC=null,_cK='';
computeAll=function(){const k=verDatos();if(_cC&&_cK===k)return _cC;_cC=_compute23();_cK=k;_fzM23=new Map();return _cC};
let _fzM23=new Map(); const _fz23=fuerzaTodo;
fuerzaTodo=function(C,hasta){if(C!==_cC)return _fz23(C,hasta);const k=hasta?'h'+Math.floor(hasta/60000):'f';if(_fzM23.has(k))return _fzM23.get(k);const F=_fz23(C,hasta);_fzM23.set(k,F);return F};

/* --- aviso de versión nueva --- */
if('serviceWorker' in navigator){let habia=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!habia){habia=true;return}
    let el=document.getElementById('nuevaVer');if(!el){el=document.createElement('div');el.id='nuevaVer';el.setAttribute('role','status');document.body.appendChild(el)}
    el.innerHTML='<span>Hay una versión nueva de Forja</span><button class="btn sm primary" data-act="recargar">Actualizar</button>';});
  setInterval(()=>{navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{})},30*60000);
}
const _act23=act;
act=function(el){const a=el.dataset.act;
  if(a==='recargar'){if(activo()&&ui.edit){toast('Termina de editar la serie y vuelve a pulsar');return}location.reload();return}
  if(a==='errBorrar'){try{localStorage.removeItem('forja.errores')}catch(e){}return render()}
  return _act23(el)};
/* la biblioteca de ejercicios solo se pinta al abrirla */
document.addEventListener('toggle',ev=>{if(ev.target.id==='lib'&&ev.target.open&&!ev.target.querySelector('.ej, .card, input')){ui.libAbierta=true;render()}},true);
