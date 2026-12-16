import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ActBackdrop, AmbientParticles, FilmGrain } from './atmosphere';
import { ChapterTransitions } from './ChapterTransition';
import { Captions, EditorialTags } from './overlays';
import { SCENES, TOTAL_SECONDS, type Scene } from './plan';
import { SceneShell, leadOf } from './SceneShell';
import { OOT } from './theme';
import { EditorialFrame } from './layouts/EditorialFrame';
import { FullBleedCinema } from './layouts/FullBleedCinema';
import { KineticQuote } from './layouts/KineticQuote';
import { SplitComparison } from './layouts/SplitComparison';
import { TempleMap } from './layouts/TempleMap';

// "Ocarina of Time: tres pérdidas" — the essay, 1920x1080 at 30 fps, ~7:26.
//
// Layer order, bottom to top: act backdrop, scenes (each in its own Sequence, locked to the music), ambient motes,
// chapter transitions, editorial tags, captions, film grain.
//
//   bash tools/oot_prep.sh <ootlargo_previa.mp4>     # media into public/oot/ (once)
//   npx remotion studio src/index.ts --port 3430      # OotEssay
//   node tools/oot_stills.mjs                         # storyboard: out/oot/storyboard.jpg

export const OOT_FRAMES = Math.round(TOTAL_SECONDS * OOT.fps);

const Layout: React.FC<{ scene: Scene }> = ({ scene }) => {
  switch (scene.layout) {
    case 'full':
      return <FullBleedCinema scene={scene} />;
    case 'editorial':
      return <EditorialFrame scene={scene} />;
    case 'quote':
      return <KineticQuote scene={scene} />;
    case 'split':
      return <SplitComparison scene={scene} />;
    case 'map':
      return <TempleMap scene={scene} />;
  }
};

const Scenes: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {SCENES.map((scene, i) => {
        const lead = leadOf(scene);
        // Stay on screen until the next scene's entrance has finished.
        const tail = SCENES[i + 1] ? leadOf(SCENES[i + 1]) : 0;
        const from = Math.round((scene.s - lead) * fps);
        const dur = Math.round((scene.e - scene.s + lead + tail) * fps);
        return (
          <Sequence key={scene.id} name={`${scene.id} ${scene.layout}`} from={from} durationInFrames={dur} premountFor={fps}>
            <SceneShell scene={scene}>
              <Layout scene={scene} />
            </SceneShell>
          </Sequence>
        );
      })}
    </>
  );
};

export const OotEssay: React.FC<{ audio?: boolean }> = ({ audio = true }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    {audio ? <Audio src={staticFile('oot/voice.m4a')} /> : null}
    <ActBackdrop />
    <Scenes />
    <AmbientParticles opacity={0.55} />
    <ChapterTransitions />
    <EditorialTags />
    <Captions />
    <FilmGrain />
  </AbsoluteFill>
);
