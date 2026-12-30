# Images 3D et film

- `blender/` : décors et produits modélisés par code (Blender 5.3, `pip install bpy==5.3.1 pillow` avec Python 3.13).
  `produits.py` rend le catalogue, `piece.py` le séjour (une passe par lampe, ou un travelling), `assemble.py` additionne les lampes, `boucle.py` fabrique `media/salon.mp4`, `post.py` ajoute le halo.
- `src/` : film de présentation de 22 s (Remotion). `npm i`, `node capture.cjs` (Playwright requis), puis `npm run studio` ou `npm run film`.
- Pas de musique, seulement des bruits d'interrupteur (Mixkit, licence gratuite) : `public/son/`.

Remotion est gratuit pour un particulier ou une structure de 3 personnes au plus ; au-delà, il faut une licence.
