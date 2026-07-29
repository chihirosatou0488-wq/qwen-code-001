import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const steps = [
  ['dialogue:generate', '台本テスト生成'],
  ['dialogue:apply', '正式台本への安全反映'],
  ['render:dialogue', 'VOICEVOX音声生成・Remotion動画出力'],
];

const runStep = (scriptName, label) => {
  console.log(`\n=== ${label}: npm.cmd run ${scriptName} ===`);
  const command = process.platform === 'win32'
    ? (process.env.ComSpec ?? 'cmd.exe')
    : npmCommand;
  const args = process.platform === 'win32'
    ? ['/d', '/s', '/c', `${npmCommand} run ${scriptName}`]
    : ['run', scriptName];
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    shell: false,
    windowsHide: false,
  });
  if (result.error) {
    throw new Error(`${scriptName}の起動に失敗しました: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`${scriptName}が終了コード${result.status ?? '不明'}で失敗しました。後続工程は実行していません。`);
  }
  console.log(`=== ${scriptName}: 成功 ===`);
};

const main = () => {
  console.log(`統合実行開始: ${projectRoot}`);
  console.log(`使用するnpm: ${npmCommand}`);
  for (const [scriptName, label] of steps) runStep(scriptName, label);
  console.log('\n統合実行完了: out/dialogue-final.mp4');
};

try {
  main();
} catch (error) {
  console.error(`\n統合実行停止: ${error.message}`);
  process.exitCode = 1;
}
