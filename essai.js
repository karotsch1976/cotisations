/* ====== Collectes : essai gratuit puis pass avant le lancement (cotisants illimités) ====== */
(function(){
const sh=document.getElementById('sheet');if(!sh)return;
const R=[
 [/Les 5 premiers dépôts sont gratuits\. Au 6e, le règlement unique du pass devient obligatoire\. La durée démarre à l’activation\./,
  'Essai gratuit : 5 dépôts de test. Pour lancer la collecte, le pass est réglé une seule fois, puis le nombre de cotisants est illimité. La durée démarre à l’activation.'],
 [/^(\d+) dépôts? gratuits?$/,(m,n)=>'Essai : '+n+' dépôt'+(n>1?'s':'')+' de test'],
 [/Les 5 dépôts gratuits sont utilisés\./,'Les 5 dépôts d’essai sont utilisés.'],
 [/Gratuit en cours \(/,'Essai en cours (']
];
function txt(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){let v=n.nodeValue,o=v;
    R.forEach(r=>{v=v.replace(r[0],r[1])});
    if(v!==o)n.nodeValue=v}
}
function compact(){
  const rs=[...sh.querySelectorAll('input[name=cn-p]')];
  if(!rs.length||rs[0].dataset.c)return;
  rs.forEach(r=>{
    r.dataset.c='1';
    const l=r.closest('label');if(!l)return;
    l.style.margin='6px 0 0';l.style.alignItems='center';
    const b=l.querySelector('br');if(b)b.style.display='none';
    const d=l.querySelector('span.sub');if(d)d.style.display='none';
    if(/2 mois/.test(l.textContent))r.checked=true;
  });
}
function essai(){
  [...sh.querySelectorAll('p.sub')].forEach(p=>{
    const m=p.textContent.match(/^Au-delà des 5 dépôts gratuits : pass « (.*) » \((.*)\)\.$/);
    if(!m||p.dataset.e)return;
    const t=(sh.querySelector('h2')||{}).textContent||'';
    const ask='Bonjour, je souhaite activer le pass « '+m[1]+' » pour la collecte « '+t+' » (association '+((typeof S!=='undefined'&&S.assoc&&S.assoc.name)||'')+').';
    const d=document.createElement('div');d.className='box';d.dataset.e='1';
    d.innerHTML='<b>Mode essai</b><p class="sub"></p><a class="btn" target="_blank" rel="noopener">💬 Activer le pass avant de partager</a>';
    d.querySelector('p').textContent='Vous pouvez tester avec 5 dépôts. Pour partager le lien à tout le monde, réglez le pass « '+m[1]+' » : '+m[2]+', une seule fois. Les cotisants sont ensuite illimités.';
    d.querySelector('a').href='https://wa.me/'+((typeof CFG!=='undefined'&&CFG.supportWhatsApp)||'')+'?text='+encodeURIComponent(ask);
    p.replaceWith(d);
  });
}
let busy=false;
function run(){if(busy)return;busy=true;try{txt(sh);essai();compact()}catch(e){console.log("ERR",e.message)}busy=false}
new MutationObserver(run).observe(sh,{childList:true,subtree:true,characterData:true});
run();
})();
