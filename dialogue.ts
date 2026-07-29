import type {CharacterName} from './characterManifest';

export type ExpressionName = string;
export type MouthPattern = readonly ExpressionName[];

export type DialogueLine = {
  speaker: CharacterName;
  startSec: number;
  endSec: number;
  text: string;
  caption?: string;
  eye?: ExpressionName;
  brow?: ExpressionName;
  mouthPattern?: MouthPattern;
};

export const DEFAULT_MOUTH_PATTERN: MouthPattern = ['a', 'i', 'u', 'e', 'o'];

export const DEFAULT_EYE_BY_SPEAKER: Record<CharacterName, ExpressionName> = {
  春日部つむぎ: 'normal',
  青山龍星: 'open',
};

export const DEFAULT_BROW = 'normal';
export const DEFAULT_MOUTH = 'close';

export const dialogue: DialogueLine[] = [
  {
    "speaker": "春日部つむぎ",
    "startSec": 0,
    "endSec": 0,
    "text": "ChatGPT WorkとGenspark Claw、どう使い分けるのかな？",
    "caption": "ChatGPT WorkとGenspark Claw、どう使い分ける？",
    "eye": "normal",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "o"
    ]
  },
  {
    "speaker": "青山龍星",
    "startSec": 0,
    "endSec": 0,
    "text": "どちらもAI作業向けだけど、得意分野が違うんだ。",
    "caption": "同じAI作業でも、得意分野が違うんだ。",
    "eye": "open",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "u"
    ]
  },
  {
    "speaker": "春日部つむぎ",
    "startSec": 0,
    "endSec": 0,
    "text": "ChatGPT Workは、会話で内容を整理するのが得意だよ。",
    "caption": "ChatGPT Workは、会話で内容を整理するのが得意。",
    "eye": "smile",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "u",
      "e",
      "o"
    ]
  },
  {
    "speaker": "青山龍星",
    "startSec": 0,
    "endSec": 0,
    "text": "そのままファイル編集や、コード修正も進められる。",
    "caption": "ファイル編集やコード修正も進められる。",
    "eye": "open",
    "brow": "flat",
    "mouthPattern": [
      "a",
      "i",
      "o"
    ]
  },
  {
    "speaker": "春日部つむぎ",
    "startSec": 0,
    "endSec": 0,
    "text": "資料や動画など、成果物を作りたいときに向いているね。",
    "caption": "資料や動画など、成果物づくりに向いている。",
    "eye": "smile",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "u",
      "e",
      "o"
    ]
  },
  {
    "speaker": "青山龍星",
    "startSec": 0,
    "endSec": 0,
    "text": "Genspark Clawは、専用のローカルフォルダで作業する感じ。",
    "caption": "Genspark Clawは、専用フォルダで作業する感じ。",
    "eye": "open",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "u"
    ]
  },
  {
    "speaker": "春日部つむぎ",
    "startSec": 0,
    "endSec": 0,
    "text": "クレジットを使いながら、コード作業や自動化を進めるんだね。",
    "caption": "クレジットを使い、コード作業や自動化を進める。",
    "eye": "normal",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "o"
    ]
  },
  {
    "speaker": "青山龍星",
    "startSec": 0,
    "endSec": 0,
    "text": "どちらかが上位ではなく、役割を分けるのがコツだよ。",
    "caption": "どちらかが上位ではなく、役割を分けるのがコツ。",
    "eye": "smile",
    "brow": "flat",
    "mouthPattern": [
      "a",
      "i",
      "u",
      "e",
      "o"
    ]
  },
  {
    "speaker": "春日部つむぎ",
    "startSec": 0,
    "endSec": 0,
    "text": "フォルダも分けておくと、安全で使いやすそうだね。",
    "caption": "フォルダも分けると、安全で使いやすい。",
    "eye": "smile",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "o"
    ]
  },
  {
    "speaker": "青山龍星",
    "startSec": 0,
    "endSec": 0,
    "text": "まずは小さく1本作って、使い分けを試すのがよさそうですね。",
    "caption": "まずは小さく1本作って、使い分けを試そう。",
    "eye": "smile",
    "brow": "flat",
    "mouthPattern": [
      "a",
      "i",
      "u",
      "e",
      "o"
    ]
  }
];

export const getDialogueDurationSec = (lines: readonly DialogueLine[]) =>
  lines.reduce((latest, line) => Math.max(latest, line.endSec), 0);

export const getDialogueDurationInFrames = (lines: readonly DialogueLine[], fps: number) =>
  Math.max(1, Math.ceil(getDialogueDurationSec(lines) * fps));
