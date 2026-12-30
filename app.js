{
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const money=v=>new Intl.NumberFormat('fr-FR').format(v)+'\u00a0FCFA';

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const nom=p=>esc(p.n).replace(/(\d) (?=(W|V|m|cm|lm)\b)|(Ø) /g,(m,a,b,c)=>(a||c)+'\u00a0').replace(/ × /g,'\u00a0×\u00a0');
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
/* Ce que disent les caractéristiques, en mots simples : { l: libellé, v: valeur, x: explication, k: kelvins } */
const teinte=k=>k<3500?'chaud':k<5000?'neutre':'froid';
const BLANC={chaud:['Blanc chaud','pour se détendre'],neutre:['Blanc neutre','pour cuisiner et travailler'],froid:['Blanc froid','pour l’atelier et la cour']};
const lireSpec=x=>{let m;
if(m=x.match(/^(\d{4})\s?K$/)){const[v,u]=BLANC[teinte(+m[1])];return{l:'Lumière',v,x:`${m[1]}K, ${u}`,k:+m[1]}}
if(m=x.match(/^IP(\d)(\d)$/))return{l:'Protection',v:x,x:m[2]>4?'Résiste à la pluie':m[2]>3?'Résiste aux éclaboussures':'À poser à l’intérieur, au sec'};
if(/ lm$/.test(x))return{l:'Luminosité',v:x,x:x==='806 lm'?'Comme une ancienne ampoule de 60 W':''};
if(x==='E27')return{l:'Culot',v:x,x:'À vis, le plus courant'};if(x==='G13')return{l:'Culot',v:x,x:'Deux broches, pour tube T8'};
if(/^\d+ V$/.test(x))return{l:'Tension',v:x,x:'Prévoyez une alimentation de cette tension'};if(x==='USB-C')return{l:'Recharge',v:x,x:'Avec un câble de téléphone'};
return{l:'À savoir',v:x,x:''}};
const specs=p=>String(p.s||'').split('·').map(x=>x.trim()).filter(Boolean).map(lireSpec);
const kelvin=p=>specs(p).find(s=>s.k)?.k;
const resume=p=>specs(p).map(s=>s.k?`<b class="pt ${teinte(s.k)}"></b>${s.v}`:esc(s.l==='Culot'?'culot '+s.v:s.v)).join(', ').replace(/^culot/,'Culot');

/* Les quatre lumières de l'accueil, qui servent aussi de filtre dans les listes */
const LUM={
chaud:{t:'Lumière chaude',x:'Douce et dorée, pour le salon et la chambre. Cherchez 3000K sur la fiche.',h:'Allumez toute la maison',i:'piece-chaud'},
neutre:{t:'Lumière neutre',x:'Claire et naturelle, pour la cuisine et le bureau. Cherchez 4000K sur la fiche.',h:'Allumez toute la maison',i:'piece'},
froid:{t:'Lumière froide',x:'Blanche et vive, pour l’atelier et la cour. Cherchez 6000K sur la fiche.',h:'Allumez toute la maison',i:'piece-froid'},
coupure:{t:'Marche sans courant',x:'Rechargeables ou solaires, ces lampes éclairent encore quand le courant saute.',h:'Le courant saute ? Restez éclairé',i:'piece-nuit'}};
const donne=(l,p)=>!l||(l==='coupure'?p.c==='Solaire et secours':!!kelvin(p)&&teinte(kelvin(p))===l);

/* Panier : lu avant les cartes, qui affichent la quantité choisie */
let cart={};try{const s=JSON.parse(localStorage.getItem('lumen-cart-xaf'))||{};for(const i in s)if(s[i]>0)cart[i]=s[i]|0}catch{}
const pas=(p,q)=>`<button data-q="${p.id},-1" aria-label="Retirer un : ${esc(p.n)}">−</button><span aria-live="polite">${q}</span><button data-q="${p.id},1" aria-label="Ajouter un : ${esc(p.n)}">+</button>`;
const achat=p=>{const q=cart[p.id]||0;return!p.d?'<button class="btn o" disabled>Indisponible</button>':q?`<div class="pas">${pas(p,q)}</div>`:`<button class="btn o" data-add="${p.id}" aria-label="Ajouter au panier : ${esc(p.n)}">Ajouter</button>`};
const zone=p=>`<div class="ac" data-ac="${p.id}" data-n="${cart[p.id]||0}">${achat(p)}</div>`;
const stock=p=>`<span class="st${p.d?'':' non'}">${p.d?'En stock':'Épuisé'}</span>`;
const pluriel=(n,m)=>`${n} ${m}${n>1?'s':''}`;
const card=p=>`<article class="pr${p.d?'':' fini'}" data-id="${p.id}"><i>${pic(p.k)}</i><div class="tx"><h3><a href="#produit/${p.id}">${nom(p)}</a></h3><small>${resume(p)}</small><div class="ach"><strong>${money(p.p)}</strong>${zone(p)}</div></div></article>`;
const vitrines=()=>{$$('[data-g]').forEach(e=>e.innerHTML=items.filter(p=>p.g===e.dataset.g).map(card).join(''));choix()};
const choix=()=>{const k=$('#lum input:checked').value,l=items.filter(p=>p.d&&donne(k,p));$('#lt').textContent=LUM[k].t;$('#lx').textContent=LUM[k].x;$('#ht').textContent=LUM[k].h;
$('#lv').href='#lumiere/'+k;$('#lv').textContent=l.length>1?`Voir les ${l.length} produits`:'Voir le produit';$('#lv').hidden=!l.length;$('#lp').innerHTML=l.slice(0,3).map(card).join('')};
vitrines();
/* La pièce change d'éclairage : l'image n'est chargée qu'au premier choix, puis fondue par-dessus */
const piece=$('#piece'),vues={chaud:$('#piece picture')};
const eclaire=async k=>{let e=vues[k];if(!e){const i=LUM[k].i;e=document.createElement('picture');e.innerHTML=`<source media="(max-width:640px)" srcset="img/${i}-m.webp"><img src="img/${i}.webp" alt="">`;vues[k]=e;e.className='cache '+k;$('.mot').before(e);await e.lastChild.decode().catch(()=>{});void e.offsetWidth}
if($('#lum input:checked').value!==k)return;for(const n in vues)vues[n].classList.toggle('cache',n!==k&&!(n==='chaud'&&k==='coupure'));piece.classList.toggle('eteint',k==='coupure')};
const choisit=()=>{choix();eclaire($('#lum input:checked').value)};
$('#lum').addEventListener('change',choisit);if($('#lum input:checked').value!=='chaud')eclaire($('#lum input:checked').value);
/* Équivalence ancienne ampoule vers LED */
const LED={40:[470,5],60:[806,9],75:[1055,11],100:[1521,14]};
const calcule=()=>{const w=+$('#fcalc input:checked').value,[lm,n]=LED[w];$('#rep').innerHTML=`Prenez une LED d’environ <b>${money(lm).replace(/\sFCFA/,'')}\u00a0lm</b>, soit ${n}\u00a0W. Même lumière, ${Math.round((1-n/w)*100)}\u00a0% d’électricité en moins.`};
$('#fcalc').addEventListener('change',calcule);calcule();
$('#rayons').innerHTML=$('#fr').innerHTML=cats.map(([n])=>`<a href="#rayon/${encodeURIComponent(n)}">${n}</a>`).join('');
$('#gc').innerHTML=cats.map(([n,k])=>`<a href="#rayon/${encodeURIComponent(n)}"><i>${pic(k)}</i><span>${n}</span></a>`).join('');
$('#ml').innerHTML=[['Tous','piece-chaud'],...cats].map(([n,k])=>`<a href="#rayon/${encodeURIComponent(n)}"><i>${pic(k)}</i>${n==='Tous'?'Tous les produits':n}</a>`).join('');
$('#gs').innerHTML=[['Cuisine','cuisine','Intérieur'],['Salon','salon','Intérieur'],['Chambre','chambre','Intérieur'],['Cour et jardin','jardin','Extérieur'],['Bureau','bureau','Panneaux LED'],['Salle de bains','bain','Spots encastrés']].map(([n,k,c])=>`<a href="#rayon/${encodeURIComponent(c)}"><i>${pic(k)}</i><span>${n}</span></a>`).join('');

const draw=()=>{const l=Object.entries(cart).filter(([i])=>par(i)),n=l.reduce((a,[,q])=>a+q,0);for(const e of $$('[data-nb]')){e.textContent=n;e.hidden=!n}$('#bcart').setAttribute('aria-label',n?`Panier, ${pluriel(n,'article')}`:'Panier, vide');
const foyer=document.activeElement?.dataset?.q;
for(const e of $$('[data-ac]')){const p=par(e.dataset.ac),q=String(cart[e.dataset.ac]||0);if(!p||e.dataset.n===q)continue;const f=e.contains(document.activeElement);e.dataset.n=q;e.innerHTML=achat(p);if(f)(e.querySelector(foyer?`[data-q="${foyer}"]`:'[data-q$=",1"]')||e.querySelector('button')).focus({preventScroll:true})}
$('#cl').innerHTML=l.length?l.map(([i,q])=>{const p=par(i);return`<div class="ln"><i>${pic(p.k)}</i><div><b>${nom(p)}</b><small>${money(p.p)} l’unité</small><div class="pas">${pas(p,q)}</div></div><strong>${money(p.p*q)}</strong></div>`}).join(''):'<div class="vide"><p>Votre panier est vide. Ajoutez un produit pour commencer.</p><button class="btn" data-c="Tous">Voir les produits</button></div>';
$('#cf').innerHTML=l.length?`<p><span>Total</span><span>${money(l.reduce((a,[i,q])=>a+par(i).p*q,0))}</span></p><button class="btn" id="bcmd">Commander</button><small class="pay">Rien à payer maintenant : nous vous contactons pour confirmer. Paiement par Orange Money, MTN MoMo ou à la livraison.</small>`:'';
try{localStorage.setItem('lumen-cart-xaf',JSON.stringify(cart))}catch{}};draw();
let tm;const toast=(t,lib,f)=>{const e=$('#toast'),d=$('dialog[open]');(d||document.body).append(e);e.textContent=t;if(lib){const b=document.createElement('button');b.textContent=lib;b.onclick=()=>{e.classList.remove('on');f()};e.append(b)}e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),lib?4500:2800)};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

/* Passage d'un écran à l'autre : fondu, et la photo du produit s'agrandit jusqu'à sa fiche */
const calme=matchMedia('(prefers-reduced-motion:reduce)');
const passe=(f,fin=()=>{})=>{if(!document.startViewTransition||calme.matches||document.hidden){f();return fin()}const t=document.startViewTransition(f);t.ready.catch(()=>{});t.finished.then(fin,fin)};
const enHaut=y=>scrollTo({top:y,behavior:'instant'});

/* Rayons et recherche : la liste remplace l'accueil, le bouton retour du téléphone y ramène */
const page=$('#accueil');let vue=null,haut=0,charge=false,lum='';
$('#teinte').innerHTML='<option value="">Toutes les lumières</option>'+Object.entries(LUM).map(([k,l])=>`<option value="${k}">${l.t}</option>`).join('');
$('#puces').innerHTML=['Tous',...cats.map(c=>c[0])].map(n=>`<button data-c="${n}">${n}</button>`).join('');
const rendre=()=>{const l=vue.f().filter(p=>donne(lum,p)),o=+$('#tri').value;if(o)l.sort((a,b)=>(a.p-b.p)*o);$('#rt').textContent=lum&&vue.c==='Tous'?LUM[lum].t:vue.t;$('#teinte').value=lum;$('#rn').textContent=pluriel(l.length,'produit');
for(const b of $$('#puces button')){const ici=b.dataset.c===vue.c;b.toggleAttribute('aria-current',ici);if(ici)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.offsetLeft-60}
$('#rg').innerHTML=l.map(card).join('')||(lum?`<div class="rien"><p>Aucun produit ici en « ${LUM[lum].t.toLowerCase()} ».</p><button class="btn" id="sanslum">Voir toutes les lumières</button></div>`:'<div class="rien"><p>Aucun produit trouvé. Essayez un mot plus court, comme « ampoule » ou « spot », ou demandez-nous.</p><button class="btn" data-wa="Bonjour LUMEN Sarl, je cherche un produit que je ne trouve pas sur le site : ">Demander sur WhatsApp</button></div>');dispatchEvent(new Event('lumen:list'))};
const liste=(t,f,c)=>{if(!vue)haut=scrollY;vue={t,f,c};page.classList.add('liste');$('#results').hidden=false;rendre()};
const accueil=()=>{if(!vue)return false;vue=null;lum='';$('#results').hidden=true;page.classList.remove('liste');$('#q').value='';return true};
$('#tri').onchange=rendre;
const filtre=k=>{lum=k;if(vue.c==='Tous')history.replaceState(null,'',k?'#lumiere/'+k:'#rayon/Tous');rendre()};
$('#teinte').onchange=e=>filtre(e.target.value);
const search=()=>{const v=$('#q').value.trim();if(!v){if(vue&&!vue.c)route();return}const w=norm(v).split(/\s+/).map(x=>x.length>3?x.replace(/s$/,''):x);liste(`Résultats pour « ${v} »`,()=>items.filter(p=>w.every(x=>norm(p.n+' '+p.s+' '+p.c).includes(x))),null);enHaut(0)};

/* Fiche produit */
const fp=$('#dpr');let dansSite=false;
const remplir=p=>{const v=items.filter(x=>x.c===p.c&&x.id!==p.id).slice(0,8),url=location.origin+location.pathname+'#produit/'+p.id;fp.dataset.id=p.id;fp.setAttribute('aria-label',p.n);
$('#vpr').innerHTML=`<div class="fp"><i>${pic(p.k).replace(' loading="lazy"','')}</i><div class="fi"><small>${esc(p.c)}</small><h2>${nom(p)}</h2>${stock(p)}<dl>${specs(p).map(s=>`<div><dt>${s.l}</dt><dd><b>${esc(s.v)}</b>${s.x?`<span>${s.x}</span>`:''}${s.k?`<span class="ech" style="--k:${Math.max(0,Math.min(1,(s.k-2700)/3800))}" aria-hidden="true"></span>`:''}</dd></div>`).join('')}</dl><div class="liens"><button class="lien" data-wa="${esc(`Bonjour LUMEN Sarl, j’ai une question sur ce produit : ${p.n}\n${url}`)}">Poser une question sur WhatsApp</button>${navigator.share?`<button class="lien" data-partage="${p.id}">Partager</button>`:''}</div><div class="pied"><strong>${money(p.p)}</strong>${zone(p)}</div></div></div>${v.length?`<h3 class="mm">Dans le même rayon</h3><div class="meme">${v.map(x=>`<a href="#produit/${x.id}"><i>${pic(x.k)}</i><span>${nom(x)}</span><b>${money(x.p)}</b></a>`).join('')}</div>`:''}`;fp.scrollTop=0};
const photo=id=>[...$$(`.pr[data-id="${id}"]>i`)].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.bottom>90&&r.top<innerHeight&&r.right>0&&r.left<innerWidth});
const nomme=(e,n)=>{if(e)e.style.viewTransitionName=n};
const ouvrir=p=>{if(fp.open)return passe(()=>remplir(p));const e=photo(p.id);nomme(e,'photo');passe(()=>{nomme(e,'');remplir(p);fp.classList.add('vt');fp.showModal();fp.focus({preventScroll:true})},()=>fp.classList.remove('vt'))};
const quitter=()=>{if(!location.hash.startsWith('#produit/'))return fp.close();if(dansSite)history.back();else{history.replaceState(null,'',location.pathname+location.search);route()}};
fp.addEventListener('cancel',e=>{e.preventDefault();quitter()});fp.addEventListener('close',()=>{if(location.hash.startsWith('#produit/'))quitter()});

/* L'adresse de la page dit ce qui est affiché : #rayon/Nom, #lumiere/chaud ou #produit/12 */
const route=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}let[,genre,v]=h.match(/^(rayon|produit|lumiere)\/(.+)$/)||[];const lum0=lum;
if(genre==='lumiere'){lum=LUM[v]?v:'';v='Tous'}else if(genre==='rayon'&&v==='Tous')lum='';
if(genre==='produit'){const p=par(v);if(p)ouvrir(p);else if(charge){history.replaceState(null,'',location.pathname+location.search);route();toast('Ce produit n’est plus au catalogue.')}return}
const ouvert=fp.open,change=genre?vue?.c!==v||lum!==lum0:!!vue;if(!ouvert&&!change)return;let e;if(ouvert)fp.classList.add('vt');
passe(()=>{if(ouvert)fp.close();if(change){if(genre){liste(v==='Tous'?'Tous les produits':v,()=>v==='Tous'?items:items.filter(p=>p.c===v),v);$('#q').value='';enHaut(0)}else{accueil();const c=h&&h!=='accueil'&&document.getElementById(h);c?c.scrollIntoView({behavior:'instant'}):enHaut(h?0:haut)}}if(ouvert){e=photo(fp.dataset.id);nomme(e,'photo')}},()=>{nomme(e,'');fp.classList.remove('vt')})};
addEventListener('hashchange',e=>{dansSite=!e.oldURL.includes('#produit/');route()});
const rayon=c=>{const h='#rayon/'+encodeURIComponent(c);if($('#dmenu').open)$('#dmenu').close();if(location.hash===h)route();else location.hash=h};
$('#q').addEventListener('input',search);
$('#fsearch').addEventListener('submit',e=>{e.preventDefault();search();$('#q').blur()});
$('#rx').onclick=()=>{history.pushState(null,'',location.pathname+location.search);route()};
$('#bcart').onclick=()=>$('#dcart').showModal();
document.addEventListener('click',e=>{if(e.target.matches('dialog')||e.target.closest('.x')){const d=e.target.closest('dialog');return d===fp?quitter():d.close()}
const a=e.target.closest('a[href^="#"]');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){if(fp.contains(a)){e.preventDefault();history.replaceState(null,'',a.hash);return route()}if($('#dmenu').contains(a))$('#dmenu').close();if(a.hash===location.hash)return route()}
const b=e.target.closest('[data-add],[data-q],[data-c],[data-ouvre],[data-lum],[data-partage],#sanslum');if(!b)return;const d=b.dataset;
if(d.ouvre)$('#'+d.ouvre).showModal();
if(d.lum)location.hash='#lumiere/'+d.lum;
if(b.id==='sanslum')filtre('');
if(d.partage){const p=par(d.partage);navigator.share({title:p.n,text:`${p.n}, ${money(p.p)}`,url:location.origin+location.pathname+'#produit/'+p.id}).catch(()=>{})}
if(d.add){cart[d.add]=(cart[d.add]||0)+1;const c=b.closest('.pr');draw();toast('Ajouté au panier','Voir le panier',()=>{if(fp.open)quitter();$('#dcart').showModal()});dispatchEvent(new CustomEvent('lumen:add',{detail:c}))}
if(d.q){const[i,k]=d.q.split(',');cart[i]+=+k;if(cart[i]<1){delete cart[i];toast('Article retiré','Annuler',()=>{cart[i]=1;draw()})}draw()}
if(d.c)rayon(d.c)});
/* Ce que boutique.js utilise */
globalThis.Lumen={$,esc,pic,money,toast,pluriel,panier:()=>Object.entries(cart).filter(([i])=>par(i)).map(([i,q])=>({...par(i),q})),vider(){cart={};draw()},
catalogue(l){charge=true;const n=JSON.stringify(l);if(!l.length)return;const m=n===JSON.stringify(items);items=l;for(const i in cart)if(!par(i)?.d)delete cart[i];if(!m)vitrines();draw();if(!m&&vue)rendre();if(location.hash.startsWith('#produit/')&&!(m&&fp.open))route()}};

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
