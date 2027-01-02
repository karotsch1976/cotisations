/* ====== Cotiza : forfaits et abonnement ====== */
(function(){
const CF=window.SAAS_CONFIG||{};
const cur=CF.currencies||(CF.currencies={}),pm=CF.paymentMethodsByCurrency||(CF.paymentMethodsByCurrency={});
const mk=(s,d)=>({symbol:s,position:'after',decimals:d,sep:'\u00a0',dec:','});
if(!cur.INR)cur.INR=mk('₹',0);if(!cur.AUD)cur.AUD=mk('$ AUD',2);if(!cur.NZD)cur.NZD=mk('$ NZD',2);if(!cur.SZL)cur.SZL=mk('E',2);
if(!pm.INR)pm.INR=['UPI','Virement bancaire','Espèces'];
if(!pm.AUD)pm.AUD=['PayID / virement bancaire','PayPal','Espèces'];
if(!pm.NZD)pm.NZD=['Virement bancaire','PayPal','Espèces'];
if(!pm.SZL)pm.SZL=['MTN MoMo','Virement bancaire','Espèces'];
/* Liens de paiement par carte (Dodo) : clé = forfait_m ou forfait_y. Exemple : pro_y:'https://…' */
const DODO={};
const Z=[
['fcfa','Afrique francophone (FCFA)','FCFA',[5000,10000,20000,35000]],
['ghs','Ghana (GHS)','GHS',[120,240,480,840]],
['ngn','Nigeria (NGN)','NGN',[12000,24000,48000,84000]],
['kes','Kenya (KES)','KES',[1100,2200,4500,7900]],
['rwf','Rwanda (RWF)','RWF',[12000,24000,48000,84000]],
['zar','Afrique du Sud et Eswatini (ZAR / SZL)','ZAR',[180,350,750,1300]],
['inr','Inde (INR)','INR',[699,1299,2999,5199]],
['usd1','Pays émergents : Maghreb, Angola, Haïti, Jamaïque, Amérique latine… (USD)','USD',[10,18,39,69]],
['eur','Zone euro : France, Belgique, Espagne, DROM-COM (EUR)','EUR',[12,21,45,79]],
['cad','Canada (CAD)','CAD',[18,29,65,114]],
['usd2','États-Unis, Moyen-Orient, Asie à haut revenu (USD)','USD',[14,24,49,86]],
['aud','Australie et Nouvelle-Zélande (AUD / NZD)','AUD',[18,29,65,114]],
['gbp','Royaume-Uni (GBP)','GBP',[12,20,42,74]],
['chf','Suisse (CHF)','CHF',[15,27,55,96]]];
const ZD={FCFA:'fcfa',GHS:'ghs',NGN:'ngn',KES:'kes',RWF:'rwf',ZAR:'zar',SZL:'zar',INR:'inr',USD:'usd1',EUR:'eur',CAD:'cad',AUD:'aud',NZD:'aud',GBP:'gbp',CHF:'chf'};
const SY={FCFA:['FCFA'],GHS:['₵'],NGN:['₦'],KES:['KES'],RWF:['RWF'],ZAR:['R'],SZL:['E'],INR:['₹'],USD:['$',1],EUR:['€'],CAD:['$ CAD'],AUD:['$ AUD'],NZD:['$ NZD'],GBP:['£',1],CHF:['CHF']};
const P=[
['essentiel','Essentiel','Jusqu’à 25 adhérents',['Cotisations régulières et fiches membres','Périodes de versement et reçus','Partages illimités (WhatsApp, SMS)','Page de transparence']],
['pro','Association et Tontine Pro','Jusqu’à 60 adhérents',['Tout Essentiel','Tontine complète : tirage au sort ou ordre fixe, 1 à 5 parts','Vérification d’identité : pièce et selfie en direct']],
['mutuelle','Mutuelle et Entraide Solidaire','Jusqu’à 300 adhérents',['Tout Tontine Pro','Avances solidaires et remboursements, avec preuves et reçus','Transparence discrète pour les membres','Relevés PDF avec logo (bientôt)']],
['grande','Mutuelle Grande','De 301 à 500 adhérents',['Tout Mutuelle et Entraide Solidaire','Pour les grandes mutuelles']]];
const T={z:null,p:'y',pick:null};let MODE='sheet';
const assoc=()=>(typeof S!=='undefined'&&S&&S.assoc)||null;
const acur=()=>{const a=assoc();const c=a&&a.currency;return !c||c==='XOF'||c==='XAF'?'FCFA':c};
const zone=()=>Z.find(x=>x[0]===T.z)||Z[0];
const dcode=z=>{const c=acur();return (z[0]==='zar'&&c==='SZL')||(z[0]==='aud'&&c==='NZD')?c:z[2]};
const nf=n=>{const q=String(n).split('.');return q[0].replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+(q[1]?','+q[1]:'')};
const money=(n,c)=>{const s=SY[c]||[c];return s[1]?s[0]+nf(n):nf(n)+'\u00a0'+s[0]};
const price=(z,i)=>{const m=z[3][i];return T.p==='y'?m*10:m};
function cards(pub){
  const z=zone(),c=dcode(z),a=assoc();
  const mine=a&&a.subscription_status==='active'?a.plan_code:null;
  return `<label for="tf-z">Votre zone</label><select id="tf-z" onchange="tfZone(this.value)">${Z.map(x=>`<option value="${x[0]}"${x[0]===T.z?' selected':''}>${esc(x[1])}</option>`).join('')}</select><p class="sub" style="margin:6px 0 0">Le tarif dépend du pays de l’association. Nous le vérifions avant l’activation.</p>
  <div style="display:flex;gap:8px;margin:12px 0"><button class="btn${T.p==='m'?'':' alt'}" style="flex:1;margin:0" onclick="tfPer('m')">Mensuel</button><button class="btn${T.p==='y'?'':' alt'}" style="flex:1;margin:0" onclick="tfPer('y')">Annuel · 2 mois offerts</button></div>
  ${P.map((p,i)=>{const v=price(z,i);return `<div class="box"><b>${esc(p[1])}</b>${mine===p[0]?' <span class="st s-paid">Votre forfait</span>':''}<div class="sub">${esc(p[2])}</div>
  <div style="font-size:26px;font-weight:700;margin:8px 0 2px">${money(v,c)} <span class="sub" style="font-size:14px;font-weight:400">/ ${T.p==='y'?'an':'mois'}</span></div>
  ${T.p==='y'?`<div class="sub">soit ${money(v/12>=100?Math.round(v/12):Math.round(v/12*100)/100,c)} par mois · 2 mois offerts</div>`:''}
  <ul class="sub" style="line-height:1.5;margin:8px 0;padding-left:20px">${p[3].map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
  <button class="btn" onclick="tfPick('${p[0]}')">${pub?'Choisir':'Choisir ce forfait'}</button></div>`}).join('')}
  <div class="box"><b>Plus de 500 adhérents</b><div class="sub">Tarif sur devis, selon la taille de votre mutuelle.</div><a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/${CF.supportWhatsApp||''}?text=${encodeURIComponent('Bonjour, je souhaite un devis Cotiza pour une mutuelle de plus de 500 adhérents.')}">💬 Demander un devis</a></div>`;
}
function list(){
  const pub=MODE==='page';
  return (pub?'<div class="top"><h1>Tarifs Cotiza</h1></div>':X+'<h2>Forfaits Cotiza</h2>')+
  `<p class="sub">30 jours d’essai gratuit, sans carte bancaire. Cotiza ne touche jamais l’argent des cotisations de vos membres : vous payez seulement votre abonnement.</p>`+
  (pub?'<a class="btn alt" href="#">Essayer gratuitement</a>':'')+cards(pub)+
  (pub?'<p style="text-align:center;margin:16px 0"><a class="link" href="#">← Retour</a></p>':'');
}
function pay(){
  const z=zone(),c=dcode(z),i=P.findIndex(p=>p[0]===T.pick),v=price(z,i),per=T.p==='y'?'1 an':'1 mois',a=assoc();
  const txt=`Bonjour, je souhaite activer le forfait « ${P[i][1]} » (${per})${a?' pour l’association « '+a.name+' »':''}, tarif « ${z[1]} » : ${money(v,c)}. Je vous enverrai la preuve de paiement.`;
  const wa='https://wa.me/'+(CF.supportWhatsApp||'')+'?text='+encodeURIComponent(txt);
  const card=DODO[T.pick+'_'+T.p];
  return (MODE==='page'?'<div class="top"><h1>Votre forfait</h1></div>':X+'<h2>Votre forfait</h2>')+
  `<div class="box"><b>${esc(P[i][1])}</b><div class="sub">${esc(P[i][2])} · ${per}</div><div style="font-size:26px;font-weight:700;margin-top:6px">${money(v,c)}</div></div>
  <div class="box"><b>📲 Mobile money, virement ou autre moyen</b><p class="sub">Envoyez-nous ce message. Nous vous indiquons comment payer depuis votre pays, puis nous activons votre forfait dès que le paiement est vérifié.</p><a class="btn" target="_blank" rel="noopener" href="${wa}">💬 Demander l’activation</a></div>
  ${card?`<div class="box"><b>💳 Carte bancaire</b><p class="sub">Paiement sécurisé, pratique depuis l’étranger.</p><a class="btn alt" target="_blank" rel="noopener" href="${esc(card)}">Payer par carte</a></div>`:''}
  <p class="sub">Le paiement sert uniquement à votre abonnement Cotiza. Vos membres continuent de payer directement leur trésorier.</p>
  <button class="btn alt" onclick="tfBack()">← Changer de forfait</button>`;
}
function draw(){
  const y=MODE==='sheet'?$('sheet').scrollTop:0,h=T.pick?pay():list();
  if(MODE==='page')page(h);else{openSheet(h);$('sheet').scrollTop=T.pick?0:y}
}
function open(m){MODE=m;T.z=ZD[acur()]||'fcfa';T.p='y';T.pick=null;draw()}
window.tfOpen=()=>open('sheet');
window.tfZone=v=>{T.z=v;draw()};
window.tfPer=p=>{T.p=p;draw()};
window.tfPick=p=>{T.pick=p;draw()};
window.tfBack=()=>{T.pick=null;draw()};
const R0=window.route;
if(R0){window.removeEventListener('hashchange',R0);
  window.route=function(){if(location.hash==='#tarifs')return open('page');return R0()};
  window.addEventListener('hashchange',window.route)}
const sh=document.getElementById('sheet');
function hook(){
  const A=document.getElementById('app');
  if(sh&&!document.getElementById('tf-btn')){
    const b=[...sh.querySelectorAll('.box > b')].find(x=>x.textContent==='Abonnement');
    if(b){const btn=document.createElement('button');btn.id='tf-btn';btn.className='btn';btn.textContent='Voir les forfaits et s’abonner';btn.onclick=window.tfOpen;b.parentNode.appendChild(btn)}
  }
  if(!A)return;
  if(!document.getElementById('tf-end')){
    const e=[...A.querySelectorAll('.box b.err')].find(x=>/Essai terminé/.test(x.textContent));
    if(e){const btn=document.createElement('button');btn.id='tf-end';btn.className='btn';btn.textContent='Voir les forfaits et s’abonner';btn.onclick=window.tfOpen;e.parentNode.appendChild(btn)}
  }
  if(!document.getElementById('tf-try')){
    const p=[...A.querySelectorAll('p.sub')].find(x=>/^Essai gratuit : encore/.test(x.textContent));
    if(p){const l=document.createElement('a');l.id='tf-try';l.className='link';l.style.cssText='display:block;margin-top:4px;cursor:pointer';l.textContent='Voir les forfaits';l.onclick=window.tfOpen;p.appendChild(l)}
  }
  if(location.hash===''&&A.querySelector('input[type=password]')&&!document.getElementById('tf-pub')){
    const q=document.createElement('p');q.id='tf-pub';q.className='sub';q.style.cssText='text-align:center;margin:14px 0 0';q.innerHTML='<a class="link" href="#tarifs">Voir les tarifs</a>';
    const f=document.getElementById('lg-foot');if(f)A.insertBefore(q,f);else A.appendChild(q)
  }
}
if(window.MutationObserver)new MutationObserver(hook).observe(document.body,{childList:true,subtree:true});
})();
