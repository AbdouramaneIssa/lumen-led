import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/inter/latin-500.css';
import {Composition} from 'remotion';
import {Film} from './Film';

export const Root = () => (
  <Composition id="Film" component={Film} durationInFrames={660} fps={30} width={1920} height={1080} />
);
