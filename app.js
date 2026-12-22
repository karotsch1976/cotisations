/* ====== Connexion à votre projet Supabase (clé publique, sans danger) ====== */
const SB_URL='https://jzoxmzxxenpnkciivpnx.supabase.co';
const SB_KEY='sb_publishable_rytpCd6oNACVZhyOu411Tg_xnqfuN1t';

const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,'\u00a0')+'\u00a0FCFA';
const MON=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const MODES=['Wave','Orange Money','MTN MoMo','Moov Money','Espèces','Virement','Chèque'];
const CATS=['Plein','Réduit','Famille','Bienfaiteur'];
const LAB={paid:'Validé',pend:'En attente de validation',due:'Cotisation due'};
const slugify=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30)||'asso';

let sb;
try{sb=window.supabase.createClient(SB_URL,SB_KEY)}catch(e){document.getElementById('app').innerHTML='<div class="box err">Impossible de charger Supabase. Vérifiez la connexion Internet.</div>'}

function norm(s){s=String(s||'').trim();const d=s.replace(/\D/g,'');if(/^(\+|00)/.test(s)){const x=s.startsWith('00')?d.slice(2):d;return x.length>=8&&x.length<=15?x:null}return d.length===10?'225'+d:null}
function show(p){const n=String(p||'').replace(/\D/g,'');if(n.length===13&&n.startsWith('225'))return n.slice(3).replace(/(\d\d)(?=\d)/g,'$1 ');return p?(String(p).startsWith('+')?p:'+'+n):''}
function wa(phone,text){return 'https://wa.me/'+(norm(phone)||'')+'?text='+encodeURIComponent(text)}
function waBtns(m,text,label){return [m.phone,m.phone2].filter(Boolean).map((p,i,a)=>`<a class="btn wa" target="_blank" rel="noopener" href="${wa(p,text)}">${label}${a.length>1?' ('+esc(show(p))+')':''}</a>`).join('')}
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3200)}
function openSheet(h){$('sheet').innerHTML=h;$('sheet').scrollTop=0;$('veil').classList.add('on')}
function closeSheet(){$('veil').classList.remove('on')}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
const X='<button class="x" onclick="closeSheet()" aria-label="Fermer">✕</button>';
function page(h){$('app').innerHTML=h}
function fatal(e){page(`<div class="box"><b>Une erreur est survenue</b><p class="err">${esc(e&&e.message||e)}</p><button class="btn alt" onclick="location.reload()">Recharger</button></div>`)}
function fileName(i,id){$(id).textContent=i.files[0]?'Fichier choisi : '+i.files[0].name:''}
function proofField(id){return `<label for="${id}" class="btn alt" style="cursor:pointer">📎 Joindre la preuve de paiement (photo ou capture)</label><input id="${id}" class="hide" type="file" accept="image/*" onchange="fileName(this,'${id}-n')"><p class="sub" id="${id}-n"></p>`}

/* ====== Photos : réduites avant l'envoi ====== */
function compress(file){return new Promise(res=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,1280/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);c.toBlob(b=>{URL.revokeObjectURL(url);res(b)},'image/jpeg',0.8)};img.onerror=()=>res(null);img.src=url})}
async function uploadProof(file,assocId,prefix){if(!file)return null;const blob=await compress(file);if(!blob)throw new Error('Image illisible');const path=`${assocId}/${prefix}-${Date.now()}.jpg`;const {error}=await sb.storage.from('proofs').upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;return path}
async function fillProofs(){for(const img of document.querySelectorAll('img[data-proof]')){const {data}=await sb.storage.from('proofs').createSignedUrl(img.dataset.proof,3600);if(data)img.src=data.signedUrl}}

/* ====== Aiguillage : administrateur, adhérent ou transparence ====== */
function route(){const h=location.hash;if(h.startsWith('#m='))return viewMember(h.slice(3));if(h.startsWith('#t='))return viewTransp(h.slice(3));return viewAdmin()}
window.addEventListener('hashchange',route);

/* ====== ADMINISTRATEURS ====== */
let S={user:null,adm:null,assoc:null,members:[],pays:[],month:null,filter:'all',q:''};
const canEdit=()=>S.adm&&S.adm.role==='gestion';
const paidOf=m=>S.pays.filter(p=>p.member_id===m.id&&p.status==='validated').reduce((a,p)=>a+p.amount,0);
const pendOf=m=>S.pays.filter(p=>p.member_id===m.id&&p.status==='pending');
const monthKey=()=>S.month?S.month.year+'-'+String(S.month.month).padStart(2,'0'):null;
const paidThisMonth=m=>S.pays.some(p=>p.member_id===m.id&&p.status==='validated'&&(!monthKey()||p.paid_at.slice(0,7)===monthKey()));
const statusOf=m=>m.amount_due>0?(paidOf(m)>=m.amount_due?'paid':(pendOf(m).length?'pend':'due')):(paidThisMonth(m)?'paid':(pendOf(m).length?'pend':'due'));
const link=m=>location.origin+location.pathname+'#m='+m.access_token;

async function viewAdmin(){
  try{
    const {data:{session}}=await sb.auth.getSession();
    S.user=session?session.user:null;
    if(!S.user)return authView();
    const {data,error}=await sb.from('admins').select('*, associations(*)').eq('user_id',S.user.id).limit(1);
    if(error)throw error;
    if(!data.length)return createAssocView();
    S.adm=data[0];S.assoc=data[0].associations;
    await loadData();render();
  }catch(e){fatal(e)}
}
async function loadData(){
  const a=S.assoc.id;
  const [m,p,o]=await Promise.all([
    sb.from('members').select('*').eq('association_id',a).order('created_at',{ascending:false}),
    sb.from('payments').select('*').eq('association_id',a).order('paid_at',{ascending:false}).order('created_at',{ascending:false}),
    sb.from('open_months').select('*').eq('association_id',a).order('year',{ascending:false}).order('month',{ascending:false}).limit(1)]);
  for(const r of [m,p,o])if(r.error)throw r.error;
  S.members=m.data;S.pays=p.data;S.month=o.data[0]||null;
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
  const r=mode==='login'?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
  if(r.error)return $('au-err').textContent=r.error.message;
  if(!r.data.session)return authView('Compte créé. Ouvrez le lien reçu par e-mail pour le confirmer, puis connectez-vous.','login');
  viewAdmin();
}
async function logout(){await sb.auth.signOut();S={user:null,adm:null,assoc:null,members:[],pays:[],month:null,filter:'all',q:''};viewAdmin()}
function createAssocView(){
  page(`<div class="top"><h1>Créer votre association</h1><p class="sub">Une seule fois. Vous en serez l’administrateur.</p></div>
  <div class="box"><label for="an">Nom de l’association</label><input id="an" autocomplete="off">
  <label for="at">Type</label><select id="at"><option value="religieuse">Association religieuse ou autre</option><option value="tontine">Tontine</option></select>
  <p class="sub err" id="ca-err"></p>
  <button class="btn" onclick="doCreateAssoc()">Créer l’association</button>
  <button class="btn alt" onclick="logout()">Se déconnecter</button></div>`);
}
async function doCreateAssoc(){
  const name=$('an').value.trim();
  if(!name)return $('ca-err').textContent='Saisissez le nom de l’association.';
  const slug=slugify(name)+'-'+Math.random().toString(36).slice(2,6);
  const {error}=await sb.rpc('create_association',{p_name:name,p_slug:slug,p_type:$('at').value});
  if(error)return $('ca-err').textContent=error.message;
  viewAdmin();
}

function render(){
  const a=S.assoc;
  page(`<div class="top">${a.logo_url?`<img class="logo" src="${esc(a.logo_url)}" alt="">`:''}<h1>${esc(a.name)}</h1><p class="sub">${esc(a.sub_title||'')}</p>
  <div class="pills"><button class="pill" onclick="adminsSheet()">👤 Administrateurs</button><button class="pill" onclick="transpSheet()">📋 Transparence</button><button class="pill" onclick="settingsSheet()">⚙ Réglages</button><button class="pill" onclick="logout()">Déconnexion</button></div></div>
  ${a.verse?`<details class="verse"><summary class="sub">📖 Voir le verset</summary><p>${esc(a.verse)}${a.verse_ref?'<br><span class="sub">'+esc(a.verse_ref)+'</span>':''}</p></details>`:''}
  <div class="sum" id="sum"></div><div class="box" id="mo"></div>
  <button class="btn alt" onclick="histSheet()">📊 Historique des versements par mois</button>
  <div class="chips" id="chips"></div>
  <input class="search" id="q" type="search" placeholder="Chercher un adhérent" aria-label="Chercher un adhérent" value="${esc(S.q)}" oninput="S.q=this.value;renderList()">
  <div id="list"></div>${canEdit()?'<button class="fab" onclick="addSheet()">+ Adhérent</button>':''}`);
  renderDyn();
}
function nextOf(){const o=S.month;if(!o){const d=new Date();return{y:d.getFullYear(),m:d.getMonth()+1}}return o.month===12?{y:o.year+1,m:1}:{y:o.year,m:o.month+1}}
function renderDyn(){
  const total=S.pays.filter(p=>p.status==='validated').reduce((a,p)=>a+p.amount,0);
  $('sum').innerHTML=`<div>Encaissé</div><b>${fmt(total)}</b>`;
  const n=nextOf();
  $('mo').innerHTML=(S.month?`<span class="sub">Versements ouverts :</span> <b>${MON[S.month.month-1]} ${S.month.year}</b>`:'<span class="sub">Aucun mois de versement ouvert pour le moment.</span>')
   +(canEdit()?`<button class="btn alt" style="padding:10px;font-size:14px;margin-top:8px" onclick="monthSheet()">${S.month?'Signaler la reprise : ':'Ouvrir : '}${MON[n.m-1]} ${n.y}</button>`:'');
  renderChips();renderList();
}
function renderChips(){
  const c={all:S.members.length,due:0,pend:0,paid:0};S.members.forEach(m=>c[statusOf(m)]++);
  const names={all:'Tous',due:'Cotisation due',pend:'En attente de validation',paid:'Validé'};
  $('chips').innerHTML=Object.keys(names).map(k=>`<button class="chip${k==='all'?'':' c-'+k}" aria-pressed="${S.filter===k}" onclick="S.filter='${k}';renderChips();renderList()">${names[k]} (${c[k]})</button>`).join('');
}
function renderList(){
  const rows=S.members.filter(m=>(S.filter==='all'||statusOf(m)===S.filter)&&m.full_name.toLowerCase().includes(S.q.toLowerCase()));
  $('list').innerHTML=rows.length?rows.map(m=>{const s=statusOf(m);return `<button class="item" onclick="memberSheet('${m.id}')"><span class="av">${esc(m.full_name[0]||'?')}</span><span class="grow"><div class="nm">${esc(m.full_name)}</div><div class="meta">${m.category?esc(m.category)+' · ':''}${fmt(paidOf(m))}${m.amount_due>0?' sur '+fmt(m.amount_due):' versés'}</div></span><span class="st s-${s}">${LAB[s]}</span></button>`}).join(''):'<div class="empty">Aucun adhérent dans cette liste.</div>';
}

/* ----- Fiche adhérent ----- */
function memberSheet(id){
  const m=S.members.find(x=>x.id===id),s=statusOf(m),paid=paidOf(m),rest=Math.max(m.amount_due-paid,0);
  const mine=S.pays.filter(p=>p.member_id===id&&p.status!=='refused');
  const first=m.full_name.split(' ')[0];
  let h=`${X}<h2>${esc(m.full_name)}</h2><p class="sub">${esc(show(m.phone))}${m.phone2?' / '+esc(show(m.phone2)):''}${m.category?' · '+esc(m.category):''} · <span class="st s-${s}">${LAB[s]}</span></p>
  <div class="box"><b>${fmt(paid)}</b> validés${m.amount_due>0?' sur '+fmt(m.amount_due):''}
  ${mine.filter(p=>p.status==='validated').map(p=>`<div class="pay"><span>${esc(p.paid_at)} · ${esc(p.method)}<br><span class="sub">${fmt(p.amount)} · réf. ${esc(p.reference||'—')}</span></span><button class="link" onclick="receiptSheet('${m.id}','${p.id}')">Reçu et preuve</button></div>`).join('')}</div>`;
  mine.filter(p=>p.status==='pending').forEach(p=>{
    h+=`<div class="box" style="border-color:var(--orange)"><b>Cotisation à valider</b><p class="sub">${fmt(p.amount)} · ${esc(p.method)} · réf. ${esc(p.reference||'—')} · ${esc(p.paid_at)}</p>
    ${p.proof_path?`<img class="proof" data-proof="${esc(p.proof_path)}" alt="Preuve envoyée par l’adhérent">`:'<p class="sub">Aucune preuve jointe.</p>'}
    ${canEdit()?`<button class="btn" onclick="validatePay('${p.id}')">Valider</button><button class="btn alt" onclick="refusePay('${p.id}')">Refuser</button>`:''}</div>`});
  if(!canEdit())h+='<div class="box">Vous êtes en consultation : seuls les administrateurs qui peuvent gérer enregistrent les paiements.</div>';
  else{
    const remind=rest>0?`Bonjour ${first}, petit rappel pour votre cotisation ${S.assoc.sub_title||''} : il reste ${fmt(rest)} à régler. Merci de votre soutien !`:`Bonjour ${first}, petit rappel : les versements sont ouverts. Merci de votre soutien !`;
    h+=`<div class="box"><b>Enregistrer un paiement</b>
    <label for="pa-amt">Montant réellement versé (FCFA, minimum ${S.assoc.min_amount.toLocaleString('fr-FR')})</label><input id="pa-amt" type="number" inputmode="numeric" value="${rest>0?rest:S.assoc.min_amount}">
    <label for="pa-mode">Mode de paiement</label><select id="pa-mode">${MODES.map(x=>`<option>${x}</option>`).join('')}</select>
    ${proofField('pa-file')}
    <label for="pa-ref">Référence de la transaction</label><input id="pa-ref" placeholder="ID du SMS de confirmation">
    <button class="btn" id="pa-btn" onclick="savePay('${m.id}')">Enregistrer et créer le reçu</button></div>
    ${waBtns(m,remind,'Relancer sur WhatsApp').replace(/class="btn wa"/g,'class="btn alt"')}`;
  }
  h+=`<div class="box"><b>Lien personnel</b><p class="sub">L’adhérent l’ouvre pour cotiser et joindre sa preuve.</p><p class="sub" style="word-break:break-all">${esc(link(m))}</p>
  <button class="btn alt" onclick="copyText('${m.id}')">Copier le lien</button>
  ${waBtns(m,`Bonjour ${first}, voici votre lien personnel pour cotiser (${S.assoc.name}) : ${link(m)}`,'Envoyer le lien par WhatsApp')}</div>`;
  if(canEdit())h+=`<button class="btn red" onclick="delMember('${m.id}')">Supprimer cet adhérent</button>`;
  openSheet(h);fillProofs();
}
function copyText(id){const m=S.members.find(x=>x.id===id);try{navigator.clipboard.writeText(link(m)).then(()=>toast('Lien copié'),()=>toast('Copie impossible'))}catch(e){toast('Copie impossible')}}
async function savePay(id){
  const amt=parseInt($('pa-amt').value)||0;
  if(amt<=0)return toast('Saisissez un montant supérieur à 0');
  if(amt<S.assoc.min_amount)return toast('Montant minimum : '+fmt(S.assoc.min_amount));
  const btn=$('pa-btn');btn.disabled=true;btn.textContent='Enregistrement…';
  try{
    const proof=await uploadProof($('pa-file').files[0],S.assoc.id,'a');
    const {data,error}=await sb.from('payments').insert({association_id:S.assoc.id,member_id:id,amount:amt,method:$('pa-mode').value,reference:$('pa-ref').value.trim()||null,proof_path:proof,status:'validated',declared_by:'admin'}).select().single();
    if(error)throw error;
    await loadData();renderDyn();receiptSheet(id,data.id,true);
  }catch(e){toast(e.message||'Erreur');btn.disabled=false;btn.textContent='Enregistrer et créer le reçu'}
}
async function validatePay(pid){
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
function receiptSheet(mid,pid,fresh){
  const m=S.members.find(x=>x.id===mid),p=S.pays.find(x=>x.id===pid);
  const msg=`Bonjour ${m.full_name.split(' ')[0]}, nous confirmons la réception de votre cotisation ${S.assoc.sub_title||''} : ${fmt(p.amount)}, payée par ${p.method} le ${p.paid_at}. Reçu n° ${p.receipt_no}. Merci !`;
  openSheet(`${X}<h2>${fresh?'Paiement enregistré':'Reçu de cotisation'}</h2>
  <div class="rc"><span class="sub">Reçu n°</span><b>${esc(p.receipt_no||'—')}</b><div>${esc(m.full_name)}</div><div>${fmt(p.amount)} · ${esc(p.method)}</div><div class="sub">${esc(p.paid_at)} · réf. ${esc(p.reference||'—')}</div></div>
  ${p.proof_path?`<p class="sub" style="margin-top:14px">Preuve du dépôt</p><img class="proof" data-proof="${esc(p.proof_path)}" alt="Preuve du dépôt">`:''}
  <p class="sub" style="margin-top:14px">Message pour ${esc(m.full_name.split(' ')[0])} :</p><div class="msg">${esc(msg)}</div>
  ${waBtns(m,msg,'Envoyer le reçu par WhatsApp')}<button class="btn alt" onclick="memberSheet('${m.id}')">Retour à la fiche</button>`);
  fillProofs();
}
function addSheet(){
  openSheet(`${X}<h2>Nouvel adhérent</h2>
  <label for="nm">Nom complet (prénom d’abord)</label><input id="nm" autocomplete="off">
  <label for="ph">Téléphone principal</label><input id="ph" type="tel" placeholder="07 01 02 03 04 ou +33 6 12 34 56 78">
  <label for="ph2">Second numéro (facultatif)</label><input id="ph2" type="tel">
  <p class="sub">Côte d’Ivoire : 10 chiffres. Autre pays : commencez par + et l’indicatif.</p>
  <label for="ct">Catégorie (facultatif)</label><select id="ct"><option value="">—</option>${CATS.map(c=>`<option>${c}</option>`).join('')}</select>
  <label for="du">Montant attendu en FCFA (facultatif, laissez 0 si le montant est libre)</label><input id="du" type="number" inputmode="numeric" value="0">
  <label style="display:flex;gap:8px;align-items:flex-start;color:var(--ink)"><input type="checkbox" id="cs"> L’adhérent accepte que son nom et son numéro soient enregistrés pour le suivi des cotisations.</label>
  <p class="sub err" id="ad-err"></p><button class="btn" onclick="saveMember()">Ajouter l’adhérent</button>`);
}
async function saveMember(){
  const n=$('nm').value.trim(),p1=norm($('ph').value),p2v=$('ph2').value.trim(),p2=p2v?norm(p2v):null,err=$('ad-err');
  if(!n)return err.textContent='Saisissez le nom.';
  if(!p1)return err.textContent='Numéro invalide : 10 chiffres pour la Côte d’Ivoire, ou + et l’indicatif.';
  if(p2v&&!p2)return err.textContent='Le second numéro est invalide.';
  if(!$('cs').checked)return err.textContent='L’accord de l’adhérent est nécessaire.';
  const {error}=await sb.from('members').insert({association_id:S.assoc.id,full_name:n,phone:'+'+p1,phone2:p2?'+'+p2:null,category:$('ct').value||null,amount_due:parseInt($('du').value)||0,consent:true,consent_at:new Date().toISOString()});
  if(error)return err.textContent=error.message;
  await loadData();renderDyn();closeSheet();toast('Adhérent ajouté');
}

/* ----- Mois de versement ----- */
const openMsg=(y,m,min)=>`Bonjour, les versements du mois de ${MON[m-1]} ${y} sont ouverts. Montant minimum : ${fmt(min)}. Vous pouvez cotiser depuis votre lien personnel et joindre votre preuve de paiement. Merci !`;
function monthSheet(){
  const n=nextOf();
  openSheet(`${X}<h2>${S.month?'Reprise des versements':'Ouvrir les versements'}</h2><p class="sub">Vous ouvrez les versements de ${MON[n.m-1]} ${n.y}. Message pour prévenir les adhérents :</p>
  <div class="msg">${esc(openMsg(n.y,n.m,S.assoc.min_amount))}</div><button class="btn" onclick="doOpenMonth()">Confirmer</button><button class="btn alt" onclick="closeSheet()">Annuler</button>`);
}
async function doOpenMonth(){
  const {data,error}=await sb.rpc('open_next_month',{p_assoc:S.assoc.id});
  if(error)return toast(error.message);
  S.month=data;renderDyn();
  const msg=openMsg(data.year,data.month,S.assoc.min_amount);
  openSheet(`${X}<h2>Versements de ${MON[data.month-1]} ${data.year} ouverts</h2><p class="sub">Prévenez maintenant les adhérents :</p><div class="msg">${esc(msg)}</div>
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Partager sur WhatsApp</a>`);
}
function histSheet(){
  const g={};S.pays.filter(p=>p.status==='validated').forEach(p=>{const k=p.paid_at.slice(0,7);(g[k]=g[k]||[]).push(p)});
  const keys=Object.keys(g).sort().reverse(),all=S.pays.filter(p=>p.status==='validated');
  const name=id=>{const m=S.members.find(x=>x.id===id);return m?m.full_name:'—'};
  openSheet(`${X}<h2>Historique des versements</h2>
  <div class="box"><span class="sub">Total général</span><br><b style="font-size:22px">${fmt(all.reduce((a,p)=>a+p.amount,0))}</b><br><span class="sub">${all.length} versement${all.length>1?'s':''}</span></div>
  ${keys.length?keys.map(k=>{const L=g[k],[y,m]=k.split('-');return `<details class="box"><summary style="cursor:pointer"><b>${MON[+m-1]} ${y}</b> : ${fmt(L.reduce((a,p)=>a+p.amount,0))} <span class="sub">(${L.length})</span></summary>${L.map(p=>`<div class="pay"><span>${esc(name(p.member_id))}<br><span class="sub">${esc(p.paid_at)} · ${esc(p.method)} · reçu ${esc(p.receipt_no||'')}</span></span><b>${fmt(p.amount)}</b></div>`).join('')}</details>`}).join(''):'<div class="empty">Aucun versement enregistré.</div>'}`);
}

/* ----- Administrateurs ----- */
async function adminsSheet(){
  const {data,error}=await sb.from('admins').select('*').eq('association_id',S.assoc.id).order('created_at');
  if(error)return toast(error.message);
  const me=S.adm.id,txt=r=>r==='gestion'?'Peut gérer':'Consultation seulement';
  openSheet(`${X}<h2>Administrateurs</h2><p class="sub">${data.length} sur 3 places utilisées. « Peut gérer » : enregistre et valide les paiements. « Consultation » : voit sans modifier.</p>
  ${data.map(a=>`<div class="box"><b>${esc(a.name)}</b>${a.id===me?' <span class="sub">(vous)</span>':''}
   ${canEdit()?`<select onchange="setRole('${a.id}',this.value)" style="margin-top:8px"><option value="gestion"${a.role==='gestion'?' selected':''}>Peut gérer</option><option value="lecture"${a.role==='lecture'?' selected':''}>Consultation seulement</option></select>${a.id!==me?`<button class="btn alt" onclick="removeAdmin('${a.id}')">Retirer</button>`:''}`:`<div class="sub">${txt(a.role)}</div>`}</div>`).join('')}
  ${canEdit()&&data.length<3?`<div class="box"><b>Ajouter un administrateur</b><p class="sub">La personne doit d’abord créer son compte sur ce site (« Créer un compte administrateur ») avec son e-mail. Saisissez ensuite le même e-mail ici.</p>
   <label for="ad-em">E-mail de la personne</label><input id="ad-em" type="email" autocomplete="off">
   <label for="ad-ro">Droits</label><select id="ad-ro"><option value="gestion">Peut gérer</option><option value="lecture">Consultation seulement</option></select>
   <p class="sub err" id="adm-err"></p><button class="btn" onclick="addAdmin()">Ajouter</button></div>`:(data.length>=3?'<p class="sub">Maximum de 3 administrateurs atteint.</p>':'')}`);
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

/* ----- Réglages et transparence ----- */
function settingsSheet(){
  const a=S.assoc,ro=canEdit()?'':'disabled';
  openSheet(`${X}<h2>Réglages de l’association</h2>
  <label for="s-n">Nom</label><input id="s-n" value="${esc(a.name)}" ${ro}>
  <label for="s-s">Sous-titre (par exemple l’année)</label><input id="s-s" value="${esc(a.sub_title||'')}" ${ro}>
  <label for="s-m">Montant minimum par mois (FCFA)</label><input id="s-m" type="number" inputmode="numeric" value="${a.min_amount}" ${ro}>
  <label for="s-v">Verset ou mot d’accueil (facultatif)</label><input id="s-v" value="${esc(a.verse||'')}" ${ro}>
  <label for="s-r">Référence du verset</label><input id="s-r" value="${esc(a.verse_ref||'')}" ${ro}>
  <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="s-sh" ${a.show_names?'checked':''} ${ro}> Afficher les noms des donateurs sur la page de transparence</label>
  <p class="sub">Demandez l’accord des adhérents avant d’afficher leurs noms.</p>
  ${canEdit()?'<button class="btn" onclick="saveSettings()">Enregistrer</button>':''}`);
}
async function saveSettings(){
  const patch={name:$('s-n').value.trim()||S.assoc.name,sub_title:$('s-s').value.trim(),min_amount:Math.max(0,parseInt($('s-m').value)||0),verse:$('s-v').value.trim(),verse_ref:$('s-r').value.trim(),show_names:$('s-sh').checked};
  const {error}=await sb.from('associations').update(patch).eq('id',S.assoc.id);
  if(error)return toast(error.message);
  S.assoc={...S.assoc,...patch};render();closeSheet();toast('Réglages enregistrés');
}
function transpSheet(){
  const url=location.origin+location.pathname+'#t='+S.assoc.slug;
  openSheet(`${X}<h2>Page de transparence</h2><p class="sub">Les adhérents ouvrent ce lien, sans se connecter. Ils voient les montants${S.assoc.show_names?' et les noms':''}, jamais les numéros de téléphone ni les preuves.</p>
  <div class="box" style="word-break:break-all">${esc(url)}</div>
  <a class="btn" target="_blank" rel="noopener" href="${esc(url)}">Ouvrir la page</a>
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Récapitulatif des versements : '+url)}">Partager sur WhatsApp</a>`);
}

/* ====== ADHÉRENT (lien personnel) ====== */
async function viewMember(token){
  const {data,error}=await sb.rpc('member_get',{p_token:token});
  if(error||!data)return page('<div class="top"><h1>Lien invalide</h1><p class="sub">Demandez un nouveau lien à votre association.</p></div>');
  const a=data.association,m=data.member,paid=data.paid,rest=Math.max(m.amount_due-paid,0),first=m.name.split(' ')[0];
  page(`<div class="top">${a.logo_url?`<img class="logo" src="${esc(a.logo_url)}" alt="">`:''}<h1>${esc(a.name)}</h1><p class="sub">${esc(a.sub_title||'')}</p></div>
  <div class="box"><b>Bonjour ${esc(first)}</b><br>Versements validés : ${fmt(paid)}${m.amount_due>0?' sur '+fmt(m.amount_due):''}</div>
  ${data.open_month?`<div class="box">Versements ouverts : <b>${MON[data.open_month.month-1]} ${data.open_month.year}</b></div>`:''}
  ${data.pending?'<div class="box"><b>Cotisation envoyée</b> : elle est en attente de validation par l’administrateur. Vous recevrez votre reçu par WhatsApp.</div>':
   `<div class="box"><b>Cotisation</b><p class="sub">Indiquez le montant que vous avez réellement versé et joignez la preuve de paiement.</p>
    <label for="m-amt">Montant réellement versé (FCFA, minimum ${Number(a.min_amount).toLocaleString('fr-FR')})</label><input id="m-amt" type="number" inputmode="numeric" value="${rest>0?rest:a.min_amount}">
    <label for="m-mode">Comment avez-vous payé ?</label><select id="m-mode">${MODES.map(x=>`<option>${x}</option>`).join('')}</select>
    ${proofField('m-file')}
    <label for="m-ref">Référence de la transaction</label><input id="m-ref" placeholder="ID du SMS de confirmation">
    <p class="sub err" id="m-err"></p><button class="btn" id="m-btn" onclick="doDeclare('${esc(token)}','${esc(data.association_id)}',${a.min_amount})">Envoyer ma cotisation</button></div>`}
  ${data.payments.filter(p=>p.status==='validated').length?`<div class="box"><b>Mes versements</b>${data.payments.filter(p=>p.status==='validated').map(p=>`<div class="pay"><span>${esc(p.date)} · ${esc(p.method)}<br><span class="sub">Reçu ${esc(p.receipt_no||'')}</span></span><b>${fmt(p.amount)}</b></div>`).join('')}</div>`:''}
  <p class="sub" style="text-align:center;margin-top:16px">Pour voir les versements de l’association, demandez le lien de transparence à votre administrateur.</p>`);
}
async function doDeclare(token,assocId,min){
  const amt=parseInt($('m-amt').value)||0,err=$('m-err'),file=$('m-file').files[0];
  if(amt<=0)return err.textContent='Saisissez un montant supérieur à 0.';
  if(amt<min)return err.textContent='Montant minimum : '+fmt(min);
  if(!file)return err.textContent='Joignez la preuve de paiement (photo ou capture).';
  const btn=$('m-btn');btn.disabled=true;btn.textContent='Envoi…';
  try{
    const proof=await uploadProof(file,assocId,token);
    const {error}=await sb.rpc('member_declare',{p_token:token,p_amount:amt,p_method:$('m-mode').value,p_reference:$('m-ref').value.trim()||null,p_proof_path:proof});
    if(error)throw error;
    toast('Cotisation envoyée');viewMember(token);
  }catch(e){err.textContent=e.message||'Erreur';btn.disabled=false;btn.textContent='Envoyer ma cotisation'}
}

/* ====== TRANSPARENCE (lien public) ====== */
async function viewTransp(slug){
  const {data,error}=await sb.rpc('public_transparency',{p_slug:slug});
  if(error||!data)return page('<div class="top"><h1>Page introuvable</h1></div>');
  const rows=data.rows||[];
  const dt=d=>{const [y,m,j]=d.split('-');return +j+' '+MON[+m-1]+' '+y};
  const txt='Récapitulatif des versements — '+data.name+'\n'+rows.map((r,i)=>`${i+1}. ${dt(r.date)} : ${fmt(r.amount)}${r.name?' ('+r.name+')':''}`).join('\n')+'\nTOTAL GÉNÉRAL : '+fmt(data.total);
  page(`<div class="top"><h1>${esc(data.name)}</h1><p class="sub">Transparence des versements</p></div>
  ${rows.length?`<div class="box" style="overflow-x:auto"><table><tr><th>N°</th><th>Date</th>${data.show_names?'<th>Nom</th>':''}<th>Montant</th></tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${dt(r.date)}</td>${data.show_names?`<td>${esc(r.name||'')}</td>`:''}<td>${fmt(r.amount)}</td></tr>`).join('')}</table></div>`:'<div class="empty">Aucun versement pour le moment.</div>'}
  <div class="box"><span class="sub">Total général</span><br><b style="font-size:24px">${fmt(data.total)}</b></div>
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Partager sur WhatsApp</a>`);
}

if(sb)route();
