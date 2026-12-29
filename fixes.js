/* Corrections v7.1 — chargé après admin3.js */
const amtLineFor=m=>{const n=(m&&m.parts)||1,a=S.assoc,u=a.amount_mode==='fixe'?a.fixed_amount:a.min_amount,lab=a.amount_mode==='fixe'?'Montant':'Montant minimum';
  return n>1?`${lab} : ${fmt(u*n)} (${n} parts × ${fmt(u)}).`:`${lab} : ${fmt(u)}.`};
function memberSheet(id){
  const m=S.members.find(x=>x.id===id),s=statusOf(m),paid=paidOf(m),rest=Math.max(m.amount_due-paid,0),a=S.assoc;
  const mine=S.pays.filter(p=>p.member_id===id&&p.status!=='refused');
  const first=m.full_name.split(' ')[0];
  let h=`${X}<h2>${esc(m.full_name)}</h2><p class="sub">${m.category?esc(m.category)+' · ':''}<span class="st s-${s}">${LAB[s]}</span></p>
  <div class="box">${[m.phone,m.phone2].filter(Boolean).map(p=>`<div class="pay"><span>${esc(show(p))}</span><span><a class="link" href="tel:+${norm(p)}">Appeler</a><a class="link" target="_blank" rel="noopener" href="${wa(p,'')}">WhatsApp</a><a class="link" href="sms:+${norm(p)}">SMS</a></span></div>`).join('')}</div>
  ${S.assoc.type==='religieuse'?'':kycBox(m)}${partsBox(m)}<div class="box"><b>${fmt(paid)}</b> validés${m.amount_due>0?' sur '+fmt(m.amount_due):''}
  ${mine.filter(p=>p.status==='validated').map(p=>`<div class="pay"><span>${esc(dfr(p.paid_at))} · ${esc(p.method)}<br><span class="sub">${fmt(p.amount)} · réf. ${esc(p.reference||'—')}</span></span><button class="link" onclick="receiptSheet('${m.id}','${p.id}')">Reçu et preuve</button></div>`).join('')}</div>`;
  mine.filter(p=>p.status==='pending').forEach(p=>{
    h+=`<div class="box" style="border-color:var(--orange)"><b>Cotisation à valider</b><p class="sub">${fmt(p.amount)} · ${esc(p.method)} · réf. ${esc(p.reference||'—')} · ${esc(dfr(p.paid_at))}</p>
    ${dupWarn(p)}
    ${p.proof_path?`<img class="proof" data-proof="${esc(p.proof_path)}" alt="Preuve envoyée par l’adhérent">`:'<p class="sub">Aucune preuve jointe.</p>'}
    ${canEdit()?`<button class="btn" onclick="validatePay('${p.id}')">Valider</button><button class="btn alt" onclick="refusePay('${p.id}')">Refuser</button>`:''}</div>`});
  if(!canEdit())h+='<div class="box">Vous êtes en consultation : seuls les administrateurs qui peuvent gérer enregistrent les paiements.</div>';
  else{
    const per=S.period?' ('+periodLabel(S.period)+')':'';
    const remind=`Bonjour ${first}, petit rappel : votre versement${per} n’a pas encore été reçu.${rest>0?' Il reste '+fmt(rest)+'.':''} ${amtLineFor(m)}${depLine()}${S.assoc.include_link_in_reminders===false?'':'\nPour cotiser et joindre votre preuve : '+link(m)}\nMerci de votre compréhension.`;
    h+=`<div class="box"><b>Enregistrer un paiement</b>
    <label for="pa-amt">Montant réellement versé (${cs()})</label><input id="pa-amt" type="number" inputmode="numeric" value="${a.amount_mode==='fixe'?reqOf(m):(rest>0?rest:reqOf(m))}">
    <label for="pa-mode">Mode de paiement</label>${methodSelect('pa-mode')}
    ${proofField('pa-file')}
    <label for="pa-ref">Référence de la transaction</label><input id="pa-ref" placeholder="ID du SMS de confirmation">
    <button class="btn" id="pa-btn" onclick="savePay('${m.id}')">Enregistrer et créer le reçu</button></div>
    ${s==='paid'?lastReceiptBtn(m):`<div class="box"><b>Rappel de versement</b><div class="msg" style="margin-top:8px">${esc(remind)}</div>${msgBtns(m,remind,'Relancer sur WhatsApp')}</div>`}`;
  }
  h+=`<div class="box"><b>Lien personnel</b><p class="sub">L’adhérent l’ouvre pour cotiser et joindre sa preuve.</p><p class="sub" style="word-break:break-all">${esc(link(m))}</p>
  <button class="btn alt" onclick="copyText('${m.id}')">Copier le lien</button>
  ${msgBtns(m,`Bonjour ${first}, voici votre lien personnel pour cotiser (${S.assoc.name}) : ${link(m)}`,'Envoyer le lien par WhatsApp')}</div>`;
  if(canEdit())h+=`<button class="btn red" onclick="delMember('${m.id}')">Supprimer cet adhérent</button>`;
  openSheet(h);fillProofs();
}
(function(){
  const rs=receiptSheet;
  receiptSheet=function(mid,pid,fresh){
    rs(mid,pid,fresh);
    const p=S.pays.find(x=>x.id===pid);if(!p||!p.public_token)return;
    const url=here()+'#r='+p.public_token;
    const back=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Retour à la fiche');if(!back)return;
    const o=document.createElement('button');o.className='btn alt';o.textContent='👁 Ouvrir le reçu';o.onclick=()=>window.open(url,'_blank');
    const c=document.createElement('button');c.className='btn alt';c.textContent='📋 Copier le lien seul';
    c.onclick=()=>{try{navigator.clipboard.writeText(url).then(()=>toast('Lien du reçu copié'),()=>toast('Copie impossible'))}catch(e){toast('Copie impossible')}};
    back.parentNode.insertBefore(o,back);back.parentNode.insertBefore(c,back);
  };
  const as=addSheet;
  addSheet=function(){
    as();
    if(S.assoc.type!=='religieuse'){const d=$('du');if(d){d.value=0;d.style.display='none';if(d.previousElementSibling)d.previousElementSibling.style.display='none';
      const n=document.createElement('p');n.className='sub';n.textContent='Pour une tontine ou une mutuelle, la cotisation à chaque tour = montant de l’association × nombre de parts.';d.parentNode.insertBefore(n,d)}}
  };
  const ss=settingsSheet;
  settingsSheet=function(){
    ss();
    const cu=$('s-cu');if(cu&&S.pays.length){cu.disabled=true;
      const n=document.createElement('p');n.className='sub';n.textContent='🔒 La devise ne peut plus être changée : des paiements sont déjà enregistrés (les montants ne seraient pas convertis).';cu.parentNode.insertBefore(n,cu.nextSibling)}
  };
  const sv=saveSettings;
  saveSettings=async function(){
    const cu=$('s-cu');
    if(S.pays.length&&cu&&curCode(cu.value)!==curCode(S.assoc.currency)){return toast('Devise non modifiable : des paiements existent.')}
    return sv();
  };
})();
