/* ====== Cotiza : espace propriétaire, Abonnements ====== */
(function(){
const rpc=async(n,a)=>{const {data,error}=await sb.rpc(n,a||{});if(error)throw error;return data};
const LIM={essentiel:25,pro:60,mutuelle:300,grande:500},LAB={essentiel:'Essentiel',pro:'Tontine Pro',mutuelle:'Mutuelle',grande:'Mutuelle Grande',pass_cagnotte:'Pass Cagnotte'};
let OWN=null,D=[],F='all',Q='';
const fd=x=>x?new Date(x).toLocaleDateString('fr-FR'):'';
function info(a){
  const now=Date.now();
  if(a.plan==='pass_cagnotte')return{t:'Pass cagnotte',c:'s-pend',k:'pass'};
  if(a.vip)return{t:'VIP',c:'s-paid',k:'active'};
  if(a.status==='active'){const e=a.paid&&new Date(a.paid).getTime()<now;return e?{t:'Abonnement expiré le '+fd(a.paid),c:'s-due',k:'todo'}:{t:'Actif jusqu’au '+fd(a.paid),c:'s-paid',k:'active'}}
  if(a.status==='trial'){const e=a.trial&&new Date(a.trial).getTime()<now;return e?{t:'Essai terminé le '+fd(a.trial),c:'s-due',k:'todo'}:{t:'Essai jusqu’au '+fd(a.trial),c:'s-pend',k:'trial'}}
  return{t:'Expiré',c:'s-due',k:'todo'};
}
function row(a){
  const i=info(a),l=LIM[a.plan],over=l&&a.n>l;
  return `<div class="box"><b>${esc(a.name)}</b><div class="sub">${esc(a.type||'')} · ${esc(LAB[a.plan]||a.plan)} · <span${over?' class="err"':''}>${a.n} adhérent${a.n>1?'s':''}${l?' / '+l:''}</span></div>
  <div style="margin:6px 0"><span class="st ${i.c}">${esc(i.t)}</span></div>
  ${i.k==='pass'?'':`<button class="btn${i.k==='todo'?'':' alt'}" onclick="abAsk('${a.id}')">${a.status==='active'?'Renouveler / changer':'Activer un abonnement'}</button>`}</div>`;
}
function draw(){
  const q=Q.trim().toLowerCase();
  const L=D.filter(a=>(F==='all'||info(a).k===F)&&(!q||(a.name||'').toLowerCase().includes(q)));
  const el=document.getElementById('ab-list');if(el)el.innerHTML=L.length?L.map(row).join(''):'<div class="empty">Aucune association.</div>';
  document.querySelectorAll('#ab-f .pill').forEach(b=>b.style.opacity=b.dataset.f===F?'1':'.55');
}
async function abList(){
  try{D=await rpc('owner_subs')}catch(e){return toast(e.message||'Erreur')}
  openSheet(`${X}<h2>Abonnements</h2><p class="sub">Activez un abonnement seulement après avoir reçu et vérifié le paiement. « À traiter » : essais ou abonnements terminés.</p>
  <input id="ab-q" type="search" placeholder="Chercher une association" oninput="abQ(this.value)" value="${esc(Q)}">
  <div id="ab-f" class="pills" style="margin:10px 0">${[['all','Toutes'],['todo','À traiter'],['trial','Essai'],['active','Actives']].map(x=>`<button class="pill" data-f="${x[0]}" onclick="abF('${x[0]}')">${x[1]}</button>`).join('')}</div><div id="ab-list"></div>`);
  draw();
}
function abAsk(id){
  const a=D.find(x=>x.id===id);if(!a)return;
  const cur=LIM[a.plan]?a.plan:'pro';
  openSheet(`${X}<h2>Activer un abonnement</h2><div class="box"><b>${esc(a.name)}</b><div class="sub">${a.n} adhérent${a.n>1?'s':''} · forfait actuel : ${esc(LAB[a.plan]||a.plan)}</div><div class="sub">${esc(info(a).t)}</div></div>
  <label for="ab-p">Forfait payé</label><select id="ab-p">${Object.keys(LIM).map(k=>`<option value="${k}"${k===cur?' selected':''}>${LAB[k]} (${LIM[k]} adhérents)</option>`).join('')}</select>
  <label for="ab-m">Durée payée</label><select id="ab-m"><option value="12">1 an</option><option value="1">1 mois</option></select>
  <button class="btn" onclick="abGo('${id}')">Activer</button><button class="btn alt" onclick="abList()">← Retour</button>`);
}
async function abGo(id){
  const a=D.find(x=>x.id===id),p=$('ab-p').value,m=parseInt($('ab-m').value,10);if(!a)return;
  let msg='Avez-vous bien reçu le paiement de « '+LAB[p]+' » pour '+(m===12?'1 an':'1 mois')+' ?\n\nAssociation : '+a.name;
  if(a.n>LIM[p])msg+='\n\nAttention : elle a '+a.n+' adhérents, plus que la limite de ce forfait ('+LIM[p]+'). Elle ne pourra plus en ajouter.';
  if(!confirm(msg))return;
  try{await rpc('owner_sub_activate',{p_assoc:id,p_plan:p,p_months:m});toast('Abonnement activé');abList()}catch(e){toast(e.message||'Erreur')}
}
Object.assign(window,{abList,abAsk,abGo,abQ:v=>{Q=v;draw()},abF:f=>{F=f;draw()}});
const R2=window.render;
async function inject(){
  const box=document.querySelector('#app .pills');if(!box||box.dataset.abo)return;box.dataset.abo='1';
  if(OWN===null){try{OWN=await rpc('is_owner')}catch(e){OWN=false}}
  if(!OWN)return;
  const b=document.createElement('button');b.className='pill';b.textContent='📅 Abonnements';b.onclick=()=>{F='all';Q='';abList()};
  box.insertBefore(b,box.firstChild);
}
if(R2)window.render=function(){R2.apply(this,arguments);inject()};
})();
