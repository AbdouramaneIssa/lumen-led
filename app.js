{
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const money=v=>new Intl.NumberFormat('fr-FR').format(v)+'\u00a0FCFA';

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const nom=p=>esc(p.n).replace(/(\d) (?=(W|V|m|cm|lm)\b)|(Ø) /g,(m,a,b,c)=>(a||c)+'\u00a0');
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
/* Panier : lu avant les cartes, qui affichent la quantité choisie */
let cart={};try{const s=JSON.parse(localStorage.getItem('lumen-cart-xaf'))||{};for(const i in s)if(s[i]>0)cart[i]=s[i]|0}catch{}
const pas=(p,q)=>`<button data-q="${p.id},-1" aria-label="Retirer un : ${esc(p.n)}">−</button><span aria-live="polite">${q}</span><button data-q="${p.id},1" aria-label="Ajouter un : ${esc(p.n)}">+</button>`;
const achat=p=>{const q=cart[p.id]||0;return!p.d?'<button class="btn o" disabled>Indisponible</button>':q?`<div class="pas">${pas(p,q)}</div>`:`<button class="btn o" data-add="${p.id}" aria-label="Ajouter au panier : ${esc(p.n)}">Ajouter</button>`};
const zone=p=>`<div class="ac" data-ac="${p.id}" data-n="${cart[p.id]||0}">${achat(p)}</div>`;
const stock=p=>`<span class="st${p.d?'':' non'}">${p.d?'En stock':'Épuisé'}</span>`;
const card=p=>`<article class="pr" data-id="${p.id}"><i>${pic(p.k)}</i><small>${esc(p.s)}</small><h3><a href="#produit/${p.id}">${nom(p)}</a></h3>${stock(p)}<strong>${money(p.p)}</strong>${zone(p)}</article>`;
const rayons=()=>$$('[data-g]').forEach(e=>e.innerHTML=items.filter(p=>p.g===e.dataset.g).map(card).join(''));rayons();
$('#gc').innerHTML=cats.map(([n,k])=>`<button data-c="${n}"><i>${pic(k)}</i><span>${n}</span></button>`).join('');
$('#ml').innerHTML=cats.map(([n,k])=>`<button data-c="${n}"><i>${pic(k)}</i>${n}</button>`).join('');
$('#gs').innerHTML=[['Cuisine','cuisine','Intérieur'],['Salon','salon','Intérieur'],['Chambre','chambre','Intérieur'],['Cour et jardin','jardin','Extérieur'],['Bureau','bureau','Panneaux LED'],['Salle de bains','bain','Spots encastrés']].map(([n,k,c])=>`<button data-c="${c}"><i>${pic(k)}</i><span>${n}</span></button>`).join('');
$('#gb').innerHTML=[['g-ampoule','Quelle ampoule LED pour remplacer une ancienne ?','Comparez les lumens, pas les watts : 806 lm équivalent à une ampoule classique de 60 W.'],['solar','Rester éclairé pendant un délestage','Une ampoule rechargeable dans chaque pièce de passage, un projecteur solaire pour la cour.'],['g-blanc','Blanc chaud ou blanc froid ?','3000K pour se détendre, 4000K pour travailler, 6000K pour les ateliers.'],['g-ip','Extérieur : comprendre l’indice IP','IP44 contre les éclaboussures, IP65 pour une façade exposée à la saison des pluies.']].map(([k,t,x])=>`<article><i>${pic(k)}</i><h3>${t}</h3><p>${x}</p></article>`).join('');

const draw=()=>{const l=Object.entries(cart).filter(([i])=>par(i)),n=l.reduce((a,[,q])=>a+q,0);$('#n').textContent=n;
const foyer=document.activeElement?.dataset?.q;
for(const e of $$('[data-ac]')){const p=par(e.dataset.ac),q=String(cart[e.dataset.ac]||0);if(!p||e.dataset.n===q)continue;const f=e.contains(document.activeElement);e.dataset.n=q;e.innerHTML=achat(p);if(f)(e.querySelector(foyer?`[data-q="${foyer}"]`:'[data-q$=",1"]')||e.querySelector('button')).focus({preventScroll:true})}
$('#cl').innerHTML=l.length?l.map(([i,q])=>{const p=par(i);return`<div class="ln"><i>${pic(p.k)}</i><div><b>${esc(p.n)}</b><div class="qt">${pas(p,q)}</div></div><span>${money(p.p*q)}</span></div>`}).join(''):'<div class="vide"><p>Votre panier est vide.</p><button class="btn" data-c="Tous">Voir les produits</button></div>';
$('#cf').innerHTML=l.length?`<p><span>Total</span><span>${money(l.reduce((a,[i,q])=>a+par(i).p*q,0))}</span></p><button class="btn" id="bcmd">Commander</button><small class="pay">Orange Money, MTN MoMo ou paiement à la livraison</small>`:'';
try{localStorage.setItem('lumen-cart-xaf',JSON.stringify(cart))}catch{}};draw();
let tm;const toast=(t,lib,f)=>{const e=$('#toast'),d=$('dialog[open]');(d||document.body).append(e);e.textContent=t;if(lib){const b=document.createElement('button');b.textContent=lib;b.onclick=()=>{e.classList.remove('on');f()};e.append(b)}e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),lib?4500:2800)};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

/* Passage d'un écran à l'autre : fondu, et la photo du produit s'agrandit jusqu'à sa fiche */
const calme=matchMedia('(prefers-reduced-motion:reduce)');
const passe=(f,fin=()=>{})=>{if(!document.startViewTransition||calme.matches||document.hidden){f();return fin()}const t=document.startViewTransition(f);t.ready.catch(()=>{});t.finished.then(fin,fin)};
const enHaut=y=>scrollTo({top:y,behavior:'instant'});

/* Rayons et recherche : la liste remplace l'accueil, le bouton retour du téléphone y ramène */
const page=$('#accueil');let vue=null,haut=0,charge=false;
$('#puces').innerHTML=['Tous',...cats.map(c=>c[0])].map(n=>`<button data-c="${n}">${n}</button>`).join('');
const rendre=()=>{const l=[...vue.f()],o=+$('#tri').value;if(o)l.sort((a,b)=>(a.p-b.p)*o);$('#rt').textContent=vue.t;$('#rn').textContent=l.length>1?`${l.length} produits`:`${l.length} produit`;
for(const b of $$('#puces button')){const ici=b.dataset.c===vue.c;b.toggleAttribute('aria-current',ici);if(ici)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.offsetLeft-60}
$('#rg').innerHTML=l.map(card).join('')||'<p class="rien">Aucun produit trouvé. Essayez « ampoule » ou « spot », ou choisissez un rayon ci-dessus.</p>';dispatchEvent(new Event('lumen:list'))};
const liste=(t,f,c)=>{if(!vue)haut=scrollY;vue={t,f,c};page.classList.add('liste');$('#results').hidden=false;rendre()};
const accueil=()=>{if(!vue)return false;vue=null;$('#results').hidden=true;page.classList.remove('liste');$('#q').value='';return true};
$('#tri').onchange=rendre;
const search=()=>{const v=$('#q').value.trim();if(!v){if(vue&&!vue.c)route();return}const w=norm(v).split(/\s+/).map(x=>x.length>3?x.replace(/s$/,''):x);liste(`Résultats pour « ${v} »`,()=>items.filter(p=>w.every(x=>norm(p.n+' '+p.s+' '+p.c).includes(x))),null);enHaut(0)};

/* Fiche produit */
const fp=$('#dpr');let dansSite=false;
const sens=x=>{let m;if(m=x.match(/^(\d{4})\s?K$/))return m[1]<3500?'Blanc chaud, pour se détendre':m[1]<5000?'Blanc neutre, pour cuisiner et travailler':'Blanc froid, pour les ateliers et l’extérieur';if(m=x.match(/^IP(\d)(\d)$/))return m[2]>4?'Résiste à la pluie':m[2]>3?'Résiste aux éclaboussures':'À poser à l’intérieur, au sec';
if(/ lm$/.test(x))return'Quantité de lumière';if(x==='E27')return'Culot à vis standard';if(x==='G13')return'Deux broches, pour tube T8';if(/^\d+ V$/.test(x))return'Demande une alimentation de cette tension';if(x==='USB-C')return'Se recharge avec un câble de téléphone';return''};
const remplir=p=>{const v=items.filter(x=>x.c===p.c&&x.id!==p.id).slice(0,8),url=location.origin+location.pathname+'#produit/'+p.id;fp.dataset.id=p.id;fp.setAttribute('aria-label',p.n);
$('#vpr').innerHTML=`<div class="fp"><i>${pic(p.k).replace(' loading="lazy"','')}</i><div class="fi"><small>${esc(p.c)}</small><h2>${nom(p)}</h2>${stock(p)}<dl>${String(p.s||'').split('·').map(x=>x.trim()).filter(Boolean).map(x=>`<div><dt>${esc(x)}</dt><dd>${sens(x)}</dd></div>`).join('')}</dl><button class="lien" data-wa="${esc(`Bonjour LUMEN Sarl, j’ai une question sur ce produit : ${p.n}\n${url}`)}">Poser une question sur WhatsApp</button><div class="pied"><strong>${money(p.p)}</strong>${zone(p)}</div></div></div>${v.length?`<h3 class="mm">Dans le même rayon</h3><div class="meme">${v.map(x=>`<a href="#produit/${x.id}"><i>${pic(x.k)}</i><span>${nom(x)}</span><b>${money(x.p)}</b></a>`).join('')}</div>`:''}`;fp.scrollTop=0};
const photo=id=>[...$$(`.pr[data-id="${id}"]>i`)].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.bottom>90&&r.top<innerHeight&&r.right>0&&r.left<innerWidth});
const nomme=(e,n)=>{if(e)e.style.viewTransitionName=n};
const ouvrir=p=>{if(fp.open)return passe(()=>remplir(p));const e=photo(p.id);nomme(e,'photo');passe(()=>{nomme(e,'');remplir(p);fp.classList.add('vt');fp.showModal()},()=>fp.classList.remove('vt'))};
const quitter=()=>{if(!location.hash.startsWith('#produit/'))return fp.close();if(dansSite)history.back();else{history.replaceState(null,'',location.pathname+location.search);route()}};
fp.addEventListener('cancel',e=>{e.preventDefault();quitter()});fp.addEventListener('close',()=>{if(location.hash.startsWith('#produit/'))quitter()});

/* L'adresse de la page dit ce qui est affiché : #rayon/Nom ou #produit/12 */
const route=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}const[,genre,v]=h.match(/^(rayon|produit)\/(.+)$/)||[];
if(genre==='produit'){const p=par(v);if(p)ouvrir(p);else if(charge){history.replaceState(null,'',location.pathname+location.search);route();toast('Ce produit n’est plus au catalogue.')}return}
const ouvert=fp.open,change=genre?vue?.c!==v:!!vue;if(!ouvert&&!change)return;let e;if(ouvert)fp.classList.add('vt');
passe(()=>{if(ouvert)fp.close();if(change){if(genre){liste(v==='Tous'?'Tous les produits':v,()=>v==='Tous'?items:items.filter(p=>p.c===v),v);$('#q').value='';enHaut(0)}else{accueil();const c=h&&h!=='accueil'&&document.getElementById(h);c?c.scrollIntoView({behavior:'instant'}):enHaut(h?0:haut)}}if(ouvert){e=photo(fp.dataset.id);nomme(e,'photo')}},()=>{nomme(e,'');fp.classList.remove('vt')})};
addEventListener('hashchange',e=>{dansSite=!e.oldURL.includes('#produit/');route()});
const rayon=c=>{const h='#rayon/'+encodeURIComponent(c);if($('#dmenu').open)$('#dmenu').close();if(location.hash===h)route();else location.hash=h};
$('#q').addEventListener('input',search);
$('#fsearch').addEventListener('submit',e=>{e.preventDefault();search();$('#q').blur()});
$('#fnews').addEventListener('submit',e=>{e.preventDefault();toast('Maquette : l’inscription sera activée sur la version finale.')});
$('#rx').onclick=()=>{history.pushState(null,'',location.pathname+location.search);route()};
$('#bmenu').onclick=()=>$('#dmenu').showModal();$('#bcart').onclick=()=>$('#dcart').showModal();
const go=d=>{const s=$('#slides'),n=s.children.length,i=(Math.round(s.scrollLeft/s.clientWidth)+d+n)%n;s.scrollTo({left:i*s.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('#pv').onclick=()=>go(-1);$('#nx').onclick=()=>go(1);
$('#slides').addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}});
document.addEventListener('click',e=>{if(e.target.matches('dialog')||e.target.closest('.x')){const d=e.target.closest('dialog');return d===fp?quitter():d.close()}
const a=e.target.closest('a[href^="#"]');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){if(fp.contains(a)){e.preventDefault();history.replaceState(null,'',a.hash);return route()}if(a.hash===location.hash)return route()}
const b=e.target.closest('[data-add],[data-q],[data-c],[data-t]');if(!b)return;const d=b.dataset;
if(d.add){cart[d.add]=(cart[d.add]||0)+1;const c=b.closest('.pr');draw();toast('Ajouté au panier','Voir le panier',()=>{if(fp.open)quitter();$('#dcart').showModal()});dispatchEvent(new CustomEvent('lumen:add',{detail:c}))}
if(d.q){const[i,k]=d.q.split(',');cart[i]+=+k;if(cart[i]<1){delete cart[i];toast('Article retiré','Annuler',()=>{cart[i]=1;draw()})}draw()}
if(d.c)rayon(d.c)
if(d.t)toast(d.t)});
/* Ce que boutique.js utilise */
globalThis.Lumen={$,esc,pic,money,toast,panier:()=>Object.entries(cart).filter(([i])=>par(i)).map(([i,q])=>({...par(i),q})),vider(){cart={};draw()},
catalogue(l){charge=true;const n=JSON.stringify(l);if(!l.length)return;const m=n===JSON.stringify(items);items=l;for(const i in cart)if(!par(i)?.d)delete cart[i];if(!m)rayons();draw();if(!m&&vue)rendre();if(location.hash.startsWith('#produit/')&&!(m&&fp.open))route()}};

/* Au doigt : on repousse le menu, le panier ou la fiche pour les fermer */
for(const[d,x,y]of[[$('#dmenu'),-1,0],[$('#dcart'),1,0],[fp,0,1]]){let a,t0,actif;const large=()=>x||innerWidth<=640;
const lache=ferme=>{if(!actif)return;actif=false;d.style.transition='';void d.offsetWidth;if(ferme)d.close();d.style.translate='';a=null};
d.addEventListener('touchstart',e=>{a=e.touches.length===1&&large()?e.touches[0]:null;t0=e.timeStamp;actif=false},{passive:true});
d.addEventListener('touchmove',e=>{if(!a)return;const p=e.touches[0],dx=p.clientX-a.clientX,dy=p.clientY-a.clientY,k=x?dx*x:dy;
if(!actif){if(Math.hypot(dx,dy)<8)return;if(e.touches.length>1||(x?Math.abs(dx)<Math.abs(dy)*1.3||k<0:Math.abs(dx)>dy||k<0||d.scrollTop>0)){a=null;return}actif=true;d.style.transition='none'}
if(e.cancelable)e.preventDefault();const g=Math.max(0,k);d.style.translate=x?`${g*x}px 0`:`0 ${g}px`;d.g=g},{passive:false});
d.addEventListener('touchend',e=>lache(d.g>(x?d.offsetWidth:d.offsetHeight)*.35||d.g>30&&d.g/(e.timeStamp-t0)>.35));d.addEventListener('touchcancel',()=>lache(false))}
if(location.hash)route();
}
