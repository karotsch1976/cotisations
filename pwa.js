/* ====== Cotiza : installation sur l'écran d'accueil ====== */
(function(){
let dp=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;add()});
window.addEventListener('appinstalled',()=>{dp=null;const b=document.getElementById('pwa-box');if(b)b.remove()});
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
function add(){
  if(standalone())return;
  const A=document.getElementById('app');
  if(!A||document.getElementById('pwa-box')||!A.children.length)return;
  if(location.hash!==''||!A.querySelector('input[type=password]'))return;
  if(!dp&&!ios)return;
  const d=document.createElement('div');d.id='pwa-box';d.className='box';d.style.textAlign='center';
  d.innerHTML='<img src="icon-192.png" alt="" width="56" height="56" style="border-radius:12px"><p class="sub" style="margin:8px 0">Installez Cotiza sur votre écran d’accueil pour l’ouvrir en un geste.</p>'
   +(dp?'<button class="btn" id="pwa-go" type="button">Installer Cotiza</button>':'<p class="sub"><b>iPhone :</b> touchez Partager, puis « Sur l’écran d’accueil ».</p>');
  const f=document.getElementById('lg-foot');
  if(f)A.insertBefore(d,f);else A.appendChild(d);
  const g=document.getElementById('pwa-go');
  if(g)g.onclick=async()=>{if(!dp)return;dp.prompt();try{await dp.userChoice}catch(e){}dp=null;d.remove()};
}
function foot(){
  const A=document.getElementById('app');
  if(!A||document.getElementById('lg-foot')||!A.children.length||location.hash!=='')return;
  const f=document.createElement('p');f.id='lg-foot';f.className='sub';f.style.cssText='text-align:center;margin:22px 0 90px';
  f.innerHTML='Cotiza · <a class="link" href="#cgu">Conditions d’utilisation</a> · <a class="link" href="#conf">Confidentialité</a>';A.appendChild(f);
}
if(window.MutationObserver)new MutationObserver(()=>{add();foot()}).observe(document.body,{childList:true,subtree:true});
})();
