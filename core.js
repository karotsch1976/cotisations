/* ====== Connexion à votre projet Supabase (clé publique, sans danger) ====== */
const SB_URL='https://jzoxmzxxenpnkciivpnx.supabase.co';
const SB_KEY='sb_publishable_rytpCd6oNACVZhyOu411Tg_xnqfuN1t';

const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG=window.SAAS_CONFIG||{currencies:{FCFA:{symbol:'FCFA',position:'after',decimals:0,sep:'\u00a0',dec:','}},paymentMethodsByCurrency:{FCFA:['Wave','Orange Money','MTN MoMo','Espèces','Virement bancaire']},otherMethods:[],formatAmount:function(n){return Number(n||0).toLocaleString('fr-FR')+'\u00a0FCFA'},getFeedbackWhatsAppUrl:function(){return '#'}};
let CUR='FCFA';
const curCode=c=>(!c||c==='XOF'||c==='XAF')?'FCFA':c;
function setCur(c){CUR=curCode(c)}
const fmt=n=>CFG.formatAmount(n,CUR);
const cs=()=>((CFG.currencies||{})[CUR]||{symbol:CUR}).symbol;
const MON=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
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
function phoneField(id,label){return `<label for="${id}">${label}</label><div style="display:flex;gap:8px"><select id="${id}-c" style="flex:0 0 34%"><option value="__" selected>Pays…</option>${CODES.map(c=>`<option value="${c.c}">${c.l.split(' ')[0]} ${c.c?'+'+c.c:'Autre'}</option>`).join('')}</select><input id="${id}" type="tel" inputmode="tel" placeholder="Numéro (ou +indicatif…)" style="flex:1"></div>`}
function readPhone(id){const v=$(id).value.trim();if(!v)return {empty:true};const code=$(id+'-c').value;if(!v.startsWith('+')&&!v.startsWith('00')&&code==='__')return {n:null,needCountry:true};return {n:norm(v,code==='__'?'':code)}}
const allMethods=()=>{const t=new Set();Object.values(CFG.paymentMethodsByCurrency||{}).forEach(a=>a.forEach(x=>t.add(x)));(CFG.otherMethods||[]).forEach(x=>t.add(x));return [...t]};
function methodSelect(id){const l=(CFG.paymentMethodsByCurrency||{})[CUR]||allMethods().slice(0,8);return `<select id="${id}" onchange="if(this.value==='__more')expandMethods(this)">${l.map(x=>`<option>${esc(x)}</option>`).join('')}<option value="__more">➕ Afficher tous les moyens</option></select>`}
function expandMethods(sel){sel.innerHTML=allMethods().map(x=>`<option>${esc(x)}</option>`).join('');sel.selectedIndex=0}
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
