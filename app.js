{
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const money=v=>new Intl.NumberFormat('fr-FR').format(v)+'\u00a0FCFA';

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const pic=k=>`<img src="${/^(img\/|https:)/.test(k)?esc(k):`img/${k}.webp`}" alt="" loading="lazy">`;

/* Catalogue de secours, affiché tant que la base n'a pas répondu : [nom, caractéristiques, prix en FCFA, catégorie, image, groupe] */
const cats=[['Intérieur','cage'],['Extérieur','wall'],['Rubans LED','strip'],['Ampoules et tubes','bulb'],['Panneaux LED','panel'],['Plafonniers LED','ceil'],['Spots encastrés','spot'],['Solaire et secours','solar']];
let items=[
['Ampoule LED E27, 9 W','4000K · 806 lm · E27',1500,'Ampoules et tubes','bulb','new'],
['Ruban LED 5 m, découpable','3000K · 24 V · IP20',9500,'Rubans LED','strip','new'],
['Panneau LED 60 × 60 cm, 40 W','4000K · 4000 lm',18000,'Panneaux LED','panel','new'],
['Spot encastré orientable, 7 W','3000K · 560 lm',3500,'Spots encastrés','spot','new'],
['Plafonnier rond, 24 W, Ø 30 cm','4000K · 2200 lm',9000,'Plafonniers LED','ceil','new'],
['Tube LED T8, 120 cm, 18 W','6000K · 1800 lm · G13',3500,'Ampoules et tubes','tube','new'],
['Suspension dôme en métal, Ø 40 cm','E27',25000,'Intérieur','dome','deco'],
['Suspension globe en verre opalin','E27',22000,'Intérieur','globe','deco'],
['Suspension filaire géométrique','E27',18000,'Intérieur','cage','deco'],
['Lampe champignon rechargeable','3000K · USB-C',12500,'Solaire et secours','mush','deco'],
['Lampadaire trépied en bois','E27',45000,'Intérieur','floor','deco'],
['Lampe de table avec abat-jour','E27',17500,'Intérieur','table','deco'],
['Projecteur solaire 100 W et son panneau','6000K · IP65',28000,'Solaire et secours','solar','ext'],
['Ampoule rechargeable E27, 12 W','Reste allumée sans courant',3500,'Solaire et secours','rech','ext'],
['Applique double faisceau, 12 W','3000K · IP65',12000,'Extérieur','wall','ext'],
['Borne de jardin, 80 cm','4000K · IP65',22000,'Extérieur','bollard','ext'],
['Ruban LED étanche, 5 m','6000K · 24 V · IP65',14500,'Extérieur','stripx','ext'],
['Plafonnier étanche pour véranda','4000K · IP54',13000,'Extérieur','ceilx','ext']
].map((a,id)=>({id,n:a[0],s:a[1],p:a[2],c:a[3],k:`img/${a[4]}.webp`,g:a[5],d:true}));
const par=id=>items.find(p=>p.id===+id);
const card=p=>`<article class="pr"><i>${pic(p.k)}</i><small>${esc(p.s)}</small><h3>${esc(p.n)}</h3><span class="st${p.d?'':' non'}">${p.d?'En stock':'Épuisé'}</span><strong>${money(p.p)}</strong><button class="btn o" data-add="${p.id}" aria-label="Ajouter au panier : ${esc(p.n)}"${p.d?'':' disabled'}>${p.d?'Ajouter':'Indisponible'}</button></article>`;
const rayons=()=>$$('[data-g]').forEach(e=>e.innerHTML=items.filter(p=>p.g===e.dataset.g).map(card).join(''));rayons();
$('#gc').innerHTML=cats.map(([n,k])=>`<button data-c="${n}"><i>${pic(k)}</i><span>${n}</span></button>`).join('');
$('#ml').innerHTML=cats.map(([n,k])=>`<button data-c="${n}"><i>${pic(k)}</i>${n}</button>`).join('');
$('#gs').innerHTML=[['Cuisine','cuisine','Intérieur'],['Salon','salon','Intérieur'],['Chambre','chambre','Intérieur'],['Cour et jardin','jardin','Extérieur'],['Bureau','bureau','Panneaux LED'],['Salle de bains','bain','Spots encastrés']].map(([n,k,c])=>`<button data-c="${c}"><i>${pic(k)}</i><span>${n}</span></button>`).join('');
$('#gb').innerHTML=[['g-ampoule','Quelle ampoule LED pour remplacer une ancienne ?','Comparez les lumens, pas les watts : 806 lm équivalent à une ampoule classique de 60 W.'],['solar','Rester éclairé pendant un délestage','Une ampoule rechargeable dans chaque pièce de passage, un projecteur solaire pour la cour.'],['g-blanc','Blanc chaud ou blanc froid ?','3000K pour se détendre, 4000K pour travailler, 6000K pour les ateliers.'],['g-ip','Extérieur : comprendre l’indice IP','IP44 contre les éclaboussures, IP65 pour une façade exposée à la saison des pluies.']].map(([k,t,x])=>`<article><i>${pic(k)}</i><h3>${t}</h3><p>${x}</p></article>`).join('');

/* Panier */
let cart={};try{const s=JSON.parse(localStorage.getItem('lumen-cart-xaf'))||{};for(const i in s)if(s[i]>0)cart[i]=s[i]|0}catch{}
const draw=()=>{const l=Object.entries(cart).filter(([i])=>par(i)),n=l.reduce((a,[,q])=>a+q,0);$('#n').textContent=n;
$('#cl').innerHTML=l.length?l.map(([i,q])=>{const p=par(i);return`<div class="ln"><i>${pic(p.k)}</i><div><b>${esc(p.n)}</b><div class="qt"><button data-q="${i},-1" aria-label="Retirer un">−</button><span>${q}</span><button data-q="${i},1" aria-label="Ajouter un">+</button></div></div><span>${money(p.p*q)}</span></div>`}).join(''):'<p>Votre panier est vide. Parcourez les catégories pour commencer.</p>';
$('#cf').innerHTML=l.length?`<p><span>Total</span><span>${money(l.reduce((a,[i,q])=>a+par(i).p*q,0))}</span></p><button class="btn" id="bcmd">Commander</button><small class="pay">Orange Money, MTN MoMo ou paiement à la livraison</small>`:'';
try{localStorage.setItem('lumen-cart-xaf',JSON.stringify(cart))}catch{}};draw();
let tm;const toast=t=>{const e=$('#toast'),d=$('dialog[open]');(d||document.body).append(e);e.textContent=t;e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),2800)};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const show=(t,l)=>{$$('dialog[open]').forEach(d=>d.close());$('#rt').textContent=`${t} (${l.length})`;$('#rg').innerHTML=l.map(card).join('')||'<p style="grid-column:1/-1;padding:24px 12px">Aucun produit trouvé. Essayez « ampoule » ou « spot ».</p>';$('#results').hidden=false;dispatchEvent(new Event('lumen:list'))};
const search=()=>{const v=$('#q').value.trim();if(!v){$('#results').hidden=true;return}const w=norm(v).split(/\s+/).map(x=>x.length>3?x.replace(/s$/,''):x);show(`Résultats pour « ${v} »`,items.filter(p=>w.every(x=>norm(p.n+p.s+p.c).includes(x))))};
$('#q').addEventListener('input',()=>{search();if(!$('#results').hidden)scrollTo(0,0)});
$('#fsearch').addEventListener('submit',e=>{e.preventDefault();search();$('#q').blur()});
$('#fnews').addEventListener('submit',e=>{e.preventDefault();toast('Maquette : l’inscription sera activée sur la version finale.')});
$('#rx').onclick=()=>{$('#results').hidden=true;$('#q').value=''};
$('#bmenu').onclick=()=>$('#dmenu').showModal();$('#bcart').onclick=()=>$('#dcart').showModal();
const go=d=>{const s=$('#slides'),n=s.children.length,i=(Math.round(s.scrollLeft/s.clientWidth)+d+n)%n;s.scrollTo({left:i*s.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('#pv').onclick=()=>go(-1);$('#nx').onclick=()=>go(1);
$('#slides').addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}});
document.addEventListener('click',e=>{if(e.target.matches('dialog')||e.target.closest('.x'))return e.target.closest('dialog').close();
const b=e.target.closest('[data-add],[data-q],[data-c],[data-t]');if(!b)return;const d=b.dataset;
if(d.add){cart[d.add]=(cart[d.add]||0)+1;draw();toast('Ajouté au panier');dispatchEvent(new CustomEvent('lumen:add',{detail:b}))}
if(d.q){const[i,k]=d.q.split(',');cart[i]+=+k;if(cart[i]<1)delete cart[i];draw()}
if(d.c){show(d.c,items.filter(p=>p.c===d.c));scrollTo(0,0)}
if(d.t)toast(d.t)});
/* Ce que boutique.js utilise */
globalThis.Lumen={$,esc,pic,money,toast,panier:()=>Object.entries(cart).filter(([i])=>par(i)).map(([i,q])=>({...par(i),q})),vider(){cart={};draw()},
catalogue(l){const n=JSON.stringify(l);if(!l.length)return;const m=n===JSON.stringify(items);items=l;for(const i in cart)if(!par(i)?.d)delete cart[i];if(m)return draw();rayons();draw();if(!$('#results').hidden&&$('#q').value)search()}};
}
