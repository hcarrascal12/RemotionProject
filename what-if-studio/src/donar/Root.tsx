import React from 'react';
import { Composition } from 'remotion';
import { Donar } from './Donar';
import TL from './timeline.json';

export const Root: React.FC = () => (
  <Composition id="Donar" component={Donar} durationInFrames={Math.round(TL.duration * 30)} fps={30} width={1080} height={1920} />
);
