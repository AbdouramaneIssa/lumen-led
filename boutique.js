/* Commande, compte client et suivi, reliés à Supabase. La clé ci-dessous est publique : les droits sont contrôlés dans la base. */
{
const API='https://fznsakkrblkvwvtzbsuc.supabase.co',CLE='sb_publishable_N3SARtiHCnZyKgFMccnrMg_0bQxfAFg';
const {$,esc,money,toast,panier,vider,catalogue}=Lumen;
const PANNE='Connexion impossible. Vérifiez votre réseau puis réessayez.';
const appel=async(chemin,{corps,jeton}={})=>{let r;try{r=await fetch(API+chemin,{method:corps?'POST':'GET',headers:{apikey:CLE,'Content-Type':'application/json',...(jeton&&{Authorization:'Bearer '+jeton})},body:corps&&JSON.stringify(corps)})}catch{throw Error(PANNE)}
 const d=await r.json().catch(()=>null);if(!r.ok)throw Object.assign(Error(d?.erreur||'Un problème est survenu. Réessayez dans un instant.'),{statut:r.status});return d};

/* Catalogue et numéro WhatsApp choisis dans l'espace admin */
let wa=null;
const chargeCatalogue=appel('/rest/v1/produits?select=id,nom,details,prix,categorie,image,groupe,en_stock&visible=is.true&order=ordre,id').then(l=>catalogue(l.map(p=>({id:p.id,n:p.nom,s:p.details,p:p.prix,c:p.categorie,k:p.image,g:p.groupe,d:p.en_stock})))).catch(()=>{});
const chargeWa=appel('/rest/v1/contacts_whatsapp?select=numero&actif=is.true&limit=1').then(l=>{wa=l[0]?.numero||null}).catch(()=>{});
const lienWa=t=>`https://wa.me/${wa}?text=${encodeURIComponent(t)}`;
const ecrire=async t=>{await chargeWa;wa?open(lienWa(t),'_blank','noopener'):toast('Le numéro WhatsApp sera bientôt disponible.')};

/* Session du client */
const S='lumen-session';let ses=null;try{ses=JSON.parse(localStorage.getItem(S))}catch{}
const garde=s=>{ses=s;try{s?localStorage.setItem(S,JSON.stringify(s)):localStorage.removeItem(S)}catch{}};
const prend=d=>garde({a:d.access_token,r:d.refresh_token,x:Date.now()+(d.expires_in-60)*1000,tel:d.user.email.split('@')[0]});
const chiffres=v=>{let t=v.replace(/\D/g,'').replace(/^00/,'');return/^[62]\d{8}$/.test(t)?'237'+t:t};
const entrer=(tel,code)=>appel('/auth/v1/token?grant_type=password',{corps:{email:chiffres(tel)+'@client.lumen.invalid',password:code.replace(/\s/g,'').toUpperCase()}}).then(prend);
let renouv=null;
const jeton=async()=>{if(!ses)return null;if(Date.now()<ses.x)return ses.a;renouv??=appel('/auth/v1/token?grant_type=refresh_token',{corps:{refresh_token:ses.r}}).then(prend).catch(e=>{if(e.statut)garde(null)}).finally(()=>{renouv=null});await renouv;return ses&&Date.now()<ses.x?ses.a:null};

/* Formulaire de commande */
let infos={};try{infos=JSON.parse(localStorage.getItem('lumen-infos'))||{}}catch{}
const recap=(c,l)=>`Bonjour LUMEN Sarl, je viens de passer la commande ${c.numero}.\n${l.map(p=>`- ${p.q} × ${p.n}`).join('\n')}\nTotal : ${money(c.total)}\n${infos.nom}, ${[infos.adresse,infos.ville].filter(Boolean).join(', ')}`;
const formulaire=async()=>{const l=panier();if(!l.length)return;$('#dcart').close();$('#tcmd').textContent='Passer la commande';
$('#vcmd').innerHTML=`<form class="f" id="fcmd"><p>${l.reduce((a,p)=>a+p.q,0)} article(s), total <b>${money(l.reduce((a,p)=>a+p.p*p.q,0))}</b></p>
<label>Votre nom<input name="nom" required minlength="2" maxlength="80" autocomplete="name"></label>
<label>Numéro de téléphone, WhatsApp de préférence<input name="telephone" type="tel" inputmode="tel" required maxlength="24" autocomplete="tel" placeholder="6 99 00 00 00"></label>
<label><span>E-mail (facultatif)</span><input name="email" type="email" maxlength="160" autocomplete="email"></label>
<label>Ville<input name="ville" required maxlength="80" list="villes" autocomplete="address-level2"></label><datalist id="villes"><option>Douala<option>Yaoundé<option>Bafoussam<option>Garoua<option>Bamenda<option>Kribi</datalist>
<label>Quartier et repère<input name="adresse" required maxlength="200" autocomplete="street-address"></label>
<label><span>Une précision pour nous (facultatif)</span><textarea name="note" maxlength="500"></textarea></label>
<input class="piege" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="err" role="alert"></div>
<button class="btn" value="site">Passer la commande</button><button class="btn wab" value="whatsapp" id="bwa" hidden>Commander par WhatsApp</button>
<p>${ses?'La commande sera ajoutée à votre compte.':'Un compte est créé avec votre numéro pour que vous puissiez suivre la commande.'}</p></form>`;
const f=$('#fcmd');for(const k of['nom','telephone','email','ville','adresse'])f.elements[k].value=infos[k]||'';
$('#dcmd').showModal();chargeWa.then(()=>{const b=$('#bwa');if(b)b.hidden=!wa});
f.onsubmit=async e=>{e.preventDefault();const canal=e.submitter?.value||'site',d=Object.fromEntries(new FormData(f)),bs=f.querySelectorAll('.btn'),err=f.querySelector('.err'),lib=e.submitter?.textContent;err.textContent='';bs.forEach(b=>b.disabled=true);if(e.submitter)e.submitter.textContent='Envoi en cours…';
 try{const l=panier(),c=await appel('/functions/v1/boutique',{jeton:await jeton(),corps:{action:'commander',...d,canal,articles:l.map(p=>({id:p.id,q:p.q}))}});
  const{site,note,...i}=d;infos=i;try{localStorage.setItem('lumen-infos',JSON.stringify(i))}catch{}
  vider();if(c.code)await entrer(c.telephone,c.code).catch(()=>{});fini(c,l,canal)}
 catch(x){err.textContent=x.message;bs.forEach(b=>b.disabled=false);if(e.submitter)e.submitter.textContent=lib;err.scrollIntoView({block:'nearest'})}}};
const fini=(c,l,canal)=>{$('#tcmd').textContent='Commande enregistrée';const t=recap(c,l),b=wa?`<a class="btn wab" target="_blank" rel="noopener" href="${esc(lienWa(t))}">${canal==='whatsapp'?'Continuer sur WhatsApp':'Écrire sur WhatsApp'}</a>`:'';
$('#vcmd').innerHTML=`<div class="fin"><p>Merci ${esc(infos.nom)}. Votre commande <b>${c.numero}</b> de <b>${money(c.total)}</b> est bien arrivée. Nous vous contactons pour la confirmer.</p>
${canal==='whatsapp'?b:''}${c.code?`<div class="code"><p>Votre code pour suivre la commande</p><b>${c.code}</b><button class="lien" id="bcopie">Copier le code</button><p class="petit">Gardez-le. Pour vous reconnecter : votre numéro (+${c.telephone}) et ce code.</p></div>`:c.connecte?'':'<p>Ce numéro a déjà un compte. Connectez-vous avec le code reçu à votre première commande pour suivre celle-ci.</p>'}
<button class="btn${canal==='whatsapp'?' o':''}" data-compte>Suivre ma commande</button>${canal==='whatsapp'?'':b}</div>`;
$('#dcmd').scrollTop=0;const k=$('#bcopie');if(k)k.onclick=()=>navigator.clipboard.writeText(c.code).then(()=>toast('Code copié'),()=>toast('Notez le code : '+c.code))};

/* Compte et suivi */
const ETAPES=[['nouvelle','Commande reçue'],['confirmee','Commande confirmée'],['preparation','En préparation'],['expediee','En cours de livraison'],['livree','Livrée']];
const jour=d=>new Date(d).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
const suivi=c=>{const der=s=>c.commande_suivi.filter(x=>x.statut===s).pop(),n=ETAPES.findIndex(e=>e[0]===c.statut),ann=c.statut==='annulee';
 const li=([k,t],i)=>{const v=ann?null:i<=n&&der(k);return`<li class="${!ann&&i<=n?'ok':''}${i===n?' ici':''}"${i===n?' aria-current="step"':''}>${t}${v?`<small>${jour(v.cree_le)}</small>${v.message?`<small>${esc(v.message)}</small>`:''}`:''}</li>`};
 return`<article class="cmd"><h3><span>${c.numero}</span><span>${money(c.total)}</span></h3><small>${jour(c.cree_le)}</small><ul>${c.commande_lignes.map(l=>`<li>${l.quantite} × ${esc(l.nom)}</li>`).join('')}</ul>${ann?`<p><b>Commande annulée.</b> ${esc(der('annulee')?.message)}</p>`:`<ol class="etapes" style="list-style:none;padding:0">${ETAPES.map(li).join('')}</ol>`}</article>`};
let minuteur,dernier='';
const connexion=()=>{dernier='';$('#tcompte').textContent='Suivre ma commande';$('#vcompte').innerHTML=`<form class="f" id="fcx"><p>Votre compte est créé à la première commande. Entrez votre numéro et le code reçu.</p><label>Numéro de téléphone<input name="tel" type="tel" required autocomplete="username" placeholder="6 99 00 00 00"></label><label>Code de suivi<input name="code" required autocomplete="current-password" autocapitalize="characters" spellcheck="false"></label><div class="err" role="alert"></div><button class="btn">Voir mes commandes</button><button type="button" class="lien" id="bperdu">J’ai perdu mon code</button></form>`;
$('#bperdu').onclick=()=>ecrire('Bonjour LUMEN Sarl, j’ai perdu mon code de suivi de commande. Mon numéro est : ');
$('#fcx').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('.btn'),err=f.querySelector('.err');err.textContent='';b.disabled=true;try{await entrer(f.tel.value,f.code.value);await mesCommandes()}catch(x){err.textContent=x.statut===400?'Numéro ou code incorrect.':x.statut===429?'Trop d’essais. Réessayez dans quelques minutes.':x.message;b.disabled=false}}};
const mesCommandes=async()=>{const j=await jeton();if(!j){if(ses)throw Error(PANNE);return connexion()}
 const l=await appel('/rest/v1/commandes?select=numero,total,statut,cree_le,commande_lignes(nom,quantite),commande_suivi(statut,message,cree_le)&order=cree_le.desc&commande_suivi.order=id',{jeton:j}),n=JSON.stringify(l);if(n===dernier)return;dernier=n;
 $('#tcompte').textContent='Mes commandes';$('#vcompte').innerHTML=`<p class="petit" style="margin-bottom:14px">Compte du +${esc(ses.tel)}. Le suivi se met à jour tout seul.</p>${l.map(suivi).join('')||'<p>Aucune commande pour le moment.</p>'}<button class="lien" id="bsortir">Me déconnecter</button>`;$('#bsortir').onclick=()=>{garde(null);connexion()}};
const compte=async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());dernier='';$('#vcompte').innerHTML='<p>Chargement…</p>';$('#dcompte').showModal();clearInterval(minuteur);minuteur=setInterval(()=>{if(!$('#dcompte').open)return clearInterval(minuteur);if(ses&&!document.hidden)mesCommandes().catch(()=>{})},15000);
 try{await mesCommandes()}catch(x){$('#vcompte').innerHTML=`<p>${esc(x.message)}</p>`}};
$('#bcompte').onclick=compte;
document.addEventListener('click',e=>{if(e.target.closest('#bcmd'))formulaire();if(e.target.closest('[data-compte]'))compte();if(e.target.closest('[data-wa]'))ecrire('Bonjour LUMEN Sarl, je souhaite un renseignement sur vos luminaires.')});
}
