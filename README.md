# LUMEN Sarl, boutique d'éclairage LED

Site statique, sans étape de build : `index.html`, `style.css`, `app.js` (boutique), `motion.js` (animations), `police` (Archivo, licence OFL, hébergée sur place), `img` (photos et images 3D), `media` (vidéos).

Design : photos carrées bord à bord, commandes rondes, une seule police. À l'accueil, la pièce change de lumière (chaude, neutre, froide, coupure) et propose les produits adaptés ; la teinte d'un produit est lue dans ses caractéristiques (« 3000K »), et « Coupure » montre le rayon « Solaire et secours ». Les images `piece-chaud` et `piece-froid` viennent de `video/blender/teinte.py`, à lancer depuis la racine.
Le dossier `video` contient les sources des vidéos ; il n'est pas mis en ligne.
Les produits et leurs prix en FCFA se gèrent dans l'espace équipe ; ceux du départ sont des exemples.

Photos d'ambiance : Unsplash (licence Unsplash, usage commercial permis). Produits et séjour : images 3D, sources dans `video/blender`.

À confirmer avant l'ouverture : produits, prix, photos, numéro WhatsApp, villes livrées, moyens de paiement.
Retirer aussi la balise `noindex` de `index.html`.

## Commandes, comptes et espace équipe

- `compte.html`, `compte.js`, `compte.css` : espace client (connexion, commandes et suivi, profil, mot de passe). `session.js` : lien avec la base, partagé avec la boutique.
- `boutique.js` : commande et bouton WhatsApp. Le catalogue vient de la base ; celui de `app.js` ne sert que de secours.
- `admin/` : site séparé pour l'équipe, publié dans son propre projet Vercel (dossier racine `admin`). Il n'est ni lié ni publié avec la boutique.
- `supabase/migrations/` : tables, règles d'accès et fonctions. `supabase/functions/boutique/` : création des commandes et des comptes, avec les prix de la base.

La clé `sb_publishable_…` est publique par nature. La clé secrète reste dans Supabase et ne doit jamais entrer dans ce dépôt.
