/* ===================== v20: estándares revisados (Strength Level, dic 2026) ===================== */
SL.r_hlr=[1,7,17,31,45];           // Hanging Leg Raise: <1 / 7 / 17 / 31 / 45 reps
SL.mcrunch=[30,51,79,112,150];      // Machine Seated Crunch, hombre de 85 kg
FZ['crunch-maq']=['k','mcrunch'];   // antes usaba el de crunch en polea
/* constancia según los días por semana que tu rutina entrena ese músculo */
function freqMusc(){
  if(freqMusc._c) return freqMusc._c; const f={};
  Object.values(SEMANA).forEach(t=>{const d=DIA[t];if(!d)return;const M=new Set();d.slots.forEach(s=>{const e=EXM[s[0]];if(e)M.add(e.p[0])});M.forEach(g=>f[g]=(f[g]||0)+1)});
  return freqMusc._c=f;
}
function freqDe(id){const e=EXM[id];if(!e||!e.p.length)return 2;const f=freqMusc();const v=Math.max(...e.p.map(g=>f[g]||0));return v||2}
function consStd(id){const fr=clamp(freqDe(id),1,2), k=fr/2;return {t:'n',v:CONS_STD.v.map(x=>Math.max(1,Math.round(x*k))),fr}}
