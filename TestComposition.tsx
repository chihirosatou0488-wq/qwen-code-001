import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CharacterRenderer} from './CharacterRenderer';

export const TestComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const tsumugiSpeaking = frame < 30;
  const aoyamaSpeaking = !tsumugiSpeaking;

  return (
    <div
      style={{
        width: 2600,
        height: 2300,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#20212a',
      }}
    >
      <CharacterRenderer
        character="春日部つむぎ"
        eye={frame % 45 >= 35 && frame % 45 <= 39 ? 'closed' : 'normal'}
        brow="normal"
        mouth={frame % 12 < 6 ? 'close' : 'a'}
        scale={0.42}
        speaking={tsumugiSpeaking}
        style={{position: 'absolute', left: 120, bottom: 0}}
      />
      <CharacterRenderer
        character="青山龍星"
        eye={frame % 45 >= 35 && frame % 45 <= 39 ? 'closed' : 'open'}
        brow={aoyamaSpeaking ? 'angry' : 'normal'}
        mouth={frame % 12 < 6 ? 'close' : 'o'}
        scale={0.8}
        speaking={aoyamaSpeaking}
        style={{position: 'absolute', left: 1450, bottom: 0}}
      />
    </div>
  );
};
