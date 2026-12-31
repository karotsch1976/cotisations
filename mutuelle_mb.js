/* ====== Mutuelle : remboursement déclaré par le membre, validé par le bureau ====== */
(function(){
const rpc=async(n,a)=>{const {data,error}=await sb.rpc(n,a||{});if(error)throw error;return data};
const d10=s=>String(s||'').slice(0,10);
const app=()=>document.getElementById('app');
/* ---------- page du membre (#m=jeton) ---------- */
let memBusy=false,memNone={};
async function tryMember(){
  const h=location.hash;if(!h.startsWith('#m='))return;
  const A=app();if(!A||document.getElementById('mb-adv')||memBusy)return;
  const first=A.querySelector('.box');if(!first||!/Bonjour/.test(first.textContent))return;
  const token=h.slice(3);if(memNone[token]&&Date.now()-memNone[token]<20000)return;
  memBusy=true;let d=null;
  try{d=await rpc('member_advance_get',{p_token:token})}catch(e){}
  memBusy=false;
  if(!d){memNone[token]=Date.now();return}
  if(location.hash!==h||document.getElementById('mb-adv'))return;
  const f2=A.querySelector('.box');if(!f2)return;
  setCur(d.currency);
  const bar=Math.min(100,Math.round(d.repaid*100/d.amount));
  let form='';
  if(d.pending)form=`<p class="sub"><b>Remboursement de ${fmt(d.pending.amount)} envoyé.</b> Il est en attente de validation par le bureau. Vous recevrez votre reçu.</p>`;
  else form=`${d.refused?`<p class="sub err">Votre dernière déclaration (${fmt(d.refused.amount)}) a été refusée${d.refused.reason?' : '+esc(d.refused.reason):''}. Vous pouvez la renvoyer.</p>`:''}
    <p class="sub">Indiquez le montant que vous avez réellement envoyé, exactement comme sur la preuve de paiement.</p>
    <label for="mb-amt">Montant versé (${cs()}), reste ${fmt(d.left)}</label><input id="mb-amt" type="number" inputmode="numeric" min="1" max="${d.left}" value="${d.left}">
    <label for="mb-mode">Comment avez-vous envoyé l’argent ?</label>${methodSelect('mb-mode')}
    ${proofField('mb-file')}
    <label for="mb-ref">Référence de la transaction</label><input id="mb-ref" placeholder="ID du SMS de confirmation">
    <p class="sub err" id="mb-err"></p><button class="btn" id="mb-btn">Envoyer mon remboursement</button>`;
  const box=document.createElement('div');box.id='mb-adv';box.className='box';
  box.innerHTML=`<b>Mon avance</b><p class="sub">Avance de <b>${fmt(d.amount)}</b> à rembourser avant le ${esc(dfr(d10(d.due_date)))}.<br>Remboursé : ${fmt(d.repaid)} · Reste : <b>${fmt(d.left)}</b></p>
  <div class="bar" style="margin:8px 0"><i style="width:${bar}%"></i></div>
  ${(d.repayments||[]).map(p=>`<div class="pay"><span>${esc(dfr(d10(p.date)))}<br><span class="sub">Reçu ${esc(p.receipt_no||'')}</span></span><a class="link" href="${esc(here()+'#o='+p.token)}">Voir le reçu</a><b>${fmt(p.amount)}</b></div>`).join('')}
  ${form}`;
  f2.after(box);
  const btn=document.getElementById('mb-btn');
  if(btn)btn.onclick=async()=>{
    const err=document.getElementById('mb-err'),amt=parseInt($('mb-amt').value)||0,file=$('mb-file').files[0];err.textContent='';
    if(amt<=0||amt>d.left)return err.textContent='Montant invalide : il reste '+fmt(d.left)+' à rembourser.';
    if($('mb-mode').value==='__more')return err.textContent='Choisissez comment vous avez envoyé l’argent.';
    if(!file)return err.textContent='Joignez la preuve de paiement (photo ou capture).';
    btn.disabled=true;btn.textContent='Envoi…';
    try{
      const hf=await hashFile(file),proof=await uploadProof(file,d.association_id,token);
      await rpc('member_repay_declare',{p_token:token,p_amount:amt,p_method:$('mb-mode').value,p_reference:$('mb-ref').value.trim()||null,p_proof:proof,p_sha:hf.sha});
      toast('Remboursement envoyé');delete memNone[token];box.remove();tryMember();
    }catch(e){err.textContent=e.message||'Erreur';btn.disabled=false;btn.textContent='Envoyer mon remboursement'}
  };
}
/* ---------- écran du bureau : remboursements à valider ---------- */
let admBusy=false,dirty=0;
async function tryAdmin(){
  const sh=document.getElementById('sheet');if(!sh||admBusy||document.getElementById('mu-rq'))return;
  const g=sh.querySelector('.mu-g');if(!g||g.dataset.rq||typeof S==='undefined'||!S.assoc||S.assoc.type!=='mutuelle')return;
  g.dataset.rq='1';admBusy=true;let rows=[];
  try{rows=await rpc('repay_requests_list',{p_assoc:S.assoc.id})}catch(e){}
  admBusy=false;
  const g2=sh.querySelector('.mu-g');if(!g2||document.getElementById('mu-rq')||!rows.length)return;
  setCur(S.assoc.currency);
  const w=document.createElement('div');w.id='mu-rq';w.className='box';
  w.innerHTML=`<b>Remboursements à valider (${rows.length})</b><p class="sub">Comparez le montant saisi par le membre avec la photo de la preuve avant de valider.</p>`+
   rows.map(r=>`<div class="box"><b>${esc(r.member)}</b> · <b>${fmt(r.amount)}</b><br><span class="sub">${esc(r.method)}${r.reference?' · réf. '+esc(r.reference):''} · reste avant : ${fmt(r.left)}</span>
   <img data-proof="${esc(r.proof_path)}" alt="" style="width:100%;border-radius:12px;margin:8px 0">
   ${canEdit()?`<button class="btn" onclick="mbOk('${r.id}',${r.amount})">✅ Valider le remboursement</button><button class="btn red" onclick="mbNo('${r.id}')">❌ Refuser</button>`:''}</div>`).join('');
  g2.after(w);try{fillProofs()}catch(e){}
}
async function mbOk(id,amt){
  if(!confirm('Valider ce remboursement de '+fmt(amt)+' ? Vérifiez que le montant correspond à la photo.'))return;
  try{const r=await rpc('repay_request_decide',{p_request:id,p_ok:true});toast('Reçu '+r.receipt_no+' créé');dirty=1;muList()}catch(e){toast(e.message||'Erreur')}
}
async function mbNo(id){
  const why=prompt('Motif du refus (visible par le membre)');if(why===null)return;
  try{await rpc('repay_request_decide',{p_request:id,p_ok:false,p_reason:why});toast('Remboursement refusé');dirty=1;muList()}catch(e){toast(e.message||'Erreur')}
}
Object.assign(window,{mbOk,mbNo});
/* ---------- accueil du bureau : rappel ---------- */
let homeBusy=false;
async function tryHome(){
  const row=document.getElementById('mu-row');if(!row||row.dataset.mb||homeBusy||typeof S==='undefined'||!S.assoc)return;
  row.dataset.mb='1';homeBusy=true;let rows=[];
  try{rows=await rpc('repay_requests_list',{p_assoc:S.assoc.id})}catch(e){}
  homeBusy=false;
  if(!rows.length||!document.body.contains(row))return;
  const k=document.createElement('div');k.className='sub';k.style.cssText='text-align:center;margin-top:6px;color:var(--amber,#f0a040)';
  k.textContent='⏳ '+rows.length+' remboursement'+(rows.length>1?'s':'')+' à valider';row.appendChild(k);
}
/* ---------- accueil : solde en caisse bien visible + mise à jour à la fermeture ---------- */
function tryCaisse(){
  const row=document.getElementById('mu-row');if(!row)return;
  const k=[...row.children].find(x=>x.classList&&x.classList.contains('sub')&&/^Solde en caisse :/.test(x.textContent));if(!k)return;
  const val=k.textContent.replace('Solde en caisse :','').trim();
  const c=document.createElement('div');c.id='mu-cash';
  c.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:10px;padding:16px 18px;margin:12px 0 6px;border-radius:18px;background:#16352a;border:2px solid #4bc08a';
  c.innerHTML='<span style="font-size:17px">Solde en caisse</span><b style="font-size:30px;color:#4bc08a">'+esc(val)+'</b>';
  k.replaceWith(c);
}
const CS0=window.closeSheet;
window.closeSheet=function(){const r=CS0&&CS0.apply(this,arguments);
  try{if(typeof S!=='undefined'&&S.assoc&&S.assoc.type==='mutuelle'&&S.adm&&!location.hash.startsWith('#')){setTimeout(()=>{try{window.render()}catch(e){}},250)}}catch(e){}
  dirty=0;return r};
/* ---------- page du membre : accès à la page de transparence ---------- */
let lkBusy=false;
async function tryLink(){
  const h=location.hash;if(!h.startsWith('#m='))return;
  const A=app();if(!A||lkBusy||document.getElementById('mb-tr'))return;
  const first=A.querySelector('.box');if(!first||!/Bonjour/.test(first.textContent))return;
  lkBusy=true;let d=null;
  try{d=await rpc('member_links',{p_token:h.slice(3)})}catch(e){}
  lkBusy=false;
  if(!d||!d.slug||location.hash!==h||document.getElementById('mb-tr'))return;
  const u=here()+(d.type==='mutuelle'?'#u=':'#t=')+encodeURIComponent(d.slug);
  const b=document.createElement('div');b.id='mb-tr';b.className='box';
  b.innerHTML='<b>Les comptes de l’association</b><p class="sub">Consultez en toute transparence les totaux et les responsables.</p><a class="btn alt" style="display:block;text-align:center" href="'+esc(u)+'">Voir la page de transparence</a>';
  const ps=[...A.querySelectorAll('p.sub')].find(x=>/demandez le lien de transparence/.test(x.textContent));
  if(ps)ps.replaceWith(b);else A.appendChild(b);
}
/* ---------- page publique : actualisation automatique ---------- */
function tryPub(){
  const A=app();if(!A||!location.hash.startsWith('#u=')||document.getElementById('mb-upd')||!A.querySelector('.box'))return;
  const p=document.createElement('p');p.id='mb-upd';p.className='sub';p.style.textAlign='center';
  const t=new Date();p.textContent='Mis à jour à '+String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')+' · actualisation automatique';A.appendChild(p);
}
setInterval(()=>{if(location.hash.startsWith('#u=')&&!document.hidden&&window.route)window.route()},30000);
function all(){tryMember();tryAdmin();tryHome();tryCaisse();tryLink();tryPub()}
if(window.MutationObserver)new MutationObserver(all).observe(document.body,{childList:true,subtree:true});
})();
