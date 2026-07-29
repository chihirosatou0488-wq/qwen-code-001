import type {DialogueLine} from './dialogue';

export type TimedDialogueLine = DialogueLine & {audioFile: string};

export const dialogueTimed: TimedDialogueLine[] = [
  {
    "speaker": "春日部つむぎ",
    "startSec": 0,
    "endSec": 4.565,
    "text": "ChatGPT WorkとGenspark Claw、どう使い分けるのかな？",
    "caption": "ChatGPT WorkとGenspark Claw、どう使い分ける？",
    "eye": "normal",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "o"
    ],
    "audioFile": "001.wav"
  },
  {
    "speaker": "青山龍星",
    "startSec": 4.565,
    "endSec": 8.501,
    "text": "どちらもAI作業向けだけど、得意分野が違うんだ。",
    "caption": "同じAI作業でも、得意分野が違うんだ。",
    "eye": "open",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "u"
    ],
    "audioFile": "002.wav"
  },
  {
    "speaker": "春日部つむぎ",
    "startSec": 8.501,
    "endSec": 13.131,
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
    ],
    "audioFile": "003.wav"
  },
  {
    "speaker": "青山龍星",
    "startSec": 13.131,
    "endSec": 16.885,
    "text": "そのままファイル編集や、コード修正も進められる。",
    "caption": "ファイル編集やコード修正も進められる。",
    "eye": "open",
    "brow": "flat",
    "mouthPattern": [
      "a",
      "i",
      "o"
    ],
    "audioFile": "004.wav"
  },
  {
    "speaker": "春日部つむぎ",
    "startSec": 16.885,
    "endSec": 21.088,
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
    ],
    "audioFile": "005.wav"
  },
  {
    "speaker": "青山龍星",
    "startSec": 21.088,
    "endSec": 25.205,
    "text": "Genspark Clawは、専用のローカルフォルダで作業する感じ。",
    "caption": "Genspark Clawは、専用フォルダで作業する感じ。",
    "eye": "open",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "u"
    ],
    "audioFile": "006.wav"
  },
  {
    "speaker": "春日部つむぎ",
    "startSec": 25.205,
    "endSec": 29.461,
    "text": "クレジットを使いながら、コード作業や自動化を進めるんだね。",
    "caption": "クレジットを使い、コード作業や自動化を進める。",
    "eye": "normal",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "o"
    ],
    "audioFile": "007.wav"
  },
  {
    "speaker": "青山龍星",
    "startSec": 29.461,
    "endSec": 33.376,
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
    ],
    "audioFile": "008.wav"
  },
  {
    "speaker": "春日部つむぎ",
    "startSec": 33.376,
    "endSec": 36.907,
    "text": "フォルダも分けておくと、安全で使いやすそうだね。",
    "caption": "フォルダも分けると、安全で使いやすい。",
    "eye": "smile",
    "brow": "normal",
    "mouthPattern": [
      "a",
      "i",
      "o"
    ],
    "audioFile": "009.wav"
  },
  {
    "speaker": "青山龍星",
    "startSec": 36.907,
    "endSec": 41.504,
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
    ],
    "audioFile": "010.wav"
  }
];

export const getDialogueDurationSec = (lines: readonly TimedDialogueLine[]) =>
  lines.reduce((latest, line) => Math.max(latest, line.endSec), 0);

export const getDialogueDurationInFrames = (lines: readonly TimedDialogueLine[], fps: number) =>
  Math.max(1, Math.ceil(getDialogueDurationSec(lines) * fps));
