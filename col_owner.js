/* ====== Collectes : espace propriétaire (Tarifs et Activations) ====== */
(function(){
const {rpc}=window.COLX;
let OWN=null,LST=[];
async function ownTariffs(keep){
  let d;try{d=await rpc('owner_tariffs')}catch(e){return toast(e.message||'Erreur')}
  const y=keep?$('sheet').scrollTop:0;
  openSheet(`${X}<h2>Tarifs des pass</h2><p class="sub">Modifiez un prix puis touchez ✔. « converti » : prix calculé depuis le prix en FCFA. Saisissez un prix pour le fixer, ou 0 pour revenir à la conversion. Le prix FCFA vaut aussi pour le XAF.</p>
  ${d.passes.map(p=>`<div class="box"><b>${esc(p.label)}</b>${d.currencies.filter(c=>c!=='XAF').map(c=>{const x=p.prices[c]||{};return `<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><b style="width:56px">${c==='XOF'?'FCFA':c}</b><input id="tf-${p.id}-${c}" type="number" inputmode="decimal" min="0" step="any" value="${x.price}" style="flex:1"><span class="st ${x.fixed?'s-paid':'s-pend'}">${x.fixed?'fixe':'converti'}</span><button class="pill" onclick="ownSave('${p.id}','${c}')">✔</button></div>`}).join('')}</div>`).join('')}`);
  $('sheet').scrollTop=y;
}
async function ownSave(p,c){
  const v=parseFloat($('tf-'+p+'-'+c).value);
  if(isNaN(v)||v<0)return toast('Prix invalide');
  try{await rpc('owner_set_price',{p_pass:p,p_currency:c,p_price:v});toast('Prix enregistré');ownTariffs(true)}catch(e){toast(e.message||'Erreur')}
}
async function ownActs(){
  try{LST=await rpc('owner_activations')}catch(e){return toast(e.message||'Erreur')}
  openSheet(`${X}<h2>Activations</h2><p class="sub">Activez un pass seulement après avoir reçu le paiement correspondant.</p>
  ${LST.length?LST.map(a=>`<div class="box"><b>${esc(a.title)}</b><div class="sub">${esc(a.assoc_name)} · ${a.deposits} dépôt${a.deposits>1?'s':''}</div>
  <div style="margin:6px 0">${esc(a.pass_label||'')} : <b>${CFG.formatAmount(a.price,curCode(a.currency))}</b></div>
  <span class="st ${a.locked?'s-due':'s-pend'}">${a.expired?'Pass expiré':a.locked?'En attente d’activation':'Gratuit en cours ('+a.deposits+'/5)'}</span>
  <button class="btn${a.locked?'':' alt'}" onclick="ownAct('${a.id}')">Activer le pass</button></div>`).join(''):'<div class="empty">Aucune collecte en attente.</div>'}`);
}
async function ownAct(id){
  const a=LST.find(x=>x.id===id);if(!a)return;
  if(!confirm('Avez-vous bien reçu le paiement de '+CFG.formatAmount(a.price,curCode(a.currency))+' pour « '+a.title+' » ?\n\nLe pass démarrera maintenant.'))return;
  try{await rpc('owner_activate',{p_collection:id});toast('Pass activé');ownActs()}catch(e){toast(e.message||'Erreur')}
}
Object.assign(window,{ownTariffs,ownSave,ownActs,ownAct});

const R2=window.render;
async function injectOwner(){
  const box=document.querySelector('#app .pills');if(!box||box.dataset.own)return;box.dataset.own='1';
  if(OWN===null){try{OWN=await rpc('is_owner')}catch(e){OWN=false}}
  if(!OWN)return;
  let n=0;try{n=(await rpc('owner_activations')).filter(x=>x.locked).length}catch(e){}
  const a=document.createElement('button'),t=document.createElement('button');
  a.className=t.className='pill';a.textContent='🛠️ Activations'+(n?' ('+n+')':'');a.onclick=ownActs;t.textContent='💲 Tarifs';t.onclick=()=>ownTariffs();
  box.insertBefore(t,box.firstChild);box.insertBefore(a,box.firstChild);
}
window.render=function(){R2.apply(this,arguments);injectOwner()};
})();
