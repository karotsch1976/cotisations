/* ----- Tontine : parts, cycle, tirage au sort ----- */
const partsBox=m=>{if(S.assoc.type==='religieuse')return '';const locked=S.pays.some(p=>p.member_id===m.id&&p.status==='validated');return `<div class="box"><b>Parts</b> ${locked?`<span class="st s-pend">🔒 Verrouillé pour ce cycle</span> : <b>${m.parts||1}</b>`:(canEdit()?`<select onchange="setParts('${m.id}',this.value)" style="margin-top:8px">${[1,2,3,4,5].map(n=>`<option${(m.parts||1)===n?' selected':''}>${n}</option>`).join('')}</select>`:' : <b>'+(m.parts||1)+'</b>')}<p class="sub">Cotisation à chaque tour : ${fmt(reqOf(m))}</p></div>`};
async function setParts(id,v){const {error}=await sb.from('members').update({parts:parseInt(v)||1}).eq('id',id);if(error)return toast(error.message);await loadData();renderDyn();memberSheet(id);toast('Parts modifiées')}
async function tontineSheet(){
  const a=S.assoc,per=S.period;
  const [c,d]=await Promise.all([
    sb.from('tontine_cycles').select('*').eq('association_id',a.id).order('started_at',{ascending:false}),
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
  <div class="box"><b>${active?'Cycle n°'+c.data.length+' en cours':'Aucun cycle en cours'}</b><p class="sub">${total} parts au total · ${act.length} tirées · ${Math.max(total-act.length,0)} restantes</p>
  <p class="sub">Période : ${per?esc(periodLabel(per)):'aucune période ouverte'}</p>
  <p class="sub">Parts à jour pouvant être tirées ce tour : <b>${eligible}</b></p>
  ${canEdit()?(!per?'<p class="sub">Ouvrez d’abord une période de versement.</p>':(done?'<p class="sub">Le tirage de cette période est déjà fait.</p>':`<button class="btn" ${eligible>0?'':'disabled'} onclick="doDraw()">🎲 Tirer au sort ce tour</button>`)):''}
  ${canEdit()&&cyc?'<button class="btn alt" onclick="newCycle()">Commencer un nouveau cycle</button>':''}</div>
  <div class="box"><b>Qui est à jour ce tour</b>${S.members.length?S.members.map(m=>`<div class="pay"><span>${esc(m.full_name)}<br><span class="sub">${m.parts||1} part${(m.parts||1)>1?'s':''} · tirée${drawn(m)>1?'s':''} : ${drawn(m)}/${m.parts||1} · doit ${fmt(reqOf(m))}</span></span><span><span class="st ${upToDate(m)?'s-paid':'s-due'}">${upToDate(m)?'À jour':'Pas à jour'}</span>${!upToDate(m)&&canEdit()&&per?` <a class="link" target="_blank" rel="noopener" href="${wa(m.phone,'Bonjour '+m.full_name.split(' ')[0]+', petit rappel de versement ('+periodLabel(per)+'). '+amtLine()+(S.assoc.include_link_in_reminders===false?'':' '+link(m)))}">Relancer</a>`:''}</span></div>`).join(''):'<p class="sub">Aucun adhérent.</p>'}</div>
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
  <button class="btn alt" onclick="tontineSheet()">Retour à la tontine</button>`);
}
async function markPaid(id){const {error}=await sb.rpc('tontine_mark_paid',{p_draw:id});if(error)return toast(error.message);toast('Pot marqué comme remis');tontineSheet()}
async function newCycle(){
  if(!confirm('Commencer un nouveau cycle ? Toutes les parts pourront de nouveau être tirées.'))return;
  const {error}=await sb.rpc('tontine_new_cycle',{p_assoc:S.assoc.id});
  if(error)return toast(error.message);
  toast('Nouveau cycle commencé');tontineSheet();
}

/* ----- Réglages et transparence ----- */
const planBox=()=>{
  const a=S.assoc,d=x=>x?dfr(String(x).slice(0,10)):'…';
  const lab={pass_cagnotte:'Pass Cagnotte',essentiel:'Essentiel (25 adhérents)',pro:'Tontine Pro (60 adhérents)',mutuelle:'Mutuelle & Entraide (illimité)'}[a.plan_code]||a.plan_code;
  const st=a.is_vip?'VIP : gratuit, sans limite':({trial:'Essai gratuit jusqu’au '+d(a.trial_ends_at),active:'Abonnement actif'+(a.paid_until?' jusqu’au '+d(a.paid_until):''),expired:'Abonnement terminé',pass_test:a.pass_expires_at?'Pass actif jusqu’au '+d(a.pass_expires_at):'Découverte : 5 donateurs gratuits'}[a.subscription_status]||'');
  return `<div class="box"><b>Abonnement</b><p class="sub">${esc(lab)} · ${esc(st)}</p><a class="btn alt" target="_blank" rel="noopener" href="${CFG.getFeedbackWhatsAppUrl(a.name)}">💬 Donner mon avis / Aide</a></div>`;
};
function settingsSheet(){
  const a=S.assoc,ro=canEdit()?'':'disabled';
  const opt=(arr,cur)=>arr.map(([v,l])=>`<option value="${v}"${cur===v?' selected':''}>${l}</option>`).join('');
  openSheet(`${X}<h2>Réglages de l’association</h2>
  ${planBox()}
  <label for="s-n">Nom</label><input id="s-n" value="${esc(a.name)}" ${ro}>
  <label for="s-s">Sous-titre (par exemple l’année)</label><input id="s-s" value="${esc(a.sub_title||'')}" ${ro}>
  <label for="s-ty">Type</label><select id="s-ty" ${ro}>${opt([['religieuse','Cotisation & cagnotte'],['tontine','Tontine'],['mutuelle','Mutuelle & entraide']],a.type)}</select>
  <label for="s-cu">Devise</label><select id="s-cu" ${ro}>${Object.keys(CFG.currencies).map(k=>`<option${curCode(a.currency)===k?' selected':''}>${k}</option>`).join('')}</select>
  <label style="display:flex;gap:8px;align-items:flex-start;color:var(--ink)"><input type="checkbox" id="s-dr" ${a.draw_enabled?'checked':''} ${ro}> Activer le tirage au sort (désigne qui reçoit le pot). Facultatif, désactivé par défaut.</label>
  <label for="s-pk">Les versements s’ouvrent par</label><select id="s-pk" ${ro}>${opt([['jour','Jour'],['semaine','Semaine'],['mois','Mois']],a.period_kind)}</select>
  <label for="s-am">Type de montant</label><select id="s-am" ${ro}>${opt([['libre','Montant libre : l’adhérent indique ce qu’il a versé'],['fixe','Montant fixe obligatoire']],a.amount_mode)}</select>
  <label for="s-fx">Montant fixe (${cs()}) si « montant fixe »</label><input id="s-fx" type="number" inputmode="numeric" value="${a.fixed_amount||0}" ${ro}>
  <label for="s-m">Montant minimum (${cs()}) si « montant libre »</label><input id="s-m" type="number" inputmode="numeric" value="${a.min_amount}" ${ro}>
  <p class="sub">Dans les deux cas, la preuve de paiement est obligatoire pour l’adhérent.</p>
  <label for="s-d">Numéro(s) de dépôt, affiché(s) aux adhérents et dans les rappels</label><textarea id="s-d" rows="3" ${TA} ${ro}>${esc(a.deposit_info||'')}</textarea>
  ${canEdit()?fileField('s-logo','🖼 '+(a.logo_url?'Changer le logo':'Ajouter un logo'))+fileField('s-img','📷 '+(a.activity_image_url?'Changer l’image de l’activité':'Ajouter une image de l’activité')):''}
  ${a.logo_url?`<img class="logo" src="${esc(a.logo_url)}" alt="">`:''}${a.activity_image_url?`<img src="${esc(a.activity_image_url)}" alt="" style="width:100%;border-radius:12px;margin-top:8px">`:''}
  <label for="s-v">Verset ou mot d’accueil (facultatif)</label><input id="s-v" value="${esc(a.verse||'')}" ${ro}>
  <label for="s-r">Référence du verset</label><input id="s-r" value="${esc(a.verse_ref||'')}" ${ro}>
  <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="s-il" ${a.include_link_in_reminders!==false?'checked':''} ${ro}> Inclure le lien personnel dans les rappels</label>
  <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="s-sh" ${a.show_names?'checked':''} ${ro}> Afficher les noms des donateurs sur la page de transparence</label>
  <p class="sub">Demandez l’accord des adhérents avant d’afficher leurs noms.</p>
  ${canEdit()?'<button class="btn" id="s-btn" onclick="saveSettings()">Enregistrer</button>':''}`);
}
async function saveSettings(){
  const btn=$('s-btn');btn.disabled=true;btn.textContent='Enregistrement…';
  try{
    const patch={name:$('s-n').value.trim()||S.assoc.name,sub_title:$('s-s').value.trim(),min_amount:Math.max(0,parseInt($('s-m').value)||0),verse:$('s-v').value.trim(),verse_ref:$('s-r').value.trim(),show_names:$('s-sh').checked,type:$('s-ty').value,draw_enabled:$('s-dr').checked,period_kind:$('s-pk').value,amount_mode:$('s-am').value,fixed_amount:Math.max(0,parseInt($('s-fx').value)||0),deposit_info:$('s-d').value.trim(),currency:$('s-cu').value,include_link_in_reminders:$('s-il').checked};
    if(patch.amount_mode==='fixe'&&patch.fixed_amount<=0)throw new Error('Indiquez le montant fixe.');
    const lf=$('s-logo').files[0],af=$('s-img').files[0];
    if(lf)patch.logo_url=await uploadPublic(lf,S.assoc.id,'logo',512,'image/png');
    if(af)patch.activity_image_url=await uploadPublic(af,S.assoc.id,'activity',1280,'image/jpeg');
    const {error}=await sb.from('associations').update(patch).eq('id',S.assoc.id);
    if(error)throw error;
    S.assoc={...S.assoc,...patch};setCur(S.assoc.currency);render();closeSheet();toast('Réglages enregistrés');
  }catch(e){toast(e.message||'Erreur');btn.disabled=false;btn.textContent='Enregistrer'}
}
function transpSheet(){
  const url=here()+'#t='+S.assoc.slug;
  openSheet(`${X}<h2>Page de transparence</h2><p class="sub">Les adhérents ouvrent ce lien, sans se connecter. Ils voient les montants${S.assoc.show_names?' et les noms':''}, jamais les numéros de téléphone ni les preuves.</p>
  <div class="box" style="word-break:break-all">${esc(url)}</div>
  <a class="btn" target="_blank" rel="noopener" href="${esc(url)}">Ouvrir la page</a>
  <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Récapitulatif des versements : '+url)}">Partager sur WhatsApp</a>`);
}
