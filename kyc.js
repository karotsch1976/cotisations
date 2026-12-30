/* ====== Identité : approuver ou rejeter avec motif (v2) ====== */
(function(){
const MOTIFS=['Photo floue ou illisible','Pièce d’identité expirée ou incomplète','Le visage n’est pas visible','La photo ne correspond pas à la pièce','Autre motif'];
const rpc=async(n,a)=>{const {data,error}=await sb.rpc(n,a||{});if(error)throw error;return data};
const d10=s=>String(s||'').slice(0,10);
function augment(){
  const sheet=$('sheet');if(!sheet)return;
  const box=[...sheet.querySelectorAll('.box')].find(b=>/^Identité/.test(b.textContent.trim()));
  if(!box||box.dataset.k)return;
  const b0=box.querySelector('[onclick*="delKyc"],[onclick*="kycAssist"]');if(!b0)return;
  const mt=/'([^']+)'/.exec(b0.getAttribute('onclick'));if(!mt)return;
  box.dataset.k='1';
  const id=mt[1],m=S.members.find(x=>x.id===id);if(!m)return;
  const has=m.id_photo_path&&m.face_photo_path;let h='';
  if(has){
    const ok=m.kyc_status==='approved';
    h+=`<p class="sub"><span class="st ${ok?'s-paid':'s-pend'}">${ok?'Approuvé':'À vérifier'}</span>${ok&&m.kyc_checked_at?' le '+esc(dfr(d10(m.kyc_checked_at))):''}</p>`;
    if(canEdit())h+=(ok?'':`<button class="btn" onclick="kycApprove('${id}')">✔ Approuver le dossier</button>`)+`<button class="btn red" onclick="kycRejectForm('${id}')">Rejeter avec motif</button>`;
  }else if(m.kyc_status==='rejected'){
    h+=`<p class="sub err">Dossier rejeté${m.kyc_checked_at?' le '+esc(dfr(d10(m.kyc_checked_at))):''} : ${esc(m.kyc_reject_reason||'')}. L’adhérent doit renvoyer ses photos depuis son lien personnel.</p>`;
  }
  if(h){const d=document.createElement('div');d.innerHTML=h;box.appendChild(d)}
}
function safe(){try{augment()}catch(e){const s=$('sheet');if(s){const p=document.createElement('p');p.className='sub err';p.textContent='Erreur identité : '+(e.message||e);s.appendChild(p)}}}
async function kycApprove(id){
  try{await rpc('kyc_approve',{p_member:id});await loadData();renderDyn();memberSheet(id);toast('Dossier approuvé')}catch(e){toast(e.message||'Erreur')}
}
function kycRejectForm(id){
  const m=S.members.find(x=>x.id===id);if(!m)return;
  openSheet(`${X}<h2>Rejeter le dossier</h2><p class="sub">${esc(m.full_name)}. Les deux photos seront supprimées et l’adhérent devra les renvoyer. Il verra le motif sur son lien personnel.</p>
  <label for="kr-s">Motif</label><select id="kr-s">${MOTIFS.map(x=>`<option>${esc(x)}</option>`).join('')}</select>
  <label for="kr-t">Précision (obligatoire pour « Autre motif »)</label><textarea id="kr-t" rows="3" maxlength="200" ${TA}></textarea>
  <p class="sub err" id="kr-err"></p><button class="btn red" id="kr-b" onclick="kycReject('${id}')">Rejeter et supprimer les photos</button>
  <button class="btn alt" onclick="memberSheet('${id}')">Annuler</button>`);
}
async function kycReject(id){
  const s=$('kr-s').value,t=$('kr-t').value.trim(),err=$('kr-err');
  if(s==='Autre motif'&&t.length<3)return err.textContent='Précisez le motif.';
  const reason=t?(s==='Autre motif'?t:s+' : '+t):s,b=$('kr-b');b.disabled=true;b.textContent='Envoi…';
  try{
    const r=await rpc('kyc_reject',{p_member:id,p_reason:reason});
    try{await sb.storage.from('identity').remove([r.id_path,r.face_path].filter(Boolean))}catch(e){}
    await loadData();renderDyn();memberSheet(id);toast('Dossier rejeté');
  }catch(e){err.textContent=e.message||'Erreur';b.disabled=false;b.textContent='Rejeter et supprimer les photos'}
}
Object.assign(window,{kycApprove,kycRejectForm,kycReject});
const sh=$('sheet');
if(sh)new MutationObserver(safe).observe(sh,{childList:true,subtree:true});

const K0=window.kycForm;
if(K0)window.kycForm=function(token,assocId){
  setTimeout(async()=>{
    const el=$('k-rej');if(!el)return;
    try{const i=await rpc('member_kyc_info',{p_token:token});
      if(i&&i.status==='rejected'&&i.reason)el.innerHTML=`<div class="box" style="border-color:var(--red)"><b class="err">Votre dossier a été refusé</b><p class="sub">Motif : ${esc(i.reason)}</p><p class="sub">Merci de reprendre vos photos et de les renvoyer ci-dessous.</p></div>`}catch(e){}
  },80);
  return '<div id="k-rej"></div>'+K0.apply(this,arguments);
};
})();
