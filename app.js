/* ====== Connexion à votre projet Supabase (clé publique, sans danger) ====== */
const SB_URL='https://jzoxmzxxenpnkciivpnx.supabase.co';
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
const TA='style="width:100%;font:inherit;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink)"';

let sb;
try{sb=window.supabase.createClient(SB_URL,SB_KEY)}catch(e){document.getElementById('app').innerHTML='<div class="box err">Impossible de charger Supabase. Vérifiez la connexion Internet.</div>'}

/* ====== Numéros de téléphone du monde entier ====== */
function norm(s,code){
  s=String(s||'').trim();if(!s)return null;
  let d=s.replace(/\D/g,'');if(!d)return null;
  if(s.startsWith('+'))return d.length>=7&&d.length<=15?d:null;
  if(s.startsWith('00')){d=d.slice(2);return d.length>=7&&d.length<=15?d:null}
  if(code){if(code!=='225'&&d.startsWith('0'))d=d.slice(1);const full=code+d;return full.length>=7&&full.length<=15?full:null}
  return d.length>=7&&d.length<=15?d:null;
}
function show(p){const s=String(p||'').trim();if(!s)return '';const n=s.replace(/\D/g,'');if(!n)return s;return s.startsWith('+')?s:'+'+n}
const lastCode=()=>{try{return localStorage.getItem('cc')||'225'}catch(e){return '225'}};
function phoneField(id,label){return `<label for="${id}">${label}</label><div style="display:flex;gap:8px"><select id="${id}-c" style="flex:0 0 48%">${CODES.map(c=>`<option value="${c.c}"${c.c===lastCode()?' selected':''}>${c.l}</option>`).join('')}</select><input id="${id}" type="tel" inputmode="tel" placeholder="Numéro" style="flex:1"></div>`}
function readPhone(id){const v=$(id).value.trim();if(!v)return {empty:true};const code=$(id+'-c').value;try{localStorage.setItem('cc',code)}catch(e){}return {n:norm(v,code)}}
function wa(phone,text){return 'https://wa.me/'+(norm(phone)||'')+'?text='+encodeURIComponent(text)}
function msgBtns(m,text,label){return [m.phone,m.phone2].filter(Boolean).map((p,i,a)=>`<div style="display:flex;gap:8px"><a class="btn wa" style="flex:2" target="_blank" rel="noopener" href="${wa(p,text)}">${label}${a.length>1?' ('+esc(show(p))+')':''}</a><a class="btn alt" style="flex:1" href="sms:+${norm(p)}?&body=${encodeURIComponent(text)}">SMS</a></div>`).join('')}

/* ====== Outils d'affichage ====== */
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3200)}
function openSheet(h){$('sheet').innerHTML=h;$('sheet').scrollTop=0;$('veil').classList.add('on')}
function closeSheet(){$('veil').classList.remove('on')}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
const X='<button class="x" onclick="closeSheet()" aria-label="Fermer">✕</button>';
function page(h){$('app').innerHTML=h}
function fatal(e){page(`<div class="box"><b>Une erreur est survenue</b><p class="err">${esc(e&&e.message||e)}</p><button class="btn alt" onclick="location.reload()">Recharger</button></div>`)}
function fileName(i,id){$(id).textContent=i.files[0]?'Fichier choisi : '+i.files[0].name:''}
function fileField(id,label){return `<label for="${id}" class="btn alt" style="cursor:pointer">${label}</label><input id="${id}" class="hide" type="file" accept="image/*" onchange="fileName(this,'${id}-n')"><p class="sub" id="${id}-n"></p>`}
function proofField(id){return fileField(id,'📎 Joindre la preuve de paiement (photo ou capture)')}
const brand=a=>`<div class="top">${a.logo_url?`<img class="logo" src="${esc(a.logo_url)}" alt="">`:''}<h1>${esc(a.name)}</h1><p class="sub">${esc(a.sub_title||'')}</p></div>`;
const banner=a=>a.activity_image_url?`<img src="${esc(a.activity_image_url)}" alt="" style="width:100%;border-radius:12px;margin-top:4px">`:'';
const depBox=a=>a.deposit_info?`<div class="box"><b>Où verser</b><p style="white-space:pre-wrap;margin:6px 0 0">${esc(a.deposit_info)}</p></div>`:'';

/* ====== Appareil photo (photo prise sur le moment) ====== */
const CAP={};
function camField(id,label,facing){return `<div class="box"><b>${label}</b>
<video id="${id}-v" playsinline autoplay muted style="display:none;width:100%;border-radius:12px;margin-top:8px;background:#000"></video>
<img id="${id}-p" alt="" style="display:none;width:100%;border-radius:12px;margin-top:8px">
<button class="btn alt" id="${id}-b" data-facing="${facing}" onclick="camStart('${id}')">📷 Ouvrir l’appareil photo</button>
<input id="${id}-f" class="hide" type="file" accept="image/*" capture="${facing}" onchange="camFile('${id}',this)"></div>`}
async function camStart(id){
  const b=$(id+'-b'),v=$(id+'-v'),p=$(id+'-p');
  if(b.dataset.live==='1'){
    const k=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');
    c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);
    c.toBlob(bl=>{CAP[id]=bl;p.src=URL.createObjectURL(bl);p.style.display='block';v.style.display='none';v.srcObject.getTracks().forEach(t=>t.stop());b.dataset.live='0';b.textContent='📷 Reprendre la photo'},'image/jpeg',0.85);
    return;
  }
  try{
    const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:b.dataset.facing},audio:false});
    v.srcObject=st;v.style.display='block';p.style.display='none';b.dataset.live='1';b.textContent='📸 Prendre la photo';
  }catch(e){$(id+'-f').click()}
}
async function camFile(id,i){const f=i.files[0];if(!f)return;const bl=await compress(f,1280,'image/jpeg');if(!bl)return toast('Image illisible');CAP[id]=bl;$(id+'-p').src=URL.createObjectURL(bl);$(id+'-p').style.display='block';$(id+'-b').textContent='📷 Reprendre la photo'}
async function uploadBlob(bucket,assocId,prefix,blob){const path=`${assocId}/${prefix}-${Date.now()}.jpg`;const {error}=await sb.storage.from(bucket).upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;return path}
const drawsBox=d=>(d&&d.length)?`<div class="box"><b>🎲 Tirages de la tontine</b>${d.map((x,i)=>`<div class="pay"><span>${i+1}. ${esc(x.winner)} · part n°${x.part_no}<br><span class="sub">${esc(dfr(x.date))} · pot ${fmt(x.pot)}</span></span><span class="st ${x.paid_out?'s-paid':'s-pend'}">${x.paid_out?'Pot remis':'À remettre'}</span></div>`).join('')}</div>`:'';
const teamBox=t=>(t&&t.length)?`<div class="box"><b>Les responsables</b><div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:10px">${t.map(x=>`<div style="text-align:center;width:96px"><img src="${esc(x.photo)}" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover"><div style="font-weight:700;font-size:14px">${esc(x.name)}</div><div class="sub">${esc(x.title)}</div></div>`).join('')}</div></div>`:'';

/* ====== Images ====== */
function compress(file,maxDim,type){maxDim=maxDim||1280;type=type||'image/jpeg';return new Promise(res=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,maxDim/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);c.toBlob(b=>{URL.revokeObjectURL(url);res(b)},type,0.82)};img.onerror=()=>res(null);img.src=url})}
async function uploadProof(file,assocId,prefix){if(!file)return null;const blob=await compress(file);if(!blob)throw new Error('Image illisible');const path=`${assocId}/${prefix}-${Date.now()}.jpg`;const {error}=await sb.storage.from('proofs').upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;return path}
function loadImg(file){return new Promise((res,rej)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(u);res(i)};i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Image illisible'))};i.src=u})}
async function hashFile(file){
  if(!file)return {sha:null,phash:null};
  let sha=null,phash=null;
  try{const h=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());sha=[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}catch(e){}
  try{
    const img=await loadImg(file),c=document.createElement('canvas');c.width=17;c.height=16;
    const x=c.getContext('2d');x.drawImage(img,0,0,17,16);const d=x.getImageData(0,0,17,16).data;
    const g=i=>d[i]*0.299+d[i+1]*0.587+d[i+2]*0.114;let bits='';
    for(let y=0;y<16;y++)for(let i=0;i<16;i++)bits+=g((y*17+i)*4)>g((y*17+i+1)*4)?'1':'0';
    phash='';for(let i=0;i<256;i+=4)phash+=parseInt(bits.slice(i,i+4),2).toString(16);
  }catch(e){}
  return {sha,phash};
}
async function uploadPublic(file,assocId,prefix,maxDim,type){const blob=await compress(file,maxDim,type);if(!blob)throw new Error('Image illisible');const path=`${assocId}/${prefix}-${Date.now()}.${type==='image/png'?'png':'jpg'}`;const {error}=await sb.storage.from('logos').upload(path,blob,{contentType:type});if(error)throw error;return sb.storage.from('logos').getPublicUrl(path).data.publicUrl}
async function fillProofs(){for(const img of document.querySelectorAll('img[data-proof]')){const {data}=await sb.storage.from(img.dataset.bucket||'proofs').createSignedUrl(img.dataset.proof,3600);if(data)img.src=data.signedUrl}}

/* ====== Dates et périodes (jour, semaine, mois) ====== */
const isoD=d=>d.toISOString().slice(0,10);
const toD=s=>new Date(s+'T00:00:00Z');
const addDays=(s,n)=>{const d=toD(s);d.setUTCDate(d.getUTCDate()+n);return isoD(d)};
const endOfMonth=s=>{const d=toD(s);return isoD(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)))};
const todayIso=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dfr(s){const [y,m,j]=String(s).split('-');return +j+' '+MON[+m-1]+' '+y}
function periodLabel(p){if(!p)return '';if(p.kind==='mois'){const [y,m]=p.start_date.split('-');return MON[+m-1]+' '+y}if(p.kind==='jour')return dfr(p.start_date);return 'du '+dfr(p.start_date)+' au '+dfr(p.end_date)}
function nextPeriod(){const kind=S.assoc.period_kind,last=S.period?S.period.end_date:null;let s,e;if(kind==='jour'){s=last?addDays(last,1):todayIso();e=s}else if(kind==='semaine'){s=last?addDays(last,1):todayIso();e=addDays(s,6)}else{s=last?addDays(last,1):todayIso().slice(0,8)+'01';e=endOfMonth(s)}return {kind,start_date:s,end_date:e}}

/* ====== Aiguillage ====== */
function route(){const h=location.hash;if(h.startsWith('#m='))return viewMember(h.slice(3));if(h.startsWith('#t='))return viewTransp(h.slice(3));if(h.startsWith('#r='))return viewReceipt(h.slice(3));if(h.startsWith('#a='))return viewAnnounce(h.slice(3));return viewAdmin()}
window.addEventListener('hashchange',route);

/* ====== ADMINISTRATEURS ====== */
let S={user:null,adm:null,assoc:null,members:[],pays:[],period:null,filter:'all',q:''};
const canEdit=()=>S.adm&&S.adm.role==='gestion';
const reqOf=m=>((S.assoc.amount_mode==='fixe'?S.assoc.fixed_amount:S.assoc.min_amount)||0)*(m.parts||1);
const paidOf=m=>S.pays.filter(p=>p.member_id===m.id&&p.status==='validated').reduce((a,p)=>a+p.amount,0);
const pendOf=m=>S.pays.filter(p=>p.member_id===m.id&&p.status==='pending');
const paidThisPeriod=m=>S.pays.some(p=>p.member_id===m.id&&p.status==='validated'&&(!S.period||(p.paid_at>=S.period.start_date&&p.paid_at<=S.period.end_date)));
const statusOf=m=>m.amount_due>0?(paidOf(m)>=m.amount_due?'paid':(pendOf(m).length?'pend':'due')):(paidThisPeriod(m)?'paid':(pendOf(m).length?'pend':'due'));
const here=()=>location.origin+location.pathname;
const link=m=>here()+'#m='+m.access_token;
const annUrl=()=>here()+'#a='+S.assoc.slug;
const amtLine=()=>S.assoc.amount_mode==='fixe'?`Montant : ${fmt(S.assoc.fixed_amount)}.`:`Montant minimum : ${fmt(S.assoc.min_amount)}.`;
const depLine=()=>S.assoc.deposit_info?`\nNuméro de dépôt : ${S.assoc.deposit_info}`:'';
const openMsg=p=>`Bonjour, les versements (${periodLabel(p)}) sont ouverts. ${amtLine()}${depLine()}\nDétails et cotisation : ${annUrl()}\nMerci !`;

async function viewAdmin(){
  try{
    const {data:{session}}=await sb.auth.getSession();
    S.user=session?session.user:null;
    if(!S.user)return authView();
    const {data,error}=await sb.from('admins').select('*, associations(*)').eq('user_id',S.user.id).limit(1);
    if(error)throw error;
    if(!data.length)return createAssocView();
    S.adm=data[0];S.assoc=data[0].associations;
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
  <label for="at">Type</label><select id="at"><option value="religieuse">Association religieuse ou autre</option><option value="tontine">Tontine</option></select>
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
  <div class="sum" id="sum"></div><div class="box" id="mo"></div>
  <button class="btn alt" onclick="histSheet()">📊 Historique des versements par mois</button>
  <div class="chips" id="chips"></div>
  <input class="search" id="q" type="search" placeholder="Chercher un adhérent" aria-label="Chercher un adhérent" value="${esc(S.q)}" oninput="S.q=this.value;renderList()">
  <div id="list"></div>${canEdit()?'<button class="fab" onclick="addSheet()">+ Adhérent</button>':''}`);
  renderDyn();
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
  const names={all:'Tous',due:'Cotisation due',pend:'En attente de validation',paid:'Validé'};
  $('chips').innerHTML=Object.keys(names).map(k=>`<button class="chip${k==='all'?'':' c-'+k}" aria-pressed="${S.filter===k}" onclick="S.filter='${k}';renderChips();renderList()">${names[k]} (${c[k]})</button>`).join('');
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
  ${kycBox(m)}${partsBox(m)}<div class="box"><b>${fmt(paid)}</b> validés${m.amount_due>0?' sur '+fmt(m.amount_due):''}
  ${mine.filter(p=>p.status==='validated').map(p=>`<div class="pay"><span>${esc(dfr(p.paid_at))} · ${esc(p.method)}<br><span class="sub">${fmt(p.amount)} · réf. ${esc(p.reference||'—')}</span></span><button class="link" onclick="receiptSheet('${m.id}','${p.id}')">Reçu et preuve</button></div>`).join('')}</div>`;
  mine.filter(p=>p.status==='pending').forEach(p=>{
    h+=`<div class="box" style="border-color:var(--orange)"><b>Cotisation à valider</b><p class="sub">${fmt(p.amount)} · ${esc(p.method)} · réf. ${esc(p.reference||'—')} · ${esc(dfr(p.paid_at))}</p>
    ${dupWarn(p)}
    ${p.proof_path?`<img class="proof" data-proof="${esc(p.proof_path)}" alt="Preuve envoyée par l’adhérent">`:'<p class="sub">Aucune preuve jointe.</p>'}
    ${canEdit()?`<button class="btn" onclick="validatePay('${p.id}')">Valider</button><button class="btn alt" onclick="refusePay('${p.id}')">Refuser</button>`:''}</div>`});
  if(!canEdit())h+='<div class="box">Vous êtes en consultation : seuls les administrateurs qui peuvent gérer enregistrent les paiements.</div>';
  else{
    const per=S.period?' ('+periodLabel(S.period)+')':'';
    const remind=`Bonjour ${first}, petit rappel : votre versement${per} n’a pas encore été reçu.${rest>0?' Il reste '+fmt(rest)+'.':''} ${amtLine()}${depLine()}\nPour cotiser et joindre votre preuve : ${link(m)}\nMerci de votre compréhension.`;
    h+=`<div class="box"><b>Enregistrer un paiement</b>
    <label for="pa-amt">Montant réellement versé (FCFA)</label><input id="pa-amt" type="number" inputmode="numeric" value="${a.amount_mode==='fixe'?reqOf(m):(rest>0?rest:reqOf(m))}">
    <label for="pa-mode">Mode de paiement</label><select id="pa-mode">${MODES.map(x=>`<option>${x}</option>`).join('')}</select>
    ${proofField('pa-file')}
    <label for="pa-ref">Référence de la transaction</label><input id="pa-ref" placeholder="ID du SMS de confirmation">
    <button class="btn" id="pa-btn" onclick="savePay('${m.id}')">Enregistrer et créer le reçu</button></div>
    <div class="box"><b>Rappel de versement</b><div class="msg" style="margin-top:8px">${esc(remind)}</div>${msgBtns(m,remind,'Relancer sur WhatsApp')}</div>`;
  }
  h+=`<div class="box"><b>Lien personnel</b><p class="sub">L’adhérent l’ouvre pour cotiser et joindre sa preuve.</p><p class="sub" style="word-break:break-all">${esc(link(m))}</p>
  <button class="btn alt" onclick="copyText('${m.id}')">Copier le lien</button>
  ${msgBtns(m,`Bonjour ${first}, voici votre lien personnel pour cotiser (${S.assoc.name}) : ${link(m)}`,'Envoyer le lien par WhatsApp')}</div>`;
  if(canEdit())h+=`<button class="btn red" onclick="delMember('${m.id}')">Supprimer cet adhérent</button>`;
  openSheet(h);fillProofs();
}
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
  ${canEdit()?`<button class="btn red" onclick="delKyc('${m.id}')">Supprimer ces photos</button>`:''}`:'<p class="sub">L’adhérent doit envoyer sa pièce d’identité et la photo de son visage depuis son lien personnel avant de cotiser.</p>'}</div>`};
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
  ${S.assoc.type==='tontine'?'<label for="pt">Nombre de parts dans la tontine (5 au maximum)</label><select id="pt">'+[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')+'</select>':''}
  <label for="du">Montant attendu en FCFA (facultatif, laissez 0 si le montant est libre)</label><input id="du" type="number" inputmode="numeric" value="0">
  <label style="display:flex;gap:8px;align-items:flex-start;color:var(--ink)"><input type="checkbox" id="cs"> L’adhérent accepte que son nom et son numéro soient enregistrés pour le suivi des cotisations.</label>
  <p class="sub err" id="ad-err"></p><button class="btn" onclick="saveMember()">Ajouter l’adhérent</button>`);
}
async function saveMember(){
  const n=$('nm').value.trim(),r1=readPhone('ph'),r2=readPhone('ph2'),err=$('ad-err');
  if(!n)return err.textContent='Saisissez le nom.';
  if(r1.empty||!r1.n)return err.textContent='Numéro principal invalide : vérifiez le pays et le numéro.';
  if(!r2.empty&&!r2.n)return err.textContent='Le second numéro est invalide.';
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
function histSheet(){
  const g={};S.pays.filter(p=>p.status==='validated').forEach(p=>{const k=p.paid_at.slice(0,7);(g[k]=g[k]||[]).push(p)});
  const keys=Object.keys(g).sort().reverse(),all=S.pays.filter(p=>p.status==='validated');
  const name=id=>{const m=S.members.find(x=>x.id===id);return m?m.full_name:'—'};
  openSheet(`${X}<h2>Historique des versements</h2>
  <div class="box"><span class="sub">Total général</span><br><b style="font-size:22px">${fmt(all.reduce((a,p)=>a+p.amount,0))}</b><br><span class="sub">${all.length} versement${all.length>1?'s':''}</span></div>
  ${keys.length?keys.map(k=>{const L=g[k],[y,m]=k.split('-');return `<details class="box"><summary style="cursor:pointer"><b>${MON[+m-1]} ${y}</b> : ${fmt(L.reduce((a,p)=>a+p.amount,0))} <span class="sub">(${L.length})</span></summary>${L.map(p=>`<div class="pay"><span>${esc(name(p.member_id))}<br><span class="sub">${esc(dfr(p.paid_at))} · ${esc(p.method)} · reçu ${esc(p.receipt_no||'')}</span></span><b>${fmt(p.amount)}</b></div>`).join('')}</details>`}).join(''):'<div class="empty">Aucun versement enregistré.</div>'}`);
}

/* ----- Administrateurs ----- */
async function adminsSheet(){
  const {data,error}=await sb.from('admins').select('*').eq('association_id',S.assoc.id).order('created_at');
  if(error)return toast(error.message);
  const me=S.adm.id,txt=r=>r==='gestion'?'Peut gérer':'Consultation seulement';
  openSheet(`${X}<h2>Administrateurs</h2><p class="sub">${data.length} sur 3 places utilisées. « Peut gérer » : enregistre et valide les paiements. « Consultation » : voit sans modifier.</p>
  <button class="btn alt" onclick="profileView();closeSheet()">✏️ Modifier mon profil</button>
  ${data.map(a=>`<div class="box"><div style="display:flex;gap:12px;align-items:center">${a.face_photo_url?`<img src="${esc(a.face_photo_url)}" alt="" style="width:52px;height:52px;border-radius:50%;object-fit:cover">`:''}<div><b>${esc(a.display_name||a.name)}</b>${a.id===me?' <span class="sub">(vous)</span>':''}<div class="sub">${esc(a.title||'Profil à compléter')}</div></div></div>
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

/* ----- Tirage au sort (facultatif) : parts, cycle, tirage ----- */
const partsBox=m=>S.assoc.type!=='tontine'?'':`<div class="box"><b>Parts dans la tontine</b>${canEdit()?`<select onchange="setParts('${m.id}',this.value)" style="margin-top:8px">${[1,2,3,4,5].map(n=>`<option${(m.parts||1)===n?' selected':''}>${n}</option>`).join('')}</select>`:' : <b>'+(m.parts||1)+'</b>'}<p class="sub">Cotisation à chaque tour : ${fmt(reqOf(m))}</p></div>`;
async function setParts(id,v){const {error}=await sb.from('members').update({parts:parseInt(v)||1}).eq('id',id);if(error)return toast(error.message);await loadData();renderDyn();memberSheet(id);toast('Parts modifiées')}
async function tontineSheet(){
  const a=S.assoc,per=S.period;
  const [c,d]=await Promise.all([
    sb.from('tontine_cycles').select('*').eq('association_id',a.id).order('started_at',{ascending:false}).limit(1),
    sb.from('tontine_draws').select('*').eq('association_id',a.id).order('drawn_at',{ascending:false})]);
  if(c.error||d.error)return toast((c.error||d.error).message);
  const cyc=c.data[0],active=cyc&&cyc.status==='actif',draws=cyc?d.data.filter(x=>x.cycle_id===cyc.id):[],act=active?draws:[];
  const total=S.members.reduce((t,m)=>t+(m.parts||1),0);
  const paidIn=m=>per?S.pays.filter(p=>p.member_id===m.id&&p.status==='validated'&&p.paid_at>=per.start_date&&p.paid_at<=per.end_date).reduce((t,p)=>t+p.amount,0):0;
  const upToDate=m=>!!per&&paidIn(m)>=reqOf(m);
  const drawn=m=>act.filter(x=>x.member_id===m.id).length;
  const eligible=S.members.reduce((t,m)=>t+(upToDate(m)?(m.parts||1)-drawn(m):0),0);
  const done=!!per&&act.some(x=>x.period_start===per.start_date);
  openSheet(`${X}<h2>🎲 Tirage au sort</h2>
  <div class="box"><b>${active?'Cycle en cours':'Aucun cycle en cours'}</b><p class="sub">${total} parts au total · ${act.length} tirées · ${Math.max(total-act.length,0)} restantes</p>
  <p class="sub">Période : ${per?esc(periodLabel(per)):'aucune période ouverte'}</p>
  <p class="sub">Parts à jour pouvant être tirées ce tour : <b>${eligible}</b></p>
  ${canEdit()?(!per?'<p class="sub">Ouvrez d’abord une période de versement.</p>':(done?'<p class="sub">Le tirage de cette période est déjà fait.</p>':(eligible>0?'<button class="btn" onclick="doDraw()">🎲 Tirer au sort ce tour</button>':'<p class="sub">Aucune part éligible pour le moment.</p>'))):''}
  ${canEdit()&&cyc?'<button class="btn alt" onclick="newCycle()">Commencer un nouveau cycle</button>':''}</div>
  <div class="box"><b>Qui est à jour ce tour</b>${S.members.length?S.members.map(m=>`<div class="pay"><span>${esc(m.full_name)}<br><span class="sub">${m.parts||1} part${(m.parts||1)>1?'s':''} · tirée${drawn(m)>1?'s':''} : ${drawn(m)}/${m.parts||1} · doit ${fmt(reqOf(m))}</span></span><span class="st ${upToDate(m)?'s-paid':'s-due'}">${upToDate(m)?'À jour':'Pas à jour'}</span></div>`).join(''):'<p class="sub">Aucun adhérent.</p>'}</div>
  <div class="box"><b>Historique des tirages</b>${draws.length?draws.map(x=>`<div class="pay"><span><b>${esc(x.member_name)}</b> · part n°${x.part_no}<br><span class="sub">${esc(dfr(x.drawn_at.slice(0,10)))} · pot ${fmt(x.pot_amount)}</span></span>${x.paid_out?'<span class="st s-paid">Pot remis</span>':(canEdit()?`<button class="link" onclick="markPaid('${x.id}')">Marquer remis</button>`:'<span class="st s-pend">À remettre</span>')}</div>`).join(''):'<p class="sub">Aucun tirage pour le moment.</p>'}</div>`);
}
async function doDraw(){
  if(!confirm('Lancer le tirage au sort ? Il est définitif et ne peut pas être refait.'))return;
  const {data,error}=await sb.rpc('tontine_draw',{p_assoc:S.assoc.id});
  if(error)return toast(error.message);
  const msg=`🎲 Tirage de la tontine (${periodLabel(S.period)}) : ${data.member_name} (part n°${data.part_no}) reçoit le pot de ${fmt(data.pot_amount)}.\nTous les tirages : ${here()}#t=${S.assoc.slug}`;
  openSheet(`${X}<h2>🎉 Résultat du tirage</h2><div class="rc"><b>${esc(data.member_name)}</b><div>Part n°${data.part_no}</div><div class="sub">Pot : ${fmt(data.pot_amount)}</div></div>
  <div class="msg" style="margin-top:12px">${esc(msg)}</div>
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Annoncer sur WhatsApp</a>
  <button class="btn alt" onclick="tontineSheet()">Retour au tirage</button>`);
}
async function markPaid(id){const {error}=await sb.rpc('tontine_mark_paid',{p_draw:id});if(error)return toast(error.message);toast('Pot marqué comme remis');tontineSheet()}
async function newCycle(){
  if(!confirm('Commencer un nouveau cycle ? Toutes les parts pourront de nouveau être tirées.'))return;
  const {error}=await sb.rpc('tontine_new_cycle',{p_assoc:S.assoc.id});
  if(error)return toast(error.message);
  toast('Nouveau cycle commencé');tontineSheet();
}

/* ----- Réglages et transparence ----- */
function settingsSheet(){
  const a=S.assoc,ro=canEdit()?'':'disabled';
  const opt=(arr,cur)=>arr.map(([v,l])=>`<option value="${v}"${cur===v?' selected':''}>${l}</option>`).join('');
  openSheet(`${X}<h2>Réglages de l’association</h2>
  <label for="s-n">Nom</label><input id="s-n" value="${esc(a.name)}" ${ro}>
  <label for="s-s">Sous-titre (par exemple l’année)</label><input id="s-s" value="${esc(a.sub_title||'')}" ${ro}>
  <label for="s-ty">Type</label><select id="s-ty" ${ro}>${opt([['religieuse','Association religieuse ou autre'],['tontine','Tontine']],a.type)}</select>
  <label style="display:flex;gap:8px;align-items:flex-start;color:var(--ink)"><input type="checkbox" id="s-dr" ${a.draw_enabled?'checked':''} ${ro}> Activer le tirage au sort (désigne qui reçoit le pot). Facultatif, désactivé par défaut.</label>
  <label for="s-pk">Les versements s’ouvrent par</label><select id="s-pk" ${ro}>${opt([['jour','Jour'],['semaine','Semaine'],['mois','Mois']],a.period_kind)}</select>
  <label for="s-am">Type de montant</label><select id="s-am" ${ro}>${opt([['libre','Montant libre : l’adhérent indique ce qu’il a versé'],['fixe','Montant fixe obligatoire']],a.amount_mode)}</select>
  <label for="s-fx">Montant fixe en FCFA (si « montant fixe »)</label><input id="s-fx" type="number" inputmode="numeric" value="${a.fixed_amount||0}" ${ro}>
  <label for="s-m">Montant minimum en FCFA (si « montant libre »)</label><input id="s-m" type="number" inputmode="numeric" value="${a.min_amount}" ${ro}>
  <p class="sub">Dans les deux cas, la preuve de paiement est obligatoire pour l’adhérent.</p>
  <label for="s-d">Numéro(s) de dépôt, affiché(s) aux adhérents et dans les rappels</label><textarea id="s-d" rows="3" ${TA} ${ro}>${esc(a.deposit_info||'')}</textarea>
  ${canEdit()?fileField('s-logo','🖼 '+(a.logo_url?'Changer le logo':'Ajouter un logo'))+fileField('s-img','📷 '+(a.activity_image_url?'Changer l’image de l’activité':'Ajouter une image de l’activité')):''}
  ${a.logo_url?`<img class="logo" src="${esc(a.logo_url)}" alt="">`:''}${a.activity_image_url?`<img src="${esc(a.activity_image_url)}" alt="" style="width:100%;border-radius:12px;margin-top:8px">`:''}
  <label for="s-v">Verset ou mot d’accueil (facultatif)</label><input id="s-v" value="${esc(a.verse||'')}" ${ro}>
  <label for="s-r">Référence du verset</label><input id="s-r" value="${esc(a.verse_ref||'')}" ${ro}>
  <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="s-sh" ${a.show_names?'checked':''} ${ro}> Afficher les noms des donateurs sur la page de transparence</label>
  <p class="sub">Demandez l’accord des adhérents avant d’afficher leurs noms.</p>
  ${canEdit()?'<button class="btn" id="s-btn" onclick="saveSettings()">Enregistrer</button>':''}`);
}
async function saveSettings(){
  const btn=$('s-btn');btn.disabled=true;btn.textContent='Enregistrement…';
  try{
    const patch={name:$('s-n').value.trim()||S.assoc.name,sub_title:$('s-s').value.trim(),min_amount:Math.max(0,parseInt($('s-m').value)||0),verse:$('s-v').value.trim(),verse_ref:$('s-r').value.trim(),show_names:$('s-sh').checked,type:$('s-ty').value,draw_enabled:$('s-dr').checked,period_kind:$('s-pk').value,amount_mode:$('s-am').value,fixed_amount:Math.max(0,parseInt($('s-fx').value)||0),deposit_info:$('s-d').value.trim()};
    if(patch.amount_mode==='fixe'&&patch.fixed_amount<=0)throw new Error('Indiquez le montant fixe.');
    const lf=$('s-logo').files[0],af=$('s-img').files[0];
    if(lf)patch.logo_url=await uploadPublic(lf,S.assoc.id,'logo',512,'image/png');
    if(af)patch.activity_image_url=await uploadPublic(af,S.assoc.id,'activity',1280,'image/jpeg');
    const {error}=await sb.from('associations').update(patch).eq('id',S.assoc.id);
    if(error)throw error;
    S.assoc={...S.assoc,...patch};render();closeSheet();toast('Réglages enregistrés');
  }catch(e){toast(e.message||'Erreur');btn.disabled=false;btn.textContent='Enregistrer'}
}
function transpSheet(){
  const url=here()+'#t='+S.assoc.slug;
  openSheet(`${X}<h2>Page de transparence</h2><p class="sub">Les adhérents ouvrent ce lien, sans se connecter. Ils voient les montants${S.assoc.show_names?' et les noms':''}, jamais les numéros de téléphone ni les preuves.</p>
  <div class="box" style="word-break:break-all">${esc(url)}</div>
  <a class="btn" target="_blank" rel="noopener" href="${esc(url)}">Ouvrir la page</a>
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Récapitulatif des versements : '+url)}">Partager sur WhatsApp</a>`);
}

/* ====== ADHÉRENT (lien personnel) ====== */
async function viewMember(token){
  const {data,error}=await sb.rpc('member_get',{p_token:token});
  if(error||!data)return page('<div class="top"><h1>Lien invalide</h1><p class="sub">Demandez un nouveau lien à votre association.</p></div>');
  const a=data.association,m=data.member,paid=data.paid,rest=Math.max(m.amount_due-paid,0),first=m.name.split(' ')[0],fixed=a.amount_mode==='fixe',req=data.required||((fixed?a.fixed_amount:a.min_amount)*(data.parts||1));
  page(`${brand(a)}${banner(a)}
  <div class="box"><b>Bonjour ${esc(first)}</b><br>Versements validés : ${fmt(paid)}${m.amount_due>0?' sur '+fmt(m.amount_due):''}</div>
  ${(data.parts||1)>1?`<div class="box">Vous avez <b>${data.parts} parts</b> : cotisation à chaque tour = <b>${fmt(req)}</b>.</div>`:''}
  ${data.open_period?`<div class="box">Versements ouverts : <b>${esc(periodLabel(data.open_period))}</b></div>`:''}
  ${depBox(a)}
  ${teamBox(data.team)}
  ${!data.kyc_done?kycForm(token,data.association_id):data.pending?'<div class="box"><b>Cotisation envoyée</b> : elle est en attente de validation par l’administrateur. Vous recevrez votre reçu.</div>':
   `<div class="box"><b>Cotisation</b><p class="sub">${fixed?'Le montant est fixé par votre association. Joignez la preuve de paiement.':'Indiquez le montant que vous avez réellement versé et joignez la preuve de paiement.'}</p>
    <label for="m-amt">${fixed?'Montant à verser (FCFA)':'Montant réellement versé (FCFA, minimum '+Number(req).toLocaleString('fr-FR')+')'}</label><input id="m-amt" type="number" inputmode="numeric" value="${fixed?req:(rest>0?rest:req)}" ${fixed?'readonly':''}>
    <label for="m-mode">Comment avez-vous payé ?</label><select id="m-mode">${MODES.map(x=>`<option>${x}</option>`).join('')}</select>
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
  page(`${brand(data.association)}${banner(data.association)}
  <div class="rc"><span class="sub">Reçu de cotisation n°</span><b>${esc(data.receipt_no)}</b><div>${esc(data.member)}</div><div>${fmt(data.amount)} · ${esc(data.method)}</div><div class="sub">${esc(dfr(data.date))} · réf. ${esc(data.reference||'—')}</div></div>
  <p class="sub" style="text-align:center;margin-top:12px">Merci pour votre soutien.</p>`);
}
async function viewAnnounce(slug){
  const {data:a,error}=await sb.rpc('announce_get',{p_slug:slug});
  if(error||!a)return page('<div class="top"><h1>Page introuvable</h1></div>');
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
  const txt='Récapitulatif des versements — '+data.name+'\n'+rows.map((r,i)=>`${i+1}. ${dfr(r.date)} : ${fmt(r.amount)}${r.name?' ('+r.name+')':''}`).join('\n')+'\nTOTAL GÉNÉRAL : '+fmt(data.total);
  page(`<div class="top"><h1>${esc(data.name)}</h1><p class="sub">Transparence des versements</p></div>
  ${rows.length?`<div class="box" style="overflow-x:auto"><table><tr><th>N°</th><th>Date</th>${data.show_names?'<th>Nom</th>':''}<th>Montant</th></tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${dfr(r.date)}</td>${data.show_names?`<td>${esc(r.name||'')}</td>`:''}<td>${fmt(r.amount)}</td></tr>`).join('')}</table></div>`:'<div class="empty">Aucun versement pour le moment.</div>'}
  <div class="box"><span class="sub">Total général</span><br><b style="font-size:24px">${fmt(data.total)}</b></div>
  ${drawsBox(data.draws)}
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Partager sur WhatsApp</a>`);
}

if(sb)route();
