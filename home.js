/* ====== Accueil allégé : 3 boutons + « Plus » ====== */
(function(){
const R0=window.render;
if(!R0)return;
const isMain=b=>/Collectes|Transparence/.test(b.textContent);
const isOwner=b=>/Activations|Tarifs/.test(b.textContent);
function tidy(){
  const box=document.querySelector('#app .pills');if(!box||box.dataset.home)return;
  box.dataset.home='1';
  const plus=document.createElement('button');plus.className='pill';plus.id='h-plus';
  const more=document.createElement('div');more.className='box';more.id='h-more';more.style.display='none';
  const row='display:flex;flex-wrap:wrap;gap:8px;justify-content:center';
  more.innerHTML=`<div id="h-a" style="${row}"></div><p class="sub" id="h-ot" style="margin:12px 0 6px;text-align:center;display:none">Propriétaire</p><div id="h-o" style="${row}"></div>`;
  box.after(more);
  const open=()=>more.style.display!=='none';
  function label(){
    const o=more.querySelector('#h-o').textContent.match(/Activations[^\d]*\((\d+)/);
    const t=open()?'✕ Fermer':'⋯ Plus'+(o?' ('+o[1]+')':'');
    if(plus.textContent!==t)plus.textContent=t;
  }
  plus.onclick=()=>{more.style.display=open()?'none':'block';label()};
  function sort(){
    const a=more.querySelector('#h-a'),o=more.querySelector('#h-o');
    [...box.children].forEach(b=>{
      if(b===plus||b.tagName!=='BUTTON'||isMain(b))return;
      if(/Déconnexion/.test(b.textContent))b.style.color='var(--red)';
      (isOwner(b)?o:a).appendChild(b);
    });
    more.querySelector('#h-ot').style.display=o.children.length?'block':'none';
    if(box.lastChild!==plus)box.appendChild(plus);
    label();
  }
  sort();
  new MutationObserver(sort).observe(box,{childList:true});
  const h=[...document.querySelectorAll('#app button')].find(b=>/histSheet/.test(b.getAttribute('onclick')||''));
  if(h){h.style.padding='10px';h.style.fontSize='14px'}
}
window.render=function(){R0.apply(this,arguments);try{tidy()}catch(e){}};
try{tidy()}catch(e){}
})();
