/* ====== Accueil allégé : 3 boutons + « Plus » ====== */
(function(){
/* compact */
if(!document.getElementById('h-css')){const st=document.createElement('style');st.id='h-css';st.textContent=`
#chips{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:6px!important;margin:8px 0!important}
#chips .chip{padding:7px 2px!important;font-size:12px!important;line-height:1.15!important;white-space:normal!important}
#sum{display:flex!important;justify-content:space-between!important;align-items:center!important;padding:10px 16px!important;margin:8px 0!important}
#sum b{font-size:22px!important}
#mo{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px!important;margin:8px 0!important}
#mo .btn{width:auto!important;flex:none;padding:8px 18px!important;margin:0!important;font-size:14px!important}
#app .search{padding:10px 12px!important;margin:6px 0 10px!important}
#app .pills{margin-bottom:8px!important}
#chips .chip{background:transparent!important;color:inherit!important;border:1px solid rgba(255,255,255,.28)!important}
#chips .chip[aria-pressed="true"]{background:#e8f0ea!important;color:#10231a!important;border-color:#e8f0ea!important}
#app .search{padding-left:40px!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' fill='none' stroke='%239aa5a0' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='8' cy='8' r='6'/%3E%3Cpath d='M13 13l4 4'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:14px center!important}
#app{padding-bottom:100px!important}
.msg{overflow-wrap:anywhere!important;word-break:break-word!important;white-space:pre-wrap!important}
`;document.head.appendChild(st)}
function slim(){
  const sh=$('sheet'),nodes=[];
  const lab=id=>sh.querySelector('label[for="'+id+'"]');
  let l=lab('ph2');if(l){nodes.push(l,l.nextElementSibling)}
  l=lab('ct');if(l)nodes.push(l,$('ct'));
  l=lab('pt');if(l)nodes.push(l,$('pt'));
  [...sh.querySelectorAll('p.sub')].forEach(p=>{if(/^Pour une tontine/.test(p.textContent))nodes.push(p)});
  const cs=$('cs');if(!nodes.length||!cs)return;
  nodes.forEach(n=>{if(n){n.dataset.d=n.style.display;n.style.display='none'}});
  const T='＋ Plus d’options (2ᵉ numéro, catégorie, parts)';
  const a=document.createElement('button');a.type='button';a.className='pill';a.style.cssText='margin:10px 0;width:100%';a.textContent=T;
  let on=false;
  a.onclick=()=>{on=!on;nodes.forEach(n=>{if(n)n.style.display=on?n.dataset.d:'none'});a.textContent=on?'− Moins d’options':T};
  cs.parentNode.parentNode.insertBefore(a,cs.parentNode);
}
const A0=window.addSheet;
if(A0)window.addSheet=function(){A0.apply(this,arguments);try{slim()}catch(e){}};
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
    const t=open()?'✕':'⋯ Plus'+(o?' ('+o[1]+')':'');
    if(plus.textContent!==t)plus.textContent=t;
  }
  plus.onclick=()=>{more.style.display=open()?'none':'block';label()};
  function sort(){
    const a=more.querySelector('#h-a'),o=more.querySelector('#h-o');
    [...box.children].forEach(b=>{
      if(/Collectes/.test(b.textContent)){const t=b.textContent.replace(/\((\d+) à valider\)/,'($1)');if(t!==b.textContent)b.textContent=t}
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
  if(h){h.style.padding='8px';h.style.fontSize='14px';h.style.margin='0 0 6px'}
  const fixMo=()=>{const m=document.getElementById('mo');if(!m)return;
    const sp=m.querySelector('span.sub');
    const rb=m.querySelector('.btn');if(rb&&/^Signaler la reprise : /.test(rb.textContent)){rb.title=rb.textContent;rb.textContent=rb.textContent.replace('Signaler la reprise : ','Reprise : ')}
    if(sp&&/Aucune période/.test(sp.textContent)){sp.textContent='Période : aucune ouverte';const bt=m.querySelector('.btn');if(bt&&bt.textContent.indexOf('Ouvrir')===0&&bt.textContent!=='Ouvrir'){bt.title=bt.textContent;bt.textContent='Ouvrir'}}};
  const fixCh=()=>{document.querySelectorAll('#chips .chip').forEach(c=>{if(/^À valider/.test(c.textContent))c.textContent=c.textContent.replace('À valider','Valider')})};
  const mo=document.getElementById('mo'),ch=document.getElementById('chips');
  if(mo){new MutationObserver(fixMo).observe(mo,{childList:true,subtree:true})}
  if(ch){new MutationObserver(fixCh).observe(ch,{childList:true})}
  fixMo();fixCh();
}
window.render=function(){R0.apply(this,arguments);try{tidy()}catch(e){}};
try{tidy()}catch(e){}
})();
