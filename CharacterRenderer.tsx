import React from 'react';
import {Img, staticFile} from 'remotion';
import {
  CharacterName,
  resolveCharacterAssets,
} from './characterManifest';

export type CharacterRendererProps = {
  character: CharacterName;
  eye?: string;
  brow?: string;
  mouth?: string;
  scale?: number;
  speaking?: boolean;
  flipX?: boolean;
  transformOrigin?: string;
  style?: React.CSSProperties;
};

export const CharacterRenderer: React.FC<CharacterRendererProps> = ({
  character,
  eye,
  brow,
  mouth,
  scale = 1,
  speaking = false,
  flipX = false,
  transformOrigin = 'bottom center',
  style,
}) => {
  const assets = resolveCharacterAssets(character, {eye, brow, mouth});
  const folder = character;
  const emphasisScale = speaking ? 1.035 : 0.985;
  const emphasisOpacity = speaking ? 1 : 0.9;
  const emphasisZIndex = speaking ? 2 : 1;
  const imageStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: assets.manifest.canvas.width,
    height: assets.manifest.canvas.height,
  };

  return (
    <div
      style={{
        position: 'relative',
        width: assets.manifest.canvas.width,
        height: assets.manifest.canvas.height,
        transform: `scale(${scale * emphasisScale})${flipX ? ' scaleX(-1)' : ''}`,
        transformOrigin,
        opacity: emphasisOpacity,
        zIndex: emphasisZIndex,
        ...style,
      }}
      aria-label={character}
    >
      <Img src={staticFile(`characters/${folder}/${assets.body}`)} style={imageStyle} />
      <Img src={staticFile(`characters/${folder}/${assets.eye}`)} style={imageStyle} />
      <Img src={staticFile(`characters/${folder}/${assets.brow}`)} style={imageStyle} />
      <Img src={staticFile(`characters/${folder}/${assets.mouth}`)} style={imageStyle} />
    </div>
  );
};
