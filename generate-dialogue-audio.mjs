import {copyFileSync, readFileSync} from 'node:fs';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const dialoguePath = join(projectRoot, 'src', 'dialogue.ts');
const outputDir = join(projectRoot, 'public', 'audio', 'dialogue');
const remotionAudioDir = join(projectRoot, 'assets', 'audio', 'dialogue');
const timedDialoguePath = join(projectRoot, 'src', 'dialogue-timed.ts');
const voicevoxUrl = process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021';
const fps = 30;

const speakerIds = {
  '春日部つむぎ': 8,
  '青山龍星': 13,
};

const reportTargets = () => {
  console.log('今回の自動生成・更新対象:');
  console.log(`- ${timedDialoguePath}`);
  console.log(`- ${outputDir}\\001.wav〜full.wav`);
  console.log(`- ${remotionAudioDir}\\001.wav〜full.wav`);
  console.log(`- ${join(projectRoot, 'out', 'dialogue-final.mp4')} (後段のRemotionレンダリング)`);
};

const readDialogue = async () => {
  const source = await readFile(dialoguePath, 'utf8');
  const match = source.match(/export const dialogue: DialogueLine\[\] = (\[[\s\S]*?\]);/);
  if (!match) throw new Error('src/dialogue.ts の dialogue 配列を見つけられませんでした。');
  const lines = Function(`"use strict"; return (${match[1]});`)();
  if (!Array.isArray(lines) || lines.length === 0) throw new Error('dialogue が空です。');
  return lines;
};

const ensureVoicevox = async () => {
  let response;
  try {
    response = await fetch(`${voicevoxUrl}/speakers`);
  } catch {
    throw new Error(`VOICEVOXに接続できません。VOICEVOXを起動してから再実行してください: ${voicevoxUrl}`);
  }
  if (!response.ok) throw new Error(`VOICEVOX speakers API が ${response.status} を返しました。`);
  const speakers = await response.json();
  for (const [name, id] of Object.entries(speakerIds)) {
    const style = speakers.flatMap((speaker) => speaker.styles ?? []).find((item) => item.id === id);
    if (!style) throw new Error(`${name} のspeakerId ${id}がVOICEVOXの一覧にありません。`);
  }
};

const synthesize = async (text, speakerId) => {
  const queryResponse = await fetch(
    `${voicevoxUrl}/audio_query?text=${encodeURIComponent(text)}&speaker=${speakerId}`,
    {method: 'POST'},
  );
  if (!queryResponse.ok) throw new Error(`audio_query failed: ${queryResponse.status}`);
  const query = await queryResponse.json();
  const audioResponse = await fetch(`${voicevoxUrl}/synthesis?speaker=${speakerId}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(query),
  });
  if (!audioResponse.ok) throw new Error(`synthesis failed: ${audioResponse.status}`);
  return Buffer.from(await audioResponse.arrayBuffer());
};

const readWav = (buffer) => {
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error('VOICEVOXがWAVを返しませんでした。');
  }
  let offset = 12;
  let fmt;
  let data;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (id === 'fmt ') fmt = buffer.subarray(start, start + size);
    if (id === 'data') data = buffer.subarray(start, start + size);
    offset = start + size + (size % 2);
  }
  if (!fmt || !data) throw new Error('WAVのfmt/dataチャンクを読めませんでした。');
  return {
    audioFormat: fmt.readUInt16LE(0),
    channels: fmt.readUInt16LE(2),
    sampleRate: fmt.readUInt32LE(4),
    bitsPerSample: fmt.readUInt16LE(14),
    data,
  };
};

const makeWav = (template, data) => {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(template.audioFormat, 20);
  header.writeUInt16LE(template.channels, 22);
  header.writeUInt32LE(template.sampleRate, 24);
  const byteRate = template.sampleRate * template.channels * template.bitsPerSample / 8;
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(template.channels * template.bitsPerSample / 8, 32);
  header.writeUInt16LE(template.bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
};

const format = (value) => Number(value.toFixed(3));

const main = async () => {
  console.log(`VOICEVOX: ${voicevoxUrl}`);
  reportTargets();
  const lines = await readDialogue();
  await ensureVoicevox();
  await mkdir(outputDir, {recursive: true});
  await mkdir(remotionAudioDir, {recursive: true});

  const generated = [];
  let cursor = 0;
  let template;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const speakerId = speakerIds[line.speaker];
    if (!speakerId) throw new Error(`speakerId未設定: ${line.speaker}`);
    const wav = await synthesize(line.text, speakerId);
    const parsed = readWav(wav);
    template ??= parsed;
    if (parsed.channels !== template.channels || parsed.sampleRate !== template.sampleRate || parsed.bitsPerSample !== template.bitsPerSample) {
      throw new Error('セリフ間でWAVの音声フォーマットが一致しません。');
    }
    const fileName = `${String(index + 1).padStart(3, '0')}.wav`;
    await writeFile(join(outputDir, fileName), wav);
    copyFileSync(join(outputDir, fileName), join(remotionAudioDir, fileName));
    const durationSec = parsed.data.length / (parsed.sampleRate * parsed.channels * parsed.bitsPerSample / 8);
    const startSec = cursor;
    const endSec = cursor + durationSec;
    cursor = endSec;
    generated.push({...line, startSec: format(startSec), endSec: format(endSec), audioFile: fileName});
    console.log(`${fileName}: ${format(durationSec)} sec / ${line.speaker}`);
  }

  const fullAudio = makeWav(
    template,
    Buffer.concat(generated.map((_, index) =>
      readWav(readFileSync(join(outputDir, `${String(index + 1).padStart(3, '0')}.wav`))).data,
    )),
  );
  await writeFile(join(outputDir, 'full.wav'), fullAudio);
  copyFileSync(join(outputDir, 'full.wav'), join(remotionAudioDir, 'full.wav'));

  const timedSource = `import type {DialogueLine} from './dialogue';\n\nexport type TimedDialogueLine = DialogueLine & {audioFile: string};\n\nexport const dialogueTimed: TimedDialogueLine[] = ${JSON.stringify(generated, null, 2)};\n\nexport const getDialogueDurationSec = (lines: readonly TimedDialogueLine[]) =>\n  lines.reduce((latest, line) => Math.max(latest, line.endSec), 0);\n\nexport const getDialogueDurationInFrames = (lines: readonly TimedDialogueLine[], fps: number) =>\n  Math.max(1, Math.ceil(getDialogueDurationSec(lines) * fps));\n`;
  await writeFile(timedDialoguePath, timedSource, 'utf8');
  console.log(`full.wav: ${format(cursor)} sec`);
  console.log(`generated: ${timedDialoguePath}`);
};

main().catch((error) => {
  console.error(`音声生成失敗: ${error.message}`);
  process.exitCode = 1;
});
