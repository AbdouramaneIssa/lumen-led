import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {A, C, G, allume, eteint} from './light';

/* Boucle : la première et la dernière image sont identiques (tout est allumé). */
export const Salon = () => {
  const f = useCurrentFrame();
  const k = (off: number, on: number) => (f < on ? eteint(f, off) : allume(f, on));
  const led = k(60, 105), globe = k(52, 130), dome = k(44, 155), sol = k(36, 180);
  const total = led * 0.34 + globe * 0.2 + dome * 0.26 + sol * 0.2;
  const s = Math.sin((f / 270) * Math.PI * 4);
  return (
    <AbsoluteFill style={{background: C.nuit}}>
      <svg viewBox="0 0 1280 840" width="100%" height="100%">
        <rect width="1280" height="840" fill="url(#bgn)" />
        <rect x="470" y="150" width="300" height="330" rx="6" fill="#1f45e4" opacity=".55" />
        <circle cx="690" cy="225" r="30" fill={C.g} />
        <path d="M470 420l50-60 40 40 70-90 60 80 30-30 50 60v54a6 6 0 0 1-6 6H476a6 6 0 0 1-6-6Z" fill="#001a4d" />
        <path d="M620 150v330M470 315h300" stroke={C.g} strokeWidth="7" /><rect x="462" y="142" width="316" height="346" rx="8" fill="none" stroke={C.g} strokeWidth="12" />
        <rect x="0" y="690" width="1280" height="150" fill="#00143c" />
        <g style={{opacity: led}}><path d="M0 34h1280l-70 330H70Z" fill="url(#beam)" opacity=".75" /><rect y="24" width="1280" height="12" fill="#fff" /></g>
        <rect width="1280" height="24" fill="#002366" /><rect y="24" width="1280" height="12" fill="#6f8df5" opacity={0.25 * (1 - led)} />
        <ellipse cx="640" cy="745" rx="470" ry="46" fill="#1f45e4" opacity=".5" />
        <G html={A.sofa(395, 520, 2.05)} />
        <G html={A.plant(1165, 560, 1.75)} />
        <G html={A.at(880, 330, 2.05, A.L.floor())} lit={sol} />
        <rect x="70" y="600" width="230" height="16" rx="5" fill="url(#wh)" /><path d="M100 616h12l-8 130h-12ZM258 616h12l8 130h-12Z" fill="#bcc6d4" />
        <rect x="120" y="556" width="70" height="14" rx="3" fill={C.o} /><rect x="112" y="570" width="86" height="15" rx="3" fill={C.g} /><rect x="118" y="585" width="76" height="15" rx="3" fill="#3d61f2" />
        <G html={A.at(-5, 170, 1.9, A.L.dome())} lit={dome} rot={s * 0.7} ox={185} oy={0} />
        <G html={A.at(800, 20, 1.35, A.L.globe())} lit={globe} rot={-s * 0.9} ox={935} oy={0} />
        <rect width="1280" height="840" fill={C.nuit} opacity={0.62 * (1 - total)} />
      </svg>
    </AbsoluteFill>
  );
};
