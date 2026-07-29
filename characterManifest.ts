import kasukabeTsumugiManifest from '../assets/characters/春日部つむぎ/manifest.json';
import aoyamaRyuseiManifest from '../assets/characters/青山龍星/manifest.json';

export type CharacterName = '春日部つむぎ' | '青山龍星';
export type ExpressionPart = 'eye' | 'brow' | 'mouth';

export type CharacterManifest = {
  character: string;
  canvas: {width: number; height: number};
  body: string;
  eyes: string[];
  brows: string[];
  mouths: string[];
};

type ExpressionRequest = {
  eye?: string;
  brow?: string;
  mouth?: string;
};

const manifests: Record<CharacterName, CharacterManifest> = {
  春日部つむぎ: kasukabeTsumugiManifest,
  青山龍星: aoyamaRyuseiManifest,
};

const aliases: Record<CharacterName, Record<ExpressionPart, Record<string, number>>> = {
  春日部つむぎ: {
    eye: {normal: 0, lookaway: 1, open: 2, squint: 3, closed: 4, smile: 5},
    brow: {normal: 0, serious: 1, angry: 2, sad: 3},
    mouth: {close: 0, a: 1, i: 2, e: 3, o: 4, u: 5},
  },
  青山龍星: {
    eye: {open: 0, normal: 0, closed: 1, half_open: 2, diagonal: 3, smile: 4, upper: 5},
    brow: {normal: 0, flat: 1, worried: 2, angry: 3},
    mouth: {close: 0, a: 1, i: 2, e: 3, o: 4, u: 5},
  },
};

const fileListFor = (manifest: CharacterManifest, part: ExpressionPart) => {
  if (part === 'eye') return manifest.eyes;
  if (part === 'brow') return manifest.brows;
  return manifest.mouths;
};

export const getCharacterManifest = (character: CharacterName): CharacterManifest => manifests[character];

export const resolveCharacterAssets = (
  character: CharacterName,
  request: ExpressionRequest = {},
) => {
  const manifest = getCharacterManifest(character);
  const resolved = {} as Record<ExpressionPart, string>;
  const requested = {
    eye: request.eye ?? 'normal',
    brow: request.brow ?? 'normal',
    mouth: request.mouth ?? 'close',
  };

  (Object.keys(requested) as ExpressionPart[]).forEach((part) => {
    const index = aliases[character][part][requested[part]] ?? 0;
    resolved[part] = fileListFor(manifest, part)[index] ?? fileListFor(manifest, part)[0];
  });

  return {manifest, body: manifest.body, ...resolved};
};
