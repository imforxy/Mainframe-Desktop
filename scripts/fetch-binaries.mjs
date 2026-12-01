import { mkdir, writeFile, copyFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const binDir = path.join(root, 'resources', 'bin');
await mkdir(binDir, { recursive: true });

const response = await fetch('https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe', { redirect: 'follow' });
if (!response.ok) throw new Error(`yt-dlp download failed: HTTP ${response.status}`);
await writeFile(path.join(binDir, 'yt-dlp.exe'), Buffer.from(await response.arrayBuffer()));

const ffmpegSource = require('ffmpeg-static');
if (!ffmpegSource) throw new Error('ffmpeg-static has no binary for this platform.');
await copyFile(ffmpegSource, path.join(binDir, 'ffmpeg.exe'));

console.log('Binaries ready in resources/bin');
