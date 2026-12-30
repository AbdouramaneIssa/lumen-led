/* Lien avec Supabase et session du client, partagés par la boutique et l'espace client.
   La clé est publique : les droits sont contrôlés dans la base. */
{
const API='https://fznsakkrblkvwvtzbsuc.supabase.co',CLE='sb_publishable_N3SARtiHCnZyKgFMccnrMg_0bQxfAFg';
const PANNE='Connexion impossible. Vérifiez votre réseau puis réessayez.';
const appel=async(chemin,{corps,jeton,methode}={})=>{let r;try{r=await fetch(API+chemin,{method:methode||(corps?'POST':'GET'),headers:{apikey:CLE,'Content-Type':'application/json',...(jeton&&{Authorization:'Bearer '+jeton})},body:corps&&JSON.stringify(corps)})}catch{throw Error(PANNE)}
 const d=await r.json().catch(()=>null);if(!r.ok)throw Object.assign(Error(d?.erreur||'Un problème est survenu. Réessayez dans un instant.'),{statut:r.status,code:d?.error_code});return d};
const lit=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},ecrit=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch{}};

const S='lumen-session';let ses=lit(S);
const garde=s=>{ses=s;ecrit(S,s)};
const prend=d=>garde({a:d.access_token,r:d.refresh_token,x:Date.now()+(d.expires_in-60)*1000,id:d.user.id});
const chiffres=v=>{const t=v.replace(/\D/g,'').replace(/^00/,'');return/^[62]\d{8}$/.test(t)?'237'+t:t};
/* Un code reçu peut être tapé en minuscules ou avec des espaces ; un mot de passe choisi est pris tel quel. Renvoie celui qui a marché. */
const entrer=async(tel,passe)=>{const essai=async p=>{prend(await appel('/auth/v1/token?grant_type=password',{corps:{email:chiffres(tel)+'@client.lumen.invalid',password:p}}));return p};const c=passe.replace(/\s/g,'').toUpperCase();
 try{return await essai(passe)}catch(e){if(e.statut!==400||c===passe||!/^[A-Z0-9]{8}$/.test(c))throw e;return essai(c)}};
/* Un autre onglet a pu renouveler ou fermer la session : on relit avant d'agir */
let renouv=null;
const jeton=async()=>{ses=lit(S)||null;if(!ses)return null;if(Date.now()<ses.x)return ses.a;renouv??=appel('/auth/v1/token?grant_type=refresh_token',{corps:{refresh_token:ses.r}}).then(prend).catch(e=>{if(e.statut>=400&&e.statut<500&&e.statut!==429)garde(null)}).finally(()=>{renouv=null});await renouv;return ses&&Date.now()<ses.x?ses.a:null};
const sortir=async()=>{const s=ses;garde(null);ecrit('lumen-infos',null);if(s)await appel('/auth/v1/logout?scope=local',{methode:'POST',jeton:s.a}).catch(()=>{})};

const infos=lit('lumen-infos')||{};
const C=globalThis.Compte={PANNE,appel,jeton,entrer,sortir,infos,wa:null,connecte:()=>!!ses,retenir(i){Object.assign(infos,i);ecrit('lumen-infos',infos)},
 lienWa:t=>`https://wa.me/${C.wa}?text=${encodeURIComponent(t)}`,
 profil:async()=>{const j=await jeton();return j?(await appel('/rest/v1/clients?select=nom,telephone,email,ville,adresse,cree_le&limit=1&id=eq.'+(ses.id||JSON.parse(atob(j.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub),{jeton:j}))[0]||null:null},
 serveur:async(action,corps={})=>appel('/functions/v1/boutique',{jeton:await jeton(),corps:{action,...corps}})};
C.chargeWa=appel('/rest/v1/contacts_whatsapp?select=numero&actif=is.true&limit=1').then(l=>{C.wa=l[0]?.numero||null}).catch(()=>{});
}
