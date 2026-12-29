/* ====== ADHÉRENT (lien personnel) ====== */
async function viewMember(token){
  const {data,error}=await sb.rpc('member_get',{p_token:token});
  if(error||!data)return page('<div class="top"><h1>Lien invalide</h1><p class="sub">Demandez un nouveau lien à votre association.</p></div>');
  setCur(data.association.currency);
  const a=data.association,m=data.member,paid=data.paid,rest=Math.max(m.amount_due-paid,0),first=m.name.split(' ')[0],fixed=a.amount_mode==='fixe',req=data.required||((fixed?a.fixed_amount:a.min_amount)*(data.parts||1));
  page(`${brand(a)}${banner(a)}
  <div class="box"><b>Bonjour ${esc(first)}</b><br>Versements validés : ${fmt(paid)}${m.amount_due>0?' sur '+fmt(m.amount_due):''}</div>
  ${(data.parts||1)>1?`<div class="box">Vous avez <b>${data.parts} parts</b> : cotisation à chaque tour = <b>${fmt(req)}</b>.</div>`:''}
  ${data.open_period?`<div class="box">Versements ouverts : <b>${esc(periodLabel(data.open_period))}</b></div>`:''}
  ${depBox(a)}
  ${teamBox(data.team)}
  ${data.kyc_required?kycForm(token,data.association_id):data.pending?'<div class="box"><b>Cotisation envoyée</b> : elle est en attente de validation par l’administrateur. Vous recevrez votre reçu.</div>':
   `<div class="box"><b>Cotisation</b><p class="sub">${fixed?'Le montant est fixé par votre association. Joignez la preuve de paiement.':'Indiquez le montant que vous avez réellement versé et joignez la preuve de paiement.'}</p>
    <label for="m-amt">${fixed?'Montant à verser ('+cs()+')':'Montant réellement versé ('+cs()+', minimum '+fmt(req)+')'}</label><input id="m-amt" type="number" inputmode="numeric" value="${fixed?req:(rest>0?rest:req)}" ${fixed?'readonly':''}>
    <label for="m-mode">Comment avez-vous envoyé l’argent ?</label>${methodSelect('m-mode')}
    ${proofField('m-file')}
    <label for="m-ref">Référence de la transaction</label><input id="m-ref" placeholder="ID du SMS de confirmation">
    <p class="sub err" id="m-err"></p><button class="btn" id="m-btn" onclick="doDeclare('${esc(token)}','${esc(data.association_id)}',${fixed},${req})">Envoyer ma cotisation</button></div>`}
  ${data.payments.filter(p=>p.status==='validated').length?`<div class="box"><b>Mes versements</b>${data.payments.filter(p=>p.status==='validated').map(p=>`<div class="pay"><span>${esc(dfr(p.date))} · ${esc(p.method)}<br><span class="sub">Reçu ${esc(p.receipt_no||'')}</span></span><a class="link" href="${esc(here()+'#r='+p.token)}">Voir le reçu</a><b>${fmt(p.amount)}</b></div>`).join('')}</div>`:''}
  <p class="sub" style="text-align:center;margin-top:16px">Pour voir les versements de l’association, demandez le lien de transparence à votre administrateur.</p>`);
}
function kycForm(token,assocId){return `<div class="box"><b>Étape 1 : vérification d’identité</b><p class="sub">Obligatoire avant votre première cotisation. Ces photos ne sont visibles que par les administrateurs de l’association.</p></div>
${camField('k-id','1. Photo de votre pièce d’identité','environment')}
${camField('k-face','2. Photo de votre visage','user')}
<div class="box"><label style="display:flex;gap:8px;align-items:flex-start;color:var(--ink);margin:0"><input type="checkbox" id="k-cs"> J’accepte que ma pièce d’identité et ma photo soient conservées par l’association pour vérifier mon identité, et vues uniquement par ses administrateurs.</label>
<p class="sub err" id="k-err"></p><button class="btn" id="k-btn" onclick="doKyc('${esc(token)}','${esc(assocId)}')">Envoyer mon dossier</button></div>`}
async function doKyc(token,assocId){
  const err=$('k-err');
  if(!CAP['k-id'])return err.textContent='Prenez la photo de votre pièce d’identité.';
  if(!CAP['k-face'])return err.textContent='Prenez la photo de votre visage.';
  if(!$('k-cs').checked)return err.textContent='Votre accord est nécessaire.';
  const btn=$('k-btn');btn.disabled=true;btn.textContent='Envoi…';
  try{
    const p1=await uploadBlob('identity',assocId,token+'-id',CAP['k-id']),p2=await uploadBlob('identity',assocId,token+'-face',CAP['k-face']);
    const {error}=await sb.rpc('member_submit_kyc',{p_token:token,p_id:p1,p_face:p2});
    if(error)throw error;
    delete CAP['k-id'];delete CAP['k-face'];toast('Dossier envoyé');viewMember(token);
  }catch(e){err.textContent=e.message||'Erreur';btn.disabled=false;btn.textContent='Envoyer mon dossier'}
}
async function doDeclare(token,assocId,fixed,ref){
  const amt=parseInt($('m-amt').value)||0,err=$('m-err'),file=$('m-file').files[0];
  if(amt<=0)return err.textContent='Saisissez un montant supérieur à 0.';
  if(fixed&&amt!==ref)return err.textContent='Le montant à verser est de '+fmt(ref);
  if(!fixed&&amt<ref)return err.textContent='Montant minimum : '+fmt(ref);
  if(!file)return err.textContent='Joignez la preuve de paiement (photo ou capture).';
  if($('m-mode').value==='__more')return err.textContent='Choisissez comment vous avez envoyé l’argent.';
  const btn=$('m-btn');btn.disabled=true;btn.textContent='Envoi…';
  try{
    const hf=await hashFile(file);
    const proof=await uploadProof(file,assocId,token);
    const {error}=await sb.rpc('member_declare',{p_token:token,p_amount:amt,p_method:$('m-mode').value,p_reference:$('m-ref').value.trim()||null,p_proof_path:proof,p_sha:hf.sha,p_phash:hf.phash});
    if(error)throw error;
    toast('Cotisation envoyée');viewMember(token);
  }catch(e){err.textContent=e.message||'Erreur';btn.disabled=false;btn.textContent='Envoyer ma cotisation'}
}

/* ====== PAGES PUBLIQUES : reçu, annonce, transparence ====== */
async function viewReceipt(token){
  const {data,error}=await sb.rpc('receipt_get',{p_token:token});
  if(error||!data)return page('<div class="top"><h1>Reçu introuvable</h1></div>');
  setCur(data.association.currency);
  page(`${brand(data.association)}${banner(data.association)}
  <div class="rc"><span class="sub">Reçu de cotisation n°</span><b>${esc(data.receipt_no)}</b><div>${esc(data.member)}</div><div>${fmt(data.amount)} · ${esc(data.method)}</div><div class="sub">${esc(dfr(data.date))} · réf. ${esc(data.reference||'—')}</div></div>
  <p class="sub" style="text-align:center;margin-top:12px">Merci pour votre soutien.</p>`);
}
async function viewAnnounce(slug){
  const {data:a,error}=await sb.rpc('announce_get',{p_slug:slug});
  if(error||!a)return page('<div class="top"><h1>Page introuvable</h1></div>');
  setCur(a.currency);
  page(`${brand(a)}${banner(a)}
  ${a.open_period?`<div class="box">Versements ouverts : <b>${esc(periodLabel(a.open_period))}</b></div>`:''}
  <div class="box">${a.amount_mode==='fixe'?'Montant à verser : <b>'+fmt(a.fixed_amount)+'</b>':'Montant libre, minimum <b>'+fmt(a.min_amount)+'</b>'}<br><span class="sub">La preuve de paiement est obligatoire.</span></div>
  ${depBox(a)}
  ${teamBox(a.team)}
  <p class="sub" style="text-align:center;margin-top:16px">Pour cotiser, ouvrez votre lien personnel reçu par WhatsApp.</p>`);
}
async function viewTransp(slug){
  const {data,error}=await sb.rpc('public_transparency',{p_slug:slug});
  if(error||!data)return page('<div class="top"><h1>Page introuvable</h1></div>');
  const rows=data.rows||[];
  setCur(data.currency);
  const txt='Récapitulatif des versements — '+data.name+'\n'+rows.map((r,i)=>`${i+1}. ${dfr(r.date)} : ${fmt(r.amount)}${r.name?' ('+r.name+')':''}`).join('\n')+'\nTOTAL GÉNÉRAL : '+fmt(data.total);
  page(`<div class="top"><h1>${esc(data.name)}</h1><p class="sub">Transparence des versements</p></div>
  ${rows.length?`<div class="box" style="overflow-x:auto"><table><tr><th>N°</th><th>Date</th>${data.show_names?'<th>Nom</th>':''}<th>Montant</th></tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${dfr(r.date)}</td>${data.show_names?`<td>${esc(r.name||'')}</td>`:''}<td>${fmt(r.amount)}</td></tr>`).join('')}</table></div>`:'<div class="empty">Aucun versement pour le moment.</div>'}
  <div class="box"><span class="sub">Total général</span><br><b style="font-size:24px">${fmt(data.total)}</b></div>
  ${drawsBox(data.draws)}
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Partager sur WhatsApp</a>`);
}

if(sb)route();
