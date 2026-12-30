/* Catalogue, commande et WhatsApp de la boutique */
{
const {$,esc,pic,money,toast,pluriel,panier,vider,catalogue}=Lumen;
const {appel,jeton,entrer,infos,retenir,connecte,chargeWa,lienWa}=Compte;

/* Catalogue et numéro WhatsApp choisis dans l'espace admin */
const chargeCatalogue=appel('/rest/v1/produits?select=id,nom,details,prix,categorie,image,groupe,en_stock&visible=is.true&order=ordre,id').then(l=>catalogue(l.map(p=>({id:p.id,n:p.nom,s:p.details,p:p.prix,c:p.categorie,k:p.image,g:p.groupe,d:p.en_stock})))).catch(()=>{});
const ecrire=async t=>{await chargeWa;Compte.wa?open(lienWa(t),'_blank','noopener'):toast('Le numéro WhatsApp sera bientôt disponible.')};

/* Formulaire de commande */
const recap=(c,l)=>`Bonjour LUMEN Sarl, je viens de passer la commande ${c.numero}.\n${l.map(p=>`- ${p.q} × ${p.n}`).join('\n')}\nTotal : ${money(c.total)}\n${infos.nom}, ${[infos.adresse,infos.ville].filter(Boolean).join(', ')}`;
const formulaire=async()=>{const l=panier();if(!l.length)return;$('#dcart').close();$('#tcmd').textContent='Passer la commande';
const n=l.reduce((a,p)=>a+p.q,0);
$('#vcmd').innerHTML=`<form class="f" id="fcmd"><div class="recap"><div class="vig">${l.slice(0,4).map(p=>`<i>${pic(p.k)}</i>`).join('')}</div><p>${pluriel(n,'article')}<b>${money(l.reduce((a,p)=>a+p.p*p.q,0))}</b></p></div>
<fieldset><legend>Vous</legend>
<label>Votre nom<input name="nom" required minlength="2" maxlength="80" autocomplete="name"></label>
<label>Téléphone, WhatsApp de préférence<input name="telephone" type="tel" inputmode="tel" required maxlength="24" autocomplete="tel" aria-describedby="etel"></label><p class="aide" id="etel" aria-live="polite">Exemple : 6 99 00 00 00</p></fieldset>
<fieldset><legend>La livraison</legend>
<label>Ville<input name="ville" required maxlength="80" list="villes" autocomplete="address-level2"></label><datalist id="villes"><option>Douala<option>Yaoundé<option>Bafoussam<option>Garoua<option>Bamenda<option>Kribi</datalist>
<div class="vite">${['Douala','Yaoundé'].map(v=>`<button type="button" data-ville="${v}">${v}</button>`).join('')}</div>
<label>Quartier et repère<input name="adresse" required maxlength="200" autocomplete="street-address" placeholder="Bonamoussadi, face à la pharmacie"></label></fieldset>
<details><summary>Ajouter un e-mail ou une précision</summary><div class="f"><label>E-mail<input name="email" type="email" maxlength="160" autocomplete="email"></label>
<label>Une précision pour nous<textarea name="note" maxlength="500"></textarea></label></div></details>
<input class="piege" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="err" id="ecmd" role="alert"></div>
<div class="envoi"><button class="btn" value="site">Passer la commande</button><button class="btn wab" value="whatsapp" id="bwa" hidden>Commander par WhatsApp</button>
<p class="petit">Rien à payer maintenant : nous vous contactons pour confirmer. ${connecte()?'La commande sera ajoutée à votre compte.':'Un compte est créé avec votre numéro pour suivre la commande.'}</p></div></form>`;
const f=$('#fcmd');for(const k of['nom','telephone','email','ville','adresse'])f.elements[k].value=infos[k]||'';
if(connecte())Compte.profil().then(p=>{if(p)for(const k of['nom','telephone','email','ville','adresse'])if(!f.elements[k].value)f.elements[k].value=k==='telephone'?'+'+p[k]:p[k]||'';villes()}).catch(()=>{});
/* Le numéro est contrôlé en quittant le champ, comme le fera le serveur */
const tel=f.elements.telephone,bonTel=()=>{const v=tel.value.trim(),plus=/^(\+|00)/.test(v),n=v.replace(/\D/g,'').replace(/^00/,'');return n.startsWith('237')?/^237[62]\d{8}$/.test(n):plus?/^[1-9]\d{7,14}$/.test(n):/^[62]\d{8}$/.test(n)};
const ditTel=()=>{const ok=!tel.value.trim()||bonTel();$('#etel').textContent=ok?'Exemple : 6 99 00 00 00':'Numéro non valide. Exemple : 6 99 00 00 00';tel.setAttribute('aria-invalid',!ok);return ok};
tel.onblur=ditTel;tel.oninput=()=>{if(tel.getAttribute('aria-invalid')==='true')ditTel()};
const villes=()=>f.querySelectorAll('[data-ville]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ville===f.elements.ville.value));
f.elements.ville.oninput=villes;f.querySelector('.vite').onclick=e=>{const v=e.target.dataset.ville;if(v){f.elements.ville.value=v;villes()}};villes();
f.querySelector('details').open=!!f.elements.email.value;
$('#dcmd').showModal();chargeWa.then(()=>{const b=$('#bwa');if(b)b.hidden=!Compte.wa});
f.onsubmit=async e=>{e.preventDefault();if(!ditTel())return tel.focus();const canal=e.submitter?.value||'site',d=Object.fromEntries(new FormData(f)),bs=f.querySelectorAll('.envoi .btn'),err=$('#ecmd'),lib=e.submitter?.textContent;err.textContent='';bs.forEach(b=>b.disabled=true);if(e.submitter)e.submitter.textContent='Envoi en cours…';
 try{const l=panier(),c=await appel('/functions/v1/boutique',{jeton:await jeton(),corps:{action:'commander',...d,canal,articles:l.map(p=>({id:p.id,q:p.q}))}});
  const{site,note,...i}=d;retenir(i);
  vider();if(c.code)await entrer(c.telephone,c.code).catch(()=>{});fini(c,l,canal)}
 catch(x){err.textContent=x.message;bs.forEach(b=>b.disabled=false);if(e.submitter)e.submitter.textContent=lib;err.scrollIntoView({block:'nearest'})}}};
const fini=(c,l,canal)=>{$('#tcmd').textContent='Commande enregistrée';const t=recap(c,l),b=Compte.wa?`<a class="btn wab" target="_blank" rel="noopener" href="${esc(lienWa(t))}">${canal==='whatsapp'?'Continuer sur WhatsApp':'Écrire sur WhatsApp'}</a>`:'';
$('#vcmd').innerHTML=`<div class="fin"><p>Merci ${esc(infos.nom)}. Votre commande <b>${c.numero}</b> de <b>${money(c.total)}</b> est bien arrivée. Nous vous contactons pour la confirmer.</p>
${canal==='whatsapp'?b:''}${c.code?`<div class="code"><p>Votre code de connexion</p><b>${c.code}</b><button class="lien" id="bcopie">Copier le code</button><p class="petit">Gardez-le. Il ouvre votre espace client avec votre numéro (+${c.telephone}). Vous pourrez le remplacer par votre propre mot de passe.</p></div>`:c.connecte?'':'<p>Ce numéro a déjà un compte. Connectez-vous à votre espace client pour suivre cette commande.</p>'}
<a class="btn${canal==='whatsapp'?' o':''}" href="compte.html#commande/${c.numero}">Suivre ma commande</a>${canal==='whatsapp'?'':b}</div>`;
$('#dcmd').scrollTop=0;const k=$('#bcopie');if(k)k.onclick=()=>navigator.clipboard.writeText(c.code).then(()=>toast('Code copié'),()=>toast('Notez le code : '+c.code))};

/* Retour depuis l'espace client avec « Commander à nouveau » */
if(location.hash==='#panier'){history.replaceState(null,'',location.pathname);chargeCatalogue.then(()=>$('#bcart').click())}
document.addEventListener('click',e=>{if(e.target.closest('#bcmd'))formulaire();const w=e.target.closest('[data-wa]');if(w)ecrire(w.dataset.wa||'Bonjour LUMEN Sarl, je souhaite un renseignement sur vos luminaires.')});
}
