import React from 'react';
import {Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterRenderer} from './CharacterRenderer';
import {
  DEFAULT_BROW,
  DEFAULT_EYE_BY_SPEAKER,
  DEFAULT_MOUTH,
  DEFAULT_MOUTH_PATTERN,
  DialogueLine,
} from './dialogue';
import {dialogueTimed} from './dialogue-timed';

const INTRO_JINGLE_SECONDS = 5;

const findCurrentLine = (timeSec: number): DialogueLine | undefined =>
  dialogueTimed.find((line) => timeSec >= line.startSec && timeSec < line.endSec);

const blinkAt = (frame: number, offset: number) => {
  const localFrame = (frame + offset) % 90;
  return localFrame >= 78 && localFrame <= 84;
};

const talkingMouth = (frame: number, active: boolean, pattern = DEFAULT_MOUTH_PATTERN) => {
  if (!active) return DEFAULT_MOUTH;
  const safePattern = pattern.length > 0 ? pattern : DEFAULT_MOUTH_PATTERN;
  return safePattern[Math.floor(frame / 4) % safePattern.length] ?? DEFAULT_MOUTH;
};

const IntroScreen = () => (
  <div
    style={{
      width: 1920,
      height: 1080,
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #242536 0%, #12131b 100%)',
      fontFamily: 'Arial, "Yu Gothic", sans-serif',
      color: '#fff',
    }}
  >
    <Img
      src={staticFile('background.png')}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        textAlign: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
      }}
    >
      <div style={{fontSize: 56, fontWeight: 700, letterSpacing: 2}}>AI会話動画</div>
      <div style={{fontSize: 28, opacity: 0.9}}>まもなく開始</div>
    </div>
  </div>
);

export const DialogueTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const timeSec = frame / fps;

  if (timeSec < INTRO_JINGLE_SECONDS) {
    return <IntroScreen />;
  }

  const contentTimeSec = timeSec - INTRO_JINGLE_SECONDS;
  const currentLine = findCurrentLine(contentTimeSec);
  const tsumugiSpeaking = currentLine?.speaker === '譏･譌･驛ｨ縺､繧縺・';
  const aoyamaSpeaking = currentLine?.speaker === '髱貞ｱｱ鮴肴弌';
  const mouthPattern = currentLine?.mouthPattern ?? DEFAULT_MOUTH_PATTERN;
  const tsumugiEye = blinkAt(frame, 0)
    ? 'closed'
    : currentLine?.speaker === '譏･譌･驛ｨ縺､繧縺・'
      ? currentLine.eye ?? DEFAULT_EYE_BY_SPEAKER['譏･譌･驛ｨ縺､繧縺・']
      : DEFAULT_EYE_BY_SPEAKER['譏･譌･驛ｨ縺､繧縺・'];
  const aoyamaEye = blinkAt(frame, 25)
    ? 'closed'
    : currentLine?.speaker === '髱貞ｱｱ鮴肴弌'
      ? currentLine.eye ?? DEFAULT_EYE_BY_SPEAKER['髱貞ｱｱ鮴肴弌']
      : DEFAULT_EYE_BY_SPEAKER['髱貞ｱｱ鮴肴弌'];

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #242536 0%, #12131b 100%)',
        fontFamily: 'Arial, "Yu Gothic", sans-serif',
      }}
    >
      <Img
        src={staticFile('background.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      <Audio src={staticFile('audio/dialogue/full.wav')} />
      <CharacterRenderer
        character="譏･譌･驛ｨ縺､繧縺・"
        eye={tsumugiEye}
        brow={currentLine?.speaker === '譏･譌･驛ｨ縺､繧縺・' ? currentLine.brow ?? DEFAULT_BROW : DEFAULT_BROW}
        mouth={talkingMouth(frame, tsumugiSpeaking, mouthPattern)}
        scale={0.2}
        speaking={tsumugiSpeaking}
        flipX
        transformOrigin="bottom center"
        style={{position: 'absolute', left: -890, bottom: 80}}
      />
      <CharacterRenderer
        character="髱貞ｱｱ鮴肴弌"
        eye={aoyamaEye}
        brow={currentLine?.speaker === '髱貞ｱｱ鮴肴弌' ? currentLine.brow ?? DEFAULT_BROW : DEFAULT_BROW}
        mouth={talkingMouth(frame, aoyamaSpeaking, mouthPattern)}
        scale={0.42}
        speaking={aoyamaSpeaking}
        transformOrigin="bottom right"
        style={{position: 'absolute', right: 120, bottom: 80}}
      />

      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          bottom: 24,
          padding: '18px 28px',
          borderRadius: 16,
          backgroundColor: 'rgba(0, 0, 0, 0.72)',
          color: '#fff',
          fontSize: 34,
          lineHeight: 1.35,
          textAlign: 'center',
        }}
      >
        {currentLine ? `${currentLine.speaker}・${currentLine.caption ?? currentLine.text}` : ''}
      </div>
    </div>
  );
};
