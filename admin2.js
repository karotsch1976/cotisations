function receiptSheet(mid,pid,fresh){
  const m=S.members.find(x=>x.id===mid),p=S.pays.find(x=>x.id===pid),a=S.assoc;
  const url=here()+'#r='+p.public_token,first=m.full_name.split(' ')[0];
  const msg=`Bonjour ${first}, nous confirmons la réception de votre cotisation : ${fmt(p.amount)}, payée par ${p.method} le ${dfr(p.paid_at)}. Reçu n° ${p.receipt_no}.\nVotre reçu : ${url}\nMerci !`;
  openSheet(`${X}<h2>${fresh?'Paiement enregistré':'Reçu de cotisation'}</h2>
  ${dupWarn(p)}
  ${a.logo_url?`<img class="logo" style="display:block;margin:10px auto 0" src="${esc(a.logo_url)}" alt="">`:''}
  <div class="rc"><span class="sub">Reçu n°</span><b>${esc(p.receipt_no||'—')}</b><div>${esc(m.full_name)}</div><div>${fmt(p.amount)} · ${esc(p.method)}</div><div class="sub">${esc(dfr(p.paid_at))} · réf. ${esc(p.reference||'—')}</div></div>
  ${p.proof_path?`<p class="sub" style="margin-top:14px">Preuve du dépôt</p><img class="proof" data-proof="${esc(p.proof_path)}" alt="Preuve du dépôt">`:''}
  <p class="sub" style="margin-top:14px">Message pour ${esc(first)} (avec le lien du reçu, qui affiche le logo et l’image de l’activité) :</p><div class="msg">${esc(msg)}</div>
  ${msgBtns(m,msg,'Envoyer le reçu par WhatsApp')}<button class="btn alt" onclick="memberSheet('${m.id}')">Retour à la fiche</button>`);
  fillProofs();
}
function addSheet(){
  openSheet(`${X}<h2>Nouvel adhérent</h2>
  <label for="nm">Nom complet (prénom d’abord)</label><input id="nm" autocomplete="off">
  ${phoneField('ph','Téléphone principal (de préférence avec WhatsApp)')}
  ${phoneField('ph2','Second numéro (facultatif)')}
  <p class="sub">Choisissez le pays : l’indicatif est ajouté automatiquement.</p>
  <label for="ct">Catégorie (facultatif)</label><select id="ct"><option value="">—</option>${CATS.map(c=>`<option>${c}</option>`).join('')}</select>
  ${S.assoc.type!=='religieuse'?'<label for="pt">Nombre de parts (5 au maximum)</label><select id="pt">'+[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')+'</select>':''}
  <label for="du">Montant total attendu (${cs()}), facultatif : laissez 0 si le montant est libre</label><input id="du" type="number" inputmode="numeric" value="0">
  <label style="display:flex;gap:8px;align-items:flex-start;color:var(--ink)"><input type="checkbox" id="cs"> L’adhérent accepte que son nom et son numéro soient enregistrés pour le suivi des cotisations.</label>
  <p class="sub err" id="ad-err"></p><button class="btn" onclick="saveMember()">Ajouter l’adhérent</button>`);
}
async function saveMember(){
  const n=$('nm').value.trim(),r1=readPhone('ph'),r2=readPhone('ph2'),err=$('ad-err');
  if(!n)return err.textContent='Saisissez le nom.';
  if(r1.empty||!r1.n)return err.textContent=r1.needCountry?'Choisissez le pays du numéro.':'Numéro principal invalide : vérifiez le pays et le numéro.';
  if(!r2.empty&&!r2.n)return err.textContent=r2.needCountry?'Choisissez le pays du second numéro.':'Le second numéro est invalide.';
  if(!$('cs').checked)return err.textContent='L’accord de l’adhérent est nécessaire.';
  const {error}=await sb.from('members').insert({association_id:S.assoc.id,full_name:n,phone:'+'+r1.n,phone2:r2.n?'+'+r2.n:null,category:$('ct').value||null,parts:$('pt')?(parseInt($('pt').value)||1):1,amount_due:parseInt($('du').value)||0,consent:true,consent_at:new Date().toISOString()});
  if(error)return err.textContent=error.message;
  await loadData();renderDyn();closeSheet();toast('Adhérent ajouté');
}

/* ----- Ouverture d'une période (jour, semaine ou mois) ----- */
function periodSheet(){
  const n=nextPeriod();
  openSheet(`${X}<h2>${S.period?'Reprise des versements':'Ouvrir les versements'}</h2><p class="sub">Vous ouvrez : <b>${esc(periodLabel(n))}</b>. Message pour prévenir les adhérents :</p>
  <div class="msg">${esc(openMsg(n))}</div>
  <p class="sub">${S.assoc.logo_url||S.assoc.activity_image_url?'Le lien du message ouvre une page qui affiche votre logo et l’image de l’activité.':'Astuce : ajoutez un logo et une image dans les Réglages, ils s’afficheront sur la page jointe au message.'}</p>
  <button class="btn" onclick="doOpenPeriod()">Confirmer</button><button class="btn alt" onclick="closeSheet()">Annuler</button>`);
}
async function doOpenPeriod(){
  const {data,error}=await sb.rpc('open_next_period',{p_assoc:S.assoc.id});
  if(error)return toast(error.message);
  S.period=data;renderDyn();
  const msg=openMsg(data);
  openSheet(`${X}<h2>Versements ouverts : ${esc(periodLabel(data))}</h2><p class="sub">Prévenez maintenant les adhérents :</p><div class="msg">${esc(msg)}</div>
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Partager sur WhatsApp</a>
  <a class="btn alt" href="sms:?&body=${encodeURIComponent(msg)}">Envoyer par SMS</a>`);
}
function histSheet(q){
  q=(q||'').toLowerCase();
  const name=id=>{const m=S.members.find(x=>x.id===id);return m?m.full_name:'—'};
  const all=S.pays.filter(p=>p.status==='validated'),sel=all.filter(p=>!q||name(p.member_id).toLowerCase().includes(q)||(p.receipt_no||'').toLowerCase().includes(q));
  const g={};sel.forEach(p=>{const k=p.paid_at.slice(0,7);(g[k]=g[k]||[]).push(p)});
  const keys=Object.keys(g).sort().reverse();
  openSheet(`${X}<h2>Historique des versements</h2>
  <input id="hq" type="search" placeholder="Chercher un nom ou un n° de reçu (2026-…)" value="${esc(q)}" onchange="histSheet(this.value)">
  <div class="box"><span class="sub">Total ${q?'de la recherche':'général'}</span><br><b style="font-size:22px">${fmt(sel.reduce((a,p)=>a+p.amount,0))}</b><br><span class="sub">${sel.length} versement${sel.length>1?'s':''}</span></div>
  ${keys.length?keys.map(k=>{const L=g[k],[y,m]=k.split('-');return `<details class="box"${q?' open':''}><summary style="cursor:pointer"><b>${MON[+m-1]} ${y}</b> : ${fmt(L.reduce((a,p)=>a+p.amount,0))} <span class="sub">(${L.length})</span></summary>${L.map(p=>`<div class="pay"><span>${esc(name(p.member_id))}<br><span class="sub">${esc(dfr(p.paid_at))} · ${esc(p.method)} · reçu ${esc(p.receipt_no||'')}</span></span><b>${fmt(p.amount)}</b></div>`).join('')}</details>`}).join(''):'<div class="empty">Aucun versement trouvé.</div>'}`);
}

/* ----- Administrateurs ----- */
async function adminsSheet(){
  const {data,error}=await sb.from('admins').select('*').eq('association_id',S.assoc.id).order('created_at');
  if(error)return toast(error.message);
  const me=S.adm.id,txt=r=>r==='gestion'?'Peut gérer':'Consultation seulement';
  openSheet(`${X}<h2>Administrateurs</h2><p class="sub">${data.length} sur 4 places utilisées. « Peut gérer » : enregistre et valide les paiements. « Consultation » : voit sans modifier.</p>
  <button class="btn alt" onclick="profileView()">✏️ Modifier mon profil</button>
  ${data.map(a=>`<div class="box"><div style="display:flex;gap:12px;align-items:center">${a.face_photo_url?`<img src="${esc(a.face_photo_url)}" alt="" style="width:52px;height:52px;border-radius:50%;object-fit:cover">`:''}<div><b>${esc(a.display_name||a.name)}</b>${a.id===me?' <span class="sub">(vous)</span>':''}<div class="sub">${esc(a.title||'Profil à compléter')}</div></div></div>
   ${canEdit()?`<select onchange="setRole('${a.id}',this.value)" style="margin-top:8px"><option value="gestion"${a.role==='gestion'?' selected':''}>Peut gérer</option><option value="lecture"${a.role==='lecture'?' selected':''}>Consultation seulement</option></select>${a.id!==me?`<button class="btn alt" onclick="removeAdmin('${a.id}')">Retirer</button>`:''}`:`<div class="sub">${txt(a.role)}</div>`}</div>`).join('')}
  ${canEdit()&&data.length<4?`<div class="box"><b>Ajouter un administrateur</b><p class="sub">La personne doit d’abord créer son compte sur ce site (« Créer un compte administrateur ») avec son e-mail. Saisissez ensuite le même e-mail ici.</p>
   <label for="ad-em">E-mail de la personne</label><input id="ad-em" type="email" autocomplete="off">
   <label for="ad-ro">Droits</label><select id="ad-ro"><option value="gestion">Peut gérer</option><option value="lecture">Consultation seulement</option></select>
   <p class="sub err" id="adm-err"></p><button class="btn" onclick="addAdmin()">Ajouter</button></div>`:(data.length>=4?'<p class="sub">Maximum de 4 administrateurs atteint.</p>':'')}`);
}
async function addAdmin(){
  const email=$('ad-em').value.trim();
  if(!email)return $('adm-err').textContent='Saisissez l’e-mail.';
  const {error}=await sb.rpc('add_admin_by_email',{p_assoc:S.assoc.id,p_email:email,p_role:$('ad-ro').value});
  if(error)return $('adm-err').textContent=error.message;
  toast('Administrateur ajouté');adminsSheet();
}
async function setRole(id,role){
  const {error}=await sb.from('admins').update({role}).eq('id',id);
  if(error)toast(error.message);else{toast('Droits modifiés');if(id===S.adm.id){S.adm.role=role;render()}}
  adminsSheet();
}
async function removeAdmin(id){
  if(!confirm('Retirer cet administrateur ?'))return;
  const {error}=await sb.from('admins').delete().eq('id',id);
  if(error)toast(error.message);else toast('Administrateur retiré');
  adminsSheet();
}
