import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { mkdir, writeFile, copyFile, rename, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const binDir = path.join(root, 'resources', 'bin');
const ytdlpDest = path.join(binDir, 'yt-dlp.exe');
const ffmpegDest = path.join(binDir, 'ffmpeg.exe');

const args = new Set(process.argv.slice(2));
const onlyIfMissing = args.has('--if-missing');
const bestEffort = args.has('--best-effort');

const MIN_YTDLP_BYTES = 5 * 1024 * 1024;
const MIN_FFMPEG_BYTES = 20 * 1024 * 1024;
const YTDLP_URL = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe';

function isValidPeBinary(filePath, minBytes) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size < minBytes) return false;
    const fd = fs.openSync(filePath, 'r');
    try {
      const header = Buffer.alloc(2);
      fs.readSync(fd, header, 0, 2, 0);
      return header[0] === 0x4d && header[1] === 0x5a; // 'MZ'
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return false;
  }
}

function runPackageInstallScript(pkgName, scriptRel = 'install.js') {
  try {
    const pkgJsonPath = require.resolve(`${pkgName}/package.json`);
    const pkgDir = path.dirname(pkgJsonPath);
    const scriptPath = path.join(pkgDir, scriptRel);
    if (!fs.existsSync(scriptPath)) return;
    console.log(`Running ${pkgName}/${scriptRel} to download platform binary...`);
    const res = spawnSync(process.execPath, [scriptPath], {
      cwd: pkgDir,
      stdio: 'inherit',
    });
    if (res.status !== 0) {
      throw new Error(`${pkgName} install script exited with code ${res.status}`);
    }
  } catch (err) {
    if (err.code === 'MODULE_NOT_FOUND') return;
    throw err;
  }
}

async function ensureElectronInstalled() {
  try {
    const electronPkg = require.resolve('electron/package.json');
    const electronDir = path.dirname(electronPkg);
    const pathTxt = path.join(electronDir, 'path.txt');
    const isReady = () => {
      if (!fs.existsSync(pathTxt)) return false;
      const relExe = fs.readFileSync(pathTxt, 'utf8').trim();
      return Boolean(relExe && fs.existsSync(path.join(electronDir, 'dist', relExe)));
    };
    if (isReady()) return;

    runPackageInstallScript('electron', 'install.js');
    if (isReady()) return;

    // Fallback for newer Node runtimes (e.g. Node 26) where extract-zip inside electron/install.js
    // may finish without extracting dist/: extract the cached Electron zip via built-in tar.exe.
    if (process.platform === 'win32') {
      const { version } = JSON.parse(fs.readFileSync(electronPkg, 'utf8'));
      const electronRequire = createRequire(electronPkg);
      const { downloadArtifact } = electronRequire('@electron/get');
      const zipPath = await downloadArtifact({
        version,
        artifactName: 'electron',
        platform: 'win32',
        arch: process.arch,
      });
      const distDir = path.join(electronDir, 'dist');
      await mkdir(distDir, { recursive: true });
      const systemRoot = process.env.SystemRoot || process.env.WINDIR || 'C:\\Windows';
      const tarExe = path.join(systemRoot, 'System32', 'tar.exe');
      const tarRes = spawnSync(tarExe, ['-xf', zipPath, '-C', distDir], { stdio: 'inherit' });
      if (tarRes.status === 0 && fs.existsSync(path.join(distDir, 'electron.exe'))) {
        await writeFile(pathTxt, 'electron.exe', 'utf8');
      }
    }
  } catch (err) {
    if (err.code !== 'MODULE_NOT_FOUND') throw err;
  }
}

async function downloadYtDlp(destPath) {
  const attempts = 3;
  let lastErr = null;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 90_000);
    try {
      console.log(`Downloading yt-dlp.exe from GitHub Releases${attempt > 1 ? ` (attempt ${attempt}/${attempts})` : ''}...`);
      const response = await fetch(YTDLP_URL, {
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': 'Mainframe-Desktop-Build/2.1' },
      });
      if (!response.ok) {
        throw new Error(`yt-dlp download failed: HTTP ${response.status} ${response.statusText}`);
      }
      const buf = Buffer.from(await response.arrayBuffer());
      if (buf.length < MIN_YTDLP_BYTES || buf[0] !== 0x4d || buf[1] !== 0x5a) {
        throw new Error(`Downloaded yt-dlp.exe looks invalid (${buf.length} bytes).`);
      }
      const tmpPath = `${destPath}.${process.pid}.tmp`;
      await writeFile(tmpPath, buf);
      await rename(tmpPath, destPath);
      return;
    } catch (err) {
      lastErr = err;
      if (attempt < attempts) {
        await new Promise((r) => setTimeout(r, attempt * 1500));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr || new Error('Failed to download yt-dlp.exe');
}

async function stageFfmpeg(destPath) {
  let ffmpegSource = require('ffmpeg-static');
  if (!ffmpegSource) {
    throw new Error('ffmpeg-static has no binary configured for this platform.');
  }
  if (!isValidPeBinary(ffmpegSource, MIN_FFMPEG_BYTES)) {
    runPackageInstallScript('ffmpeg-static', 'install.js');
    // Re-read path in case install populated it
    ffmpegSource = require('ffmpeg-static');
  }
  if (!isValidPeBinary(ffmpegSource, MIN_FFMPEG_BYTES)) {
    throw new Error(`ffmpeg-static binary missing or invalid at: ${ffmpegSource}`);
  }
  const tmpPath = `${destPath}.${process.pid}.tmp`;
  await copyFile(ffmpegSource, tmpPath);
  await rename(tmpPath, destPath);
}

async function main() {
  await ensureElectronInstalled();
  await mkdir(binDir, { recursive: true });

  const hasYtDlp = isValidPeBinary(ytdlpDest, MIN_YTDLP_BYTES);
  const hasFfmpeg = isValidPeBinary(ffmpegDest, MIN_FFMPEG_BYTES);

  if (onlyIfMissing && hasYtDlp && hasFfmpeg) {
    return;
  }

  if (!onlyIfMissing || !hasYtDlp) {
    await downloadYtDlp(ytdlpDest);
  }

  if (!onlyIfMissing || !hasFfmpeg) {
    console.log('Staging ffmpeg.exe into resources/bin...');
    await stageFfmpeg(ffmpegDest);
  }

  console.log('Binaries ready in resources/bin (yt-dlp.exe, ffmpeg.exe)');
}

try {
  await main();
} catch (err) {
  // Clean up any partial temp files
  try {
    for (const f of fs.readdirSync(binDir)) {
      if (f.endsWith('.tmp')) await rm(path.join(binDir, f), { force: true });
    }
  } catch {}

  if (bestEffort) {
    console.warn(`[Mainframe] Could not pre-fetch binaries during install (${err.message}). They will be fetched automatically before start/build.`);
    process.exit(0);
  }
  console.error(`[Mainframe] Binary setup failed: ${err.message}`);
  process.exit(1);
}