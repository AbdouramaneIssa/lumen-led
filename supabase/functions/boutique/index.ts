// LUMEN Sarl : seule porte d'entrée pour créer des comptes et des commandes.
// La vérification automatique du jeton est coupée car un visiteur sans compte peut commander ;
// chaque action réservée à l'équipe vérifie donc elle-même qui appelle.
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

const db = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!)['default'], { auth: { persistSession: false, autoRefreshToken: false } });
const entetes = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
class Refus extends Error { constructor(m: string, public code = 400) { super(m); } }
const txt = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, max);
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const code = (n = 8) => { let s = ''; while (s.length < n) { const [b] = crypto.getRandomValues(new Uint8Array(1)); if (b < 248) s += LETTRES[b % 31]; } return s; };
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const adresseClient = (tel: string) => `${tel}@client.lumen.invalid`;

/** Numéro au format international sans +. Un numéro camerounais peut être saisi sans indicatif. */
function telephone(v: unknown) {
  const brut = String(v ?? '').trim(), plus = /^(\+|00)/.test(brut); let n = brut.replace(/\D/g, ''); if (brut.startsWith('00')) n = n.slice(2);
  if (!plus && /^[62]\d{8}$/.test(n)) n = '237' + n;
  if (n.startsWith('237') ? !/^237[62]\d{8}$/.test(n) : !(plus && /^[1-9]\d{7,14}$/.test(n))) throw new Refus('Ce numéro de téléphone n’est pas valide. Exemple : 6 99 00 00 00.');
  return n;
}
function courriel(v: unknown, requis = false) {
  const e = txt(v, 160).toLowerCase(); if (!e && !requis) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) throw new Refus('Cette adresse e-mail n’est pas valide.'); return e;
}
function nomDe(v: unknown) { const n = txt(v, 80); if (n.length < 2) throw new Refus('Indiquez votre nom.'); return n; }
async function limite(cle: string, max: number, minutes: number) {
  const depuis = new Date(Date.now() - minutes * 60e3).toISOString();
  const { count, error } = await db.from('tentatives').select('*', { count: 'exact', head: true }).eq('cle', cle).gte('cree_le', depuis);
  if (error) throw error;
  if ((count ?? 0) >= max) throw new Refus('Trop d’essais. Réessayez dans quelques minutes.', 429);
  await db.from('tentatives').insert({ cle });
}
async function appelant(req: Request) {
  const jeton = (req.headers.get('authorization') ?? '').replace(/^Bearer /i, ''); if (jeton.split('.').length !== 3) return null;
  const { data } = await db.auth.getUser(jeton); return data.user;
}
async function admin(req: Request) {
  const u = await appelant(req); if (!u) throw new Refus('Connectez-vous.', 401);
  const { data } = await db.from('equipe').select('id').eq('id', u.id).eq('actif', true).eq('role', 'admin').maybeSingle();
  if (!data) throw new Refus('Réservé aux administrateurs.', 403); return u;
}
async function equipe(req: Request) {
  const u = await appelant(req); if (!u) throw new Refus('Connectez-vous.', 401);
  const { data } = await db.from('equipe').select('id').eq('id', u.id).eq('actif', true).maybeSingle();
  if (!data) throw new Refus('Réservé à l’équipe.', 403); return u;
}
/** Crée un compte de connexion. Une inscription faite hors du site, reliée à rien, ne doit pas bloquer l'adresse. */
async function creerCompte(email: string, password: string) {
  const essai = () => db.auth.admin.createUser({ email, password, email_confirm: true });
  let r = await essai();
  if (r.error?.code === 'email_exists') { const { data } = await db.rpc('liberer_adresse', { p_email: email }); if (data) r = await essai(); }
  return r;
}
async function client(req: Request) {
  const u = await appelant(req); if (!u) throw new Refus('Connectez-vous.', 401);
  const { data } = await db.from('clients').select('id, telephone').eq('id', u.id).maybeSingle();
  if (!data) throw new Refus('Compte client introuvable.', 403); return data;
}
async function creerMembre(email: string, password: string, nom: string, role: string) {
  const { data, error } = await creerCompte(email, password);
  if (error) throw new Refus(error.code === 'email_exists' ? 'Cette adresse a déjà un compte.' : error.code === 'weak_password' ? 'Ce mot de passe est trop simple.' : 'Le compte n’a pas pu être créé.');
  const { error: e } = await db.from('equipe').insert({ id: data.user.id, nom, email, role });
  if (e) { await db.auth.admin.deleteUser(data.user.id); throw e; }
}

const actions: Record<string, (d: any, req: Request) => Promise<unknown>> = {
  async commander(d, req) {
    if (d.site) throw new Refus('Commande refusée.'); // champ piège, invisible pour un humain
    const ip = await sha('ip' + (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim());
    const nom = nomDe(d.nom), tel = telephone(d.telephone), email = courriel(d.email), ville = txt(d.ville, 80);
    if (!ville) throw new Refus('Indiquez votre ville.');
    const articles = (Array.isArray(d.articles) ? d.articles : []).slice(0, 60).map((a: any) => ({ id: Number(a?.id), q: Number(a?.q) }));
    if (!articles.length || articles.some((a: any) => !Number.isInteger(a.id) || !Number.isInteger(a.q) || a.q < 1 || a.q > 999)) throw new Refus('Votre panier est vide ou incorrect.');
    await db.from('tentatives').delete().lt('cree_le', new Date(Date.now() - 864e5).toISOString());
    await limite(ip, 15, 60); await limite('tel' + await sha(tel), 6, 60);

    // Client connecté : son compte. Sinon : le compte de ce numéro, créé s'il n'existe pas encore.
    const u = await appelant(req); let id: string | null = null, nouveau: string | null = null, connecte = false;
    if (u) { const { data } = await db.from('clients').select('id').eq('id', u.id).maybeSingle(); if (data) { id = data.id; connecte = true; } }
    if (!id) { const { data, error } = await db.from('clients').select('id').eq('telephone', tel).maybeSingle(); if (error) throw error; id = data?.id ?? null; }
    if (!id) {
      nouveau = code();
      const { data, error } = await creerCompte(adresseClient(tel), nouveau);
      if (error) throw error;
      const { error: e } = await db.from('clients').insert({ id: data.user.id, nom, telephone: tel, email, ville, adresse: txt(d.adresse, 200) });
      if (e) { await db.auth.admin.deleteUser(data.user.id); throw e; }
      id = data.user.id;
    }
    const { data, error } = await db.rpc('creer_commande', { p_client: id, p_nom: nom, p_tel: tel, p_email: email, p_ville: ville, p_adresse: txt(d.adresse, 200), p_note: txt(d.note, 500), p_canal: d.canal === 'whatsapp' ? 'whatsapp' : 'site', p_articles: articles }).single();
    if (error) {
      if (nouveau) await db.auth.admin.deleteUser(id!);
      if (error.message.includes('article_indisponible')) throw new Refus('Un article de votre panier n’est plus disponible. Retirez-le puis recommencez.', 409);
      throw error;
    }
    if (connecte) await db.from('clients').update({ ville, adresse: txt(d.adresse, 200) }).eq('id', id!).eq('ville', '');
    const c = data as { id: string; numero: string; total: number };
    return { id: c.id, numero: c.numero, total: c.total, telephone: tel, code: nouveau, connecte };
  },

  /** Premier administrateur : une seule fois, avec le code remis au propriétaire */
  async installer(d, req) {
    await limite('inst' + await sha((req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()), 10, 60);
    const nom = nomDe(d.nom), email = courriel(d.email, true)!, passe = String(d.passe ?? ''); if (passe.length < 10) throw new Refus('Choisissez un mot de passe d’au moins 10 caractères.');
    const empreinte = await sha(txt(d.code, 80));
    const { data } = await db.from('installation').update({ utilisee: true }).eq('empreinte', empreinte).eq('utilisee', false).select().maybeSingle();
    if (!data) throw new Refus('Ce lien d’installation n’est pas valide ou a déjà servi.', 403);
    try { await creerMembre(email, passe, nom, 'admin'); } catch (e) { await db.from('installation').update({ utilisee: false }).eq('empreinte', empreinte); throw e; }
    return { ok: true };
  },

  async ajouter_membre(d, req) {
    await admin(req); const passe = code(12);
    await creerMembre(courriel(d.email, true)!, passe, nomDe(d.nom), d.role === 'admin' ? 'admin' : 'agent'); return { passe };
  },
  async activer_membre(d, req) {
    const u = await admin(req); if (d.id === u.id) throw new Refus('Vous ne pouvez pas désactiver votre propre compte.');
    const { data, error } = await db.from('equipe').update({ actif: !!d.actif }).eq('id', d.id).select().maybeSingle(); if (error || !data) throw new Refus('Compte introuvable.', 404);
    await db.auth.admin.updateUserById(d.id, { ban_duration: d.actif ? 'none' : '876000h' }); return { ok: true };
  },
  async nouveau_passe_membre(d, req) {
    await admin(req); const { data } = await db.from('equipe').select('id').eq('id', d.id).maybeSingle(); if (!data) throw new Refus('Compte introuvable.', 404);
    const passe = code(12); const { error } = await db.auth.admin.updateUserById(d.id, { password: passe }); if (error) throw error; return { passe };
  },
  /** Le client modifie son profil */
  async profil(d, req) {
    const c = await client(req);
    const { error } = await db.from('clients').update({ nom: nomDe(d.nom), email: courriel(d.email), ville: txt(d.ville, 80), adresse: txt(d.adresse, 200) }).eq('id', c.id);
    if (error) throw error; return { ok: true };
  },
  /** Le numéro sert à se connecter : le mot de passe est redemandé */
  async changer_telephone(d, req) {
    const c = await client(req), tel = telephone(d.telephone); if (tel === c.telephone) throw new Refus('C’est déjà votre numéro.');
    await limite('chgtel' + c.id, 5, 60);
    const essai = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')!)['default'], { auth: { persistSession: false, autoRefreshToken: false } });
    const { error: faux } = await essai.auth.signInWithPassword({ email: adresseClient(c.telephone), password: String(d.passe ?? '') });
    if (faux) throw new Refus('Mot de passe incorrect.', 403);
    await essai.auth.signOut({ scope: 'local' });
    const pris = new Refus('Ce numéro a déjà un compte. Écrivez-nous pour le récupérer.', 409);
    const { data: deja } = await db.from('clients').select('id').eq('telephone', tel).maybeSingle(); if (deja) throw pris;
    const change = (t: string) => db.auth.admin.updateUserById(c.id, { email: adresseClient(t), email_confirm: true });
    let { error } = await change(tel);
    if (error?.code === 'email_exists') { await db.rpc('liberer_adresse', { p_email: adresseClient(tel) }); ({ error } = await change(tel)); }
    if (error) throw error.code === 'email_exists' ? pris : error;
    const { error: e } = await db.from('clients').update({ telephone: tel }).eq('id', c.id);
    if (e) { await change(c.telephone); throw e.code === '23505' ? pris : e; }
    return { telephone: tel };
  },
  /** Client qui a perdu son code : l'équipe en crée un nouveau et le lui envoie */
  async nouveau_code_client(d, req) {
    await equipe(req); const { data } = await db.from('clients').select('id').eq('id', d.id).maybeSingle(); if (!data) throw new Refus('Client introuvable.', 404);
    const passe = code(); const { error } = await db.auth.admin.updateUserById(d.id, { password: passe }); if (error) throw error; return { code: passe };
  },
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: entetes });
  const rep = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: entetes });
  try {
    if (req.method !== 'POST') throw new Refus('Méthode refusée.', 405);
    const brut = await req.text(); if (brut.length > 20000) throw new Refus('Demande trop longue.', 413);
    let d: any; try { d = JSON.parse(brut); } catch { throw new Refus('Demande illisible.'); }
    const nom = String(d?.action ?? ''); if (!Object.hasOwn(actions, nom)) throw new Refus('Action inconnue.', 404);
    return rep(await actions[nom](d, req));
  } catch (e) {
    if (e instanceof Refus) return rep({ erreur: e.message }, e.code);
    console.error(e); return rep({ erreur: 'Un problème est survenu. Réessayez dans un instant.' }, 500);
  }
});
