import {Audio} from '@remotion/media';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {A, C, Defs, G, MONO, allume, clamp} from './light';

/* 120 bpm à 30 i/s : un temps = 15 images, une mesure = 60. Les mêmes repères servent à musique.js */
const out = Easing.bezier(0.16, 1, 0.3, 1), io = Easing.bezier(0.65, 0, 0.35, 1);
const ramp = (f: number, a: number, b: number, from: number, to: number, easing = out) => interpolate(f, [a, b], [from, to], {...clamp, easing});

const Titre = ({children, at, size = 104, color = '#fff'}: {children: string[]; at: number; size?: number; color?: string}) => {
  const f = useCurrentFrame();
  return <div style={{font: `400 ${size}px/1.12 ${MONO}`, color, letterSpacing: '-0.04em'}}>{children.map((l, i) => (
    <div key={l} style={{overflow: 'hidden', paddingBottom: 8}}><div style={{translate: `0 ${ramp(f, at + i * 5, at + 26 + i * 5, 120, 0)}%`}}>{l}</div></div>))}</div>;
};

/* 1. Le noir, une lampe descend, la lumière se fait */
const Lumiere = () => {
  const f = useCurrentFrame();
  const y = ramp(f, 0, 42, -760, 0, Easing.bezier(0.2, 1.1, 0.35, 1));
  const rot = Math.sin(f / 13) * 6 * Math.exp(-f / 55);
  const lit = allume(f, 60);
  return (
    <AbsoluteFill style={{background: C.nuit}}>
      <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{scale: ramp(f, 0, 180, 1, 1.05, Easing.linear)}}>
        <rect width="1920" height="1080" fill="url(#bgn)" opacity={0.12 + lit * 0.88} />
        <rect y="960" width="1920" height="120" fill="#00143c" />
        <g opacity={0.3 + lit * 0.7}>
          <ellipse cx="1370" cy="975" rx="430" ry="38" fill="#fff" opacity={lit * 0.2} />
          <rect x="1020" y="800" width="700" height="24" rx="8" fill="url(#wh)" /><path d="M1100 824h22l-26 190h-20ZM1618 824h22l24 190h-20Z" fill="#bcc6d4" />
          <G html={A.plant(1520, 630, 1.75)} />
          <rect x="1150" y="752" width="130" height="24" rx="4" fill={C.o} /><rect x="1138" y="776" width="156" height="24" rx="4" fill={C.g} />
        </g>
        <G html={A.at(1070, 210, 3, A.L.dome())} lit={lit} rot={rot} ox={1370} oy={-390} y={y} />
      </svg>
      <div style={{position: 'absolute', left: 130, top: 400}}><Titre at={66} size={116}>{['La maison', 's’allume.']}</Titre></div>
    </AbsoluteFill>
  );
};

/* 2. La gamme : un produit allumé à chaque temps */
const gamme: [string, string][] = [['bulb', 'Ampoules'], ['strip', 'Rubans'], ['panel', 'Panneaux'], ['spot', 'Spots'], ['wall', 'Appliques'], ['globe', 'Suspensions']];
const Gamme = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{flexDirection: 'row'}}>
      {gamme.map(([k, nom], i) => {
        const at = 15 + i * 15, lit = allume(f, at);
        return (
          <div key={k} style={{flex: 1, position: 'relative', overflow: 'hidden', background: C.nuit, borderLeft: i ? '2px solid #ffffff22' : 0, translate: `0 ${ramp(f, i * 3, 24 + i * 3, 1080, 0)}px`}}>
            <AbsoluteFill style={{background: i % 2 ? 'linear-gradient(135deg,#3d61f2,#1836bd)' : 'linear-gradient(135deg,#0b3a94,#001a4d)', opacity: 0.18 + lit * 0.82}} />
            <svg viewBox="0 0 200 675" width="320" height="1080" style={{position: 'absolute', left: 0, scale: ramp(f, at, at + 20, 0.92, 1)}}>
              {k === 'globe' ? <path d="M100-60V80" stroke={C.g} strokeWidth="2.200" /> : null}
              <G html={A.at(14, 235, 0.86, A.L[k]())} lit={lit} />
            </svg>
            <div style={{position: 'absolute', bottom: 90, width: '100%', textAlign: 'center', color: '#fff', font: `400 38px ${MONO}`, letterSpacing: '-0.03em', opacity: 0.25 + lit * 0.75}}>{nom}</div>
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
        <Titre at={12} size={80} color={C.n}>{['Tout le', 'matériel,', 'en quelques', 'clics.']}</Titre>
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
          <path d="M13 9v22h15" fill="none" stroke="#fff" strokeWidth="5" /><circle cx="26" cy="15" r="4" fill="#fff" opacity={0.25 + lit * 0.75} /><circle cx="26" cy="15" r="13" fill="url(#glow)" opacity={lit} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 815, top: 382, display: 'flex', font: `500 172px/1.15 ${MONO}`, letterSpacing: '-0.05em', color: '#fff'}}>
        {[...'Lumen'].map((c, i) => <span key={i} style={{opacity: ramp(f, 56 + i * 3, 66 + i * 3, 0, 1), translate: `${ramp(f, 56 + i * 3, 72 + i * 3, 36, 0)}px 0`}}>{c}</span>)}
      </div>
      <div style={{position: 'absolute', top: 680, width: '100%', textAlign: 'center', color: '#fff', font: `400 50px ${MONO}`, letterSpacing: '-0.03em', opacity: ramp(f, 82, 98, 0, 1)}}>Toute la maison en LED</div>
    </AbsoluteFill>
  );
};

import prises from './prises.json';
export const Film = () => (
  <AbsoluteFill style={{background: C.nuit}}>
    <Defs />
    <Sequence name="Lumière" durationInFrames={195}><Lumiere /></Sequence>
    <Sequence name="Gamme" from={150} durationInFrames={135}><Gamme /></Sequence>
    <Sequence name="Boutique" from={270} durationInFrames={194}><Boutique p={prises as Prises} /></Sequence>
    <Sequence name="Signature" from={450} durationInFrames={150}><Signature /></Sequence>
    <Audio src={staticFile('musique.mp3')} />
  </AbsoluteFill>
);
