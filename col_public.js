/* ====== Collectes : pages publiques + outils communs ====== */
(function(){
const EV={deces:['🕊️','Décès'],fiancailles:['💍','Fiançailles'],mariage:['💒','Mariage'],projet:['🏗️','Projet familial'],autre:['🎗️','Autre événement']};
const evLabel=t=>{const e=EV[t]||EV.autre;return e[0]+' '+e[1]};
const d10=s=>String(s||'').slice(0,10);
const rpc=async(n,a)=>{const {data,error}=await sb.rpc(n,a||{});if(error)throw error;return data};
const st=document.createElement('style');
st.textContent='.bar{height:10px;background:var(--line);border-radius:99px;overflow:hidden}.bar>i{display:block;height:100%;background:var(--green);border-radius:99px}';
document.head.appendChild(st);
window.COLX={EV,evLabel,d10,rpc};
window.colCopy=function(t){try{navigator.clipboard.writeText(t).then(()=>toast('Lien copié'),()=>toast('Copie impossible'))}catch(e){toast('Copie impossible')}};

let POLL=null;
const stopPoll=()=>{if(POLL){clearInterval(POLL);POLL=null}};
const bar=(t,g)=>g>0?`<div class="bar" style="margin:10px 0 4px"><i style="width:${Math.min(100,Math.round(t*100/g))}%"></i></div><span class="sub">${Math.min(100,Math.round(t*100/g))} % de l’objectif de ${fmt(g)}</span>`:'';
function myTokens(slug){try{return JSON.parse(localStorage.getItem('ck_'+slug)||'[]')}catch(e){return []}}
function saveToken(slug,t,n,a){try{const l=myTokens(slug);l.unshift({t,n,a});localStorage.setItem('ck_'+slug,JSON.stringify(l.slice(0,20)))}catch(e){}}
function liveBox(d){
  const rows=(d.rows||[]).slice().reverse();
  return `<div class="box"><span class="sub">Total collecté</span><br><b style="font-size:26px">${fmt(d.total)}</b>${bar(d.total,d.goal)}
  <div class="sub" style="margin-top:6px">${d.count} versement${d.count>1?'s':''} validé${d.count>1?'s':''}</div></div>
  <div class="box"><b>Versements</b>${rows.length?rows.map(r=>`<div class="pay"><span>${esc(r.name)}<br><span class="sub">${esc(dfr(r.date))}</span></span><b>${fmt(r.amount)}</b></div>`).join(''):'<p class="sub">Aucun versement validé pour le moment.</p>'}</div>`;
}
function formHtml(d){
  if(d.state==='locked')return '<div class="box"><b>Collecte en pause</b><p class="sub">L’administrateur doit activer le service pour accepter de nouveaux versements. Revenez bientôt.</p></div>';
  if(d.state==='ended')return '<div class="box"><b>Collecte terminée</b><p class="sub">Elle n’accepte plus de versements. Le récapitulatif reste consultable ci-dessus.</p></div>';
  const fixed=d.amount_mode==='fixe',ref=fixed?d.fixed_amount:d.min_amount;
  return `${depBox(d)}<div class="box"><b>Faire un versement</b><p class="sub">Envoyez d’abord l’argent à l’administrateur (voir « Où verser »), puis remplissez ce formulaire avec la preuve de paiement. Aucun compte n’est nécessaire.</p>
  <label for="c-name">Votre nom ou vos initiales (visible par tous)</label><input id="c-name" maxlength="60" placeholder="Ex. Awa K. ou A.K." autocomplete="off">
  <label for="c-disp">Comment votre nom apparaît-il dans la liste publique ?</label><select id="c-disp"><option value="full">Mon nom tel que saisi</option><option value="initials">Mes initiales seulement</option><option value="anon">Anonyme</option></select>
  <p class="sub">L’administrateur voit toujours votre nom pour établir votre reçu.</p>
  <label for="c-ph">Téléphone (facultatif, visible seulement par l’administrateur)</label><input id="c-ph" type="tel" inputmode="tel" maxlength="30">
  <label for="c-amt">${fixed?'Montant à verser ('+cs()+')':'Montant versé ('+cs()+(ref>0?', minimum '+fmt(ref):'')+')'}</label><input id="c-amt" type="number" inputmode="numeric" min="0" value="${ref>0?ref:''}" ${fixed?'readonly':''}>
  <label for="c-mode">Comment avez-vous envoyé l’argent ?</label>${methodSelect('c-mode')}
  ${proofField('c-file')}
  <label for="c-ref">Référence de la transaction (facultatif)</label><input id="c-ref" maxlength="80" placeholder="ID du SMS de confirmation">
  <p class="sub err" id="c-err"></p><button class="btn" id="c-btn" onclick="cDeclare('${esc(d.slug)}',${fixed},${ref||0})">Envoyer mon versement</button></div>`;
}
async function viewCollection(slug){
  stopPoll();
  let d;try{d=await rpc('collection_get',{p_slug:slug})}catch(e){d=null}
  if(!d)return page('<div class="top"><h1>Collecte introuvable</h1><p class="sub">Vérifiez le lien reçu.</p></div>');
  d.slug=slug;setCur(d.currency);
  const mine=myTokens(slug),team=(d.admins||[]).filter(x=>x.photo);
  page(`${brand({name:d.assoc_name,logo_url:d.logo_url})}
  <div class="box"><span class="sub">${evLabel(d.event_type)}</span><h2 style="margin-top:4px">${esc(d.title)}</h2>${d.ends_at?`<p class="sub">Ouverte jusqu’au ${esc(dfr(d10(d.ends_at)))}</p>`:''}</div>
  <div id="c-live">${liveBox(d)}</div><div id="c-form">${formHtml(d)}</div>
  ${mine.length?`<div class="box"><b>Mes versements sur cet appareil</b>${mine.map(x=>`<div class="pay"><span>${esc(x.n)}<br><span class="sub">${fmt(x.a)}</span></span><a class="link" href="#k=${esc(x.t)}">Suivre / reçu</a></div>`).join('')}</div>`:''}
  ${teamBox(team)}`);
  POLL=setInterval(async()=>{
    if(!location.hash.startsWith('#c='+slug)||!$('c-live')){stopPoll();return}
    try{
      const n=await rpc('collection_get',{p_slug:slug});if(!n)return;setCur(n.currency);
      $('c-live').innerHTML=liveBox(n);
      if(n.state!==d.state&&$('c-name')&&!$('c-name').value)viewCollection(slug);
    }catch(e){}
  },20000);
}
async function cDeclare(slug,fixed,ref){
  const name=$('c-name').value.trim(),amt=parseInt($('c-amt').value)||0,err=$('c-err'),file=$('c-file').files[0];
  if(!name)return err.textContent='Indiquez votre nom ou vos initiales.';
  if(amt<=0)return err.textContent='Saisissez un montant supérieur à 0.';
  if(fixed&&amt!==ref)return err.textContent='Le montant à verser est de '+fmt(ref);
  if(!fixed&&amt<ref)return err.textContent='Montant minimum : '+fmt(ref);
  if(!file)return err.textContent='Joignez la preuve de paiement (photo ou capture).';
  if($('c-mode').value==='__more')return err.textContent='Choisissez comment vous avez envoyé l’argent.';
  const btn=$('c-btn');btn.disabled=true;btn.textContent='Envoi…';err.textContent='';
  try{
    const assoc=await rpc('collection_assoc',{p_slug:slug});
    const hf=await hashFile(file),proof=await uploadProof(file,assoc,'c');
    const r=await rpc('collection_declare',{p_slug:slug,p_name:name,p_phone:$('c-ph').value.trim()||null,p_amount:amt,p_method:$('c-mode').value,p_reference:$('c-ref').value.trim()||null,p_proof_path:proof,p_sha:hf.sha});
    try{await rpc('collection_set_display',{p_track:r.track,p_mode:$('c-disp').value})}catch(e){}
    saveToken(slug,r.track,name,amt);toast('Versement envoyé');location.hash='#k='+r.track;
  }catch(e){err.textContent=e.message||'Erreur';btn.disabled=false;btn.textContent='Envoyer mon versement'}
}
async function viewTrack(token){
  stopPoll();
  let d;try{d=await rpc('collection_track',{p_token:token})}catch(e){d=null}
  if(!d)return page('<div class="top"><h1>Lien introuvable</h1><p class="sub">Vérifiez le lien de suivi reçu.</p></div>');
  setCur(d.currency);
  const s=d.status;
  page(`${brand({name:d.assoc_name,logo_url:d.logo_url})}<div class="box"><b>${esc(d.title)}</b></div>
  ${s==='validated'?`<div class="rc"><span class="sub">Reçu de versement n°</span><b>${esc(d.receipt_no)}</b><div>${esc(d.name)}</div><div>${fmt(d.amount)} · ${esc(d.method)}</div><div class="sub">${esc(dfr(d.date))} · réf. ${esc(d.reference||'—')}</div></div><p class="sub" style="text-align:center;margin-top:12px">Merci pour votre soutien.</p>`
  :s==='refused'?'<div class="box" style="border-color:var(--red)"><b class="err">Versement refusé</b><p class="sub">L’administrateur n’a pas pu valider ce versement. Contactez-le, ou refaites un envoi avec une preuve lisible.</p></div>'
  :`<div class="box"><b>Versement reçu : en attente de validation</b><p class="sub">${esc(d.name)} · ${fmt(d.amount)} · ${esc(d.method)}. Cette page se met à jour toute seule dès que l’administrateur valide : votre reçu numéroté s’affichera ici.</p></div>`}
  <div class="box"><span class="sub">Total collecté</span><br><b style="font-size:22px">${fmt(d.total)}</b>${bar(d.total,d.goal)}</div>
  ${s==='validated'?`<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Mon reçu n° '+d.receipt_no+' ('+fmt(d.amount)+') pour « '+d.title+' » ('+d.assoc_name+') : '+location.href)}">Envoyer mon reçu sur WhatsApp</a>`:''}
  <a class="btn" href="#c=${esc(d.slug)}">Voir la collecte et les versements</a>
  <button class="btn alt" onclick="colCopy(location.href)">Copier mon lien de suivi</button>`);
  if(s==='pending')POLL=setInterval(async()=>{
    if(location.hash!=='#k='+token){stopPoll();return}
    try{const n=await rpc('collection_track',{p_token:token});if(n&&n.status!=='pending')viewTrack(token)}catch(e){}
  },15000);
}
window.cDeclare=cDeclare;window.viewCollection=viewCollection;window.viewTrack=viewTrack;

/* aiguillage : #c= (collecte) et #k= (suivi) */
const R0=window.route;
window.removeEventListener('hashchange',R0);
window.route=function(){const h=location.hash;if(h.startsWith('#c='))return viewCollection(h.slice(3));if(h.startsWith('#k='))return viewTrack(h.slice(3));stopPoll();return R0()};
window.addEventListener('hashchange',window.route);
})();
