/* Espace client : connexion, commandes et suivi, profil, mot de passe */
{
const {PANNE,appel,jeton,entrer,sortir,serveur,chargeWa,lienWa}=Compte,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),money=v=>new Intl.NumberFormat('fr-FR').format(v)+'\u00a0FCFA';
const jour=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),heure=d=>new Date(d).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
const tel=t=>/^237\d{9}$/.test(t)?`+237 ${t[3]} ${t.slice(4).match(/../g).join(' ')}`:'+'+t;
let tm;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),3000)};
const ETAPES=[['nouvelle','Commande reçue'],['confirmee','Commande confirmée'],['preparation','En préparation'],['expediee','En cours de livraison'],['livree','Livrée']];
const rang=c=>ETAPES.findIndex(e=>e[0]===c.statut),nomEtape=c=>c.statut==='annulee'?'Annulée':ETAPES[rang(c)][1],finie=c=>c.statut==='livree'||c.statut==='annulee';
let moi=null,cmds=[],tri='',minuteur,dernier='';

/* Connexion */
const connexion=(msg='')=>{moi=null;cmds=[];dernier='';clearInterval(minuteur);document.title='Connexion, LUMEN Sarl';
$('#app').innerHTML=`<main class="cx"><i><img src="img/piece-chaud.webp" alt=""></i><div><form class="f" id="fcx"><h1>Mon espace client</h1><p class="intro">Suivez vos commandes et gérez vos informations.</p>${msg?`<p class="info">${esc(msg)}</p>`:''}
<label>Numéro de téléphone<input name="tel" type="tel" inputmode="tel" required autocomplete="username" placeholder="6 99 00 00 00"></label><label>Mot de passe ou code reçu<input name="passe" type="password" required autocomplete="current-password"></label>
<button type="button" class="lien" id="voir" aria-pressed="false">Afficher le mot de passe</button><div class="err" role="alert"></div><button class="btn">Me connecter</button>
<button type="button" class="lien" id="perdu" hidden>Code ou mot de passe oublié</button></form><p class="petit">Pas encore de compte ? Il est créé tout seul à votre première commande. <a class="lien" href="./">Voir la boutique</a></p></div></main>`;
const f=$('#fcx');$('#voir').onclick=e=>{const v=f.passe.type==='password';f.passe.type=v?'text':'password';e.target.setAttribute('aria-pressed',v);e.target.textContent=v?'Masquer le mot de passe':'Afficher le mot de passe'};
chargeWa.then(()=>{const b=$('#perdu');if(b&&Compte.wa){b.hidden=false;b.onclick=()=>open(lienWa(`Bonjour LUMEN Sarl, je n’arrive plus à me connecter à mon espace client. Mon numéro est : ${f.tel.value}`),'_blank','noopener')}});
f.onsubmit=soumet(async d=>{try{await entrer(d.tel,d.passe)}catch(x){throw x.statut===400?Error('Numéro ou mot de passe incorrect.'):x.statut===429?Error('Trop d’essais. Réessayez dans quelques minutes.'):x}await ouvrir()})};
const soumet=fn=>async e=>{e.preventDefault();const f=e.target,b=f.querySelector('.btn'),x=f.querySelector('.err');x.textContent='';b.disabled=true;try{await fn(Object.fromEntries(new FormData(f)),f)}catch(err){x.textContent=err.message;if(!Compte.connecte()&&moi)connexion('Votre session a expiré. Reconnectez-vous.')}b.disabled=false};

/* Données */
const lire=async()=>{const j=await jeton();if(!j){if(Compte.connecte())throw Error(PANNE);return false}
 const[p,l]=await Promise.all([Compte.profil(),appel('/rest/v1/commandes?select=id,numero,total,statut,cree_le,nom,telephone,ville,adresse,note,commande_lignes(produit_id,nom,image,prix,quantite),commande_suivi(statut,message,cree_le)&order=cree_le.desc&commande_suivi.order=id&commande_lignes.order=id',{jeton:j})]);
 if(!p){await sortir();return false}moi=p;cmds=l;return true};
const ouvrir=async()=>{if(!await lire())return connexion();coque();vue();clearInterval(minuteur);
 minuteur=setInterval(async()=>{if(document.hidden||!moi)return;const av=JSON.stringify(cmds);try{if(!await lire())return connexion('Votre session a expiré. Reconnectez-vous.')}catch{return}if(av!==JSON.stringify(cmds)&&!/^#(profil|securite)/.test(location.hash)){vue();toast('Suivi mis à jour')}},15000)};

/* Cadre */
const MENU=[['commandes','Mes commandes'],['profil','Mon profil'],['securite','Mot de passe']];
const coque=()=>{$('#app').innerHTML=`<div class="bande"><div><h1 id="salut"></h1><p id="resume"></p></div></div><div class="ecran"><nav aria-label="Mon espace">${MENU.map(([k,t])=>`<a href="#${k}">${t}</a>`).join('')}<button id="sortir">Me déconnecter</button></nav><main id="vue" tabindex="-1"></main></div>`;
$('#sortir').onclick=async()=>{await sortir();history.replaceState(null,'',location.pathname);connexion()}};
const vue=()=>{if(!moi)return;const[p,id]=location.hash.slice(1).split('/'),k=p==='commande'?'commandes':MENU.some(m=>m[0]===p)?p:'commandes',n=cmds.filter(c=>!finie(c)).length;
document.title=MENU.find(m=>m[0]===k)[1]+', LUMEN Sarl';$('#salut').textContent=`Bonjour ${moi.nom}`;$('#resume').textContent=n?n>1?`${n} commandes en cours`:'1 commande en cours':'Aucune commande en cours';
document.querySelectorAll('.ecran nav a').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
const c=p==='commande'&&cmds.find(x=>x.numero===id);$('#vue').innerHTML=c?detail(c):pages[k]();const f=$('#vue form');if(f)document.querySelectorAll('#vue form').forEach(f=>f.onsubmit=soumet(formes[f.id]));if(c)brancheWa()};
const vignettes=c=>`<div class="vig">${c.commande_lignes.slice(0,4).map(l=>`<img src="${esc(l.image)}" alt="">`).join('')}${c.commande_lignes.length>4?`<span>+${c.commande_lignes.length-4}</span>`:''}</div>`;
const barre=c=>c.statut==='annulee'?'':`<div class="barre" aria-hidden="true">${ETAPES.map((_,i)=>`<b class="${i<=rang(c)?'ok':''}"></b>`).join('')}</div>`;
const etat=c=>`<span class="etat ${c.statut==='annulee'?'non':c.statut==='livree'?'fini':''}">${nomEtape(c)}</span>`;
const pages={
commandes(){const l=cmds.filter(c=>!tri||(tri==='fin')===finie(c));return`<div class="tt"><h2>Mes commandes</h2>${cmds.length?`<div class="tri" role="group" aria-label="Filtrer">${[['','Toutes'],['cours','En cours'],['fin','Terminées']].map(([k,t])=>`<button data-tri="${k}" aria-pressed="${tri===k}">${t}</button>`).join('')}</div>`:''}</div>
${l.map(c=>`<a class="cc" href="#commande/${c.numero}"><div class="l1"><div><b class="num">${c.numero}</b><span>${jour(c.cree_le)}</span></div>${etat(c)}</div>${barre(c)}<div class="l1">${vignettes(c)}<div class="dr"><b>${money(c.total)}</b><span class="lien">Voir le détail</span></div></div></a>`).join('')||`<div class="vide"><p>${cmds.length?'Aucune commande dans cette liste.':'Vous n’avez pas encore de commande.'}</p>${cmds.length?'':'<a class="btn" href="./">Voir la boutique</a>'}</div>`}`},
profil:()=>`<div class="tt"><h2>Mon profil</h2></div><form class="f bloc" id="fprofil"><h3>Mes informations</h3><label>Nom<input name="nom" required minlength="2" maxlength="80" autocomplete="name" value="${esc(moi.nom)}"></label><label>E-mail (facultatif)<input name="email" type="email" maxlength="160" autocomplete="email" value="${esc(moi.email)}"></label>
<h3>Adresse de livraison</h3><p>Elle sera proposée à votre prochaine commande.</p><label>Ville<input name="ville" maxlength="80" autocomplete="address-level2" value="${esc(moi.ville)}"></label><label>Quartier et repère<input name="adresse" maxlength="200" autocomplete="street-address" value="${esc(moi.adresse)}"></label><div class="err" role="alert"></div><button class="btn">Enregistrer</button></form>
<form class="f bloc" id="ftel"><h3>Numéro de téléphone</h3><p>Vous vous connectez avec le ${tel(esc(moi.telephone))}. Si vous le changez, utilisez ensuite le nouveau.</p><label>Nouveau numéro, WhatsApp de préférence<input name="telephone" type="tel" inputmode="tel" required maxlength="24" placeholder="6 99 00 00 00"></label><label>Mot de passe ou code actuel<input name="passe" type="password" required autocomplete="current-password"></label><div class="err" role="alert"></div><button class="btn o">Changer mon numéro</button></form>`,
securite:()=>`<div class="tt"><h2>Mot de passe</h2></div><form class="f bloc" id="fpasse"><p>Remplacez le code reçu à la commande par un mot de passe facile à retenir pour vous.</p><input type="tel" autocomplete="username" value="${esc(moi.telephone)}" hidden><label>Mot de passe ou code actuel<input name="ancien" type="password" required autocomplete="current-password"></label><label>Nouveau mot de passe (8 caractères au moins)<input name="neuf" type="password" required minlength="8" maxlength="72" autocomplete="new-password"></label><label>Confirmez le nouveau mot de passe<input name="encore" type="password" required maxlength="72" autocomplete="new-password"></label><div class="err" role="alert"></div><button class="btn">Changer le mot de passe</button></form>`};
const detail=c=>{const n=rang(c),der=s=>c.commande_suivi.filter(x=>x.statut===s).pop(),ann=c.statut==='annulee',m=der('annulee')?.message;
return`<a class="lien" href="#commandes">Retour à mes commandes</a><div class="tt"><h2>${c.numero}</h2>${etat(c)}</div><p class="petit">Passée le ${heure(c.cree_le)}</p>
<div class="dd"><section class="bloc"><h3>Suivi</h3>${ann?`<p>Cette commande a été annulée${m?` : ${esc(m)}`:'.'}</p>`:`<ol class="etapes">${ETAPES.map(([k,t],i)=>{const v=i<=n&&der(k);return`<li class="${i<=n?'ok':''}${i===n?' ici':''}"${i===n?' aria-current="step"':''}>${t}${v?`<small>${heure(v.cree_le)}</small>${v.message?`<p class="msg">${esc(v.message)}</p>`:''}`:''}</li>`}).join('')}</ol>`}</section>
<div><section class="bloc"><h3>Articles</h3>${c.commande_lignes.map(l=>`<div class="art"><img src="${esc(l.image)}" alt=""><div>${esc(l.nom)}<span>${l.quantite} × ${money(l.prix)}</span></div><b>${money(l.prix*l.quantite)}</b></div>`).join('')}<div class="tot"><span>Total</span><b>${money(c.total)}</b></div></section>
<section class="bloc"><h3>Livraison</h3><p>${esc(c.nom)}<br>${esc([c.adresse,c.ville].filter(Boolean).join(', '))}<br>${tel(esc(c.telephone))}</p>${c.note?`<p class="petit">Votre précision : ${esc(c.note)}</p>`:''}</section></div></div>
<div class="row"><button class="btn" data-encore="${c.numero}">Commander à nouveau</button><a class="btn wab" id="wac" target="_blank" rel="noopener" hidden data-num="${c.numero}">Une question sur WhatsApp</a></div>`};
const brancheWa=()=>chargeWa.then(()=>{const a=$('#wac');if(a&&Compte.wa){a.href=lienWa(`Bonjour LUMEN Sarl, j’ai une question sur ma commande ${a.dataset.num}.`);a.hidden=false}});

/* Actions */
const verifie=async p=>{try{return await entrer(moi.telephone,p)}catch(x){throw x.statut===400?Error('Le mot de passe actuel est incorrect.'):x.statut===429?Error('Trop d’essais. Réessayez dans quelques minutes.'):x}};
const formes={
async fprofil(d){await serveur('profil',d);await lire();Compte.retenir({nom:moi.nom,email:moi.email||'',ville:moi.ville,adresse:moi.adresse});vue();toast('Profil enregistré')},
async ftel(d){const p=await verifie(d.passe),r=await serveur('changer_telephone',{telephone:d.telephone,passe:p});await entrer('+'+r.telephone,p);await lire();Compte.retenir({telephone:'+'+moi.telephone});vue();toast('Numéro changé')},
async fpasse(d,f){if(d.neuf!==d.encore)throw Error('Les deux nouveaux mots de passe sont différents.');await verifie(d.ancien);try{await appel('/auth/v1/user',{methode:'PUT',jeton:await jeton(),corps:{password:d.neuf}})}catch(x){throw x.code==='same_password'?Error('Choisissez un mot de passe différent de l’ancien.'):x.code==='weak_password'?Error('Ce mot de passe est trop simple. Choisissez-en un plus long.'):x}await entrer(moi.telephone,d.neuf);f.reset();toast('Mot de passe changé')}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-tri]'),r=e.target.closest('[data-encore]');if(t){tri=t.dataset.tri;vue();$(`[data-tri="${tri}"]`).focus()}
if(r){const c=cmds.find(x=>x.numero===r.dataset.encore);let p={};try{p=JSON.parse(localStorage.getItem('lumen-cart-xaf'))||{}}catch{}for(const l of c.commande_lignes)if(l.produit_id!==null)p[l.produit_id]=Math.min(999,(p[l.produit_id]|0)+l.quantite);try{localStorage.setItem('lumen-cart-xaf',JSON.stringify(p))}catch{}location.href='./#panier'}});
addEventListener('hashchange',()=>{if(!moi)return;vue();scrollTo(0,0);$('#vue').focus({preventScroll:true})});

const depart=async()=>{try{Compte.connecte()?await ouvrir():connexion()}catch(x){$('#app').innerHTML=`<div class="attente"><p>${esc(x.message)}</p><button class="btn" id="re">Réessayer</button></div>`;$('#re').onclick=depart}};depart();
}
