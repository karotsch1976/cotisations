async function viewAdmin(){
  try{
    const {data:{session}}=await sb.auth.getSession();
    S.user=session?session.user:null;
    if(!S.user)return authView();
    const {data,error}=await sb.from('admins').select('*, associations(*)').eq('user_id',S.user.id).limit(1);
    if(error)throw error;
    if(!data.length)return createAssocView();
    S.adm=data[0];S.assoc=data[0].associations;setCur(S.assoc.currency);
    if(!S.adm.display_name||!S.adm.title||!S.adm.face_photo_url)return profileView();
    await loadData();render();
  }catch(e){fatal(e)}
}
async function loadData(){
  const a=S.assoc.id;
  const [m,p,o]=await Promise.all([
    sb.from('members').select('*').eq('association_id',a).order('created_at',{ascending:false}),
    sb.from('payments').select('*').eq('association_id',a).order('paid_at',{ascending:false}).order('created_at',{ascending:false}),
    sb.from('open_periods').select('*').eq('association_id',a).order('start_date',{ascending:false}).limit(1)]);
  for(const r of [m,p,o])if(r.error)throw r.error;
  S.members=m.data;S.pays=p.data;S.period=o.data[0]||null;
}
function authView(msg,mode){
  mode=mode||'login';
  page(`<div class="top"><h1>Cotisations</h1><p class="sub">Espace des administrateurs</p></div>
  <div class="box"><label for="em">Adresse e-mail</label><input id="em" type="email" autocomplete="email">
  <label for="pw">Mot de passe (6 caractères minimum)</label><input id="pw" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}">
  <p class="sub err" id="au-err">${esc(msg||'')}</p>
  <button class="btn" onclick="doAuth('${mode}')">${mode==='login'?'Se connecter':'Créer mon compte'}</button>
  <button class="btn alt" onclick="authView('','${mode==='login'?'signup':'login'}')">${mode==='login'?'Créer un compte administrateur':'J’ai déjà un compte'}</button></div>`);
}
async function doAuth(mode){
  const email=$('em').value.trim(),password=$('pw').value;
  if(!email||password.length<6)return $('au-err').textContent='E-mail et mot de passe (6 caractères minimum) requis.';
  $('au-err').textContent='…';
  const r=mode==='login'?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password,options:{emailRedirectTo:here()}});
  if(r.error)return $('au-err').textContent=r.error.message;
  if(!r.data.session)return authView('Compte créé. Ouvrez le lien reçu par e-mail pour le confirmer, puis connectez-vous.','login');
  viewAdmin();
}
async function logout(){await sb.auth.signOut();S={user:null,adm:null,assoc:null,members:[],pays:[],period:null,filter:'all',q:''};viewAdmin()}
function createAssocView(){
  page(`<div class="top"><h1>Créer votre association</h1><p class="sub">Une seule fois. Vous en serez l’administrateur.</p></div>
  <div class="box"><label for="an">Nom de l’association ou de la tontine</label><input id="an" autocomplete="off">
  <label for="at">Type d’activité</label><select id="at"><option value="religieuse">Cotisation & cagnotte</option><option value="tontine">Tontine</option><option value="mutuelle">Mutuelle & entraide</option></select>
  <label for="at-cu">Devise</label><select id="at-cu">${Object.keys(CFG.currencies).map(k=>`<option>${k}</option>`).join('')}</select>
  <p class="sub err" id="ca-err"></p>
  <button class="btn" onclick="doCreateAssoc()">Créer l’association</button>
  <button class="btn alt" onclick="logout()">Se déconnecter</button></div>`);
}
async function doCreateAssoc(){
  const name=$('an').value.trim();
  if(!name)return $('ca-err').textContent='Saisissez le nom.';
  const slug=slugify(name)+'-'+Math.random().toString(36).slice(2,6);
  const {error}=await sb.rpc('create_association',{p_name:name,p_slug:slug,p_type:$('at').value});
  if(error)return $('ca-err').textContent=error.message;
  await sb.from('associations').update({currency:$('at-cu').value}).eq('slug',slug);
  viewAdmin();
}

/* ----- Profil de l'administrateur (obligatoire) ----- */
const TITLES=['Président','Vice-président','Trésorier','Secrétaire','Commissaire aux comptes','Responsable'];
function profileView(){
  const a=S.adm,custom=a.title&&!TITLES.includes(a.title),done=a.display_name&&a.title&&a.face_photo_url;
  page(`<div class="top"><h1>Votre profil</h1><p class="sub">Obligatoire : les adhérents verront votre nom, votre fonction et votre photo.</p></div>
  <div class="box"><label for="pf-n">Votre nom (affiché aux adhérents)</label><input id="pf-n" value="${esc(a.display_name||'')}" autocomplete="name">
  <label for="pf-t">Votre fonction</label><select id="pf-t">${TITLES.map(t=>`<option${a.title===t?' selected':''}>${t}</option>`).join('')}<option value="__autre"${custom?' selected':''}>Autre fonction…</option></select>
  <input id="pf-o" placeholder="Précisez la fonction" style="margin-top:8px;${custom?'':'display:none'}" value="${custom?esc(a.title):''}"></div>
  ${a.face_photo_url?`<div class="box"><span class="sub">Photo actuelle</span><br><img src="${esc(a.face_photo_url)}" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover"></div>`:''}
  ${camField('pf-ph',a.face_photo_url?'Changer ma photo de visage (facultatif)':'Votre photo de visage','user')}
  <p class="sub err" id="pf-err"></p>
  <button class="btn" id="pf-btn" onclick="saveProfile()">Enregistrer mon profil</button>
  ${done?'<button class="btn alt" onclick="render()">Annuler</button>':'<button class="btn alt" onclick="logout()">Se déconnecter</button>'}`);
  $('pf-t').onchange=e=>{$('pf-o').style.display=e.target.value==='__autre'?'block':'none'};
}
async function saveProfile(){
  const err=$('pf-err'),name=$('pf-n').value.trim();
  let title=$('pf-t').value;if(title==='__autre')title=$('pf-o').value.trim();
  if(!name)return err.textContent='Saisissez votre nom.';
  if(!title)return err.textContent='Indiquez votre fonction.';
  if(!CAP['pf-ph']&&!S.adm.face_photo_url)return err.textContent='La photo de votre visage est obligatoire.';
  const btn=$('pf-btn');btn.disabled=true;btn.textContent='Enregistrement…';
  try{
    let url=S.adm.face_photo_url;
    if(CAP['pf-ph']){const path=`${S.assoc.id}/admin-${S.adm.id}-${Date.now()}.jpg`;const {error}=await sb.storage.from('logos').upload(path,CAP['pf-ph'],{contentType:'image/jpeg'});if(error)throw error;url=sb.storage.from('logos').getPublicUrl(path).data.publicUrl}
    const {error}=await sb.rpc('update_my_admin_profile',{p_assoc:S.assoc.id,p_display:name,p_title:title,p_photo:url});
    if(error)throw error;
    delete CAP['pf-ph'];S.adm={...S.adm,display_name:name,title:title,face_photo_url:url};
    await loadData();render();toast('Profil enregistré');
  }catch(e){err.textContent=e.message||'Erreur';btn.disabled=false;btn.textContent='Enregistrer mon profil'}
}

function render(){
  const a=S.assoc;
  page(`${brand(a)}<div class="pills" style="justify-content:center;margin:-4px 0 12px"><button class="pill" onclick="adminsSheet()">👤 Administrateurs</button><button class="pill" onclick="transpSheet()">📋 Transparence</button>${a.draw_enabled?'<button class="pill" onclick="tontineSheet()">🎲 Tirage au sort</button>':''}<button class="pill" onclick="settingsSheet()">⚙ Réglages</button><button class="pill" onclick="logout()">Déconnexion</button></div>
  ${a.verse?`<details class="verse"><summary class="sub">📖 Voir le verset</summary><p>${esc(a.verse)}${a.verse_ref?'<br><span class="sub">'+esc(a.verse_ref)+'</span>':''}</p></details>`:''}
  ${trialBanner()}<div class="sum" id="sum"></div><div class="box" id="mo"></div>
  <button class="btn alt" onclick="histSheet()">📊 Historique des versements par mois</button>
  <div class="chips" id="chips" style="display:grid;grid-template-columns:1fr 1fr"></div>
  <input class="search" id="q" type="search" placeholder="Chercher un adhérent" aria-label="Chercher un adhérent" value="${esc(S.q)}" oninput="S.q=this.value;renderList()">
  <div id="list"></div>${canEdit()?'<button class="fab" onclick="addSheet()">+ Adhérent</button>':''}`);
  renderDyn();
}
function trialBanner(){
  const a=S.assoc;if(a.is_vip||a.subscription_status!=='trial'||!a.trial_ends_at)return '';
  const left=Math.ceil((new Date(a.trial_ends_at)-Date.now())/864e5),day=30-left+1;
  if(left<=0)return '<div class="box" style="border-color:var(--red)"><b class="err">Essai terminé</b><p class="sub">Activez votre abonnement pour continuer.</p></div>';
  if(day>=14&&day<=25)return `<div class="box" style="border-color:var(--orange)"><b>+15 jours offerts</b><p class="sub">Envoyez un court avis sur l’application et recevez 15 jours d’essai en plus. Il vous reste ${left} jour${left>1?'s':''}.</p><a class="btn" target="_blank" rel="noopener" href="${CFG.getFeedbackWhatsAppUrl(a.name)}">💬 Donner mon avis</a></div>`;
  return `<p class="sub" style="text-align:center">Essai gratuit : encore ${left} jour${left>1?'s':''}.</p>`;
}
function renderDyn(){
  const total=S.pays.filter(p=>p.status==='validated').reduce((a,p)=>a+p.amount,0);
  $('sum').innerHTML=`<div>Encaissé</div><b>${fmt(total)}</b>`;
  const n=nextPeriod();
  $('mo').innerHTML=(S.period?`<span class="sub">Versements ouverts :</span> <b>${esc(periodLabel(S.period))}</b>`:'<span class="sub">Aucune période de versement ouverte pour le moment.</span>')
   +(canEdit()?`<button class="btn alt" style="padding:10px;font-size:14px;margin-top:8px" onclick="periodSheet()">${S.period?'Signaler la reprise : ':'Ouvrir : '}${esc(periodLabel(n))}</button>`:'');
  renderChips();renderList();
}
function renderChips(){
  const c={all:S.members.length,due:0,pend:0,paid:0};S.members.forEach(m=>c[statusOf(m)]++);
  const names={all:'Tous',due:'À payer',pend:'À valider',paid:'Validés'};
  $('chips').innerHTML=Object.keys(names).map(k=>`<button class="chip${k==='all'?'':' c-'+k}" style="${k==='pend'&&c[k]>0?'box-shadow:0 0 0 2px var(--orange)':''}" aria-pressed="${S.filter===k}" onclick="S.filter='${k}';renderChips();renderList()">${names[k]} (${c[k]})</button>`).join('');
}
function renderList(){
  const rows=S.members.filter(m=>(S.filter==='all'||statusOf(m)===S.filter)&&m.full_name.toLowerCase().includes(S.q.toLowerCase()));
  $('list').innerHTML=rows.length?rows.map(m=>{const s=statusOf(m);return `<button class="item" onclick="memberSheet('${m.id}')"><span class="av">${esc(m.full_name[0]||'?')}</span><span class="grow"><div class="nm">${esc(m.full_name)}${pendOf(m).some(p=>p.dup_flag)?' ⚠️':''}</div><div class="meta">${m.category?esc(m.category)+' · ':''}${fmt(paidOf(m))}${m.amount_due>0?' sur '+fmt(m.amount_due):' versés'}</div></span><span class="st s-${s}">${LAB[s]}</span></button>`}).join(''):'<div class="empty">Aucun adhérent dans cette liste.</div>';
}

/* ----- Fiche adhérent ----- */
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
    const remind=`Bonjour ${first}, petit rappel : votre versement${per} n’a pas encore été reçu.${rest>0?' Il reste '+fmt(rest)+'.':''} ${amtLine()}${depLine()}${S.assoc.include_link_in_reminders===false?'':'\nPour cotiser et joindre votre preuve : '+link(m)}\nMerci de votre compréhension.`;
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
const lastReceiptBtn=m=>{const p=S.pays.find(x=>x.member_id===m.id&&x.status==='validated');return p?`<button class="btn alt" onclick="receiptSheet('${m.id}','${p.id}')">📨 Envoyer le dernier reçu</button>`:''};
const dupWarn=p=>{
  if(!p.dup_flag)return '';
  const o=S.pays.find(x=>x.id===p.dup_of),mm=o&&S.members.find(x=>x.id===o.member_id);
  const who=o?`${mm?esc(mm.full_name):'un adhérent'} (${esc(dfr(o.paid_at))}, ${fmt(o.amount)})`:'un autre paiement';
  const txt={exact:'Cette preuve est le même fichier que celle de',reference:'Cette référence de transaction a déjà été utilisée par',similaire:'Cette image ressemble fortement à celle de'}[p.dup_flag];
  return `<div class="box" style="border-color:var(--red)"><b class="err">⚠️ Doublon possible</b><p class="sub">${txt} ${who}.${p.dup_flag==='similaire'?' (écart '+p.dup_distance+'/256)':''} ${p.status==='pending'?'Vérifiez avec le SMS de l’opérateur avant de valider.':'Vérifiez ce paiement.'}</p></div>`};
const kycBox=m=>{
  const ok=m.id_photo_path&&m.face_photo_path;
  return `<div class="box"><b>Identité</b> <span class="st ${ok?'s-paid':'s-due'}">${ok?'Dossier complet':'Dossier incomplet'}</span>
  ${ok?`<p class="sub">Visible par les administrateurs seulement.${m.kyc_consent_at?' Accord donné le '+esc(dfr(String(m.kyc_consent_at).slice(0,10)))+'.':''}</p>
  <img class="proof" data-bucket="identity" data-proof="${esc(m.id_photo_path)}" alt="Pièce d’identité"><img class="proof" data-bucket="identity" data-proof="${esc(m.face_photo_path)}" alt="Photo du visage">
  ${canEdit()?`<button class="btn red" onclick="delKyc('${m.id}')">Supprimer ces photos</button>`:''}`:`<p class="sub">L’adhérent doit envoyer sa pièce d’identité et la photo de son visage depuis son lien personnel avant de cotiser.</p>${canEdit()?`<button class="btn alt" onclick="kycAssist('${m.id}')">+ Compléter le dossier d’identité</button>`:''}`}</div>`};
function kycAssist(id){
  openSheet(`${X}<h2>Dossier d’identité</h2><p class="sub">À faire en présence du membre.</p>
  ${camField('k-id','1. Photo de la pièce d’identité','environment')}${camField('k-face','2. Photo du visage','user')}
  <div class="box"><label style="display:flex;gap:8px;align-items:flex-start;color:var(--ink);margin:0"><input type="checkbox" id="k-cs"> Le membre a donné son accord en ma présence.</label>
  <p class="sub err" id="k-err"></p><button class="btn" id="k-btn" onclick="doKycAssist('${id}')">Enregistrer le dossier</button></div>`);
}
async function doKycAssist(id){
  const err=$('k-err');
  if(!CAP['k-id']||!CAP['k-face'])return err.textContent='Les deux photos sont obligatoires.';
  if(!$('k-cs').checked)return err.textContent='L’accord du membre est nécessaire.';
  const btn=$('k-btn');btn.disabled=true;btn.textContent='Envoi…';
  try{
    const p1=await uploadBlob('identity',S.assoc.id,'adm-'+id+'-id',CAP['k-id']),p2=await uploadBlob('identity',S.assoc.id,'adm-'+id+'-face',CAP['k-face']);
    const {error}=await sb.from('members').update({id_photo_path:p1,face_photo_path:p2,kyc_consent_at:new Date().toISOString()}).eq('id',id);
    if(error)throw error;
    delete CAP['k-id'];delete CAP['k-face'];await loadData();renderDyn();memberSheet(id);toast('Dossier enregistré');
  }catch(e){err.textContent=e.message||'Erreur';btn.disabled=false;btn.textContent='Enregistrer le dossier'}
}
async function delKyc(id){
  if(!confirm('Supprimer définitivement la pièce d’identité et la photo de cet adhérent ?'))return;
  const m=S.members.find(x=>x.id===id);
  const {error}=await sb.from('members').update({id_photo_path:null,face_photo_path:null,kyc_consent_at:null}).eq('id',id);
  if(error)return toast(error.message);
  await sb.storage.from('identity').remove([m.id_photo_path,m.face_photo_path]);
  await loadData();renderDyn();memberSheet(id);toast('Photos supprimées');
}
function copyText(id){const m=S.members.find(x=>x.id===id);try{navigator.clipboard.writeText(link(m)).then(()=>toast('Lien copié'),()=>toast('Copie impossible'))}catch(e){toast('Copie impossible')}}
async function savePay(id){
  const amt=parseInt($('pa-amt').value)||0;
  if(amt<=0)return toast('Saisissez un montant supérieur à 0');
  const mm=S.members.find(x=>x.id===id);
  if($('pa-mode').value==='__more')return toast('Choisissez un moyen de paiement');
  if(S.assoc.amount_mode!=='fixe'&&amt<reqOf(mm))return toast('Montant minimum : '+fmt(reqOf(mm)));
  const btn=$('pa-btn');btn.disabled=true;btn.textContent='Enregistrement…';
  try{
    const hf=await hashFile($('pa-file').files[0]);
    const proof=await uploadProof($('pa-file').files[0],S.assoc.id,'a');
    const {data,error}=await sb.from('payments').insert({association_id:S.assoc.id,member_id:id,amount:amt,method:$('pa-mode').value,reference:$('pa-ref').value.trim()||null,proof_path:proof,proof_sha:hf.sha,proof_phash:hf.phash,status:'validated',declared_by:'admin'}).select().single();
    if(error)throw error;
    await loadData();renderDyn();receiptSheet(id,data.id,true);
  }catch(e){toast(e.message||'Erreur');btn.disabled=false;btn.textContent='Enregistrer et créer le reçu'}
}
async function validatePay(pid){
  const pp=S.pays.find(x=>x.id===pid);
  if(pp&&pp.dup_flag&&!confirm('⚠️ Doublon possible détecté sur cette preuve. Valider quand même ?'))return;
  const {error}=await sb.rpc('validate_payment',{p_id:pid});
  if(error)return toast(error.message);
  const p=S.pays.find(x=>x.id===pid);await loadData();renderDyn();receiptSheet(p.member_id,pid,true);
}
async function refusePay(pid){
  const {error}=await sb.from('payments').update({status:'refused'}).eq('id',pid);
  if(error)return toast(error.message);
  const p=S.pays.find(x=>x.id===pid);await loadData();renderDyn();memberSheet(p.member_id);toast('Déclaration refusée');
}
async function delMember(id){
  if(!confirm('Supprimer cet adhérent et ses paiements ? Cette action est définitive.'))return;
  const {error}=await sb.from('members').delete().eq('id',id);
  if(error)return toast(error.message);
  await loadData();renderDyn();closeSheet();toast('Adhérent supprimé');
}
