/* ====== Fiche adhérent allégée ====== */
(function(){
function fold(box,title){
  const det=document.createElement('details');det.className='box';det.dataset.f='1';
  const sum=document.createElement('summary');sum.style.cssText='cursor:pointer;font-weight:700';sum.textContent=title;
  det.appendChild(sum);
  [...box.childNodes].forEach(n=>{if(n.nodeType===1&&n.tagName==='B'&&n.textContent.trim()===title)return;det.appendChild(n)});
  box.replaceWith(det);
}
function ident(box){
  const imgs=box.querySelectorAll('img.proof');if(!imgs.length)return;
  const head=box.querySelector(':scope > span.st');if(!head)return;
  let det=box.querySelector(':scope > details.f-ph');
  if(!det){
    det=document.createElement('details');det.className='f-ph';
    det.open=!/Approuvé/.test(box.textContent);
    const sum=document.createElement('summary');sum.style.cssText='cursor:pointer;margin:8px 0;color:var(--ink)';sum.textContent='Pièce d’identité et photo du visage';
    det.appendChild(sum);
    head.after(det);
    box.querySelectorAll('img.proof').forEach(i=>det.appendChild(i));
    [...box.querySelectorAll('p.sub')].forEach(p=>{if(/^Visible par les administrateurs/.test(p.textContent))det.appendChild(p)});
    [...box.querySelectorAll('button')].forEach(b=>{if(/delKyc/.test(b.getAttribute('onclick')||''))det.appendChild(b)});
  }
  let ref=head;
  const place=el=>{if(el.dataset.f!=='1'){ref.after(el);el.dataset.f='1'}ref=el};
  [...box.querySelectorAll('p.sub')].forEach(p=>{if(!det.contains(p)&&p.querySelector('.st')){place(p);head.style.display='none';p.style.cssText='display:inline-block;margin:0 0 0 8px';if(/Approuvé/.test(p.textContent)&&!det.dataset.c){det.open=false;det.dataset.c='1'}}});
  ref=det;
  [...box.querySelectorAll('button')].forEach(b=>{if(det.contains(b))return;if(/kycApprove|kycRejectForm/.test(b.getAttribute('onclick')||''))place(b)});
}
function lien(box){
  box.dataset.f='1';
  const b=box.querySelector(':scope > b');if(b)b.textContent='Partager la collecte';
  const p=box.querySelector(':scope > p.sub');if(p)p.style.display='none';
  const wa=box.querySelector(':scope > a.btn.wa'),cp=box.querySelector(':scope > button.btn.alt');
  if(wa&&cp){wa.textContent='📲 Partager sur WhatsApp';cp.textContent='Copier le lien';box.insertBefore(wa,cp)}
}
function valides(h){
  const items=[];let n=h.nextElementSibling;
  while(n&&n.tagName!=='BUTTON'&&!(n.tagName==='P'&&/refusé/.test(n.textContent))&&n.tagName!=='H3'){items.push(n);n=n.nextElementSibling}
  const det=document.createElement('details');det.dataset.f='1';
  const sum=document.createElement('summary');sum.style.cssText='cursor:pointer;font-weight:700;margin:16px 0 8px';sum.textContent=h.textContent.trim();
  det.appendChild(sum);
  h.replaceWith(det);
  items.forEach(i=>det.appendChild(i));
}
function run(){
  const sh=document.getElementById('sheet');if(!sh)return;
  [...sh.children].forEach(c=>{
    if(!c.classList||!c.classList.contains('box')||c.tagName==='DETAILS')return;
    const b=c.querySelector(':scope > b');if(!b)return;
    const t=b.textContent.trim();
    if(t==='Identité')ident(c);
    else if(t==='Lien à partager dans le groupe'&&c.dataset.f!=='1')lien(c);
    else if(t==='Lien personnel'||t==='Rappel de versement')fold(c,t);
  });
  [...sh.children].forEach(h=>{if(h.tagName==='H3'&&/^Validés \(([1-9]\d*)\)$/.test(h.textContent.trim()))valides(h)});
}
const sh=document.getElementById('sheet');
if(sh)new MutationObserver(()=>{try{run()}catch(e){}}).observe(sh,{childList:true,subtree:true});
})();
