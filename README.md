# 立ち絵会話動画生成パイプライン

春日部つむぎ・青山龍星の立ち絵差分とVOICEVOX音声を使って、Remotionの会話動画を生成するプロジェクトです。

## v1完成版（2026-07-18）

このREADMEの状態を、現在のゆっくり動画制作ワークフロー v1 として固定します。v1では、PSDから整備したfullcanvas素材、manifest、ローカル台本生成、VOICEVOX、字幕短縮、表情・口パク、発話中キャラ強調、Remotion出力までの一連の動作を確認済みです。

### v1でできること

- ローカルテンプレートによる台本生成
- `caption` を使った短縮字幕表示（読み上げは`text`を使用）
- VOICEVOX音声生成
- 音声尺からの`startSec`・`endSec`自動生成
- 目・眉・口の表情、口パク指定
- 発話中キャラクターの拡大・明るさ強調
- Remotionによる1920×1080、30fpsのMP4出力
- 台本正式反映前のバックアップ作成

### v1の推奨実行

VOICEVOXを起動した状態で、Windowsでは次を実行します。

```powershell
npm.cmd run make:dialogue
```

最終動画は次に出力されます。

```text
out/dialogue-final.mp4
```

### v1の制約

- VOICEVOXは事前に起動しておく必要があります。
- PowerShellでは`npm.cmd`の使用を推奨します。
- Remotionのパッケージバージョン警告が表示されますが、現状は動画出力できます。
- 台本の自然さはローカルテンプレートの品質に依存します。
- 生成後は、字幕・音声・表情・重なりを動画で目視確認してください。

### 次回以降の改善候補

- BGM・効果音の追加
- 縦動画対応
- サムネイル生成
- 台本テンプレートの強化
- 外部AI API接続
- キャラクター追加
- 複数動画の一括生成

## できること

- `src/dialogue.ts`の台本からVOICEVOX音声を生成
- セリフごとのWAV音声の長さから開始・終了時間を自動計算
- 目・眉・口の差分を切り替えた2キャラ会話動画を生成
- 字幕を表示
- 音声と立ち絵のタイミングを合わせたMP4を出力

## 前提条件

- Windows環境
- Node.jsとnpmが使用できること
- プロジェクトの依存パッケージがインストール済みであること
- VOICEVOXがローカルで起動していること
- VOICEVOXのローカルAPIが通常のアドレスで利用できること

VOICEVOXは、動画生成コマンドを実行する前に起動しておいてください。

標準の接続先は次の通りです。

```text
http://127.0.0.1:50021
```

## 基本的な使い方

作業場所で次のコマンドを実行します。

```powershell
npm.cmd run make:dialogue
```

この1コマンドで、次の処理が順番に実行されます。

1. `src/dialogue.ts`を読み込む
2. セリフごとにVOICEVOX音声を生成する
3. WAVの長さから`startSec`と`endSec`を計算する
4. `src/dialogue-timed.ts`を生成する
5. `full.wav`を作成する
6. `DialogueTest`をRemotionでレンダリングする
7. `out/dialogue-final.mp4`へ動画を書き出す

## 台本生成から動画出力までの一括実行

慣れてきたら、台本生成・正式反映・音声生成・動画出力を1コマンドで実行できます。

Windowsでは、実行ポリシーの影響を避けるため`npm.cmd`を使用してください。

```powershell
npm.cmd run make:dialogue
```

このコマンドは、既存の個別コマンドを次の順番で実行します。

```text
npm.cmd run dialogue:generate
        ↓
npm.cmd run dialogue:apply
        ↓
npm.cmd run render:dialogue
```

途中のコマンドが失敗した場合は、その時点で停止し、後続工程は実行しません。`dialogue:apply`のバックアップと生成台本の検証、VOICEVOXによる`dialogue-timed.ts`更新は、既存の個別コマンドに任せます。

## 個別実行と一括実行

処理内容を確認しながら進めたい場合は、個別に実行します。

```powershell
npm.cmd run dialogue:generate
# src/dialogue.generated.tsを確認
npm.cmd run dialogue:apply
npm.cmd run render:dialogue
```

台本生成から動画出力までをまとめて行いたい場合は、次を使用します。

```powershell
npm.cmd run make:dialogue
```

個別コマンドは引き続き利用できます。初回や生成結果を確認したい場合は個別実行、内容が確定して通常運用する場合は一括実行がおすすめです。

## 台本を変更する場所

編集するファイルは次の1つです。

```text
src/dialogue.ts
```

各セリフは、主に次の項目で管理します。

```ts
{
  speaker: '春日部つむぎ',
  startSec: 0,
  endSec: 2,
  text: 'ここにセリフを書く',
  eye: 'normal',
  brow: 'normal',
  mouthPattern: ['a', 'i', 'u', 'e', 'o'],
}
```

音声生成後は、音声の実測時間を基準に`startSec`と`endSec`が再計算されます。台本編集時は、音声の長さに合わせた最終時間を手入力する必要はありません。

`eye`、`brow`、`mouthPattern`は必要に応じて指定できます。省略時は既定値が使用されます。

## テーマから台本をテスト生成する

テーマや会話条件は次の入力ファイルで指定できます。

```text
scripts/dialogue-input.json
```

例：

```json
{
  "theme": "AI動画制作が思ったより難しかった話",
  "characters": ["春日部つむぎ", "青山龍星"],
  "numberOfLines": 8,
  "tone": "自然で少しくだけた会話",
  "structure": ["導入", "本題", "気づき", "まとめ"]
}
```

次のコマンドで、ローカルテンプレートからテスト台本を生成します。

```powershell
npm run dialogue:generate
```

PowerShellの実行ポリシーで`npm`がブロックされる場合は、次の形式でも実行できます。

```powershell
npm.cmd run dialogue:generate
```

テスト生成の出力先は次のファイルです。

```text
src/dialogue.generated.ts
```

この処理では、既存の`src/dialogue.ts`は上書きしません。キャラクター名は`characterManifest.ts`に登録された`春日部つむぎ`と`青山龍星`に照合されます。生成台本には音声タイミングを持たせず、`startSec`と`endSec`は後工程でVOICEVOXの音声尺から生成します。

## テスト生成と正式反映の違い

台本生成は、次の2工程を分けて運用します。

### 1. テスト生成

```text
scripts/dialogue-input.json
        ↓
npm run dialogue:generate
        ↓
src/dialogue.generated.ts
```

生成結果を確認する段階です。この工程では正式な`src/dialogue.ts`を変更しません。

### 2. 正式反映

生成結果を確認して採用すると決めた場合だけ、次のコマンドで正式反映します。コマンド内で`dialogue.generated.ts`の存在・内容・`speaker`・`text`を検証し、問題がなければ現在の`src/dialogue.ts`をタイムスタンプ付きでバックアップしてから反映します。

```powershell
npm.cmd run dialogue:apply
```

このコマンドで`startSec`と`endSec`は一度`0`に設定されます。音声の実際の長さによるタイミング生成は、反映後の次のコマンドに任せます。

```powershell
npm.cmd run render:dialogue
```

正式反映は生成結果を確認してから行う工程です。`dialogue.generated.ts`が存在しない、空である、`dialogue`配列が不正、`speaker`が未登録、`text`が空の場合は、`src/dialogue.ts`を変更せずに中止します。

Windowsの実行順は次の通りです。

```powershell
npm.cmd run dialogue:generate
# src/dialogue.generated.tsを確認
npm.cmd run dialogue:apply
npm.cmd run render:dialogue
```

`dialogue:apply`は既存の`src/dialogue-timed.ts`を直接編集しません。VOICEVOX音声生成後に、既存の後工程が`dialogue-timed.ts`を再生成します。

## 自動生成ファイル

### タイミング付き台本

```text
src/dialogue-timed.ts
```

VOICEVOXで生成した各WAVの実測時間を使って、音声ファイル名、`startSec`、`endSec`を持つデータが生成されます。このファイルは自動生成物なので、通常は直接編集しません。

### 音声ファイル

ユーザーが確認・利用する音声の出力先は次の場所です。

```text
public/audio/dialogue/
  001.wav
  002.wav
  ...
  full.wav
```

Remotionの現在の公開フォルダ設定に合わせるため、実行用の音声も次の場所へ同期されます。

```text
assets/audio/dialogue/
  001.wav
  002.wav
  ...
  full.wav
```

### 最終動画

```text
out/dialogue-final.mp4
```

現在の`DialogueTest`は、音声に合わせて自動計算された長さでレンダリングされます。動画サイズは1920×1080、フレームレートは30fpsです。

## キャラクター素材

キャラクター素材は次の場所にあります。

```text
assets/characters/
  春日部つむぎ/
    manifest.json
    body_fullcanvas.png
    eye_*.png
    brow_*.png
    mouth_*.png
  青山龍星/
    manifest.json
    body_fullcanvas.png
    eye_*.png
    brow_*.png
    mouth_*.png
```

## manifest.jsonの役割

各キャラクターの`manifest.json`には、次の情報が定義されています。

- キャラクター名
- PSDキャンバスサイズ
- body画像
- eyes画像一覧
- brows画像一覧
- mouths画像一覧

`CharacterRenderer`はmanifestのファイル一覧を使って、body・目・眉・口を同じ座標の`x=0, y=0`に重ねます。そのため、Remotion上で差分を切り替えてもPSD上の位置関係を維持できます。

無効な表情指定が来た場合は、各カテゴリの先頭画像へ安全にフォールバックします。

## VOICEVOXの話者ID

現在は次の話者IDを使用しています。

```text
春日部つむぎ：8
青山龍星：13
```

音声生成スクリプトはVOICEVOXの話者一覧APIを確認し、指定IDが存在しない場合は音声生成を停止します。

## よくあるエラーと対処

### VOICEVOX未起動

表示例：

```text
VOICEVOXに接続できません。VOICEVOXを起動してから再実行してください
```

対処：

1. VOICEVOXを起動する
2. VOICEVOXの起動完了を待つ
3. `npm run render:dialogue`を再実行する

### 音声ファイル404

Remotionが次のようなファイルを見つけられない場合があります。

```text
public/audio/dialogue/full.wav
```

通常は一括コマンドが`public/audio/dialogue`と`assets/audio/dialogue`の両方へ音声を生成・同期します。手動で処理を分けて実行した場合は、`full.wav`が両方の場所に存在するか確認してください。

### 素材が透明になる

次を確認してください。

- `manifest.json`に書かれたファイル名と実ファイル名が一致しているか
- 透明だった旧`_fullcanvas`ではなく、必要な`_v2`ファイルを参照しているか
- PNGがRGBA形式で保存されているか
- body・目・眉・口の全レイヤーを同じキャンバスサイズで出力しているか
- Remotionの公開フォルダ設定と素材の配置場所が一致しているか

元PSDを再出力する場合も、PSD自体を変更せず、対象レイヤーを読み込み中だけ一時表示して新規PNGを作成してください。

### H.264で奇数解像度が丸められる

H.264の一部設定では、幅または高さが奇数の動画サイズを扱えず、偶数サイズへ丸められる場合があります。

対処：

- 動画キャンバスは1920×1080など偶数サイズにする
- 必要な場合は幅・高さを偶数へ調整する
- レンダリング後に、実際の出力サイズを確認する

立ち絵素材自体はPSDキャンバスのサイズを維持しますが、動画キャンバスのサイズとは別に管理してください。

## 運用ルール

- 元PSDは変更しない
- 元の`dialogue.ts`を台本ファイルとして維持する
- manifest.jsonを手動で別仕様へ書き換えない
- 元素材PNGを上書きしない
- 自動生成物は再生成による上書きを許可する
- 透明だった旧ファイルを選ばず、manifestで指定された修正版を使用する
- 大きな変更を行う前に、対象ファイルを確認する
- 台本変更後は、必ず`npm run render:dialogue`で音声・タイミング・動画をまとめて更新する

## 主要ファイル一覧

```text
src/dialogue.ts                         元台本
src/dialogue-timed.ts                   音声時間反映済みの自動生成台本
src/DialogueTest.tsx                    会話動画Composition
src/CharacterRenderer.tsx               立ち絵差分の共通表示
src/characterManifest.ts                manifest読み込みと表情解決
scripts/generate-dialogue-audio.mjs     VOICEVOX音声・タイミング生成
scripts/generate-dialogue-script.mjs    テーマ入力からのテスト台本生成
scripts/apply-dialogue-generated.mjs    テスト台本の正式反映
scripts/make-dialogue-video.mjs         台本生成から動画出力までの統合実行
scripts/dialogue-input.json             テスト台本生成の入力
src/dialogue.generated.ts               テスト生成された台本
public/audio/dialogue/                  確認用音声出力
assets/audio/dialogue/                  Remotion実行用音声
assets/characters/                      キャラクター素材とmanifest
out/dialogue-final.mp4                  最終動画
```
