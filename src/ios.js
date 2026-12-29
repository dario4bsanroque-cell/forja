/* ===================== iPhone: la barra de abajo se quedaba a media pantalla al cerrar el teclado ===================== */
// En las PWA de iOS, al cerrar el teclado el visor a veces no vuelve a su sitio y lo «fixed» se queda donde estaba el teclado.
(function(){
  const nav=()=>document.querySelector('nav.tabs');
  const arreglar=()=>{const n=nav();if(!n)return;window.scrollTo(window.scrollX,window.scrollY);n.style.display='none';void n.offsetHeight;n.style.display=''};
  const esCampo=t=>t&&t.matches&&t.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select');
  document.addEventListener('focusin',e=>{if(esCampo(e.target))document.documentElement.classList.add('tecl')});
  document.addEventListener('focusout',e=>{if(!esCampo(e.target))return;setTimeout(()=>{if(!esCampo(document.activeElement))document.documentElement.classList.remove('tecl');arreglar()},120);setTimeout(arreglar,450)});
  if(window.visualViewport) visualViewport.addEventListener('resize',()=>{setTimeout(arreglar,150)});
  window.addEventListener('orientationchange',()=>setTimeout(arreglar,350));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(arreglar,200)});
  window.addEventListener('pageshow',()=>setTimeout(arreglar,200));
})();
