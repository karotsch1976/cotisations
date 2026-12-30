/* ====== Collectes : espace administrateur ====== */
(function(){
const {EV,evLabel,d10,rpc}=window.COLX;
let COL={cols:[],pays:[],passes:[]};
async function colLoad(){
  const a=S.assoc.id;
  const [c,p,l]=await Promise.all([
    sb.from('collections').select('*').eq('association_id',a).order('created_at',{ascending:false}),
    sb.from('collection_payments').select('*').eq('association_id',a).order('created_at',{ascending:false}),
    rpc('pass_list',{p_assoc:a})]);
  if(c.error)throw c.error;if(p.error)throw p.error;
  COL={cols:c.data,pays:p.data,passes:l||[]};
}
function stateOf(c){
  const n=COL.pays.filter(p=>p.collection_id===c.id&&p.status!=='refused').length;
  if(c.status==='closed')return {k:'end',t:'Clôturée',n};
  if(c.status==='active')return new Date(c.ends_at)<=new Date()?{k:'lock',t:'Pass expiré',n,exp:true}:{k:'ok',t:'Active jusqu’au '+dfr(d10(c.ends_at)),n};
  if(n>=5)return {k:'lock',t:'Pass à activer',n};
  const r=5-n;return {k:'free',t:r+' dépôt'+(r>1?'s':'')+' gratuit'+(r>1?'s':''),n};
}
const badge=s=>`<span class="st ${s.k==='ok'?'s-paid':s.k==='lock'?'s-due':'s-pend'}">${esc(s.t)}</span>`;
async function colList(){
  try{setCur(S.assoc.currency);await colLoad()}catch(e){return toast(e.message||'Erreur')}
  openSheet(`${X}<h2>Collectes</h2><p class="sub">Cotisations pour un événement précis (décès, mariage, projet…). Les participants n’ont pas besoin de compte.</p>
  ${canEdit()?'<button class="btn" onclick="colNew()">+ Nouvelle collecte</button>':''}
  <div style="margin-top:12px">${COL.cols.length?COL.cols.map(c=>{
    const s=stateOf(c),ps=COL.pays.filter(p=>p.collection_id===c.id),pen=ps.filter(p=>p.status==='pending').length,tot=ps.filter(p=>p.status==='validated').reduce((a,p)=>a+p.amount,0);
    return `<button class="item" onclick="colOpen('${c.id}')"><span class="av">${(EV[c.event_type]||EV.autre)[0]}</span><span class="grow"><div class="nm">${esc(c.title)}</div><div class="meta">${fmt(tot)}${c.goal>0?' sur '+fmt(c.goal):''}${pen?' · <b style="color:var(--orange)">'+pen+' à valider</b>':''}</div><div style="margin-top:6px">${badge(s)}</div></span></button>`}).join(''):'<div class="empty">Aucune collecte pour le moment.</div>'}</div>`);
}
const rcMsg=(p,c)=>'Bonjour '+String(p.real_name||p.display_name||'').split(' ')[0]+', voici votre reçu n° '+(p.receipt_no||'')+' ('+fmt(p.amount)+') pour « '+c.title+' » ('+S.assoc.name+'). Vous pouvez le consulter ici : '+here()+'#k='+p.track_token;
function colMode(){const f=$('cn-m').value==='fixe';$('cn-lib').style.display=f?'none':'block';$('cn-fix').style.display=f?'block':'none'}
async function colNew(){
  setCur(S.assoc.currency);
  let passes;try{passes=await rpc('pass_list',{p_assoc:S.assoc.id})}catch(e){return toast(e.message||'Erreur')}
  openSheet(`${X}<h2>Nouvelle collecte</h2>
  <label for="cn-t">Titre</label><input id="cn-t" maxlength="80" placeholder="Ex. Décès de Papa Kouassi">
  <label for="cn-ty">Type d’événement</label><select id="cn-ty">${Object.keys(EV).map(k=>`<option value="${k}">${evLabel(k)}</option>`).join('')}</select>
  <label for="cn-g">Objectif à atteindre (${cs()}), facultatif</label><input id="cn-g" type="number" inputmode="numeric" min="0">
  <label for="cn-m">Montant des versements</label><select id="cn-m" onchange="colMode()"><option value="libre">Libre : chacun donne ce qu’il veut</option><option value="fixe">Montant fixe pour tous</option></select>
  <div id="cn-lib"><label for="cn-min">Montant minimum (${cs()}), facultatif</label><input id="cn-min" type="number" inputmode="numeric" min="0" value="0"></div>
  <div id="cn-fix" style="display:none"><label for="cn-fx">Montant fixe (${cs()})</label><input id="cn-fx" type="number" inputmode="numeric" min="0"></div>
  <label for="cn-dep">Où verser (numéros, moyens de paiement)</label><textarea id="cn-dep" rows="3" ${TA}>${esc(S.assoc.deposit_info||'')}</textarea>
  <div class="box"><b>Durée du pass</b><p class="sub">Les 5 premiers dépôts sont gratuits. Au 6e, le règlement unique du pass devient obligatoire. La durée démarre à l’activation.</p>
  ${passes.map((p,i)=>`<label style="display:flex;gap:10px;align-items:flex-start;color:var(--ink);margin:10px 0 0"><input type="radio" name="cn-p" value="${p.id}"${i===0?' checked':''} style="margin-top:4px;width:auto"><span><b>${esc(p.label)} · ${fmt(p.price)}</b><br><span class="sub">${esc(p.description)}</span></span></label>`).join('')}</div>
  <p class="sub err" id="cn-err"></p><button class="btn" id="cn-b" onclick="colCreate()">Créer la collecte</button>`);
}
async function colCreate(){
  const err=$('cn-err'),pass=document.querySelector('input[name=cn-p]:checked'),t=$('cn-t').value.trim(),fixed=$('cn-m').value==='fixe';
  if(!t)return err.textContent='Donnez un titre à la collecte.';
  if(!pass)return err.textContent='Choisissez la durée du pass.';
  if(fixed&&!(parseInt($('cn-fx').value)>0))return err.textContent='Indiquez le montant fixe.';
  const b=$('cn-b');b.disabled=true;b.textContent='Création…';
  try{
    const c=await rpc('collection_create',{p_assoc:S.assoc.id,p_pass:pass.value,p_title:t,p_type:$('cn-ty').value,p_goal:parseInt($('cn-g').value)||0,p_mode:fixed?'fixe':'libre',p_min:parseInt($('cn-min').value)||0,p_fixed:parseInt($('cn-fx').value)||0,p_deposit:$('cn-dep').value.trim()});
    toast('Collecte créée');colOpen(c.id);
  }catch(e){err.textContent=e.message||'Erreur';b.disabled=false;b.textContent='Créer la collecte'}
}
async function colOpen(id,skip){
  setCur(S.assoc.currency);
  if(!skip){try{await colLoad()}catch(e){return toast(e.message||'Erreur')}}
  const c=COL.cols.find(x=>x.id===id);if(!c)return colList();
  const s=stateOf(c),ps=COL.pays.filter(p=>p.collection_id===id),pen=ps.filter(p=>p.status==='pending'),val=ps.filter(p=>p.status==='validated').reverse(),ref=ps.filter(p=>p.status==='refused'),
    tot=val.reduce((a,p)=>a+p.amount,0),url=here()+'#c='+c.slug,pass=COL.passes.find(x=>x.id===c.pass_id),
    ask='Bonjour, je souhaite activer le pass « '+(pass?pass.label:'')+' » pour la collecte « '+c.title+' » (association '+S.assoc.name+').',
    share='Collecte « '+c.title+' » ('+S.assoc.name+'). Pour participer et suivre les versements en direct : '+url;
  openSheet(`${X}<h2>${esc(c.title)}</h2><p class="sub">${evLabel(c.event_type)} ${badge(s)}</p>
  ${s.k==='lock'?`<div class="box" style="border-color:var(--orange)"><b>${s.exp?'Pass expiré':'Pass à activer'}</b><p class="sub">${s.exp?'La période du pass est terminée : plus aucun versement ne peut être enregistré ni validé.':'Les 5 dépôts gratuits sont utilisés.'} Pour continuer, réglez le pass « ${esc(pass?pass.label:'')} » : <b>${pass?fmt(pass.price):''}</b>, à l’équipe de l’application. La durée démarre à l’activation.</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${CFG.supportWhatsApp}?text=${encodeURIComponent(ask)}">💬 Demander l’activation</a></div>`:''}
  ${s.k==='free'?`<p class="sub">Au-delà des 5 dépôts gratuits : pass « ${esc(pass?pass.label:'')} » (${pass?fmt(pass.price):''}).</p>`:''}
  <div class="box"><span class="sub">Collecté</span><br><b style="font-size:24px">${fmt(tot)}</b>${c.goal>0?`<div class="bar" style="margin:10px 0 4px"><i style="width:${Math.min(100,Math.round(tot*100/c.goal))}%"></i></div><span class="sub">objectif ${fmt(c.goal)}</span>`:''}</div>
  <div class="box"><b>Lien à partager dans le groupe</b><p class="sub" style="word-break:break-all">${esc(url)}</p>
  <button class="btn alt" onclick="colCopy('${esc(url)}')">Copier le lien</button><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(share)}">Partager sur WhatsApp</a></div>
  ${pen.length?`<h3 style="margin:16px 0 0">À valider (${pen.length})</h3>${pen.map(p=>`<div class="box"><b>${esc(p.real_name||p.display_name)}</b> · ${fmt(p.amount)}<div class="sub">${p.display_mode&&p.display_mode!=='full'?'Affiché au public : '+esc(p.display_name)+' · ':''}${esc(p.method)} · ${esc(dfr(p.paid_at))}${p.reference?' · réf. '+esc(p.reference):''}${p.phone?' · '+esc(p.phone):''}</div><img class="proof" data-proof="${esc(p.proof_path||'')}" alt="Preuve de paiement">
  ${canEdit()?`<button class="btn" onclick="colValidate('${p.id}','${id}')">✔ Valider et générer le reçu</button><button class="btn red" onclick="colRefuse('${p.id}','${id}')">Refuser</button>`:''}</div>`).join('')}`:''}
  <h3 style="margin:16px 0 0">Validés (${val.length})</h3>
  ${val.length?val.map(p=>`<div class="pay"><span><b>${esc(p.real_name||p.display_name)}</b>${p.display_mode&&p.display_mode!=='full'?' <span class="sub">(public : '+esc(p.display_name)+')</span>':''} · ${esc(dfr(p.paid_at))}<br><span class="sub">Reçu ${esc(p.receipt_no||'')} · ${esc(p.method)}</span></span><span style="text-align:right"><b>${fmt(p.amount)}</b><br><button class="link" onclick="colCopy('${esc(here()+'#k='+p.track_token)}')">Copier le lien</button><br><a class="link" target="_blank" rel="noopener" href="${esc(wa(p.phone||'',rcMsg(p,c)))}">Envoyer sur WhatsApp</a></span></div>`).join(''):'<p class="sub">Aucun versement validé.</p>'}
  ${ref.length?`<p class="sub" style="margin-top:12px">${ref.length} versement${ref.length>1?'s':''} refusé${ref.length>1?'s':''}.</p>`:''}
  ${canEdit()&&c.status!=='closed'?`<button class="btn red" onclick="colClose('${id}')">Clôturer la collecte</button>`:''}`);
  fillProofs();
}
async function colValidate(pid,cid){
  try{const r=await rpc('collection_validate',{p_id:pid});toast('Reçu '+r.receipt_no+' créé');await colLoad();colOpen(cid,true)}catch(e){toast(e.message||'Erreur')}
}
async function colRefuse(pid,cid){
  if(!confirm('Refuser ce versement ?'))return;
  try{await rpc('collection_refuse',{p_id:pid});toast('Versement refusé');await colLoad();colOpen(cid,true)}catch(e){toast(e.message||'Erreur')}
}
async function colClose(cid){
  if(!confirm('Clôturer cette collecte ? Plus aucun versement ne sera accepté.'))return;
  try{await rpc('collection_close',{p_id:cid});toast('Collecte clôturée');colOpen(cid)}catch(e){toast(e.message||'Erreur')}
}
Object.assign(window,{colList,colNew,colMode,colCreate,colOpen,colValidate,colRefuse,colClose});

/* bouton « Collectes » dans le menu administrateur */
const R1=window.render;
async function inject(){
  const box=document.querySelector('#app .pills');if(!box||box.dataset.col)return;box.dataset.col='1';
  let n=0;try{const r=await sb.from('collection_payments').select('id',{count:'exact',head:true}).eq('association_id',S.assoc.id).eq('status','pending');n=r.count||0}catch(e){}
  const b=document.createElement('button');b.className='pill';b.textContent='🎗️ Collectes'+(n?' ('+n+' à valider)':'');b.onclick=colList;box.insertBefore(b,box.firstChild);
}
window.render=function(){R1.apply(this,arguments);inject()};
})();
