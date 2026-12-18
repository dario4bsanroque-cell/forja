/* ===================== v28 · tope de la pila: la fuerza se ajusta a lo que pesa TU máquina ===================== */
// Los estándares salen de máquinas comerciales con pilas de unos 100 kg. Si la tuya llega a menos, cada kilo «vale» más.
const PILA_REF=100;
function factorPorTope(t){return Math.round(Math.min(2,Math.max(.5,PILA_REF/t))*100)/100}
maqHTML=function(id){
  const e=EXM[id]; if(!e||barraDe(e)) return '';
  const f=factorMaq(id),tope=((S.perfil.topePila||{})[id])||'';
  return '<details class="maq small"'+(ui.maqAbierta===id?' open':'')+'><summary>Ajuste de máquina'+(f!==1?' · <b>×'+String(f).replace('.',',')+'</b>':'')+'</summary>'+
   '<div class="muted">Los niveles se calculan con máquinas de gimnasio típicas, con pilas de unos '+PILA_REF+' kg. Si la tuya llega a menos (o es una polea doble), ajústalo y la fuerza se recalcula.</div>'+
   '<label class="f" style="margin-top:6px">Peso máximo de la pila de tu máquina (kg)<div class="row" style="flex-wrap:nowrap;gap:6px"><input type="number" min="20" max="300" step="2.5" inputmode="decimal" data-tope="'+id+'" value="'+tope+'" placeholder="por ejemplo 70" style="flex:1"><button class="btn sm" data-act="topeOk" data-id="'+id+'">Aplicar</button></div></label>'+
   (tope?'<div class="small">Tu pila llega a '+fmtKg(tope)+' kg → cada kilo cuenta como ×'+String(f).replace('.',',')+'.</div>':'')+
   '<div class="row" style="gap:6px;margin-top:6px">'+FACTORES.concat([[1.5,'×1,5']]).map(([v,n])=>'<button class="chip'+(f===v?' on':'')+'" data-act="fzMaq" data-id="'+id+'" data-f="'+v+'">'+n+'</button>').join('')+'</div></details>';
};
const _act28=act;
act=function(el){const a=el.dataset.act;
  if(a==='topeOk'){const id=el.dataset.id,inp=document.querySelector('[data-tope="'+id+'"]'),t=parseFloat(String(inp&&inp.value||'').replace(',','.'));
    if(!(t>=20&&t<=300)){toast('Pon el peso máximo que marca la pila (entre 20 y 300 kg)');return}
    S.perfil.topePila=Object.assign({},S.perfil.topePila,{[id]:t});S.perfil.factorMaq=Object.assign({},S.perfil.factorMaq,{[id]:factorPorTope(t)});
    savePerfil();ui.maqAbierta=id;toast('Máquina ajustada: ×'+String(factorPorTope(t)).replace('.',','));return render()}
  if(a==='fzMaq'){const id=el.dataset.id;if(S.perfil.topePila&&S.perfil.topePila[id]){const T=Object.assign({},S.perfil.topePila);delete T[id];S.perfil.topePila=T}ui.maqAbierta=id}
  return _act28(el)};

/* El objetivo para subir respeta el factor y el tope de TU pila */
const _obj28=objetivoSubir;
objetivoSubir=function(id,st,n){
  const e=EXM[id]; if(!n||!n.next||st.t!=='k'||!e||barraDe(e)) return _obj28(id,st,n);
  const f=factorMaq(id),tope=((S.perfil.topePila||{})[id])||0; if(f===1&&!tope) return _obj28(id,st,n);
  if(n.mix&&n.fzImposible) return _obj28(id,st,n);
  const objKg=(n.mix?n.mkv+n.sig:st.v[n.t])/f, r=clamp(e.rmin||8,3,12), inc=e.inc||2.5, cap=e.c?10:12;
  let w=Math.ceil(objKg/(1+r/30)/inc)*inc, txt;
  if(tope&&w>tope){const rr=Math.ceil((objKg/tope-1)*30);
    txt=rr<=cap?'haz <b>'+fmtKg(tope)+' kg × '+Math.max(r,rr)+'</b> (toda la pila)':null}
  else txt='haz <b>'+fmtKg(w)+' kg × '+r+'</b>';
  if(!txt&&!(n.mix&&n.masVeces!=null)) return 'Con tu pila de '+fmtKg(tope)+' kg no se llega a '+n.next+' en esta máquina (lo máximo que cuenta es '+fmtKg(tope)+' kg × '+cap+'). Sube ese músculo con otros ejercicios';
  const partes=[]; if(txt)partes.push(txt); if(n.mix&&n.masVeces!=null)partes.push('complétalo <b>'+n.masVeces+' '+(n.masVeces===1?'vez':'veces')+' más</b>');
  return (partes.join(' o ')+' para subir a '+n.next).replace(/^./,c=>c.toUpperCase());
};
