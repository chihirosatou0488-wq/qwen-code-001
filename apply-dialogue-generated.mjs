import {copyFile, mkdir, readFile, rename, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const generatedPath = join(projectRoot, 'src', 'dialogue.generated.ts');
const dialoguePath = join(projectRoot, 'src', 'dialogue.ts');
const characterManifestPath = join(projectRoot, 'src', 'characterManifest.ts');
const backupDir = join(projectRoot, 'backups');

const extractArray = (source, marker) => {
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) throw new Error(`${marker} が見つかりません。`);
  const equalsIndex = source.indexOf('=', markerIndex);
  const start = source.indexOf('[', equalsIndex);
  if (start < 0) throw new Error(`${marker} の配列開始位置が見つかりません。`);

  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === quote) quote = null;
      continue;
    }
    if (character === '"' || character === "'" || character === '`') {
      quote = character;
      continue;
    }
    if (character === '[') depth += 1;
    if (character === ']') {
      depth -= 1;
      if (depth === 0) return {value: source.slice(start, index + 1), end: index + 1};
    }
  }
  throw new Error('dialogue配列の終端が見つかりません。');
};

const readRegisteredCharacters = async () => {
  const source = await readFile(characterManifestPath, 'utf8');
  const match = source.match(/export type CharacterName = ([^;]+);/);
  if (!match) throw new Error('CharacterName定義を読み込めません。');
  return [...match[1].matchAll(/'([^']+)'/g)].map((item) => item[1]);
};

const readAndValidateGenerated = async () => {
  let source;
  try {
    source = await readFile(generatedPath, 'utf8');
  } catch {
    throw new Error(`生成台本が見つかりません: ${generatedPath}`);
  }
  if (!source.trim()) throw new Error('生成台本が空です。');

  const {value} = extractArray(source, 'export const dialogue');
  let lines;
  try {
    lines = Function(`"use strict"; return (${value});`)();
  } catch {
    throw new Error('生成台本のdialogue配列を読み込めません。');
  }
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error('生成台本のdialogue配列が空、または配列ではありません。');
  }

  const registeredCharacters = await readRegisteredCharacters();
  lines.forEach((line, index) => {
    if (!line || typeof line !== 'object' || Array.isArray(line)) {
      throw new Error(`dialogue[${index}]がオブジェクトではありません。`);
    }
    if (typeof line.speaker !== 'string' || !line.speaker.trim()) {
      throw new Error(`dialogue[${index}].speakerが不正です。`);
    }
    if (!registeredCharacters.includes(line.speaker)) {
      throw new Error(`dialogue[${index}].speakerが未登録です: ${line.speaker}`);
    }
    if (typeof line.text !== 'string' || !line.text.trim()) {
      throw new Error(`dialogue[${index}].textが不正です。`);
    }
    if (line.caption !== undefined && (typeof line.caption !== 'string' || !line.caption.trim())) {
      throw new Error(`dialogue[${index}].captionが不正です。`);
    }
    if (line.eye !== undefined && typeof line.eye !== 'string') {
      throw new Error(`dialogue[${index}].eyeが不正です。`);
    }
    if (line.brow !== undefined && typeof line.brow !== 'string') {
      throw new Error(`dialogue[${index}].browが不正です。`);
    }
    if (line.mouthPattern !== undefined &&
      (!Array.isArray(line.mouthPattern) || line.mouthPattern.some((item) => typeof item !== 'string'))) {
      throw new Error(`dialogue[${index}].mouthPatternが不正です。`);
    }
  });
  return lines;
};

const normalizeLines = (lines) => lines.map((line) => ({
  speaker: line.speaker,
  startSec: 0,
  endSec: 0,
  text: line.text,
  ...(line.caption === undefined ? {} : {caption: line.caption}),
  ...(line.eye === undefined ? {} : {eye: line.eye}),
  ...(line.brow === undefined ? {} : {brow: line.brow}),
  ...(line.mouthPattern === undefined ? {} : {mouthPattern: line.mouthPattern}),
}));

const replaceDialogueArray = (source, lines) => {
  const marker = 'export const dialogue: DialogueLine[] = ';
  const start = source.indexOf(marker);
  if (start < 0) throw new Error('既存dialogue.tsのdialogue宣言が見つかりません。');
  const array = extractArray(source, marker);
  const end = array.end;
  return `${source.slice(0, start)}${marker}${JSON.stringify(lines, null, 2)}${source.slice(end)}`;
};

const main = async () => {
  console.log(`確認対象: ${generatedPath}`);
  const generatedLines = await readAndValidateGenerated();
  const currentSource = await readFile(dialoguePath, 'utf8');
  const nextSource = replaceDialogueArray(currentSource, normalizeLines(generatedLines));

  await mkdir(backupDir, {recursive: true});
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const backupPath = join(backupDir, `dialogue.ts.${stamp}.bak`);
  await copyFile(dialoguePath, backupPath);

  const temporaryPath = join(projectRoot, 'src', `dialogue.ts.replace-${process.pid}.tmp`);
  await writeFile(temporaryPath, nextSource, 'utf8');
  await rename(temporaryPath, dialoguePath);

  console.log(`検証済みセリフ数: ${generatedLines.length}`);
  console.log(`バックアップ: ${backupPath}`);
  console.log(`反映先: ${dialoguePath}`);
  console.log('startSec/endSec: 0（VOICEVOX後工程で再生成）');
};

main().catch((error) => {
  console.error(`台本反映失敗: ${error.message}`);
  process.exitCode = 1;
});
