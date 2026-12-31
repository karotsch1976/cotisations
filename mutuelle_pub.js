/* ====== Mutuelle : page publique de transparence #u=slug ====== */
(function(){
const rpc=async(n,a)=>{const {data,error}=await sb.rpc(n,a||{});if(error)throw error;return data};
const cnt=(t,v,w)=>`<div style="${w?'grid-column:1/-1;':''}background:var(--card,#16241c);border:1px solid var(--line);border-radius:14px;padding:10px 12px"><span class="sub">${t}</span><b style="display:block;font-size:17px;margin-top:2px">${fmt(v||0)}</b></div>`;
async function viewMutPublic(slug){
  let d=null;try{d=await rpc('mutuelle_public',{p_slug:slug})}catch(e){}
  if(!d)return page('<div class="top"><h1>Page introuvable</h1></div>');
  setCur(d.currency);const c=d.counters||{},ms=d.members||[];
  page(`${brand({name:d.name,logo_url:d.logo,sub_title:'Transparence de la mutuelle'})}
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0">${cnt('Solde en caisse',c.caisse,1)}${cnt('Cotisations encaissées',c.cotisations)}${cnt('Avances accordées',c.avances)}${cnt('Total remboursé',c.rembourse)}${cnt('Reste à rembourser',c.reste)}</div>
  <div class="box"><b>Membres à jour : ${d.active_count||0}</b>${ms.length?'<div style="margin-top:8px">'+ms.map(m=>`<div class="sub">✔ ${esc(m)}</div>`).join('')+'</div>':'<p class="sub">Les noms ne sont pas affichés publiquement.</p>'}</div>
  ${typeof teamBox==='function'?teamBox(d.team):''}
  <p class="sub" style="text-align:center;margin-top:12px">Les montants individuels et les demandes d’avance restent confidentiels.</p>`);
}
const R0=window.route;
if(R0){window.removeEventListener('hashchange',R0);
  window.route=function(){const h=location.hash;if(h.startsWith('#u='))return viewMutPublic(decodeURIComponent(h.slice(3)));return R0()};
  window.addEventListener('hashchange',window.route)}
/* bouton « page publique » dans l'écran Avances */
function addBtn(){
  const sh=document.getElementById('sheet');if(!sh||document.getElementById('mu-pub'))return;
  if(typeof S==='undefined'||!S.assoc||S.assoc.type!=='mutuelle'||!S.assoc.slug)return;
  const g=sh.querySelector('.mu-g');if(!g)return;
  const u=here()+'#u='+S.assoc.slug;
  const w=document.createElement('div');w.id='mu-pub';w.className='box';
  w.innerHTML='<b>Page publique de transparence</b><p class="sub">À partager avec les membres : compteurs globaux et membres à jour, sans montants individuels.</p>';
  const b1=document.createElement('button');b1.className='btn alt';b1.textContent='Copier le lien';b1.onclick=()=>{try{colCopy(u)}catch(e){navigator.clipboard&&navigator.clipboard.writeText(u)}};
  const a=document.createElement('a');a.className='btn alt';a.style.display='block';a.style.textAlign='center';a.target='_blank';a.rel='noopener';a.textContent='Ouvrir la page';a.href=u;
  w.append(b1,a);g.after(w);
}
if(window.MutationObserver){const sh=document.getElementById('sheet');if(sh)new MutationObserver(addBtn).observe(sh,{childList:true,subtree:true})}
})();
