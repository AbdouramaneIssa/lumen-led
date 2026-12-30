{
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const CURRENCY='EUR'; // devise à confirmer avec le client (ex. 'XAF', 'XOF')
const money=v=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:CURRENCY}).format(v);

const {lamp,art}=LumenArt;

/* Catalogue d'exemple : [nom, caractéristiques, prix, catégorie, dessin, fond, groupe] */
const cats=[['Intérieur','cage','bgn'],['Extérieur','wall','bgb'],['Rubans LED','strip','bgn'],['Ampoules et tubes','bulb','bgb'],['Panneaux LED','panel','bgn'],['Plafonniers LED','ceil','bgb'],['Spots encastrés','spot','bgn']];
const items=[
['Ampoule LED E27, 9 W','4000K · 806 lm · E27',3.9,'Ampoules et tubes','bulb','bgb','new'],
['Ruban LED 5 m, découpable','3000K · 24 V · IP20',18.9,'Rubans LED','strip','bgn','new'],
['Panneau LED 60 × 60 cm, 40 W','4000K · 4000 lm',29.9,'Panneaux LED','panel','bgb','new'],
['Spot encastré orientable, 7 W','3000K · 560 lm',8.5,'Spots encastrés','spot','bgn','new'],
['Plafonnier rond, 24 W, Ø 30 cm','4000K · 2200 lm',21.9,'Plafonniers LED','ceil','bgb','new'],
['Tube LED T8, 120 cm, 18 W','6000K · 1800 lm · G13',6.9,'Ampoules et tubes','tube','bgn','new'],
['Suspension dôme en métal, Ø 40 cm','E27',45.9,'Intérieur','dome','bgb','deco'],
['Suspension globe en verre opalin','E27',39.9,'Intérieur','globe','bgn','deco'],
['Suspension filaire géométrique','E27',34.9,'Intérieur','cage','bgb','deco'],
['Lampe champignon rechargeable','3000K · USB-C',24.9,'Intérieur','mush','bgn','deco'],
['Lampadaire trépied','E27',79.9,'Intérieur','floor','bgb','deco'],
['Lampe de table avec abat-jour','E27',32.9,'Intérieur','table','bgn','deco'],
['Applique double faisceau, 12 W','3000K · IP65',22.9,'Extérieur','wall','bgn','ext'],
['Borne de jardin, 80 cm','4000K · IP65',36.9,'Extérieur','bollard','bgb','ext'],
['Ruban LED étanche, 5 m','6000K · 24 V · IP65',27.9,'Extérieur','strip','bgn','ext'],
['Plafonnier étanche pour terrasse','4000K · IP54',25.9,'Extérieur','ceil','bgb','ext'],
['Spot de sol encastrable','3000K · IP67',19.9,'Extérieur','spot','bgn','ext'],
['Suspension globe pour véranda','E27 · IP44',42.9,'Extérieur','globe','bgb','ext']
].map((a,id)=>({id,n:a[0],s:a[1],p:a[2],c:a[3],k:a[4],b:a[5],g:a[6]}));
const card=p=>`<article class="pr"><i>${art(p.k,p.b)}</i><small>${p.s}</small><h3>${p.n}</h3><span class="st">En stock</span><strong>${money(p.p)}</strong><button class="btn o" data-add="${p.id}" aria-label="Ajouter au panier : ${p.n}">Ajouter</button></article>`;
$$('[data-a]').forEach(e=>e.innerHTML=art(e.dataset.a));
$$('[data-g]').forEach(e=>e.innerHTML=items.filter(p=>p.g===e.dataset.g).map(card).join(''));
$('#gc').innerHTML=cats.map(([n,k,b])=>`<button data-c="${n}"><i>${lamp(k,b)}</i><span>${n}</span></button>`).join('');
$('#ml').innerHTML=cats.map(([n,k,b])=>`<button data-c="${n}"><i>${lamp(k,b)}</i>${n}</button>`).join('');
$('#gs').innerHTML=[['Cuisine','cuisine','Intérieur'],['Salon','salonp','Intérieur'],['Chambre','chambre','Intérieur'],['Extérieur','exte','Extérieur'],['Bureau','bureau','Panneaux LED'],['Salle de bains','bain','Spots encastrés']].map(([n,k,c])=>`<button data-c="${c}"><i>${art(k)}</i><span>${n}</span></button>`).join('');
$('#gb').innerHTML=[['bulb','bgb','Quelle ampoule LED pour remplacer une ancienne ?','Comparez les lumens, pas les watts : 806 lm équivalent à une ampoule classique de 60 W.'],['bollard','bgn','Comprendre l’indice IP','IP20 pour une pièce sèche, IP44 contre les éclaboussures, IP65 pour l’extérieur exposé.'],['office','','Blanc chaud ou blanc froid ?','3000K pour se détendre, 4000K pour travailler, 6000K pour les ateliers.'],['strip','bgn','Choisir l’alimentation d’un ruban LED','Additionnez les watts du ruban, puis gardez environ 20 % de marge.']].map(([k,b,t,x])=>`<article><i>${art(k,b)}</i><h3>${t}</h3><p>${x}</p></article>`).join('');

/* Panier */
let cart={};try{const s=JSON.parse(localStorage.getItem('lumen-cart'))||{};for(const i in s)if(items[i]&&s[i]>0)cart[i]=s[i]|0}catch{}
const draw=()=>{const l=Object.entries(cart),n=l.reduce((a,[,q])=>a+q,0);$('#n').textContent=n;
$('#cl').innerHTML=l.length?l.map(([i,q])=>{const p=items[i];return`<div class="ln"><i>${art(p.k,p.b)}</i><div><b>${p.n}</b><div class="qt"><button data-q="${i},-1" aria-label="Retirer un">−</button><span>${q}</span><button data-q="${i},1" aria-label="Ajouter un">+</button></div></div><span>${money(p.p*q)}</span></div>`}).join(''):'<p>Votre panier est vide. Parcourez les catégories pour commencer.</p>';
$('#cf').innerHTML=l.length?`<p><span>Total</span><span>${money(l.reduce((a,[i,q])=>a+items[i].p*q,0))}</span></p><button class="btn" data-t="Le paiement et la commande seront activés sur la version finale.">Commander</button>`:'';
try{localStorage.setItem('lumen-cart',JSON.stringify(cart))}catch{}};draw();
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
}
