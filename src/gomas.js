/* ===================== Gomas elásticas del gym (Portentum): un toque y resta su ayuda ===================== */
// Morada 35–85 lbs (16–39 kg), negra 25–65 lbs (11–29 kg), amarilla fina sin etiqueta. Valor medio en dominadas/fondos.
const GOMAS=[['amarilla','🟡 Amarilla',4],['negra','⚫ Negra',15],['morada','🟣 Morada',25],['negra+morada','⚫+🟣 Las dos',40]];
function gomaDe(p){const g=GOMAS.find(([,,kg])=>-kg===+p);return g?g[1].replace(/^\S+\s/,'').toLowerCase():null}
function gomasRow(xi,pv){return '<div class="row gomas" style="gap:6px;margin:-2px 0 8px" role="group" aria-label="Goma elástica">'+
  [['sin','Sin goma',0]].concat(GOMAS).map(([k,n,kg])=>'<button type="button" class="chip'+(+pv===-kg&&String(pv)!==''?' on':'')+'" data-act="goma" data-x="'+xi+'" data-v="'+(-kg)+'">'+n+(kg?' <span class="muted">−'+kg+'</span>':'')+'</button>').join('')+'</div>'}
const _render31=render;
render=function(){const r=_render31.apply(this,arguments);try{const A=activo();if(A)document.querySelectorAll('form.setf[data-form="set"]').forEach(f=>{const xi=f.dataset.x,x=A.ejercicios[xi];if(!x||!esCorp(x.ej)||f.querySelector('.gomas'))return;const st=f.querySelector('.stp'),inp=document.getElementById('p'+xi);if(st)st.insertAdjacentHTML('afterend',gomasRow(xi,inp?inp.value:''))})}catch(e){logErr(e,'gomas')}return r};
const _act31=act;
act=function(el){if(el.dataset.act==='goma'){const xi=el.dataset.x,v=+el.dataset.v,inp=document.getElementById('p'+xi);if(!inp)return;inp.value=v;ui.draft[xi]=ui.draft[xi]||{};ui.draft[xi].peso=v;
    el.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===el));try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}return}
  return _act31(el)};
const _pesoTxt31=pesoTxt;
pesoTxt=function(id,p){if(esCorp(id)&&+p<0){const g=gomaDe(p);if(g)return 'Goma '+g}return _pesoTxt31(id,p)};
