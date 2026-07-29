import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const inputPath = join(projectRoot, 'scripts', 'dialogue-input.json');
const manifestSourcePath = join(projectRoot, 'src', 'characterManifest.ts');
const outputPath = join(projectRoot, 'src', 'dialogue.generated.ts');

const readRegisteredCharacters = async () => {
  const source = await readFile(manifestSourcePath, 'utf8');
  const match = source.match(/export type CharacterName = ([^;]+);/);
  if (!match) throw new Error('characterManifest.tsからCharacterNameを読み込めませんでした。');
  return [...match[1].matchAll(/'([^']+)'/g)].map((item) => item[1]);
};

const validateInput = (input, registeredCharacters) => {
  if (!input.theme || typeof input.theme !== 'string') throw new Error('themeを指定してください。');
  if (!Array.isArray(input.characters) || input.characters.length < 2) {
    throw new Error('charactersには2人以上のキャラクターを指定してください。');
  }
  const unknown = input.characters.filter((name) => !registeredCharacters.includes(name));
  if (unknown.length > 0) throw new Error(`未登録のキャラクターです: ${unknown.join(', ')}`);
  if (!Number.isInteger(input.numberOfLines) || input.numberOfLines < 2 || input.numberOfLines > 60) {
    throw new Error('numberOfLinesは2〜60の整数で指定してください。');
  }
  if (!Array.isArray(input.structure) || input.structure.length === 0) {
    throw new Error('structureには1つ以上の構成名を指定してください。');
  }
};

const availableExpressions = {
  春日部つむぎ: {
    eye: new Set(['normal', 'lookaway', 'open', 'squint', 'closed', 'smile']),
    brow: new Set(['normal', 'serious', 'angry', 'sad']),
    mouth: new Set(['close', 'a', 'i', 'e', 'o', 'u']),
  },
  青山龍星: {
    eye: new Set(['open', 'normal', 'closed', 'half_open', 'diagonal', 'smile', 'upper']),
    brow: new Set(['normal', 'flat', 'worried', 'angry']),
    mouth: new Set(['close', 'a', 'i', 'e', 'o', 'u']),
  },
};

const expressionFor = (section, speaker) => {
  const common = {
    導入: {eye: 'normal', brow: 'normal', mouthPattern: ['a', 'i', 'o']},
    本題: {eye: 'normal', brow: 'normal', mouthPattern: ['i', 'e', 'o']},
    苦労: {eye: 'squint', brow: 'sad', mouthPattern: ['a', 'i', 'u']},
    失敗: {eye: 'squint', brow: 'sad', mouthPattern: ['o', 'u', 'a']},
    気づき: {eye: 'open', brow: 'serious', mouthPattern: ['i', 'e', 'o']},
    'できるようになったこと': {eye: 'smile', brow: 'normal', mouthPattern: ['a', 'i', 'u', 'e', 'o']},
    メリット: {eye: 'smile', brow: 'normal', mouthPattern: ['a', 'o', 'u']},
    注意点: {eye: 'squint', brow: 'serious', mouthPattern: ['i', 'e', 'u']},
    まとめ: {eye: 'smile', brow: 'normal', mouthPattern: ['a', 'i', 'o']},
    締め: {eye: 'smile', brow: 'normal', mouthPattern: ['a', 'o', 'u']},
  };
  const aoyamaOverrides = {
    苦労: {eye: 'half_open', brow: 'worried'},
    失敗: {eye: 'half_open', brow: 'worried'},
    気づき: {eye: 'open', brow: 'flat'},
    注意点: {eye: 'upper', brow: 'flat'},
    できるようになったこと: {eye: 'smile', brow: 'flat'},
    メリット: {eye: 'smile', brow: 'flat'},
    まとめ: {eye: 'smile', brow: 'flat'},
    締め: {eye: 'smile', brow: 'flat'},
  };
  const base = common[section] ?? common.本題;
  const override = speaker === '青山龍星' ? aoyamaOverrides[section] : undefined;
  const expression = {...base, ...override};
  const allowed = availableExpressions[speaker];
  if (!allowed.eye.has(expression.eye) || !allowed.brow.has(expression.brow)) {
    throw new Error(`未対応の表情指定です: ${speaker} / ${section}`);
  }
  if (expression.mouthPattern.some((mouth) => !allowed.mouth.has(mouth))) {
    throw new Error(`未対応の口パターン指定です: ${speaker} / ${section}`);
  }
  return expression;
};

const lineFor = (section, otherSpeaker, theme, tone, turnIndex, usedTexts) => {
  const prefix = tone.includes('丁寧') ? 'ですね' : '';
  const templates = {
    導入: [
      `今日は「${theme}」をきっかけに、動画づくりの話をしてみよう${prefix}。`,
      `みなさんも、AIで動画を作るときの流れって気になるよね。`,
      `最近、動画づくりの進め方が少し変わってきたんだ。`,
      `今回は、楽になったところと苦労したところを話してみよう。`,
    ],
    本題: [
      `まずは、作業の流れを小さく分けてみたんだ。`,
      `ひとつずつ確認すると、必要なものが見えやすくなったよ。`,
      `台本と素材を先に整理すると、後の作業が進めやすいね。`,
      `${otherSpeaker}の言う通り、順番を決めるのが大事になりそうだね。`,
    ],
    苦労: [
      `最初は、どこから手をつけるか迷っていたよ。`,
      `確認する場所が増えると、思ったより時間がかかったね。`,
      `少し直すつもりが、別の部分まで調整になったこともあったよ。`,
      `AIに任せても、最後の確認は意外と残るんだよね。`,
    ],
    失敗: [
      `最初のころは、生成した内容をそのまま使ってしまったんだ。`,
      `あとで見ると、言い回しや順番が少し不自然だったよ。`,
      `そこで、一度止まって人間の目で確認するようにしたんだ。`,
      `全部を自動で進めようとすると、かえって手戻りが増えるね。`,
    ],
    気づき: [
      `作業を分けると、どこを確認すればいいか分かりやすくなったよ。`,
      `AIに任せる部分と、自分で決める部分を分けるのがコツだね。`,
      `全部が自動になるわけじゃないけど、考える時間は減らせそう。`,
      `最後に内容を確認する人がいると、安心して進められるね。`,
    ],
    'できるようになったこと': [
      `今は、テーマから台本のたたき台を作れるようになったよ。`,
      `最後は自分で内容を確認して、直す場所を選べるようになったね。`,
      `修正したいところを見つけたら、台本だけ直して試せるようになった。`,
      `前よりも、次に何をすればいいか迷わなくなったよ。`,
    ],
    メリット: [
      `考え始めるまでの時間が短くなったのは助かるね。`,
      `たたき台が早くできるから、内容の確認に時間を使えるよ。`,
      `一人でゼロから考えるより、会話しながら整理しやすくなったね。`,
    ],
    注意点: [
      `ただ、出てきた内容をそのまま信じるのは危ないよ。`,
      `誤りや不自然な表現がないか、人間が確認する必要はあるね。`,
      `楽になった分、最後の判断まで任せないことが大事だと思う。`,
      `便利さに頼りすぎず、素材や音声も自分で確かめたいね。`,
    ],
    まとめ: [
      `全部を任せるんじゃなくて、うまく使い分けるのがコツだね。`,
      `少し楽になった分、内容を考える時間を増やせそうだよ。`,
      `便利さと確認作業を組み合わせると、無理なく続けられそうだね。`,
      `次は、今回の流れを使って別の動画にも試してみよう。`,
    ],
    締め: [
      `これなら、次の動画づくりも前向きに進められそうだね。`,
      `うん。無理に全部任せず、助けてもらいながら作っていこう。`,
    ],
  };
  const candidates = templates[section] ?? templates.本題;
  const ordered = candidates.map((_, offset) => candidates[(turnIndex + offset) % candidates.length]);
  const selected = ordered.find((text) => !usedTexts.has(text)) ?? ordered[0];
  usedTexts.add(selected);
  return selected;
};

const makeCaption = (text, theme) => {
  const compact = text
    .replace(theme, '動画制作')
    .replace(/\s+/g, '')
    .replace(/^[、。]+/, '')
    .trim();
  const source = compact || text.trim();
  return source.length <= 26 ? source : `${source.slice(0, 25)}…`;
};

const generateLines = (input) => {
  const lines = [];
  const usedTexts = new Set();
  for (let index = 0; index < input.numberOfLines; index += 1) {
    const sectionIndex = Math.min(
      input.structure.length - 1,
      Math.floor(index * input.structure.length / input.numberOfLines),
    );
    const section = input.structure[sectionIndex];
    const speaker = input.characters[index % input.characters.length];
    const otherSpeaker = input.characters[(index + 1) % input.characters.length];
    const sectionStartIndex = Math.floor(sectionIndex * input.numberOfLines / input.structure.length);
    const text = lineFor(
      section,
      otherSpeaker,
      input.theme,
      input.tone ?? '',
      index - sectionStartIndex,
      usedTexts,
    );
    const caption = makeCaption(text, input.theme);
    lines.push({speaker, text, caption, ...expressionFor(section, speaker)});
  }
  return lines;
};

const main = async () => {
  const input = JSON.parse(await readFile(inputPath, 'utf8'));
  const registeredCharacters = await readRegisteredCharacters();
  validateInput(input, registeredCharacters);
  const lines = generateLines(input);
  const output = `import type {CharacterName} from './characterManifest';\n\nexport type DialogueDraftLine = {\n  speaker: CharacterName;\n  text: string;\n  eye?: string;\n  brow?: string;\n  mouthPattern?: readonly string[];\n};\n\nexport const dialogue: DialogueDraftLine[] = ${JSON.stringify(lines, null, 2)};\n`;
  const typedOutput = output.replace(
    '  text: string;\n',
    '  text: string;\n  caption?: string;\n',
  );
  await writeFile(outputPath, typedOutput, 'utf8');
  console.log(`入力: ${inputPath}`);
  console.log(`キャラクター検証: ${input.characters.join(' / ')}`);
  console.log(`セリフ数: ${lines.length}`);
  console.log(`テスト出力: ${outputPath}`);
};

main().catch((error) => {
  console.error(`台本生成失敗: ${error.message}`);
  process.exitCode = 1;
});
