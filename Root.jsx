import React from 'react';
import { Composition, Img, staticFile, useCurrentFrame } from 'remotion';
import manifest from '../assets/characters/春日部つむぎ/manifest.json';
import aoyamaManifest from '../assets/characters/青山龍星/manifest.json';
import { TestComposition } from './TestComposition';
import { DialogueTest } from './DialogueTest';
import {dialogueTimed, getDialogueDurationInFrames} from './dialogue-timed';

const asset = (filename) => staticFile(`characters/春日部つむぎ/${filename}`);

const Layer = ({ filename }) => (
  <Img
    src={asset(filename)}
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: manifest.canvas.width,
      height: manifest.canvas.height,
    }}
  />
);

const KasukabeTsumugiTest = () => {
  const frame = useCurrentFrame();
  const blinking = frame >= 35 && frame <= 42;
  const eye = blinking ? manifest.eyes[4] : manifest.eyes[0];
  const mouth = Math.floor(frame / 12) % 2 === 0 ? manifest.mouths[0] : manifest.mouths[1];

  return (
    <div
      style={{
        width: manifest.canvas.width,
        height: manifest.canvas.height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: 'transparent',
      }}
    >
      <Layer filename={manifest.body} />
      <Layer filename={eye} />
      <Layer filename={manifest.brows[0]} />
      <Layer filename={mouth} />
    </div>
  );
};

const AoyamaLayer = ({ filename }) => (
  <Img
    src={staticFile(`characters/青山龍星/${filename}`)}
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: aoyamaManifest.canvas.width,
      height: aoyamaManifest.canvas.height,
    }}
  />
);

const AoyamaRyuseiTest = () => {
  const frame = useCurrentFrame();
  const blinking = frame >= 35 && frame <= 42;
  const eye = blinking ? aoyamaManifest.eyes[1] : aoyamaManifest.eyes[0];
  const mouth = Math.floor(frame / 12) % 2 === 0 ? aoyamaManifest.mouths[0] : aoyamaManifest.mouths[1];

  return (
    <div
      style={{
        width: aoyamaManifest.canvas.width,
        height: aoyamaManifest.canvas.height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: 'transparent',
      }}
    >
      <AoyamaLayer filename={aoyamaManifest.body} />
      <AoyamaLayer filename={eye} />
      <AoyamaLayer filename={aoyamaManifest.brows[0]} />
      <AoyamaLayer filename={mouth} />
    </div>
  );
};

export const RemotionRoot = () => (
  <>
    <Composition
      id="KasukabeTsumugiTest"
      component={KasukabeTsumugiTest}
      durationInFrames={60}
      fps={30}
      width={manifest.canvas.width}
      height={manifest.canvas.height}
      defaultProps={{}}
    />
    <Composition
      id="AoyamaRyuseiTest"
      component={AoyamaRyuseiTest}
      durationInFrames={60}
      fps={30}
      width={aoyamaManifest.canvas.width}
      height={aoyamaManifest.canvas.height}
      defaultProps={{}}
    />
    <Composition
      id="CharacterPairTest"
      component={TestComposition}
      durationInFrames={60}
      fps={30}
      width={2600}
      height={2300}
      defaultProps={{}}
    />
    <Composition
      id="DialogueTest"
      component={DialogueTest}
      durationInFrames={getDialogueDurationInFrames(dialogueTimed, 30) + 150}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
  </>
);
