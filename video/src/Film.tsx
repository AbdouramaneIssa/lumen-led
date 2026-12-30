import {Audio} from '@remotion/media';
import {AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, MONO, allume, clamp, io, ramp} from './outils';
import prises from './prises.json';

const Titre = ({children, at, size = 104, color = '#fff'}: {children: string[]; at: number; size?: number; color?: string}) => {
  const f = useCurrentFrame();
  return <div style={{font: `400 ${size}px/1.12 ${MONO}`, color, letterSpacing: '-0.04em'}}>{children.map((l, i) => (
    <div key={l} style={{overflow: 'hidden', paddingBottom: 8}}><div style={{translate: `0 ${ramp(f, at + i * 5, at + 26 + i * 5, 120, 0)}%`}}>{l}</div></div>))}</div>;
};

/* 1. Le séjour, filmé en 3D : les lampes s'allument une à une */
const Lumiere = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.nuit}}>
      <OffthreadVideo muted src={staticFile('piece.mp4')} style={{width: 1920, height: 1080, opacity: ramp(f, 0, 14, 0, 1, Easing.linear)}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg,#000d2bee,#000d2b00 46%)', opacity: ramp(f, 120, 150, 0, 1)}} />
      <div style={{position: 'absolute', left: 110, bottom: 90}}><Titre at={132} size={112}>{['La maison s’allume.']}</Titre></div>
    </AbsoluteFill>
  );
};

/* 2. La gamme : un produit s'allume tous les demi-temps */
const gamme: [string, string][] = [['bulb', 'Ampoules'], ['strip', 'Rubans'], ['dome', 'Suspensions'], ['spot', 'Spots'], ['solar', 'Solaire'], ['mush', 'Déco']];
export const PAS = 13;
const Gamme = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{flexDirection: 'row'}}>
      {gamme.map(([k, nom], i) => {
        const lit = allume(f, 24 + i * PAS);
        return (
          <div key={k} style={{flex: 1, position: 'relative', overflow: 'hidden', background: C.nuit, borderLeft: i ? '3px solid #fff' : 0, translate: `0 ${(i % 2 ? -1 : 1) * ramp(f, i * 2, 26 + i * 2, 1090, 0)}px`}}>
            <Img src={staticFile(`produits/${k}.jpg`)} style={{position: 'absolute', height: 1080, width: 1080, left: -380, filter: `brightness(${0.2 + lit * 0.8})`, scale: ramp(f, 24 + i * PAS, 150, 0.62, 0.68, Easing.out(Easing.quad)), transformOrigin: '50% 50%'}} />
            <div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', color: '#fff', font: `400 38px ${MONO}`, letterSpacing: '-0.03em', opacity: 0.3 + lit * 0.7}}>{nom}</div>
          </div>);
      })}
    </AbsoluteFill>
  );
};

/* 3. La vraie boutique : capture du site, le client commande */
const W = 1180, K = W / 1440;
export type Prises = {hauteur: number; defile: number; bouton: [number, number]};
const Boutique = ({p}: {p: Prises}) => {
  const f = useCurrentFrame();
  const pose = ramp(f, 0, 50, 1, 0);
  const sc = ramp(f, 45, 105, 0, p.defile, io);
  const clic = 135, fait = f >= clic + 2;
  const cx = ramp(f, 95, 130, W * 0.86, p.bouton[0] * K, io), cy = ramp(f, 95, 130, 800, p.bouton[1] * K, io);
  const press = interpolate(f, [clic - 4, clic, clic + 7], [1, 0.82, 1], clamp);
  return (
    <AbsoluteFill style={{background: C.g, perspective: 2200}}>
      <div style={{position: 'absolute', left: 100, top: 330, width: 560}}>
        <Titre at={12} size={80} color={C.n}>{['Commandez', 'en ligne,', 'payez', 'en FCFA.']}</Titre>
      </div>
      <div style={{position: 'absolute', left: 680, top: 120, width: W, height: 840, borderRadius: 22, overflow: 'hidden', background: '#fff', boxShadow: '0 50px 110px #00236655', transform: `translate3d(${pose * 760}px,${pose * 60}px,0) rotateY(${-6 - pose * 34}deg) rotateX(3deg)`}}>
        <div style={{height: 42, background: C.n, display: 'flex', gap: 10, alignItems: 'center', paddingLeft: 20}}>{[C.o, C.g, C.b].map((c) => <div key={c} style={{width: 13, height: 13, borderRadius: 9, background: c}} />)}</div>
        <div style={{position: 'relative', height: 798, overflow: 'hidden'}}>
          <Img src={staticFile('page.png')} style={{position: 'absolute', width: W, top: -sc * K}} />
          {fait ? <Img src={staticFile('apres.png')} style={{position: 'absolute', width: W, top: 0}} /> : <Img src={staticFile('entete.png')} style={{position: 'absolute', width: W, top: ramp(f, 45, 105, 0, 1) < 0.02 ? -9999 : 0, opacity: sc > 45 ? 1 : 0}} />}
          {f >= clic && f < clic + 18 ? <div style={{position: 'absolute', left: cx - 60, top: cy - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${C.o}`, scale: ramp(f, clic, clic + 18, 0.2, 1.3), opacity: ramp(f, clic, clic + 18, 1, 0)}} /> : null}
          <svg viewBox="0 0 24 24" width="54" height="54" style={{position: 'absolute', left: cx - 10, top: cy - 6, scale: press, transformOrigin: '20% 10%', opacity: ramp(f, 92, 100, 0, 1)}}><path d="M5 2v17l4.500-4 3 7 3.500-1.500-3-6.500H19Z" fill={C.n} stroke="#fff" strokeWidth="1.500" /></svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 4. Signature : l'orange envahit l'écran, se resserre en logo, puis on tient */
const Signature = () => {
  const f = useCurrentFrame();
  const r = f < 14 ? ramp(f, 0, 14, 0, 1300, Easing.in(Easing.cubic)) : ramp(f, 18, 46, 1300, 110, io);
  const x = ramp(f, 46, 66, 960, 660, io);
  const lit = allume(f, 60);
  return (
    <AbsoluteFill>
      {f >= 14 ? <AbsoluteFill style={{background: C.n}} /> : null}
      <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{position: 'absolute'}}>
        <circle cx={x} cy="480" r={r} fill={C.o} />
        <g transform={`translate(${x - 110} 370) scale(5.500)`} opacity={ramp(f, 38, 46, 0, 1)}>
          <path d="M13 9v22h15" fill="none" stroke="#fff" strokeWidth="5" /><circle cx="26" cy="15" r="4" fill="#fff" opacity={0.25 + lit * 0.75} /><circle cx="26" cy="15" r="13" fill="#fff" opacity={lit * 0.25} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 815, top: 382, display: 'flex', font: `500 172px/1.15 ${MONO}`, letterSpacing: '-0.05em', color: '#fff'}}>
        {[...'Lumen'].map((c, i) => <span key={i} style={{opacity: ramp(f, 56 + i * 3, 66 + i * 3, 0, 1), translate: `${ramp(f, 56 + i * 3, 72 + i * 3, 36, 0)}px 0`}}>{c}</span>)}
      </div>
      <div style={{position: 'absolute', top: 680, whiteSpace: 'pre', width: '100%', textAlign: 'center', color: '#fff', font: `400 50px ${MONO}`, letterSpacing: '-0.03em', opacity: ramp(f, 82, 98, 0, 1)}}>Toute la maison en LED</div>
    </AbsoluteFill>
  );
};

/* Pas de musique : seulement les gestes. [fichier, image, volume] */
const sons: [string, number, number][] = [['switch-light', 19, .9], ['switch-tap', 47, .8], ['switch-light', 76, .9], ['switch-tap', 105, .8], ['transition-soft', 198, .28],
  ...gamme.map((_, i): [string, number, number] => [i % 2 ? 'switch-tap' : 'switch-click-quick', 224 + i * PAS, .6]), ['air-zoom-vacuum', 328, .22], ['switch-click-quick', 465, .8], ['transition-soft', 508, .3], ['switch-light', 570, .9]];
export const Film = () => (
  <AbsoluteFill style={{background: C.nuit}}>
    <Sequence name="Lumière" durationInFrames={236}><Lumiere /></Sequence>
    <Sequence name="Gamme" from={200} durationInFrames={150}><Gamme /></Sequence>
    <Sequence name="Boutique" from={330} durationInFrames={194}><Boutique p={prises as Prises} /></Sequence>
    <Sequence name="Signature" from={510} durationInFrames={150}><Signature /></Sequence>
    {sons.map(([n, at, v]) => <Sequence key={at} name={n} from={at} layout="none"><Audio src={staticFile(`son/${n}.mp3`)} volume={v} /></Sequence>)}
  </AbsoluteFill>
);
