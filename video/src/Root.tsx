import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/inter/latin-500.css';
import {Composition} from 'remotion';
import {Film} from './Film';
import {Salon} from './Salon';
import {Defs} from './light';

const SalonSeul = () => <><Defs /><Salon /></>;
export const Root = () => (
  <>
    <Composition id="Salon" component={SalonSeul} durationInFrames={270} fps={30} width={1280} height={840} />
    <Composition id="Film" component={Film} durationInFrames={600} fps={30} width={1920} height={1080} />
  </>
);
