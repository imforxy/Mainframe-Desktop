const { spawnSync } = require('node:child_process');
const path = require('node:path');

exports.default = async function beforePack(context) {
  if (context.electronPlatformName !== 'win32') return;
  const script = path.resolve(context.packager.projectDir, 'scripts', 'fetch-binaries.mjs');
  const res = spawnSync(process.execPath, [script, '--if-missing'], {
    cwd: context.packager.projectDir,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    throw new Error('Failed to stage yt-dlp.exe and ffmpeg.exe in resources/bin before packaging.');
  }
};
