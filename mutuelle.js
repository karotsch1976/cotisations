/* ====== Mutuelle : avances et remboursements (bureau) + reçus publics ====== */
(function(){
const rpc=async(n,a)=>{const {data,error}=await sb.rpc(n,a||{});if(error)throw error;return data};
const d10=s=>String(s||'').slice(0,10);
const today=()=>new Date().toISOString().slice(0,10);
const st=document.createElement('style');
st.textContent='.mu-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.mu-g>div{background:var(--card,#16241c);border:1px solid var(--line);border-radius:14px;padding:10px 12px}.mu-g b{display:block;font-size:17px;margin-top:2px}.mu-ck{display:flex;gap:10px;align-items:center;color:var(--ink);margin:12px 0 0}.mu-ck input{width:auto}';
document.head.appendChild(st);
let MU={rows:[],need:1,c:{},set:{}};
const LBL={pending:['À décider','s-pend'],approved:['À verser','s-pend'],granted:['En cours','s-pend'],repaid:['Soldée','s-paid'],rejected:['Refusée','s-due']};
const badge=r=>{const l=LBL[r.status]||['','s-pend'];return `<span class="st ${l[1]}">${l[0]}</span>`};
const recUrl=t=>here()+'#o='+t;
async function muLoad(){
  const a=S.assoc.id;
  const [l,c,s]=await Promise.all([rpc('advance_list',{p_assoc:a}),rpc('mutuelle_counters',{p_assoc:a}),rpc('mutuelle_settings_get',{p_assoc:a})]);
  MU={rows:l.rows||[],need:l.need||1,c:c||{},set:s||{}};
}
const cnt=(t,v,w)=>`<div${w?' style="grid-column:1/-1"':''}><span class="sub">${t}</span><b>${fmt(v||0)}</b></div>`;
const item=r=>`<button class="item" onclick="muOpen('${r.id}')"><span class="av">${esc((r.member||'?').charAt(0).toUpperCase())}</span><span class="grow"><div class="nm">${esc(r.member)}</div><div class="meta">${fmt(r.amount)} · avant le ${esc(dfr(d10(r.due_date)))}${r.status==='granted'?' · reste '+fmt(r.amount-r.repaid):''}</div><div style="margin-top:6px">${badge(r)}</div></span></button>`;
async function muList(){
  try{setCur(S.assoc.currency);await muLoad()}catch(e){return toast(e.message||'Erreur')}
  const g=a=>MU.rows.filter(r=>a.includes(r.status));
  const sec=(t,rows)=>rows.length?`<h3 style="margin:16px 0 6px">${t} (${rows.length})</h3>${rows.map(item).join('')}`:'';
  openSheet(`${X}<h2>Avances & remboursements</h2><p class="sub">Les demandes sont confidentielles : seul le bureau les voit.</p>
  <div class="mu-g">${cnt('Solde en caisse',MU.c.caisse,1)}${cnt('Cotisations encaissées',MU.c.cotisations)}${cnt('Avances accordées',MU.c.avances)}${cnt('Total remboursé',MU.c.rembourse)}${cnt('Reste à rembourser',MU.c.reste)}</div>
  ${canEdit()?'<button class="btn" onclick="muNew()">+ Nouvelle avance</button><button class="btn alt" onclick="muSettings()">⚙ Règles de la mutuelle</button>':''}
  ${sec('À décider',g(['pending']))}${sec('À verser',g(['approved']))}${sec('En cours',g(['granted']))}${sec('Soldées',g(['repaid']))}${sec('Refusées',g(['rejected']))}
  ${MU.rows.length?'':'<div class="empty">Aucune avance pour le moment.</div>'}`);
}
function muNew(){
  setCur(S.assoc.currency);
  const ms=[...S.members].sort((a,b)=>a.full_name.localeCompare(b.full_name));
  const d=new Date();d.setDate(d.getDate()+30);
  openSheet(`${X}<h2>Nouvelle avance</h2>
  <label for="mu-m">Membre</label><select id="mu-m">${ms.map(m=>`<option value="${m.id}">${esc(m.full_name)}</option>`).join('')}</select>
  <label for="mu-a">Montant (${cs()})</label><input id="mu-a" type="number" inputmode="numeric" min="1">
  <label for="mu-d">Date de remboursement convenue</label><input id="mu-d" type="date" value="${d.toISOString().slice(0,10)}">
  <label for="mu-n">Note confidentielle (facultatif)</label><textarea id="mu-n" rows="2" maxlength="300" ${TA}></textarea>
  <div class="box"><b>Lettre d’engagement signée</b><p class="sub">Photo de la lettre signée par le membre. Elle reste verrouillée jusqu’au remboursement complet, et elle est supprimée si la demande est refusée.</p>${fileField('mu-l','📎 Joindre la photo de la lettre')}</div>
  <p class="sub" id="mu-chk"></p><p class="sub err" id="mu-err"></p>
  <button class="btn" id="mu-b" onclick="muSend()">Envoyer au bureau pour décision</button>`);
  const chk=async()=>{
    const el=$('mu-chk');if(!el)return;const a=parseInt($('mu-a').value)||0;
    if(!a){el.textContent='';return}
    try{const r=await rpc('advance_check',{p_member:$('mu-m').value,p_amount:a});
      el.style.color=r.ok?'var(--green)':'var(--red)';
      el.textContent=r.ok?'✔ Les conditions de la mutuelle sont remplies.':r.reasons.join(' ')}catch(e){el.textContent=''}
  };
  let t;const lazy=()=>{clearTimeout(t);t=setTimeout(chk,400)};
  $('mu-m').onchange=chk;$('mu-a').oninput=lazy;
}
async function muSend(){
  const err=$('mu-err'),b=$('mu-b'),f=$('mu-l').files[0],a=parseInt($('mu-a').value)||0;
  err.textContent='';
  if(a<=0)return err.textContent='Indiquez le montant.';
  if(!$('mu-d').value)return err.textContent='Indiquez la date de remboursement.';
  if(!f)return err.textContent='Ajoutez la photo de la lettre d’engagement signée.';
  b.disabled=true;b.textContent='Envoi…';
  try{
    const h=await hashFile(f),path=await uploadProof(f,S.assoc.id,'lettre');
    const v=await rpc('advance_request',{p_member:$('mu-m').value,p_amount:a,p_due:$('mu-d').value,p_note:$('mu-n').value.trim(),p_letter:path,p_sha:h.sha});
    toast('Demande envoyée au bureau');await muLoad();muOpen(v.id,true);
  }catch(e){err.textContent=e.message||'Erreur';b.disabled=false;b.textContent='Envoyer au bureau pour décision'}
}
const recMsg=(r,no,amt,tok,kind)=>{const m=S.members.find(x=>x.id===r.member_id)||{};
  return 'Bonjour '+String(r.member||'').split(' ')[0]+', voici votre reçu n° '+no+' ('+fmt(amt)+') '+kind+' « '+S.assoc.name+' ». Vous pouvez le consulter ici : '+recUrl(tok)};
const recBtns=(r,no,amt,tok,kind)=>{const m=S.members.find(x=>x.id===r.member_id)||{};
  return `<button class="link" onclick="colCopy('${esc(recUrl(tok))}')">Copier le lien</button> · <a class="link" target="_blank" rel="noopener" href="${esc(wa(m.phone||'',recMsg(r,no,amt,tok,kind)))}">Envoyer sur WhatsApp</a>`};
async function muOpen(id,skip){
  setCur(S.assoc.currency);
  if(!skip){try{await muLoad()}catch(e){return toast(e.message||'Erreur')}}
  const r=MU.rows.find(x=>x.id===id);if(!r)return muList();
  const left=r.amount-r.repaid,my=S.adm&&(S.adm.display_name||S.adm.name);
  const voted=r.votes.some(v=>v.admin===my),ok=r.votes.filter(v=>v.decision==='approve').length;
  let h=`${X}<h2>${esc(r.member)}</h2><p class="sub">${badge(r)} · avance de <b>${fmt(r.amount)}</b> · à rembourser avant le ${esc(dfr(d10(r.due_date)))}</p>`;
  if(r.note)h+=`<div class="box"><span class="sub">Note confidentielle</span><p style="margin:4px 0 0;white-space:pre-wrap">${esc(r.note)}</p></div>`;
  if(r.letter_path)h+=`<details class="box"><summary><b>Lettre d’engagement (photo)</b></summary><img data-proof="${esc(r.letter_path)}" alt="" style="width:100%;border-radius:12px;margin-top:8px"></details>`;
  if(r.status==='pending'||r.status==='approved'||r.status==='rejected'){
    h+=`<div class="box"><b>Décision du bureau (${ok}/${MU.need})</b>${r.votes.length?r.votes.map(v=>`<div class="sub">${v.decision==='approve'?'✅':'❌'} ${esc(v.admin)}${v.reason?' : '+esc(v.reason):''}</div>`).join(''):'<p class="sub">Aucun vote pour le moment. Tout le bureau doit approuver.</p>'}
    ${r.status==='pending'&&canEdit()&&!voted?`<button class="btn" onclick="muVote('${r.id}',true)">✅ J’approuve</button><button class="btn red" onclick="muVote('${r.id}',false)">❌ Je refuse</button>`:''}
    ${r.status==='rejected'&&r.reject_reason?`<p class="sub">Motif : ${esc(r.reject_reason)}</p>`:''}</div>`;
  }
  if(r.status==='approved'&&canEdit())h+=`<div class="box"><b>Verser l’avance</b><p class="sub">Tout le bureau a approuvé. Après avoir remis l’argent au membre, enregistrez-le ici : le reçu d’avance sera créé.</p>
    <label for="mu-gm">Moyen utilisé</label>${methodSelect('mu-gm')}<label for="mu-gr">Référence (facultatif)</label><input id="mu-gr" maxlength="60">${proofField('mu-gp')}
    <p class="sub err" id="mu-err"></p><button class="btn" id="mu-b" onclick="muGrant('${r.id}')">Enregistrer le versement de l’avance</button></div>`;
  if(r.status==='granted'||r.status==='repaid'){
    h+=`<div class="box"><span class="sub">Reçu d’avance n° ${esc(r.receipt_no)}</span><br>${recBtns(r,r.receipt_no,r.amount,r.token,'pour l’avance accordée par')}</div>
    <div class="box"><b>Remboursé ${fmt(r.repaid)} sur ${fmt(r.amount)}</b><div class="bar" style="margin:8px 0"><i style="width:${Math.min(100,Math.round(r.repaid*100/r.amount))}%"></i></div>
    ${r.repayments.map(p=>`<div class="pay"><span><b>${fmt(p.amount)}</b> · ${esc(dfr(d10(p.date)))}<br><span class="sub">Reçu ${esc(p.receipt_no)} · ${esc(p.method)}</span></span><span style="text-align:right">${recBtns(r,p.receipt_no,p.amount,p.token,'de remboursement pour')}</span></div>`).join('')}</div>`;
  }
  if(r.status==='granted'&&canEdit())h+=`<div class="box"><b>Enregistrer un remboursement</b><label for="mu-ra">Montant (${cs()}), reste ${fmt(left)}</label><input id="mu-ra" type="number" inputmode="numeric" min="1" max="${left}" value="${left}">
    <label for="mu-rm">Moyen utilisé</label>${methodSelect('mu-rm')}<label for="mu-rd">Date du versement</label><input id="mu-rd" type="date" value="${today()}"><label for="mu-rr">Référence (facultatif)</label><input id="mu-rr" maxlength="60">${proofField('mu-rp')}
    <p class="sub err" id="mu-err"></p><button class="btn" id="mu-b" onclick="muRepay('${r.id}')">Enregistrer le remboursement</button></div>`;
  openSheet(h);fillProofs();
}
async function muVote(id,yes){
  let why=null;
  if(yes){if(!confirm('Approuver cette avance ?'))return}
  else{why=prompt('Motif du refus (facultatif)');if(why===null)return}
  try{
    const r=await rpc('advance_decide',{p_advance:id,p_approve:yes,p_reason:why||null});
    if(r&&r.letter_to_delete){try{await sb.storage.from('proofs').remove([r.letter_to_delete])}catch(e){}}
    toast(r.status==='rejected'?'Demande refusée':r.status==='approved'?'Tout le bureau a approuvé':'Vote enregistré');
    await muLoad();muOpen(id,true);
  }catch(e){toast(e.message||'Erreur')}
}
const meth=id=>{const v=$(id).value;return v==='__more'?'Autre':v};
async function muGrant(id){
  const err=$('mu-err'),b=$('mu-b');err.textContent='';b.disabled=true;
  try{
    const f=$('mu-gp').files[0],p=f?await uploadProof(f,S.assoc.id,'octroi'):null;
    const r=await rpc('advance_grant',{p_advance:id,p_method:meth('mu-gm'),p_reference:$('mu-gr').value.trim()||null,p_proof:p});
    toast('Reçu '+r.receipt_no+' créé');await muLoad();muOpen(id,true);
  }catch(e){err.textContent=e.message||'Erreur';b.disabled=false}
}
async function muRepay(id){
  const err=$('mu-err'),b=$('mu-b'),a=parseInt($('mu-ra').value)||0;err.textContent='';
  if(a<=0)return err.textContent='Indiquez le montant.';
  b.disabled=true;
  try{
    const f=$('mu-rp').files[0],p=f?await uploadProof(f,S.assoc.id,'remb'):null;
    const r=await rpc('advance_repay',{p_advance:id,p_amount:a,p_method:meth('mu-rm'),p_reference:$('mu-rr').value.trim()||null,p_paid:$('mu-rd').value||null,p_proof:p});
    toast('Reçu '+r.receipt_no+' créé');await muLoad();muOpen(id,true);
  }catch(e){err.textContent=e.message||'Erreur';b.disabled=false}
}
function muSettings(){
  const s=MU.set||{};
  openSheet(`${X}<h2>Règles de la mutuelle</h2><p class="sub">Ces règles s’appliquent à chaque demande d’avance.</p>
  <label for="ms-p">Plafond d’une avance (${cs()}), vide = aucun plafond</label><input id="ms-p" type="number" inputmode="numeric" min="0" value="${s.max_advance||''}">
  <label class="mu-ck"><input type="checkbox" id="ms-u"${s.require_up_to_date!==false?' checked':''}> Le membre doit être à jour de ses cotisations</label>
  <label class="mu-ck"><input type="checkbox" id="ms-s"${s.single_active!==false?' checked':''}> Une seule avance active à la fois</label>
  <label class="mu-ck"><input type="checkbox" id="ms-c"${s.block_over_cash?' checked':''}> Refuser une avance supérieure au solde en caisse</label>
  <label for="ms-m">Ancienneté minimale (mois), 0 = aucune</label><input id="ms-m" type="number" inputmode="numeric" min="0" value="${s.min_seniority_months==null?3:s.min_seniority_months}">
  <p class="sub">Toujours obligatoires : la lettre d’engagement signée et l’accord de tout le bureau.</p>
  <p class="sub err" id="ms-err"></p><button class="btn" onclick="muSave()">Enregistrer</button>`);
}
async function muSave(){
  try{
    await rpc('mutuelle_settings_save',{p_assoc:S.assoc.id,p_max:parseInt($('ms-p').value)||0,p_uptodate:$('ms-u').checked,p_single:$('ms-s').checked,p_months:parseInt($('ms-m').value)||0,p_cash:$('ms-c').checked});
    toast('Règles enregistrées');muList();
  }catch(e){$('ms-err').textContent=e.message||'Erreur'}
}
Object.assign(window,{muList,muNew,muSend,muOpen,muVote,muGrant,muRepay,muSettings,muSave});

/* bouton sur l'accueil (associations de type Mutuelle) */
const R1=window.render;
async function inject(){
  const old=document.getElementById('mu-row');if(old)old.remove();
  if(!S.assoc||S.assoc.type!=='mutuelle')return;
  const box=document.querySelector('#app .pills');if(!box)return;
  const row=document.createElement('div');row.id='mu-row';row.style.margin='8px 0';
  const b=document.createElement('button');b.className='btn';b.textContent='💸 Avances & remboursements';b.onclick=muList;row.appendChild(b);
  (document.getElementById('h-more')||box).after(row);
  try{const [l,c]=await Promise.all([rpc('advance_list',{p_assoc:S.assoc.id}),rpc('mutuelle_counters',{p_assoc:S.assoc.id})]);const n=(l.rows||[]).filter(x=>x.status==='pending'||x.status==='approved').length;
    if(n)b.textContent='💸 Avances & remboursements ('+n+')';
    setCur(S.assoc.currency);const k=document.createElement('div');k.className='sub';k.style.cssText='text-align:center;margin-top:6px';k.textContent='Solde en caisse : '+fmt(c.caisse||0);row.appendChild(k)}catch(e){}
}
if(R1)window.render=function(){R1.apply(this,arguments);try{inject()}catch(e){}};

/* reçu public d'une avance ou d'un remboursement : #o=jeton */
async function viewAdvReceipt(token){
  let d=null;try{d=await rpc('advance_receipt',{p_token:token})}catch(e){}
  if(!d)return page('<div class="top"><h1>Reçu introuvable</h1></div>');
  setCur(d.currency);
  const oc=d.kind==='octroi';
  page(`${brand({name:d.assoc,logo_url:d.logo,sub_title:''})}
  <div class="rc"><span class="sub">Reçu ${oc?'d’avance':'de remboursement'} n°</span><b>${esc(d.receipt_no)}</b><div>${esc(d.member)}</div><div>${fmt(d.amount)} · ${esc(d.method||'')}</div>
  <div class="sub">${esc(dfr(d10(d.date)))}${d.reference?' · réf. '+esc(d.reference):''}</div>
  <div class="sub">${oc?'À rembourser avant le '+esc(dfr(d10(d.due_date))):'Reste à rembourser : '+fmt(d.left||0)}</div></div>
  <p class="sub" style="text-align:center;margin-top:12px">Document confidentiel remis à l’intéressé.</p>`);
}
const R0=window.route;
if(R0){window.removeEventListener('hashchange',R0);
  window.route=function(){const h=location.hash;if(h.startsWith('#o='))return viewAdvReceipt(h.slice(3));return R0()};
  window.addEventListener('hashchange',window.route)}
})();
