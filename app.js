/* ====== Connexion à votre projet Supabase ====== */
const SB_URL='https://'+'jzoxmzxxenpnkciivpnx'+'.supabase.co';
const SB_KEY='sb_publishable_rytpCd6oNACVZhyOu411Tg_xnqfuN1t';

const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,'\u00a0')+'\u00a0FCFA';
const MON=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const MODES=['Mobile Money','TMoney (Mixx by Yas)','Flooz','Wave','Orange Money','MTN MoMo','Moov Money','Espèces','Virement','Chèque'];
const CATS=['Plein','Réduit','Famille','Bienfaiteur'];
const LAB={paid:'Validé',pend:'En attente de validation',due:'Cotisation due'};
const CODES=[
  {c:'228',l:'🇹🇬 Togo (+228)'},{c:'225',l:'🇨🇮 Côte d’Ivoire (+225)'},{c:'229',l:'🇧🇯 Bénin (+229)'},
  {c:'226',l:'🇧🇫 Burkina Faso (+226)'},{c:'221',l:'🇸🇳 Sénégal (+221)'},{c:'223',l:'🇲🇱 Mali (+223)'},
  {c:'227',l:'🇳🇪 Niger (+227)'},{c:'224',l:'🇬🇳 Guinée (+224)'},{c:'237',l:'🇨🇲 Cameroun (+237)'},
  {c:'241',l:'🇬🇦 Gabon (+241)'},{c:'242',l:'🇨🇬 Congo (+242)'},{c:'243',l:'🇨🇩 RDC (+243)'},
  {c:'233',l:'🇬🇭 Ghana (+233)'},{c:'234',l:'🇳🇬 Nigeria (+234)'},{c:'33',l:'🇫🇷 France (+33)'},
  {c:'32',l:'🇧🇪 Belgique (+32)'},{c:'41',l:'🇨🇭 Suisse (+41)'},{c:'1',l:'🇺🇸/🇨🇦 USA / Canada (+1)'},
  {c:'44',l:'🇬🇧 Royaume-Uni (+44)'},{c:'49',l:'🇩🇪 Allemagne (+49)'},{c:'212',l:'🇲🇦 Maroc (+212)'},
  {c:'216',l:'🇹🇳 Tunisie (+216)'},{c:'',l:'🌍 Autre pays (saisir +indicatif)'}
];
const slugify=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30)||'asso';

let sb;
try{sb=window.supabase.createClient(SB_URL,SB_KEY)}catch(e){document.getElementById('app').innerHTML='\x3cdiv class="box err">Impossible de charger Supabase.\x3c/div>'}

function norm(s,code){
  s=String(s||'').trim();if(!s)return null;
  let d=s.replace(/\D/g,'');if(!d)return null;
  if(s.startsWith('+'))return d.length>=7&&d.length<=15?d:null;
  if(s.startsWith('00')){d=d.slice(2);return d.length>=7&&d.length<=15?d:null}
  if(code){if(code!=='225'&&d.startsWith('0'))d=d.slice(1);const full=code+d;return full.length>=7&&full.length<=15?full:null}
  return d.length>=7&&d.length<=15?d:null;
}
function show(p){const s=String(p||'').trim();if(!s)return '';const n=s.replace(/\D/g,'');if(!n)return s;return s.startsWith('+')?s:'+'+n}
function wa(phone,text){return 'https://'+'wa.me/'+(norm(phone)||'')+'?text='+encodeURIComponent(text)}
function waBtns(m,text,label){return [m.phone,m.phone2].filter(Boolean).map((p,i,a)=>`\x3ca class="btn wa" target="_blank" rel="noopener" href="${wa(p,text)}">${label}${a.length>1?' ('+esc(show(p))+')':''}\x3c/a>`).join('')}
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3200)}
function openSheet(h){$('sheet').innerHTML=h;$('sheet').scrollTop=0;$('veil').classList.add('on')}
function closeSheet(){$('veil').classList.remove('on')}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
const X='\x3cbutton class="x" onclick="closeSheet()" aria-label="Fermer">✕\x3c/button>';
function page(h){$('app').innerHTML=h}
function fatal(e){page(`\x3cdiv class="box">\x3cb>Une erreur est survenue\x3c/b>\x3cp class="err">${esc(e&&e.message||e)}\x3c/p>\x3cbutton class="btn alt" onclick="location.reload()">Recharger\x3c/button>\x3c/div>`)}
function fileName(i,id){$(id).textContent=i.files[0]?'Fichier choisi : '+i.files[0].name:''}
function proofField(id){return `\x3clabel for="${id}" class="btn alt" style="cursor:pointer">📎 Joindre la preuve de paiement (photo ou capture)\x3c/label>\x3cinput id="${id}" class="hide" type="file" accept="image/*" onchange="fileName(this,'${id}-n')">\x3cp class="sub" id="${id}-n">\x3c/p>`}
function copyVal(txt,msg){try{navigator.clipboard.writeText(txt).then(()=>toast(msg||'Copié'),()=>toast('Copie impossible'))}catch(e){toast('Copie impossible')}}

function compress(file,maxDim=1280){return new Promise(res=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,maxDim/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);c.toBlob(b=>{URL.revokeObjectURL(url);res(b)},'image/jpeg',0.82)};img.onerror=()=>res(null);img.src=url})}
async function uploadProof(file,assocId,prefix){if(!file)return null;const blob=await compress(file);if(!blob)throw new Error('Image illisible');const path=`${assocId}/${prefix}-${Date.now()}.jpg`;const {error}=await sb.storage.from('proofs').upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;return path}
async function uploadLogo(file,assocId){if(!file)return null;const blob=await compress(file,512);if(!blob)throw new Error('Logo illisible');const path=`${assocId}/logo-${Date.now()}.jpg`;const {error}=await sb.storage.from('logos').upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;const {data}=sb.storage.from('logos').getPublicUrl(path);return data.publicUrl}
async function fillProofs(){for(const img of document.querySelectorAll('img[data-proof]')){const {data}=await sb.storage.from('proofs').createSignedUrl(img.dataset.proof,3600);if(data)img.src=data.signedUrl}}

function route(){const h=location.hash;if(h.startsWith('#m='))return viewMember(h.slice(3));if(h.startsWith('#t='))return viewTransp(h.slice(3));return viewAdmin()}
window.addEventListener('hashchange',route);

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
  page(`\x3cdiv class="top">\x3ch1>Cotisations\x3c/h1>\x3cp class="sub">Espace des administrateurs\x3c/p>\x3c/div>
  \x3cdiv class="box">\x3clabel for="em">Adresse e-mail\x3c/label>\x3cinput id="em" type="email" autocomplete="email">
  \x3clabel for="pw">Mot de passe (6 caractères minimum)\x3c/label>\x3cinput id="pw" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}">
  \x3cp class="sub err" id="au-err">${esc(msg||'')}\x3c/p>
  \x3cbutton class="btn" onclick="doAuth('${mode}')">${mode==='login'?'Se connecter':'Créer mon compte'}\x3c/button>
  \x3cbutton class="btn alt" onclick="authView('','${mode==='login'?'signup':'login'}')">${mode==='login'?'Créer un compte administrateur':'J’ai déjà un compte'}\x3c/button>\x3c/div>`);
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
  page(`\x3cdiv class="top">\x3ch1>Créer votre association\x3c/h1>\x3cp class="sub">Une seule fois. Vous en serez l’administrateur.\x3c/p>\x3c/div>
  \x3cdiv class="box">\x3clabel for="an">Nom de l’association ou de la tontine\x3c/label>\x3cinput id="an" autocomplete="off">
  \x3clabel for="at">Type\x3c/label>\x3cselect id="at">\x3coption value="religieuse">Association religieuse ou autre\x3c/option>\x3coption value="tontine">Tontine\x3c/option>\x3c/select>
  \x3cp class="sub err" id="ca-err">\x3c/p>
  \x3cbutton class="btn" onclick="doCreateAssoc()">Créer l’association\x3c/button>
  \x3cbutton class="btn alt" onclick="logout()">Se déconnecter\x3c/button>\x3c/div>`);
}
async function doCreateAssoc(){
  const name=$('an').value.trim();
  if(!name)return $('ca-err').textContent='Saisissez le nom de l’association.';
function render(){
  const a=S.assoc;
  page(`\x3cdiv class="top">${a.logo_url?`\x3cimg class="logo" src="${esc(a.logo_url)}" alt="Logo" style="width:72px;height:72px;border-radius:50%;object-fit:cover;margin-bottom:8px">`:''}\x3ch1>${esc(a.name)}\x3c/h1>\x3cp class="sub">${esc(a.sub_title||'')}\x3c/p>
  \x3cdiv class="pills">\x3cbutton class="pill" onclick="adminsSheet()">👤 Administrateurs\x3c/button>\x3cbutton class="pill" onclick="transpSheet()">📋 Transparence\x3c/button>\x3cbutton class="pill" onclick="settingsSheet()">⚙ Réglages\x3c/button>\x3cbutton class="pill" onclick="logout()">Déconnexion\x3c/button>\x3c/div>\x3c/div>
  ${a.verse?`\x3cdetails class="verse">\x3csummary class="sub">📖 Voir le verset\x3c/summary>\x3cp>${esc(a.verse)}${a.verse_ref?'\x3cbr>\x3cspan class="sub">'+esc(a.verse_ref)+'\x3c/span>':''}\x3c/p>\x3c/details>`:''}
  \x3cdiv class="sum" id="sum">\x3c/div>\x3cdiv class="box" id="mo">\x3c/div>
  \x3cbutton class="btn alt" onclick="histSheet()">📊 Historique des versements par mois\x3c/button>
  \x3cdiv class="chips" id="chips">\x3c/div>
  \x3cinput class="search" id="q" type="search" placeholder="Chercher un adhérent" aria-label="Chercher un adhérent" value="${esc(S.q)}" oninput="S.q=this.value;renderList()">
  \x3cdiv id="list">\x3c/div>${canEdit()?'\x3cbutton class="fab" onclick="addSheet()">+ Adhérent\x3c/button>':''}`);
  renderDyn();
}
function nextOf(){const o=S.month;if(!o){const d=new Date();return{y:d.getFullYear(),m:d.getMonth()+1}}return o.month===12?{y:o.year+1,m:1}:{y:o.year,m:o.month+1}}
function renderDyn(){
  const total=S.pays.filter(p=>p.status==='validated').reduce((a,p)=>a+p.amount,0);
  $('sum').innerHTML=`\x3cdiv>Encaissé\x3c/div>\x3cb>${fmt(total)}\x3c/b>`;
  const n=nextOf();
  $('mo').innerHTML=(S.month?`\x3cspan class="sub">Versements ouverts :\x3c/span> \x3cb>${MON[S.month.month-1]} ${S.month.year}\x3c/b>`:'\x3cspan class="sub">Aucun mois de versement ouvert pour le moment.\x3c/span>')
   +(canEdit()?`\x3cbutton class="btn alt" style="padding:10px;font-size:14px;margin-top:8px" onclick="monthSheet()">${S.month?'Signaler la reprise : ':'Ouvrir : '}${MON[n.m-1]} ${n.y}\x3c/button>`:'');
  renderChips();renderList();
}
function renderChips(){
  const c={all:S.members.length,due:0,pend:0,paid:0};S.members.forEach(m=>c[statusOf(m)]++);
  const names={all:'Tous',due:'Cotisation due',pend:'En attente de validation',paid:'Validé'};
  $('chips').innerHTML=Object.keys(names).map(k=>`\x3cbutton class="chip${k==='all'?'':' c-'+k}" aria-pressed="${S.filter===k}" onclick="S.filter='${k}';renderChips();renderList()">${names[k]} (${c[k]})\x3c/button>`).join('');
}
function renderList(){
  const rows=S.members.filter(m=>(S.filter==='all'||statusOf(m)===S.filter)&&m.full_name.toLowerCase().includes(S.q.toLowerCase()));
  $('list').innerHTML=rows.length?rows.map(m=>{const s=statusOf(m);return `\x3cbutton class="item" onclick="memberSheet('${m.id}')">\x3cspan class="av">${esc(m.full_name.charAt(0)||'?')}\x3c/span>\x3cspan class="grow">\x3cdiv class="nm">${esc(m.full_name)}\x3c/div>\x3cdiv class="meta">${m.category?esc(m.category)+' · ':''}${fmt(paidOf(m))}${m.amount_due>0?' sur '+fmt(m.amount_due):' versés'}\x3c/div>\x3c/span>\x3cspan class="st s-${s}">${LAB[s]}\x3c/span>\x3c/button>`}).join(''):'\x3cdiv class="empty">Aucun adhérent dans cette liste.\x3c/div>';
}

/* ----- Fiche adhérent ----- */
function memberSheet(id){
  const m=S.members.find(x=>x.id===id),s=statusOf(m),paid=paidOf(m),rest=Math.max(m.amount_due-paid,0);
  const mine=S.pays.filter(p=>p.member_id===id&&p.status!=='refused');
  const first=m.full_name.split(' ').at(0);
  let h=`${X}\x3ch2>${esc(m.full_name)}\x3c/h2>\x3cp class="sub">${esc(show(m.phone))}${m.phone2?' / '+esc(show(m.phone2)):''}${m.category?' · '+esc(m.category):''} · \x3cspan class="st s-${s}">${LAB[s]}\x3c/span>\x3c/p>
  \x3cdiv class="box">\x3cb>${fmt(paid)}\x3c/b> validés${m.amount_due>0?' sur '+fmt(m.amount_due):''}
  ${mine.filter(p=>p.status==='validated').map(p=>`\x3cdiv class="pay">\x3cspan>${esc(p.paid_at)} · ${esc(p.method)}\x3cbr>\x3cspan class="sub">${fmt(p.amount)} · réf. ${esc(p.reference||'—')}\x3c/span>\x3c/span>\x3cbutton class="link" onclick="receiptSheet('${m.id}','${p.id}')">Reçu et preuve\x3c/button>\x3c/div>`).join('')}\x3c/div>`;
  mine.filter(p=>p.status==='pending').forEach(p=>{
    h+=`\x3cdiv class="box" style="border-color:var(--orange)">\x3cb>Cotisation à valider\x3c/b>\x3cp class="sub">${fmt(p.amount)} · ${esc(p.method)} · réf. ${esc(p.reference||'—')} · ${esc(p.paid_at)}\x3c/p>
    ${p.proof_path?`\x3cimg class="proof" data-proof="${esc(p.proof_path)}" alt="Preuve envoyée par l’adhérent">`:'\x3cp class="sub">Aucune preuve jointe.\x3c/p>'}
    ${canEdit()?`\x3cbutton class="btn" onclick="validatePay('${p.id}')">Valider\x3c/button>\x3cbutton class="btn alt" onclick="refusePay('${p.id}')">Refuser\x3c/button>`:''}\x3c/div>`});
  if(!canEdit())h+='\x3cdiv class="box">Vous êtes en consultation : seuls les administrateurs qui peuvent gérer enregistrent les paiements.\x3c/div>';
  else{
    const depTxt=S.assoc.deposit_number?`\n📲 Numéro de dépôt : ${S.assoc.deposit_number}`:'';
    const remind=rest>0?`Bonjour ${first}, petit rappel pour votre cotisation ${S.assoc.name} ${S.assoc.sub_title||''} : il reste ${fmt(rest)} à régler.${depTxt}\nMerci de votre soutien !`:`Bonjour ${first}, petit rappel pour votre cotisation ${S.assoc.name} : les versements sont ouverts.${depTxt}\nMerci de votre soutien !`;
    h+=`\x3cdiv class="box">\x3cb>Enregistrer un paiement\x3c/b>
    \x3clabel for="pa-amt">Montant réellement versé (FCFA, minimum ${S.assoc.min_amount.toLocaleString('fr-FR')})\x3c/label>\x3cinput id="pa-amt" type="number" inputmode="numeric" value="${rest>0?rest:S.assoc.min_amount}">
    \x3clabel for="pa-mode">Mode de paiement\x3c/label>\x3cselect id="pa-mode">${MODES.map(x=>`\x3coption>${x}\x3c/option>`).join('')}\x3c/select>
    ${proofField('pa-file')}
    \x3clabel for="pa-ref">Référence de la transaction\x3c/label>\x3cinput id="pa-ref" placeholder="ID du SMS de confirmation">
    \x3cbutton class="btn" id="pa-btn" onclick="savePay('${m.id}')">Enregistrer et créer le reçu\x3c/button>\x3c/div>
    ${waBtns(m,remind,'Relancer sur WhatsApp').replace(/class="btn wa"/g,'class="btn alt"')}`;
  }
  h+=`\x3cdiv class="box">\x3cb>Lien personnel\x3c/b>\x3cp class="sub">L’adhérent l’ouvre pour cotiser et joindre sa preuve.\x3c/p>\x3cp class="sub" style="word-break:break-all">${esc(link(m))}\x3c/p>
  \x3cbutton class="btn alt" onclick="copyText('${m.id}')">Copier le lien\x3c/button>
  ${waBtns(m,`Bonjour ${first}, voici votre lien personnel pour cotiser (${S.assoc.name}) : ${link(m)}`,'Envoyer le lien par WhatsApp')}\x3c/div>`;
  if(canEdit())h+=`\x3cbutton class="btn red" onclick="delMember('${m.id}')">Supprimer cet adhérent\x3c/button>`;
  openSheet(h);fillProofs();
}
function copyText(id){const m=S.members.find(x=>x.id===id);copyVal(link(m),'Lien copié')}
async function savePay(id){
  const amt=parseInt($('pa-amt').value)||0;
  if(amt<=0)return toast('Saisissez un montant supérieur à 0');
  if(amt<S.assoc.min_amount)return toast('Montant minimum : '+fmt(S.assoc.min_amount));
  const btn=$('pa-btn');btn.disabled=true;btn.textContent='Enregistrement…';
  try{
    const proof=await uploadProof($('pa-file').files.item(0),S.assoc.id,'a');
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
  const msg=`Bonjour ${m.full_name.split(' ').at(0)}, nous confirmons la réception de votre cotisation ${S.assoc.name} ${S.assoc.sub_title||''} : ${fmt(p.amount)}, payée par ${p.method} le ${p.paid_at}. Reçu n° ${p.receipt_no}. Merci !`;
  openSheet(`${X}\x3ch2>${fresh?'Paiement enregistré':'Reçu de cotisation'}\x3c/h2>
  \x3cdiv class="rc">${S.assoc.logo_url?`\x3cimg src="${esc(S.assoc.logo_url)}" alt="" style="width:48px;height:48px;border-radius:50%;object-fit:cover;margin-bottom:6px">\x3cbr>`:''}\x3cspan class="sub">Reçu n°\x3c/span>\x3cb>${esc(p.receipt_no||'—')}\x3c/b>\x3cdiv>${esc(m.full_name)}\x3c/div>\x3cdiv>${fmt(p.amount)} · ${esc(p.method)}\x3c/div>\x3cdiv class="sub">${esc(p.paid_at)} · réf. ${esc(p.reference||'—')}\x3c/div>\x3c/div>
  ${p.proof_path?`\x3cp class="sub" style="margin-top:14px">Preuve du dépôt\x3c/p>\x3cimg class="proof" data-proof="${esc(p.proof_path)}" alt="Preuve du dépôt">`:''}
  \x3cp class="sub" style="margin-top:14px">Message pour ${esc(m.full_name.split(' ').at(0))} :\x3c/p>\x3cdiv class="msg">${esc(msg)}\x3c/div>
  ${waBtns(m,msg,'Envoyer le reçu par WhatsApp')}\x3cbutton class="btn alt" onclick="memberSheet('${m.id}')">Retour à la fiche\x3c/button>`);
  fillProofs();
}
function addSheet(){
